import * as THREE from '../../lib/three.module.min.js';
import {
  KERALA_DISTRICTS,
  ROAD_CONNECTIONS,
  KERALA_RIVERS,
  getDistrictById,
  getTerrainHeight
} from '../data/keralaMapData.js';

function createMalayalamSignTexture(titleMl, subEn, bgColor = '#1b5e20', borderColor = '#ffffff') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px "Noto Sans Malayalam", sans-serif';
  ctx.fillText(titleMl, 256, 86);

  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(subEn, 256, 140);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function buildRoads(scene) {
  const group = new THREE.Group();
  const roadSegments = [];
  const bridgeBoxes = [];

  const roadMat = new THREE.MeshLambertMaterial({ color: 0x2c3034 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffd54f });
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee });
  const bridgeDeckMat = new THREE.MeshLambertMaterial({ color: 0x606870 });
  const railMat = new THREE.MeshLambertMaterial({ color: 0xcfd8dc });
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x455a64 });

  // Build each highway connection as segmented quads following terrain + bridges over rivers
  for (const conn of ROAD_CONNECTIONS) {
    const d1 = getDistrictById(conn.from);
    const d2 = getDistrictById(conn.to);
    if (!d1 || !d2) continue;

    const dx = d2.x - d1.x;
    const dz = d2.z - d1.z;
    const totalDist = Math.hypot(dx, dz);
    const steps = Math.max(10, Math.ceil(totalDist / 26));
    const dirX = dx / totalDist;
    const dirZ = dz / totalDist;
    const angle = Math.atan2(dx, dz);

    roadSegments.push({
      x1: d1.x,
      z1: d1.z,
      x2: d2.x,
      z2: d2.z,
      width: conn.width,
      fromId: d1.id,
      toId: d2.id
    });

    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const mx = d1.x + dx * ((t0 + t1) * 0.5);
      const mz = d1.z + dz * ((t0 + t1) * 0.5);
      const segLen = (totalDist / steps) + 1.2;

      // Check if segment crosses a river -> elevate as a bridge!
      let isBridge = false;
      for (const r of KERALA_RIVERS) {
        if (Math.abs(mz - r.z) < r.width * 0.65) {
          isBridge = true;
          break;
        }
      }

      const h0 = getTerrainHeight(d1.x + dx * t0, d1.z + dz * t0);
      const h1 = getTerrainHeight(d1.x + dx * t1, d1.z + dz * t1);
      const baseY = isBridge ? 4.2 : Math.max(h0, h1, 0.6) + 0.25;

      const segMesh = new THREE.Mesh(
        new THREE.BoxGeometry(conn.width, isBridge ? 0.9 : 0.35, segLen),
        isBridge ? bridgeDeckMat : roadMat
      );
      segMesh.position.set(mx, baseY, mz);
      segMesh.rotation.y = angle;
      group.add(segMesh);

      // Center yellow dashed marking
      if (i % 2 === 0) {
        const dash = new THREE.Mesh(
          new THREE.PlaneGeometry(0.45, segLen * 0.65),
          lineMat
        );
        dash.rotation.x = -Math.PI / 2;
        dash.rotation.z = -angle;
        dash.position.set(mx, baseY + (isBridge ? 0.48 : 0.22), mz);
        group.add(dash);
      }

      // Bridge railings & pillars
      if (isBridge) {
        bridgeBoxes.push({ x: mx, z: mz, halfW: conn.width * 0.55, halfL: segLen * 0.6, y: baseY + 0.45 });
        const perpX = Math.cos(angle) * (conn.width * 0.48);
        const perpZ = -Math.sin(angle) * (conn.width * 0.48);

        const railL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, segLen), railMat);
        railL.position.set(mx - perpX, baseY + 0.9, mz - perpZ);
        railL.rotation.y = angle;
        group.add(railL);

        const railR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, segLen), railMat);
        railR.position.set(mx + perpX, baseY + 0.9, mz + perpZ);
        railR.rotation.y = angle;
        group.add(railR);

        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 6.5, 8), railMat);
        pillar.position.set(mx, baseY - 3.2, mz);
        group.add(pillar);
      }
    }

    // Add a Malayalam highway signboard near midpoint
    const midX = d1.x + dx * 0.5 + (dz / totalDist) * (conn.width * 0.72);
    const midZ = d1.z + dz * 0.5 - (dx / totalDist) * (conn.width * 0.72);
    const midY = Math.max(1, getTerrainHeight(midX, midZ));

    const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.4, 6), poleMat);
    signPole.position.set(midX, midY + 2.2, midZ);
    group.add(signPole);

    const tex = createMalayalamSignTexture(conn.nameMl, conn.nameEn, '#0d47a1');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 1.75, 0.18),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    signBoard.position.set(midX, midY + 4.1, midZ);
    signBoard.rotation.y = angle;
    group.add(signBoard);
  }

  // District Town Plazas & Malayalam Welcome Boards
  for (const d of KERALA_DISTRICTS) {
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 28, 0.4, 24),
      roadMat
    );
    plaza.position.set(d.x, d.elevation + 0.25, d.z);
    group.add(plaza);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(24, 25.2, 24),
      edgeMat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(d.x, d.elevation + 0.48, d.z);
    group.add(ring);

    // Malayalam District Welcome Signboard
    const tex = createMalayalamSignTexture(
      `${d.nameMl} • സ്വാഗതം`,
      `${d.nameEn.toUpperCase()} (${d.number}/14)`,
      '#1b5e20'
    );
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 6.2, 6), poleMat);
    postL.position.set(d.x - 16, d.elevation + 3.1, d.z - 22);
    group.add(postL);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 2.6, 0.22),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    board.position.set(d.x - 16, d.elevation + 5.6, d.z - 22);
    group.add(board);
  }

  scene.add(group);

  return {
    group,
    roadSegments,
    getSurfaceHeight(x, z) {
      for (const b of bridgeBoxes) {
        if (Math.abs(x - b.x) < b.halfW + 6 && Math.abs(z - b.z) < b.halfL + 6) {
          return b.y;
        }
      }
      return getTerrainHeight(x, z);
    }
  };
}
