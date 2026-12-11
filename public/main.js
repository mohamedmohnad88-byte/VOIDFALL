let scene, camera, renderer;
let arena, playerController, weaponSystem;
let socket;
let localPlayerId = null;
let remotePlayers = {};

const hud = {
    health: document.getElementById('health-val'),
    armor: document.getElementById('armor-val'),
    ammo: document.getElementById('ammo-val'),
    reserve: document.getElementById('reserve-val'),
    blueScore: document.getElementById('blue-score'),
    redScore: document.getElementById('red-score'),
    killFeed: document.getElementById('kill-feed')
};

function init() {
    // 1. Setup Three.js Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0c);
    scene.fog = new THREE.FogExp2(0x0a0a0c, 0.015);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 1.6, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(renderer.domElement);

    // 2. Build World & Controllers
    arena = new Arena(scene);
    playerController = new PlayerController(camera, renderer.domElement);
    weaponSystem = new WeaponSystem(camera);

    // 3. Connect to Authoritative Server
    socket = io();

    setupSocketEvents();
    setupUI();

    // 4. Handle Window Resize
    window.addEventListener('resize', onWindowResize);

    // 5. Start Game Loop
    let lastTime = performance.now();
    function animate(now) {
        requestAnimationFrame(animate);
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        if (localPlayerId) {
            playerController.update(dt);
            
            // Broadcast local movement to server
            socket.emit('input', {
                pos: playerController.getPosition(),
                rot: playerController.getRotation()
            });

            // Update local HUD
            hud.ammo.innerText = weaponSystem.ammo;
            hud.reserve.innerText = weaponSystem.reserve;
        }

        renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
}

function setupSocketEvents() {
    socket.on('init', (data) => {
        localPlayerId = data.id;
        console.log(`Connected with ID: ${localPlayerId}`);
    });

    socket.on('stateUpdate', (data) => {
        // Sync all players
        for (let id in data.players) {
            if (id === localPlayerId) continue; // Skip local player

            const pData = data.players[id];
            if (!remotePlayers[id]) {
                createRemotePlayer(id, pData);
            }

            // Interpolate position
            const remoteMesh = remotePlayers[id];
            remoteMesh.position.lerp(new THREE.Vector3(pData.pos.x, pData.pos.y, pData.pos.z), 0.2);
            remoteMesh.rotation.y = pData.rot.y;
        }

        // Clean up disconnected players
        for (let id in remotePlayers) {
            if (!data.players[id]) {
                scene.remove(remotePlayers[id]);
                delete remotePlayers[id];
            }
        }
    });

    socket.on('playerKilled', (data) => {
        hud.blueScore.innerText = `BLUE: ${data.teamScores.blue}`;
        hud.redScore.innerText = `RED: ${data.teamScores.red}`;

        const msg = document.createElement('div');
        msg.innerText = `Player ${data.attackerId.substr(0,4)} killed Player ${data.targetId.substr(0,4)}`;
        hud.killFeed.appendChild(msg);
        setTimeout(() => msg.remove(), 4000);

        if (data.targetId === localPlayerId) {
            // Local Player Died
            alert("YOU DIED! Respawning...");
        }
    });
}

function createRemotePlayer(id, data) {
    const group = new THREE.Group();

    // Body Capsule representation
    const geo = new THREE.CylinderGeometry(0.4, 0.4, 1.8, 16);
    const mat = new THREE.MeshStandardMaterial({ 
        color: data.team === 'blue' ? 0x00f2ff : 0xff3131 
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.9;
    mesh.userData = { playerId: id };

    group.add(mesh);
    scene.add(group);
    remotePlayers[id] = group;
}

function setupUI() {
    document.getElementById('btn-join').addEventListener('click', () => {
        const name = document.getElementById('player-name').value;
        const char = document.getElementById('char-select').value;
        
        socket.emit('join', { name: name, character: char });
        document.getElementById('menu-overlay').style.display = 'none';
    });

    // Shooting Action
    window.addEventListener('mousedown', (e) => {
        if (e.button === 0 && playerController.isLocked) {
            const fired = weaponSystem.shoot(scene, (targetId, damage) => {
                socket.emit('shoot', { targetId: targetId, damage: damage });
            });
        }
    });

    // Reload Action
    window.addEventListener('keydown', (e) => {
        if (e.code === 'KeyR') {
            weaponSystem.reload();
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.onload = init;
