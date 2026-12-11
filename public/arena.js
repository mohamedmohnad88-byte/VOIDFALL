class Arena {
    constructor(scene) {
        this.scene = scene;
        this.buildEnvironment();
    }

    buildEnvironment() {
        // Floor
        const floorGeo = new THREE.PlaneGeometry(100, 100);
        const floorMat = new THREE.MeshStandardMaterial({ 
            color: 0x111116, 
            roughness: 0.8,
            metalness: 0.2
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Grid overlay
        const grid = new THREE.GridHelper(100, 50, 0x00f2ff, 0x222233);
        grid.position.y = 0.01;
        this.scene.add(grid);

        // Outer Walls
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x1a1a24, roughness: 0.5 });
        const wallGeo = new THREE.BoxGeometry(100, 10, 2);

        // North Wall
        const nWall = new THREE.Mesh(wallGeo, wallMat);
        nWall.position.set(0, 5, -50);
        this.scene.add(nWall);

        // South Wall
        const sWall = new THREE.Mesh(wallGeo, wallMat);
        sWall.position.set(0, 5, 50);
        this.scene.add(sWall);

        // East Wall
        const eWall = new THREE.Mesh(wallGeo, wallMat);
        eWall.rotation.y = Math.PI / 2;
        eWall.position.set(50, 5, 0);
        this.scene.add(eWall);

        // West Wall
        const wWall = new THREE.Mesh(wallGeo, wallMat);
        wWall.rotation.y = Math.PI / 2;
        wWall.position.set(-50, 5, 0);
        this.scene.add(wWall);

        // Tactical Cover & Obstacles
        this.createCrate(-10, 0, -10, 4, 4, 4);
        this.createCrate(10, 0, 10, 4, 4, 4);
        this.createCrate(-15, 0, 15, 6, 3, 3);
        this.createCrate(15, 0, -15, 3, 6, 3);

        // Central Pillar
        const pillarGeo = new THREE.CylinderGeometry(3, 3, 10, 16);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x333344, metalness: 0.8 });
        const pillar = new THREE.Mesh(pillarGeo, pillarMat);
        pillar.position.set(0, 5, 0);
        pillar.castShadow = true;
        this.scene.add(pillar);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
        this.scene.add(ambientLight);

        // Central Cyan Energy Light
        const pointLight = new THREE.PointLight(0x00f2ff, 2, 30);
        pointLight.position.set(0, 8, 0);
        this.scene.add(pointLight);

        // Directional Sun Light
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(20, 40, 20);
        dirLight.castShadow = true;
        this.scene.add(dirLight);
    }

    createCrate(x, y, z, w, h, d) {
        const geo = new THREE.BoxGeometry(w, h, d);
        const mat = new THREE.MeshStandardMaterial({ color: 0x2d3748, roughness: 0.6 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y + h/2, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.scene.add(mesh);
    }
}
