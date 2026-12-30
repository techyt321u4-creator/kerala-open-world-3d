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

    // Kerala Pedestrians walking near town plazas
    const pedCount = quality === 'low' ? 14 : 28;
    const shirtColors = [0xffffff, 0x1e88e5, 0x43a047, 0xfdd835, 0xe53935, 0x8e24aa];
    const munduMat = new THREE.MeshLambertMaterial({ color: 0xfafafa });
    const headMat = new THREE.MeshLambertMaterial({ color: 0x8d5524 });

    for (let i = 0; i < pedCount; i++) {
      const d = KERALA_DISTRICTS[i % KERALA_DISTRICTS.length];
      const ang = (i * 1.3) % (Math.PI * 2);
      const radius = 29 + (i % 3) * 4;

      const pedGroup = new THREE.Group();
      const legs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.85, 0.25), munduMat);
      legs.position.y = 0.42;
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.65, 0.26),
        new THREE.MeshLambertMaterial({ color: shirtColors[i % shirtColors.length] })
      );
      torso.position.y = 1.15;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), headMat);
      head.position.y = 1.65;
      pedGroup.add(legs, torso, head);
      scene.add(pedGroup);

      this.pedestrians.push({
        group: pedGroup,
        district: d,
        angle: ang,
        radius,
        speed: (i % 2 === 0 ? 1 : -1) * (0.04 + (i % 3) * 0.015)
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

    // Update Pedestrians
    for (const p of this.pedestrians) {
      p.angle += p.speed * safeDt;
      const px = p.district.x + Math.cos(p.angle) * p.radius;
      const pz = p.district.z + Math.sin(p.angle) * p.radius;
      const py = getTerrainHeight(px, pz);
      p.group.position.set(px, py, pz);
      p.group.rotation.y = -p.angle + (p.speed > 0 ? 0 : Math.PI);
    }
  }
}
