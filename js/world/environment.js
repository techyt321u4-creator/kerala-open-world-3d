import * as THREE from '../../lib/three.module.min.js';
import { KERALA_DISTRICTS, getTerrainHeight } from '../data/keralaMapData.js';

export function buildEnvironment(scene, quality = 'medium') {
  const group = new THREE.Group();
  const streetLampGlows = [];

  // Deterministic pseudo-random helper
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 1. Instanced Coconut Palm Trees (Kerala's signature landscape!)
  const palmCount = quality === 'high' ? 650 : quality === 'medium' ? 420 : 220;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 9.5, 6);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6d4c41 });
  const crownGeo = new THREE.ConeGeometry(3.2, 2.2, 7);
  const crownMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });

  const palmTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmCount);
  const palmCrowns = new THREE.InstancedMesh(crownGeo, crownMat, palmCount);
  const dummy = new THREE.Object3D();

  let placedPalms = 0;
  for (let i = 0; i < palmCount * 2 && placedPalms < palmCount; i++) {
    const x = -410 + rand() * 880;
    const z = -1450 + rand() * 2900;
    const y = getTerrainHeight(x, z);
    if (y < 0.3) continue;

    // Avoid spawning right on district plaza centers
    let nearPlaza = false;
    for (const d of KERALA_DISTRICTS) {
      if (Math.hypot(x - d.x, z - d.z) < 34) {
        nearPlaza = true;
        break;
      }
    }
    if (nearPlaza) continue;

    const scale = 0.8 + rand() * 0.55;
    dummy.position.set(x, y + 4.7 * scale, z);
    dummy.rotation.set((rand() - 0.5) * 0.14, rand() * Math.PI * 2, (rand() - 0.5) * 0.14);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    palmTrunks.setMatrixAt(placedPalms, dummy.matrix);

    dummy.position.set(x, y + 9.6 * scale, z);
    dummy.scale.set(scale * 1.15, scale, scale * 1.15);
    dummy.updateMatrix();
    palmCrowns.setMatrixAt(placedPalms, dummy.matrix);

    placedPalms++;
  }
  palmTrunks.count = placedPalms;
  palmCrowns.count = placedPalms;
  group.add(palmTrunks, palmCrowns);

  // 2. Instanced Western Ghats Forest & Rubber Trees
  const forestCount = quality === 'high' ? 500 : quality === 'medium' ? 320 : 160;
  const fTrunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 5.5, 5);
  const fLeafGeo = new THREE.DodecahedronGeometry(3.2, 0);
  const fLeafMat = new THREE.MeshLambertMaterial({ color: 0x1b5e20 });

  const forestTrunks = new THREE.InstancedMesh(fTrunkGeo, trunkMat, forestCount);
  const forestLeaves = new THREE.InstancedMesh(fLeafGeo, fLeafMat, forestCount);

  let placedForest = 0;
  for (let i = 0; i < forestCount * 2 && placedForest < forestCount; i++) {
    const x = 60 + rand() * 780;
    const z = -1400 + rand() * 2800;
    const y = getTerrainHeight(x, z);
    if (y < 2.0) continue;

    let nearPlaza = false;
    for (const d of KERALA_DISTRICTS) {
      if (Math.hypot(x - d.x, z - d.z) < 38) {
        nearPlaza = true;
        break;
      }
    }
    if (nearPlaza) continue;

    const s = 0.85 + rand() * 0.7;
    dummy.position.set(x, y + 2.7 * s, z);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    forestTrunks.setMatrixAt(placedForest, dummy.matrix);

    dummy.position.set(x, y + 6.4 * s, z);
    dummy.scale.set(s * 1.1, s * 1.2, s * 1.1);
    dummy.updateMatrix();
    forestLeaves.setMatrixAt(placedForest, dummy.matrix);

    placedForest++;
  }
  forestTrunks.count = placedForest;
  forestLeaves.count = placedForest;
  group.add(forestTrunks, forestLeaves);

  // 3. District Towns: Kerala Sloped-Roof Houses, Shops, Bus Stands & Landmarks
  const wallMatWhite = new THREE.MeshLambertMaterial({ color: 0xf5f5f0 });
  const wallMatCream = new THREE.MeshLambertMaterial({ color: 0xffe0b2 });
  const roofMatTile = new THREE.MeshLambertMaterial({ color: 0xb71c1c }); // Classic Kerala terracotta roof
  const glassMat = new THREE.MeshLambertMaterial({ color: 0x4fc3f7 });
  const fortMat = new THREE.MeshLambertMaterial({ color: 0x8d6e63 });
  const lampPostMat = new THREE.MeshLambertMaterial({ color: 0x37474f });

  for (const d of KERALA_DISTRICTS) {
    // 6-8 town buildings around each district plaza
    const bCount = quality === 'low' ? 5 : 8;
    for (let i = 0; i < bCount; i++) {
      const ang = (i / bCount) * Math.PI * 2 + 0.3;
      const dist = 38 + (i % 2) * 16;
      const bx = d.x + Math.cos(ang) * dist;
      const bz = d.z + Math.sin(ang) * dist;
      const by = getTerrainHeight(bx, bz);

      const isTall = d.type === 'metro_city' || d.type === 'beach_city';
      const w = 7 + (i % 3) * 2.5;
      const h = isTall && i % 2 === 0 ? 14 + (i % 3) * 4 : 5.5 + (i % 2) * 2;
      const l = 7 + ((i + 1) % 3) * 2;

      const bldg = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, l),
        i % 2 === 0 ? wallMatWhite : wallMatCream
      );
      bldg.position.set(bx, by + h * 0.5, bz);
      bldg.rotation.y = ang;
      group.add(bldg);

      // Sloped Kerala terracotta roof for traditional buildings
      if (h < 10) {
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(Math.max(w, l) * 0.78, 2.8, 4),
          roofMatTile
        );
        roof.position.set(bx, by + h + 1.35, bz);
        roof.rotation.y = ang + Math.PI / 4;
        group.add(roof);
      }
    }

    // Street lights around the district plaza
    for (let s = 0; s < 4; s++) {
      const ang = (s / 4) * Math.PI * 2;
      const lx = d.x + Math.cos(ang) * 27;
      const lz = d.z + Math.sin(ang) * 27;
      const ly = d.elevation;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6, 6), lampPostMat);
      pole.position.set(lx, ly + 3, lz);
      group.add(pole);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffecb3 })
      );
      bulb.position.set(lx, ly + 6.1, lz);
      group.add(bulb);
      streetLampGlows.push(bulb);
    }

    // Kerala Bus Stop Waiting Shelter at every district
    const bs = new THREE.Group();
    const bsRoof = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.25, 2.8), new THREE.MeshLambertMaterial({ color: 0x0277bd }));
    bsRoof.position.y = 3.1;
    const bsBack = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.8, 0.2), wallMatWhite);
    bsBack.position.set(0, 1.4, -1.2);
    const bsBench = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.45, 0.7), new THREE.MeshLambertMaterial({ color: 0x8d6e63 }));
    bsBench.position.set(0, 0.55, -0.6);
    const bsSign = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 0.12), new THREE.MeshBasicMaterial({ color: 0xffd600 }));
    bsSign.position.set(3.4, 2.8, 0);
    bs.add(bsRoof, bsBack, bsBench, bsSign);
    bs.position.set(d.x + 15, d.elevation, d.z + 10);
    group.add(bs);

    // Village / Town School Building
    const school = new THREE.Group();
    const schBody = new THREE.Mesh(new THREE.BoxGeometry(13, 4.4, 7), new THREE.MeshLambertMaterial({ color: 0xfff3e0 }));
    schBody.position.y = 2.2;
    const schRoof = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.5, 7.8), roofMatTile);
    schRoof.position.y = 4.65;
    school.add(schBody, schRoof);
    school.position.set(d.x - 24, d.elevation, d.z - 22);
    group.add(school);

    // Railway Crossing (Level Crossing) near major rail corridor towns
    if (d.type === 'metro_city' || d.type === 'fort_paddy' || d.type === 'backwater') {
      const rx = d.x + 28;
      const rz = d.z - 34;
      const ry = getTerrainHeight(rx, rz);
      const railMat = new THREE.MeshLambertMaterial({ color: 0x455a64 });
      const tieMat = new THREE.MeshLambertMaterial({ color: 0x5d4037 });
      for (const roff of [-0.8, 0.8]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 34), railMat);
        rail.position.set(rx + roff, ry + 0.08, rz);
        group.add(rail);
      }
      for (let t = -15; t <= 15; t += 2) {
        const tie = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.35), tieMat);
        tie.position.set(rx, ry + 0.05, rz + t);
        group.add(tie);
      }
      const gatePost = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 0.3), new THREE.MeshLambertMaterial({ color: 0xd32f2f }));
      gatePost.position.set(rx - 2.4, ry + 1.1, rz);
      const gateArm = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: 0xffeb3b }));
      gateArm.position.set(rx, ry + 1.6, rz);
      gateArm.rotation.z = 0.35; // Open barrier
      group.add(gatePost, gateArm);
    }

    // Iconic District-Specific Landmarks
    if (d.type === 'lighthouse') {
      // Thangassery Lighthouse (Kollam)
      const lh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 2.8, 26, 12),
        new THREE.MeshLambertMaterial({ color: 0xd32f2f })
      );
      lh.position.set(d.x - 45, d.elevation + 13, d.z);
      group.add(lh);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff176 })
      );
      beacon.position.set(d.x - 45, d.elevation + 27, d.z);
      group.add(beacon);
      streetLampGlows.push(beacon);
    } else if (d.type === 'backwater') {
      // Alappuzha Kettuvallam Houseboats
      for (let hb = 0; hb < 2; hb++) {
        const boat = new THREE.Group();
        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(4.5, 1.4, 14),
          new THREE.MeshLambertMaterial({ color: 0x5d4037 })
        );
        const canopy = new THREE.Mesh(
          new THREE.CylinderGeometry(2.1, 2.1, 10, 8, 1, false, 0, Math.PI),
          new THREE.MeshLambertMaterial({ color: 0xd7ccc8 })
        );
        canopy.rotation.z = Math.PI / 2;
        canopy.rotation.y = Math.PI / 2;
        canopy.position.y = 1.2;
        boat.add(hull, canopy);
        boat.position.set(-345 + hb * 25, 0.8, 710 + hb * 55);
        group.add(boat);
      }
    } else if (d.type === 'dam_hills') {
      // Idukki Arch Dam / Banasura Dam Wall
      const dam = new THREE.Mesh(
        new THREE.BoxGeometry(46, 22, 7),
        new THREE.MeshLambertMaterial({ color: 0x90a4ae })
      );
      dam.position.set(d.x + 48, d.elevation + 10, d.z - 28);
      dam.rotation.y = 0.4;
      group.add(dam);
    } else if (d.type === 'fort_beach' || d.type === 'fort_paddy') {
      // Bekal / Palakkad / St. Angelo Fort Bastion
      const fort = new THREE.Mesh(new THREE.CylinderGeometry(12, 14, 9, 12), fortMat);
      fort.position.set(d.x - 42, d.elevation + 4.5, d.z + 24);
      group.add(fort);
    } else if (d.type === 'metro_city') {
      // Kochi Metro Elevated Viaduct Pillars
      for (let m = -2; m <= 2; m++) {
        const pillar = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 8, 2.2),
          new THREE.MeshLambertMaterial({ color: 0xb0bec5 })
        );
        pillar.position.set(d.x + 32, d.elevation + 4, d.z + m * 22);
        group.add(pillar);
      }
      const track = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 1.4, 96),
        new THREE.MeshLambertMaterial({ color: 0x78909c })
      );
      track.position.set(d.x + 32, d.elevation + 8.5, d.z);
      group.add(track);
    }
  }

  scene.add(group);

  return {
    group,
    setNightMode(isNight) {
      for (const b of streetLampGlows) {
        b.material.color.setHex(isNight ? 0xffe082 : 0xfff8e1);
      }
    }
  };
}
