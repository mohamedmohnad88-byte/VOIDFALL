class WeaponSystem {
    constructor(camera) {
        this.camera = camera;
        this.weaponGroup = new THREE.Group();
        this.camera.add(this.weaponGroup);
        this.currentWeapon = null;
        this.weapons = {
            rifle: {
                model: this.createRifleModel(),
                ammo: 30,
                reserve: 90,
                reloadTime: 2.5,
                isReloading: false
            },
            pistol: {
                model: this.createPistolModel(),
                ammo: 15,
                reserve: 30,
                reloadTime: 1.8,
                isReloading: false
            },
            knife: {
                model: this.createKnifeModel(),
                ammo: Infinity,
                isMelee: true
            }
        };
        this.equipWeapon('rifle');
    }

    createRifleModel() {
        const group = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.6), new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 }));
        body.position.set(0, 0, -0.3);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.9 }));
        barrel.position.set(0, 0, -0.7);
        barrel.rotation.x = Math.PI / 2;
        const scope = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.2), new THREE.MeshStandardMaterial({ color: 0x222222 }));
        scope.position.set(0, 0.03, -0.4);
        group.add(body, barrel, scope);
        return group;
    }

    createPistolModel() {
        const group = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.2), new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.7 }));
        body.position.set(0, 0, -0.15);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x666666 }));
        barrel.position.set(0, 0, -0.3);
        barrel.rotation.x = Math.PI / 2;
        group.add(body, barrel);
        return group;
    }

    createKnifeModel() {
        const group = new THREE.Group();
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.02), new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.9 }));
        blade.position.set(0, 0, -0.15);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), new THREE.MeshStandardMaterial({ color: 0x222222 }));
        handle.position.set(0, 0, 0.05);
        group.add(blade, handle);
        return group;
    }

    equipWeapon(type) {
        if (this.currentWeapon) {
            this.weaponGroup.remove(this.weapons[this.currentWeapon].model);
        }
        this.currentWeapon = type;
        this.weaponGroup.add(this.weapons[type].model);
        this.resetAnimations();
        this.updateHUD();
    }

    resetAnimations() {
        // Reset weapon position/rotation for new equip
        this.weaponGroup.position.set(0, 0, 0);
        this.weaponGroup.rotation.set(0, 0, 0);
    }

    shoot() {
        if (!this.canShoot()) return false;

        // Recoil animation
        this.weaponGroup.position.y += 0.02;
        this.weaponGroup.rotation.x += 0.05;
        setTimeout(() => {
            this.weaponGroup.position.y -= 0.02;
            this.weaponGroup.rotation.x -= 0.05;
        }, 50);

        // Muzzle flash
        const flash = new THREE.PointLight(0xffffff, 5, 0.5);
        flash.position.set(0, 0, -1);
        this.weaponGroup.add(flash);
        setTimeout(() => this.weaponGroup.remove(flash), 30);

        // Consume ammo
        this.weapons[this.currentWeapon].ammo--;
        this.updateHUD();
        return true;
    }

    canShoot() {
        const weapon = this.weapons[this.currentWeapon];
        return weapon.isMelee || (weapon.ammo > 0 && !weapon.isReloading);
    }

    reload() {
        const weapon = this.weapons[this.currentWeapon];
        if (weapon.isReloading || weapon.ammo === weapon.reserve || (weapon.isMelee)) return;

        weapon.isReloading = true;
        this.animateReload();
        setTimeout(() => {
            const needed = weapon.reserve - weapon.ammo;
            const transfer = Math.min(needed, 30);
            weapon.ammo += transfer;
            weapon.isReloading = false;
            this.updateHUD();
        }, weapon.reloadTime * 1000);
    }

    animateReload() {
        // Weapon tilt animation
        this.weaponGroup.rotation.z = -0.3;
        setTimeout(() => this.weaponGroup.rotation.z = 0, this.weapons[this.currentWeapon].reloadTime * 1000);
    }

    updateHUD() {
        const weapon = this.weapons[this.currentWeapon];
        document.getElementById('weapon-name').textContent = this.currentWeapon.toUpperCase();
        document.getElementById('ammo-val').textContent = weapon.ammo;
        document.getElementById('reserve-val').textContent = weapon.reserve;
    }
}
