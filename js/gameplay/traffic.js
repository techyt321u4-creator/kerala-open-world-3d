import * as THREE from '../../lib/three.module.min.js';
import { VEHICLES_DATA } from '../data/vehiclesData.js';
import { KERALA_DISTRICTS, getTerrainHeight } from '../data/keralaMapData.js';
import { buildVehicleMesh } from '../vehicles/vehicleMesh.js';

export class TrafficSystem {
  constructor(scene, roadSegments, getSurfaceHeight, quality = 'medium') {
    this.scene = scene;
    this.roadSegments = roadSegments;
    this.getSurfaceHeight = getSurfaceHeight;
    this.aiVehicles = [];
    this.pedestrians = [];

    const aiCount = quality === 'high' ? 24 : quality === 'medium' ? 16 : 10;
    const trafficPool = [
      'ksrtc_ordinary',
      'private_bus',
      'auto_rickshaw',
      'car_suv',
      'lorry_truck',
      'motorcycle',
      'pickup_van'
    ];

    for (let i = 0; i < aiCount; i++) {
      const seg = roadSegments[i % roadSegments.length];
      const specId = trafficPool[i % trafficPool.length];
      const spec = VEHICLES_DATA.find(v => v.id === specId) || VEHICLES_DATA[0];
      const meshRig = buildVehicleMesh(spec, false);
      scene.add(meshRig.root);

      const dir = i % 2 === 0 ? 1 : -1;
      this.aiVehicles.push({
        seg,
        t: (i * 0.17) % 1,
        dir,
        speed: 10 + (i % 5) * 2.8, // m/s
        spec,
        meshRig
      });
    }

    // Kerala Pedestrians walking naturally along town roadsides & bus stops
    const pedCount = quality === 'low' ? 20 : 42;
    const shirtColors = [0xffffff, 0x1e88e5, 0x43a047, 0xfdd835, 0xe53935, 0x8e24aa, 0xfb8c00];
    const munduMat = new THREE.MeshLambertMaterial({ color: 0xfafafa });
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x263238 });
    const headMat = new THREE.MeshLambertMaterial({ color: 0x8d5524 });

    for (let i = 0; i < pedCount; i++) {
      const d = KERALA_DISTRICTS[i % KERALA_DISTRICTS.length];
      const shirtMat = new THREE.MeshLambertMaterial({ color: shirtColors[i % shirtColors.length] });
      const legMat = i % 2 === 0 ? munduMat : pantsMat;

      const pedGroup = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.58, 0.24), shirtMat);
      torso.position.y = 1.10;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), headMat);
      head.position.y = 1.56;

      const legL = new THREE.Group();
      legL.position.set(-0.10, 0.76, 0);
      const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.15), legMat);
      legLMesh.position.y = -0.36;
      legL.add(legLMesh);

      const legR = new THREE.Group();
      legR.position.set(0.10, 0.76, 0);
      const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.15), legMat);
      legRMesh.position.y = -0.36;
      legR.add(legRMesh);

      const armL = new THREE.Group();
      armL.position.set(-0.28, 1.32, 0);
      const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.50, 0.12), shirtMat);
      armLMesh.position.y = -0.24;
      armL.add(armLMesh);

      const armR = new THREE.Group();
      armR.position.set(0.28, 1.32, 0);
      const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.50, 0.12), shirtMat);
      armRMesh.position.y = -0.24;
      armR.add(armRMesh);

      pedGroup.add(torso, head, legL, legR, armL, armR);
      scene.add(pedGroup);

      // Walk along sidewalk/bus-stop line near each district
      const sideSign = i % 2 === 0 ? 1 : -1;
      const walkAlongX = (i % 3 === 0);
      const offset = 13 + (i % 4) * 5;
      const startX = walkAlongX ? d.x - 28 : d.x + sideSign * offset;
      const startZ = walkAlongX ? d.z + sideSign * offset : d.z - 28;
      const endX = walkAlongX ? d.x + 28 : startX;
      const endZ = walkAlongX ? startZ : d.z + 28;

      this.pedestrians.push({
        group: pedGroup,
        legL, legR, armL, armR,
        startX, startZ, endX, endZ,
        t: (i * 0.23) % 1,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 1.5 + (i % 4) * 0.35, // m/s walking speed
        animPhase: i * 0.9
      });
    }
  }

  update(dt, playerX, playerZ) {
    const safeDt = Math.min(dt, 0.05);

    // Update AI Traffic (Indian Left-Hand Drive!)
    for (const ai of this.aiVehicles) {
      const { x1, z1, x2, z2 } = ai.seg;
      const dx = x2 - x1;
      const dz = z2 - z1;
      const segLen = Math.hypot(dx, dz) || 1;
      const angle = Math.atan2(dx * ai.dir, dz * ai.dir);

      // Left-hand lane offset
      const perpX = Math.cos(angle) * 3.4;
      const perpZ = -Math.sin(angle) * 3.4;

      const curX = x1 + dx * ai.t - perpX;
      const curZ = z1 + dz * ai.t - perpZ;

      // Slow down if player is very close ahead
      const distToPlayer = Math.hypot(curX - playerX, curZ - playerZ);
      const effectiveSpeed = distToPlayer < 16 ? 0 : ai.speed;

      ai.t += (ai.dir * effectiveSpeed * safeDt) / segLen;
      if (ai.t > 1) {
        ai.t = 1;
        ai.dir = -1;
      } else if (ai.t < 0) {
        ai.t = 0;
        ai.dir = 1;
      }

      const ny = this.getSurfaceHeight(curX, curZ);
      ai.meshRig.root.position.set(curX, ny, curZ);
      ai.meshRig.root.rotation.y = angle;
      for (const w of ai.meshRig.wheels) {
        w.rotation.x += (effectiveSpeed * safeDt) / ai.spec.wheelRadius;
      }
    }

    // Update Walking Pedestrians with leg & arm swing animation
    for (const p of this.pedestrians) {
      const dx = p.endX - p.startX;
      const dz = p.endZ - p.startZ;
      const pathLen = Math.hypot(dx, dz) || 1;

      p.t += (p.dir * p.speed * safeDt) / pathLen;
      if (p.t >= 1) {
        p.t = 1;
        p.dir = -1;
      } else if (p.t <= 0) {
        p.t = 0;
        p.dir = 1;
      }

      const px = p.startX + dx * p.t;
      const pz = p.startZ + dz * p.t;
      const py = getTerrainHeight(px, pz);
      p.group.position.set(px, py, pz);
      p.group.rotation.y = Math.atan2(dx * p.dir, dz * p.dir);

      p.animPhase += safeDt * p.speed * 4.5;
      const swing = Math.sin(p.animPhase) * 0.55;
      p.legL.rotation.x = swing;
      p.legR.rotation.x = -swing;
      p.armL.rotation.x = -swing * 0.7;
      p.armR.rotation.x = swing * 0.7;
    }
  }
}
