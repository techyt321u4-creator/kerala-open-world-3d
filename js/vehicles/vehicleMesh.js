import * as THREE from '../../lib/three.module.min.js';

function createDestinationBoardTexture(text, bg = '#111111', fg = '#ffd54f') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = fg;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 40);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function buildVehicleMesh(spec, isPlayer = true) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group(); // Suspended body for pitch/roll
  root.add(bodyGroup);

  const primaryMat = new THREE.MeshLambertMaterial({ color: spec.primaryColor });
  const secondaryMat = new THREE.MeshLambertMaterial({ color: spec.secondaryColor });
  const accentMat = new THREE.MeshLambertMaterial({ color: spec.accentColor });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e242b });
  const glassMat = new THREE.MeshPhongMaterial({
    color: 0x81d4fa,
    transparent: true,
    opacity: 0.42,
    shininess: 90
  });
  const mirrorMat = new THREE.MeshPhongMaterial({
    color: 0xb0bec5,
    shininess: 120,
    specular: 0xffffff
  });

  const W = spec.width;
  const H = spec.height;
  const L = spec.length;
  const r = spec.wheelRadius;

  const wheels = [];
  const frontWheels = [];

  const makeWheel = (radius, width = 0.32) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 16),
      darkMat
    );
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 10),
      new THREE.MeshLambertMaterial({ color: 0xcfd8dc })
    );
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    return wg;
  };

  // Wheels placement by category
  if (spec.category === 'bike') {
    const wf = makeWheel(r, 0.14);
    wf.position.set(0, r, L * 0.38);
    const wr = makeWheel(r, 0.16);
    wr.position.set(0, r, -L * 0.38);
    root.add(wf, wr);
    wheels.push(wf, wr);
    frontWheels.push(wf);
  } else if (spec.category === 'auto') {
    const wf = makeWheel(r, 0.16);
    wf.position.set(0, r, L * 0.38);
    const wrL = makeWheel(r, 0.18);
    wrL.position.set(-W * 0.44, r, -L * 0.34);
    const wrR = makeWheel(r, 0.18);
    wrR.position.set(W * 0.44, r, -L * 0.34);
    root.add(wf, wrL, wrR);
    wheels.push(wf, wrL, wrR);
    frontWheels.push(wf);
  } else if (spec.category === 'tractor') {
    const wfL = makeWheel(r * 0.62, 0.24);
    wfL.position.set(-W * 0.42, r * 0.62, L * 0.36);
    const wfR = makeWheel(r * 0.62, 0.24);
    wfR.position.set(W * 0.42, r * 0.62, L * 0.36);
    const wrL = makeWheel(r, 0.42);
    wrL.position.set(-W * 0.44, r, -L * 0.3);
    const wrR = makeWheel(r, 0.42);
    wrR.position.set(W * 0.44, r, -L * 0.3);
    root.add(wfL, wfR, wrL, wrR);
    wheels.push(wfL, wfR, wrL, wrR);
    frontWheels.push(wfL, wfR);
  } else {
    const zFront = L * 0.32;
    const zRear = -L * 0.32;
    const xOff = W * 0.46;
    const wfL = makeWheel(r, 0.3);
    wfL.position.set(-xOff, r, zFront);
    const wfR = makeWheel(r, 0.3);
    wfR.position.set(xOff, r, zFront);
    const wrL = makeWheel(r, 0.32);
    wrL.position.set(-xOff, r, zRear);
    const wrR = makeWheel(r, 0.32);
    wrR.position.set(xOff, r, zRear);
    root.add(wfL, wfR, wrL, wrR);
    wheels.push(wfL, wfR, wrL, wrR);
    frontWheels.push(wfL, wfR);
  }

  // Body Geometry by Vehicle Category
  if (spec.category === 'bus') {
    // Lower skirt & upper body
    const lower = new THREE.Mesh(new THREE.BoxGeometry(W, H * 0.45, L), primaryMat);
    lower.position.y = r * 0.8 + H * 0.22;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(W * 0.98, H * 0.42, L * 0.98), secondaryMat);
    upper.position.y = r * 0.8 + H * 0.66;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(W * 0.94, 0.14, L * 0.95), accentMat);
    roof.position.y = r * 0.8 + H * 0.88;

    // Front Windshield
    const wind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.88, H * 0.34, 0.08), glassMat);
    wind.position.set(0, r * 0.8 + H * 0.66, L * 0.495);

    // Side windows strip
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, H * 0.28, L * 0.82), glassMat);
    sideGlass.position.set(0, r * 0.8 + H * 0.66, -0.1);

    // Destination board
    const boardTex = createDestinationBoardTexture(spec.brandText);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 0.68, 0.36),
      new THREE.MeshBasicMaterial({ map: boardTex })
    );
    board.position.set(0, r * 0.8 + H * 0.83, L * 0.498);

    bodyGroup.add(lower, upper, roof, wind, sideGlass, board);
  } else if (spec.category === 'bike') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, L * 0.65), primaryMat);
    frame.position.set(0, r + 0.3, 0);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.55), accentMat);
    tank.position.set(0, r + 0.56, 0.22);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.65), darkMat);
    seat.position.set(0, r + 0.52, -0.25);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), secondaryMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, r + 0.75, 0.48);
    // Rider
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 0.26), secondaryMat);
    torso.position.set(0, r + 0.92, -0.12);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), accentMat);
    helmet.position.set(0, r + 1.32, -0.05);
    bodyGroup.add(frame, tank, seat, handle, torso, helmet);
  } else if (spec.category === 'auto') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(W, 0.65, L * 0.88), primaryMat);
    base.position.set(0, r + 0.36, -0.08);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(W * 0.95, 0.78, L * 0.78), secondaryMat);
    canopy.position.set(0, r + 1.08, -0.18);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, 0.5, 0.06), glassMat);
    wind.position.set(0, r + 0.96, L * 0.26);
    bodyGroup.add(base, canopy, wind);
  } else if (spec.category === 'tractor') {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(W * 0.52, 0.75, L * 0.55), primaryMat);
    hood.position.set(0, r * 0.85 + 0.38, L * 0.16);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, 1.05, L * 0.36), secondaryMat);
    cabin.position.set(0, r * 0.85 + 0.65, -L * 0.28);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 6), darkMat);
    exhaust.position.set(0.32, r * 0.85 + 1.1, L * 0.25);
    bodyGroup.add(hood, cabin, exhaust);
  } else if (spec.category === 'truck' || spec.id === 'fire_engine') {
    // Cabin + Cargo/Tanker/Ladder
    const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, H * 0.62, L * 0.3), primaryMat);
    cab.position.set(0, r + H * 0.32, L * 0.33);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, H * 0.28, 0.08), glassMat);
    wind.position.set(0, r + H * 0.44, L * 0.485);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(W, H * 0.58, L * 0.64), secondaryMat);
    bed.position.set(0, r + H * 0.32, -L * 0.18);
    bodyGroup.add(cab, wind, bed);

    if (spec.id === 'fire_engine') {
      const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, L * 0.62), accentMat);
      ladder.position.set(0, r + H * 0.66, -L * 0.16);
      bodyGroup.add(ladder);
    }
  } else if (spec.category === 'pickup') {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.95, H * 0.52, L * 0.46), primaryMat);
    cab.position.set(0, r + H * 0.36, L * 0.18);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, H * 0.26, 0.08), glassMat);
    wind.position.set(0, r + H * 0.45, L * 0.415);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, H * 0.28, L * 0.46), secondaryMat);
    bed.position.set(0, r + H * 0.22, -L * 0.26);
    bodyGroup.add(cab, wind, bed);
  } else {
    // Car / SUV / Jeep / Ambulance / Police
    const lower = new THREE.Mesh(new THREE.BoxGeometry(W, H * 0.42, L), primaryMat);
    lower.position.set(0, r + H * 0.24, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, H * 0.38, L * 0.62), secondaryMat);
    cabin.position.set(0, r + H * 0.62, -L * 0.08);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, H * 0.3, 0.08), glassMat);
    wind.position.set(0, r + H * 0.6, L * 0.235);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.16, L * 0.98), accentMat);
    stripe.position.set(0, r + H * 0.28, 0);
    bodyGroup.add(lower, cabin, wind, stripe);
  }

  // Interior Dashboard & Rotating Steering Wheel + Rear/Side Mirrors (for 1st Person Cockpit!)
  const steeringWheel = new THREE.Group();
  if (isPlayer && spec.category !== 'bike') {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.32, 0.45), darkMat);
    dash.position.set(0, spec.cockpitHeight - 0.35, spec.cockpitZ + 0.45);
    bodyGroup.add(dash);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.028, 8, 16),
      new THREE.MeshLambertMaterial({ color: 0x111111 })
    );
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), darkMat);
    steeringWheel.add(rim, spoke);
    // Right-hand drive (Indian standard!)
    steeringWheel.position.set(W * 0.24, spec.cockpitHeight - 0.16, spec.cockpitZ + 0.28);
    steeringWheel.rotation.x = -0.35;
    bodyGroup.add(steeringWheel);

    // Side Mirrors (Left & Right)
    const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.08), mirrorMat);
    mirrorL.position.set(-W * 0.56, spec.cockpitHeight - 0.05, spec.cockpitZ + 0.45);
    const mirrorR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.08), mirrorMat);
    mirrorR.position.set(W * 0.56, spec.cockpitHeight - 0.05, spec.cockpitZ + 0.45);
    bodyGroup.add(mirrorL, mirrorR);
  }

  // Headlights, Brake Lights & Indicators
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff9c4 });
  const brakeMat = new THREE.MeshBasicMaterial({ color: 0x660000 });
  const indLMat = new THREE.MeshBasicMaterial({ color: 0x553300 });
  const indRMat = new THREE.MeshBasicMaterial({ color: 0x553300 });

  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), headMat);
  hlL.position.set(-W * 0.34, r + 0.42, L * 0.502);
  const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), headMat);
  hlR.position.set(W * 0.34, r + 0.42, L * 0.502);

  const blL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), brakeMat);
  blL.position.set(-W * 0.34, r + 0.46, -L * 0.502);
  const blR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), brakeMat);
  blR.position.set(W * 0.34, r + 0.46, -L * 0.502);

  const ilF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.06), indLMat);
  ilF.position.set(-W * 0.44, r + 0.42, L * 0.504);
  const irF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.06), indRMat);
  irF.position.set(W * 0.44, r + 0.42, L * 0.504);

  bodyGroup.add(hlL, hlR, blL, blR, ilF, irF);

  // Real SpotLight for Player Headlights
  let headlightSpot = null;
  if (isPlayer) {
    headlightSpot = new THREE.SpotLight(0xfffde7, 0, 90, Math.PI / 4.2, 0.45, 1.2);
    headlightSpot.position.set(0, r + 0.7, L * 0.48);
    const target = new THREE.Object3D();
    target.position.set(0, 0, L * 0.5 + 24);
    bodyGroup.add(target);
    headlightSpot.target = target;
    bodyGroup.add(headlightSpot);
  }

  // Emergency Lightbar (Ambulance, Fire Engine, Police)
  let sirenLeft = null;
  let sirenRight = null;
  if (spec.hasSiren) {
    sirenLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.16, 0.24),
      new THREE.MeshBasicMaterial({ color: 0xff1744 })
    );
    sirenLeft.position.set(-0.24, r + H * 0.85, L * 0.12);
    sirenRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.16, 0.24),
      new THREE.MeshBasicMaterial({ color: 0x2979ff })
    );
    sirenRight.position.set(0.24, r + H * 0.85, L * 0.12);
    bodyGroup.add(sirenLeft, sirenRight);
  }

  return {
    root,
    bodyGroup,
    wheels,
    frontWheels,
    steeringWheel,
    headMat,
    brakeMat,
    indLMat,
    indRMat,
    headlightSpot,
    sirenLeft,
    sirenRight
  };
}
