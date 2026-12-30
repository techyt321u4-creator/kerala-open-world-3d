import * as THREE from '../../lib/three.module.min.js';
import {
  WORLD_SIZE,
  KERALA_RIVERS,
  KERALA_WATERFALLS,
  getTerrainHeight
} from '../data/keralaMapData.js';

export function buildTerrain(scene, quality = 'medium') {
  const group = new THREE.Group();
  const segs = quality === 'high' ? 160 : quality === 'medium' ? 120 : 80;

  const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    if (x < -470) {
      // Deep seabed
      c.setHex(0x0b4f6c);
    } else if (x < -390) {
      // Kerala golden sandy beach (Kovalam, Cherai, Kozhikode, Muzhappilangad)
      c.setHex(0xe6c88a);
    } else if (y < 0) {
      // Riverbed
      c.setHex(0x3a6073);
    } else if (x > 220 && z < 0) {
      // Palakkad & Wayanad paddy / tea hills
      c.setHex(y > 20 ? 0x1b5e20 : 0x558b2f);
    } else if (x > 160) {
      // Idukki / Western Ghats lush green hills
      c.setHex(y > 22 ? 0x1e6b34 : 0x2e7d32);
    } else if (x < -210 && z > 600 && z < 880) {
      // Alappuzha lush backwater greenery
      c.setHex(0x388e3c);
    } else {
      // Classic Kerala midland coconut & rubber greenery
      const shade = 0.9 + Math.sin(x * 0.02 + z * 0.02) * 0.08;
      c.setRGB(0.2 * shade, 0.52 * shade, 0.22 * shade);
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrainMat = new THREE.MeshLambertMaterial({
    vertexColors: true
  });
  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = quality !== 'low';
  group.add(terrainMesh);

  // Arabian Sea Plane (West Coast)
  const seaGeo = new THREE.PlaneGeometry(1400, WORLD_SIZE + 400);
  seaGeo.rotateX(-Math.PI / 2);
  const seaMat = new THREE.MeshPhongMaterial({
    color: 0x0277bd,
    shininess: 85,
    specular: 0x81d4fa,
    transparent: true,
    opacity: 0.92
  });
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.set(-1160, -0.4, 0);
  group.add(seaMesh);

  // Backwater Lagoon around Alappuzha (Vembanad)
  const lakeGeo = new THREE.CircleGeometry(130, 24);
  lakeGeo.rotateX(-Math.PI / 2);
  const lakeMat = new THREE.MeshPhongMaterial({
    color: 0x00838f,
    shininess: 70,
    transparent: true,
    opacity: 0.9
  });
  const vembanad = new THREE.Mesh(lakeGeo, lakeMat);
  vembanad.position.set(-340, 0.15, 740);
  vembanad.scale.set(0.85, 1, 1.5);
  group.add(vembanad);

  // Rivers (East to West)
  const riverMat = new THREE.MeshPhongMaterial({
    color: 0x0097a7,
    shininess: 60,
    transparent: true,
    opacity: 0.88
  });
  for (const r of KERALA_RIVERS) {
    const rGeo = new THREE.PlaneGeometry(2100, r.width);
    rGeo.rotateX(-Math.PI / 2);
    const rMesh = new THREE.Mesh(rGeo, riverMat);
    rMesh.position.set(550, -0.2, r.z);
    group.add(rMesh);
  }

  // Waterfalls (Athirappilly, Cheeyappara, Soochipara)
  const waterfallParticles = [];
  const cliffMat = new THREE.MeshLambertMaterial({ color: 0x4e4e4a });
  const foamMat = new THREE.MeshBasicMaterial({
    color: 0xe0f7fa,
    transparent: true,
    opacity: 0.78
  });

  for (const wf of KERALA_WATERFALLS) {
    const baseH = getTerrainHeight(wf.x, wf.z);
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(28, wf.height, 18), cliffMat);
    cliff.position.set(wf.x + 8, baseH + wf.height * 0.4, wf.z);
    group.add(cliff);

    const stream = new THREE.Mesh(
      new THREE.PlaneGeometry(14, wf.height),
      foamMat
    );
    stream.position.set(wf.x - 6.2, baseH + wf.height * 0.45, wf.z);
    stream.rotation.y = -Math.PI / 2;
    group.add(stream);

    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(22, 16),
      riverMat
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(wf.x - 16, baseH + 0.25, wf.z);
    group.add(pool);

    waterfallParticles.push(stream);
  }

  scene.add(group);

  return {
    group,
    update(time) {
      // Subtle sea & waterfall shimmer
      seaMesh.position.y = -0.4 + Math.sin(time * 1.4) * 0.12;
      for (const s of waterfallParticles) {
        s.material.opacity = 0.65 + Math.sin(time * 7) * 0.15;
      }
    }
  };
}
