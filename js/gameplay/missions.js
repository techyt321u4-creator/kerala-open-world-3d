import * as THREE from '../../lib/three.module.min.js';
import { KERALA_DISTRICTS, getTerrainHeight } from '../data/keralaMapData.js';

export class MissionSystem {
  constructor(scene) {
    this.scene = scene;
    this.activeMission = null; // { type, titleMl, titleEn, fromDist, toDist, stage: 'pickup'|'dropoff', reward, xp }

    // 3D Glowing Beacon Marker
    const geo = new THREE.CylinderGeometry(5.5, 5.5, 22, 18, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00e676,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide
    });
    this.marker = new THREE.Mesh(geo, mat);
    this.marker.visible = false;
    scene.add(this.marker);

    const ringGeo = new THREE.RingGeometry(5.2, 6.5, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    this.ring.position.y = -10.5;
    this.marker.add(this.ring);
  }

  startRandomMission(vehicleSpec, nearestDistrict) {
    const fromDist = nearestDistrict || KERALA_DISTRICTS[6]; // Ernakulam default
    // Pick a destination district different from current
    const others = KERALA_DISTRICTS.filter(d => d.id !== fromDist.id);
    const toDist = others[Math.floor(Math.random() * others.length)];

    const tags = vehicleSpec.missionTags || ['passenger'];
    const type = tags[Math.floor(Math.random() * tags.length)];

    const distKm = Math.round(Math.hypot(toDist.x - fromDist.x, toDist.z - fromDist.z) / 15);
    const reward = 450 + distKm * 18;
    const xp = 60 + distKm * 4;

    this.activeMission = {
      type,
      fromDist,
      toDist,
      stage: 'pickup',
      pickupX: fromDist.x + 12,
      pickupZ: fromDist.z + 12,
      dropoffX: toDist.x - 10,
      dropoffZ: toDist.z - 10,
      reward,
      xp
    };

    this._positionMarker(this.activeMission.pickupX, this.activeMission.pickupZ, 0x00e676);
    return this.activeMission;
  }

  cancelMission() {
    this.activeMission = null;
    this.marker.visible = false;
  }

  _positionMarker(x, z, colorHex) {
    const y = getTerrainHeight(x, z);
    this.marker.position.set(x, y + 11, z);
    this.marker.material.color.setHex(colorHex);
    this.marker.visible = true;
  }

  update(playerX, playerZ, speedKmh, time, onStageChange, onComplete) {
    if (!this.activeMission) return null;

    this.marker.rotation.y = time * 1.2;
    const m = this.activeMission;
    const targetX = m.stage === 'pickup' ? m.pickupX : m.dropoffX;
    const targetZ = m.stage === 'pickup' ? m.pickupZ : m.dropoffZ;
    const dist = Math.hypot(playerX - targetX, playerZ - targetZ);

    if (dist < 11 && speedKmh < 18) {
      if (m.stage === 'pickup') {
        m.stage = 'dropoff';
        this._positionMarker(m.dropoffX, m.dropoffZ, 0xffd600);
        if (onStageChange) onStageChange(m);
      } else {
        const completed = m;
        this.activeMission = null;
        this.marker.visible = false;
        if (onComplete) onComplete(completed);
      }
    }

    return {
      mission: m,
      distanceMeters: Math.round(dist * 2.5)
    };
  }
}
