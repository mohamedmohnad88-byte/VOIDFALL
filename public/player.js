class PlayerController {
    constructor(camera, domElement) {
        this.camera = camera;
        this.domElement = domElement;

        this.moveSpeed = 10;
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();

        this.keys = {};
        this.isLocked = false;

        // Mouse sensitivity
        this.sensitivity = 0.002;

        this.pitch = 0;
        this.yaw = 0;

        this.setupPointerLock();
        this.setupKeyboard();
    }

    setupPointerLock() {
        this.domElement.addEventListener('click', () => {
            if (!this.isLocked) {
                this.domElement.requestPointerLock();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.isLocked = document.pointerLockElement === this.domElement;
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.isLocked) return;

            this.yaw -= e.movementX * this.sensitivity;
            this.pitch -= e.movementY * this.sensitivity;

            // Clamp pitch to prevent flipping
            this.pitch = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.pitch));

            this.updateCameraRotation();
        });
    }

    setupKeyboard() {
        window.addEventListener('keydown', (e) => this.keys[e.code] = true);
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);
    }

    updateCameraRotation() {
        const euler = new THREE.Euler(0, 0, 0, 'YXZ');
        euler.x = this.pitch;
        euler.y = this.yaw;
        this.camera.quaternion.setFromEuler(euler);
    }

    update(dt) {
        if (!this.isLocked) return;

        this.direction.set(0, 0, 0);

        if (this.keys['KeyW']) this.direction.z -= 1;
        if (this.keys['KeyS']) this.direction.z += 1;
        if (this.keys['KeyA']) this.direction.x -= 1;
        if (this.keys['KeyD']) this.direction.x += 1;

        this.direction.normalize();

        // Apply movement relative to camera orientation (yaw only)
        const camYaw = new THREE.Euler(0, this.yaw, 0, 'YXZ');
        this.direction.applyEuler(camYaw);

        this.camera.position.addScaledVector(this.direction, this.moveSpeed * dt);
        
        // Keep camera at eye level
        this.camera.position.y = 1.6;
    }

    getPosition() {
        return this.camera.position;
    }

    getRotation() {
        return { x: this.pitch, y: this.yaw, z: 0 };
    }
}
