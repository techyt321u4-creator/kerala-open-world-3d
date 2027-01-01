import * as THREE from '../../lib/three.module.min.js';

// On-Foot Driver Controller (Exit vehicle, walk around Kerala, re-enter vehicle)
export class DriverController {
  constructor(scene) {
    this.scene = scene;
    this.isOnFoot = false;
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.heading = 0;
    this.walkSpeed = 6.5; // m/s
    this.animTime = 0;

    this.root = new THREE.Group();
    this.root.visible = false;

    const skinMat = new THREE.MeshLambertMaterial({ color: 0x8d5524 });
    const shirtMat = new THREE.MeshLambertMaterial({ color: 0x1565c0 }); // Kerala driver uniform blue
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x263238 });

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.30, 0.30), skinMat);
    head.position.y = 1.60;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.25), shirtMat);
    torso.position.y = 1.08;

    this.legL = new THREE.Group();
    this.legL.position.set(-0.12, 0.72, 0);
    const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), pantsMat);
    legLMesh.position.y = -0.34;
    this.legL.add(legLMesh);

    this.legR = new THREE.Group();
    this.legR.position.set(0.12, 0.72, 0);
    const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), pantsMat);
    legRMesh.position.y = -0.34;
    this.legR.add(legRMesh);

    this.armL = new THREE.Group();
    this.armL.position.set(-0.32, 1.32, 0);
    const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.54, 0.13), shirtMat);
    armLMesh.position.y = -0.25;
    this.armL.add(armLMesh);

    this.armR = new THREE.Group();
    this.armR.position.set(0.32, 1.32, 0);
    const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.54, 0.13), shirtMat);
    armRMesh.position.y = -0.25;
    this.armR.add(armRMesh);

    this.root.add(head, torso, this.legL, this.legR, this.armL, this.armR);
    scene.add(this.root);
  }

  exitVehicle(physics) {
    this.isOnFoot = true;
    physics.speed = 0;
    // Step out on the left (passenger/curb) side of the vehicle
    const offsetSide = -(physics.spec.width * 0.5 + 1.1);
    this.x = physics.x + Math.cos(physics.heading) * offsetSide;
    this.z = physics.z - Math.sin(physics.heading) * offsetSide;
    this.y = physics.y;
    this.heading = physics.heading;
    this.root.position.set(this.x, this.y, this.z);
    this.root.rotation.y = this.heading;
    this.root.visible = true;
  }

  enterVehicle() {
    this.isOnFoot = false;
    this.root.visible = false;
  }

  canEnterVehicle(physics) {
    if (!this.isOnFoot || !physics) return false;
    const dist = Math.hypot(this.x - physics.x, this.z - physics.z);
    return dist <= Math.max(5.5, physics.spec.length * 0.75);
  }

  update(dt, input, getSurfaceHeight) {
    if (!this.isOnFoot) return;
    const safeDt = Math.min(dt, 0.05);

    // Turn with steering input
    this.heading += input.steer * 2.8 * safeDt;

    // Walk forward with throttle, backward with brake
    const moveDir = (input.throttle > 0 ? input.throttle : 0) - (input.brake > 0 ? input.brake * 0.65 : 0);
    if (Math.abs(moveDir) > 0.05) {
      this.x += Math.sin(this.heading) * moveDir * this.walkSpeed * safeDt;
      this.z += Math.cos(this.heading) * moveDir * this.walkSpeed * safeDt;
      this.x = Math.max(-445, Math.min(1550, this.x));
      this.z = Math.max(-1580, Math.min(1580, this.z));

      this.animTime += safeDt * 9.0;
      const swing = Math.sin(this.animTime) * 0.65;
      this.legL.rotation.x = swing;
      this.legR.rotation.x = -swing;
      this.armL.rotation.x = -swing * 0.75;
      this.armR.rotation.x = swing * 0.75;
    } else {
      this.legL.rotation.x *= 0.8;
      this.legR.rotation.x *= 0.8;
      this.armL.rotation.x *= 0.8;
      this.armR.rotation.x *= 0.8;
    }

    this.y = getSurfaceHeight(this.x, this.z);
    this.root.position.set(this.x, this.y, this.z);
    this.root.rotation.y = this.heading;
  }
}
