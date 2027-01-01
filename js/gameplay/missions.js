import * as THREE from '../../lib/three.module.min.js';
import { KERALA_DISTRICTS, getDistrictById, getTerrainHeight } from '../data/keralaMapData.js';

export const CURATED_MISSIONS = [
  {
    id: 'ksrtc_ernakulam_thrissur',
    type: 'bus_route',
    titleMl: 'KSRTC എറണാകുളം → തൃശ്ശൂർ എക്സ്പ്രസ്',
    titleEn: 'KSRTC Ernakulam → Thrissur Express',
    descMl: 'ബസ് സ്റ്റോപ്പ് ചെക്ക്‌പോയിന്റുകൾ വഴി യാത്രക്കാരെ എത്തിക്കുക',
    descEn: 'Pick up passengers and stop at intermediate bus stop checkpoints',
    fromId: 'ernakulam',
    toId: 'thrissur',
    checkpoints: 2,
    reward: 950,
    xp: 140
  },
  {
    id: 'private_kozhikode_kannur',
    type: 'bus_route',
    titleMl: 'മലബാർ പ്രൈവറ്റ് ബസ് (കോഴിക്കോട് → കണ്ണൂർ)',
    titleEn: 'Malabar Private Bus (Kozhikode → Kannur)',
    descMl: 'വേഗതയേറിയ പ്രൈവറ്റ് റൂട്ട് സർവീസ്',
    descEn: 'Fast-paced Kerala private route bus service with stops',
    fromId: 'kozhikode',
    toId: 'kannur',
    checkpoints: 2,
    reward: 1100,
    xp: 165
  },
  {
    id: 'local_alappuzha_kottayam',
    type: 'passenger',
    titleMl: 'കേരള ലോക്കൽ ബസ് (ആലപ്പുഴ → കോട്ടയം)',
    titleEn: 'Kerala Local Bus (Alappuzha → Kottayam)',
    descMl: 'ഗ്രാമീണ സ്റ്റോപ്പുകളിൽ നിർത്തി യാത്രക്കാരെ കയറ്റുക',
    descEn: 'Local town bus service stopping at village bus stands',
    fromId: 'alappuzha',
    toId: 'kottayam',
    checkpoints: 1,
    reward: 750,
    xp: 110
  },
  {
    id: 'cargo_palakkad_ernakulam',
    type: 'truck_delivery',
    titleMl: 'ചരക്ക് ലോറി (പാലക്കാട് → എറണാകുളം)',
    titleEn: 'Spice & Rice Cargo (Palakkad → Ernakulam)',
    descMl: 'ഹൈവേ വഴി ചരക്ക് സുരക്ഷിതമായി എത്തിക്കുക',
    descEn: 'Deliver agricultural cargo across the highway',
    fromId: 'palakkad',
    toId: 'ernakulam',
    checkpoints: 1,
    reward: 1250,
    xp: 180
  },
  {
    id: 'taxi_kochi_trivandrum',
    type: 'taxi',
    titleMl: 'ടൂറിസ്റ്റ് ടാക്സി / ഓട്ടോ (കൊല്ലം → തിരുവനന്തപുരം)',
    titleEn: 'Coastal Tourist Ride (Kollam → Trivandrum)',
    descMl: 'തീരദേശ ഹൈവേ വഴി യാത്രക്കാരെ എത്തിക്കുക',
    descEn: 'Coastal highway passenger drop-off',
    fromId: 'kollam',
    toId: 'thiruvananthapuram',
    checkpoints: 1,
    reward: 850,
    xp: 120
  },
  {
    id: 'emergency_idukki_kottayam',
    type: 'emergency',
    titleMl: '108 എമർജൻസി (ഇടുക്കി → കോട്ടയം മെഡിക്കൽ കോളേജ്)',
    titleEn: '108 Emergency (Idukki → Kottayam Hospital)',
    descMl: 'മലയോര പാതയിലൂടെ അടിയന്തര സഹായം എത്തിക്കുക',
    descEn: 'Urgent medical transfer from the high ranges',
    fromId: 'idukki',
    toId: 'kottayam',
    checkpoints: 1,
    reward: 1400,
    xp: 220
  }
];

export class MissionSystem {
  constructor(scene) {
    this.scene = scene;
    this.activeMission = null;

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

  startCuratedMission(missionDef) {
    const fromDist = getDistrictById(missionDef.fromId) || KERALA_DISTRICTS[6];
    const toDist = getDistrictById(missionDef.toId) || KERALA_DISTRICTS[7];
    return this._createMission(
      missionDef.type,
      fromDist,
      toDist,
      missionDef.checkpoints || 1,
      missionDef.reward,
      missionDef.xp
    );
  }

  startRandomMission(vehicleSpec, nearestDistrict) {
    const fromDist = nearestDistrict || KERALA_DISTRICTS[6];
    const others = KERALA_DISTRICTS.filter(d => d.id !== fromDist.id);
    const toDist = others[Math.floor(Math.random() * others.length)];

    const tags = vehicleSpec.missionTags || ['passenger'];
    const type = tags[Math.floor(Math.random() * tags.length)];

    const distKm = Math.round(Math.hypot(toDist.x - fromDist.x, toDist.z - fromDist.z) / 15);
    const reward = 450 + distKm * 18;
    const xp = 60 + distKm * 4;
    const cpCount = type === 'bus_route' ? 2 : 1;

    return this._createMission(type, fromDist, toDist, cpCount, reward, xp);
  }

  _createMission(type, fromDist, toDist, cpCount, reward, xp) {
    const pickupX = fromDist.x + 12;
    const pickupZ = fromDist.z + 12;
    const dropoffX = toDist.x - 10;
    const dropoffZ = toDist.z - 10;

    // Build intermediate bus-stop checkpoints along the route
    const stops = [{ x: pickupX, z: pickupZ, kind: 'pickup' }];
    for (let i = 1; i <= cpCount; i++) {
      const t = i / (cpCount + 1);
      stops.push({
        x: pickupX + (dropoffX - pickupX) * t,
        z: pickupZ + (dropoffZ - pickupZ) * t,
        kind: 'checkpoint'
      });
    }
    stops.push({ x: dropoffX, z: dropoffZ, kind: 'dropoff' });

    this.activeMission = {
      type,
      fromDist,
      toDist,
      stops,
      stopIndex: 0,
      stage: 'pickup',
      pickupX,
      pickupZ,
      dropoffX,
      dropoffZ,
      reward,
      xp
    };

    this._positionMarker(pickupX, pickupZ, 0x00e676);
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

  update(playerX, playerZ, speedKmh, time, onStageChange, onComplete, onCheckpoint) {
    if (!this.activeMission) return null;

    this.marker.rotation.y = time * 1.2;
    const m = this.activeMission;
    const currentStop = m.stops[m.stopIndex];
    const dist = Math.hypot(playerX - currentStop.x, playerZ - currentStop.z);

    const triggerDist = currentStop.kind === 'checkpoint' ? 15 : 11;
    const maxSpeedReq = currentStop.kind === 'checkpoint' ? 45 : 18;

    if (dist < triggerDist && speedKmh < maxSpeedReq) {
      if (m.stopIndex < m.stops.length - 1) {
        const prevKind = currentStop.kind;
        m.stopIndex += 1;
        const nextStop = m.stops[m.stopIndex];
        m.stage = nextStop.kind;
        const col = nextStop.kind === 'checkpoint' ? 0x00e5ff : 0xffd600;
        this._positionMarker(nextStop.x, nextStop.z, col);
        if (prevKind === 'pickup' && onStageChange) onStageChange(m);
        if (prevKind === 'checkpoint' && onCheckpoint) onCheckpoint(m);
      } else {
        const completed = m;
        this.activeMission = null;
        this.marker.visible = false;
        if (onComplete) onComplete(completed);
      }
    }

    return {
      mission: m,
      currentStop,
      distanceMeters: Math.round(dist * 2.5)
    };
  }
}
