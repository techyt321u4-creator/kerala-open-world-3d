// Realistic Arcade-Sim Driving Physics for Kerala Open World 3D

export class VehiclePhysics {
  constructor(spec) {
    this.spec = spec;
    this.x = -220;
    this.y = 4;
    this.z = 360;
    this.heading = Math.PI; // Facing North along NH-66 by default
    this.speed = 0; // m/s (1 m/s = 3.6 km/h)
    this.steerAngle = 0;
    this.pitch = 0;
    this.roll = 0;
    this.wheelSpin = 0;
    this.gear = 'N'; // D, R, N
    this.fuel = 100; // 0..100%
  }

  resetAt(x, y, z, heading = Math.PI, resetFuel = false) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.heading = heading;
    this.speed = 0;
    this.steerAngle = 0;
    this.pitch = 0;
    this.roll = 0;
    this.gear = 'N';
    if (resetFuel) this.fuel = 100;
  }

  refuel() {
    this.fuel = 100;
  }

  update(dt, input, getSurfaceHeight, meshRig, time) {
    const safeDt = Math.min(dt, 0.05);
    const maxSpeedMS = this.spec.maxSpeed / 3.6;

    // 1. Throttle, Brake, Reverse & Fuel
    let targetAccel = 0;
    if (input.handbrake) {
      // Strong handbrake deceleration
      const sign = Math.sign(this.speed);
      this.speed -= sign * this.spec.brakeForce * 1.45 * safeDt;
      if (Math.abs(this.speed) < 0.4) this.speed = 0;
    } else {
      if (input.throttle > 0 && this.fuel > 0) {
        const speedRatio = Math.max(0, this.speed / maxSpeedMS);
        const torqueCurve = Math.max(0.15, 1 - speedRatio * 0.82);
        if (input.reverseMode) {
          targetAccel = -this.spec.accel * 0.65;
        } else {
          targetAccel = this.spec.accel * torqueCurve * input.throttle;
        }
        const burnRate = (this.spec.category === 'bus' || this.spec.category === 'truck') ? 0.48 : 0.30;
        this.fuel = Math.max(0, this.fuel - burnRate * input.throttle * safeDt);
      }

      if (input.brake > 0) {
        if (this.speed > 0.5) {
          targetAccel -= this.spec.brakeForce * input.brake;
        } else if (this.fuel > 0) {
          // Hold brake to reverse
          targetAccel -= this.spec.accel * 0.55 * input.brake;
        }
      }

      this.speed += targetAccel * safeDt;

      // Natural rolling resistance + aero drag
      if (input.throttle === 0 && input.brake === 0) {
        const drag = 1.6 + Math.abs(this.speed) * 0.06;
        if (Math.abs(this.speed) <= drag * safeDt) {
          this.speed = 0;
        } else {
          this.speed -= Math.sign(this.speed) * drag * safeDt;
        }
      }
    }

    // Clamp forward & reverse speed
    const maxRev = -maxSpeedMS * 0.35;
    if (this.speed > maxSpeedMS) this.speed = maxSpeedMS;
    if (this.speed < maxRev) this.speed = maxRev;

    // Gear indicator
    if (Math.abs(this.speed) < 0.25 && input.throttle === 0 && input.brake === 0) {
      this.gear = 'N';
    } else if (this.speed < -0.2 || input.reverseMode) {
      this.gear = 'R';
    } else {
      this.gear = 'D';
    }

    // 2. Steering
    const targetSteer = input.steer * 0.58; // ~33 deg max wheel lock
    this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, safeDt * 10);

    const speedFactor = Math.min(1, Math.abs(this.speed) / 6.0);
    const highSpeedDamp = 1 - Math.min(0.45, Math.abs(this.speed) / (maxSpeedMS * 1.4));
    const turnRate =
      this.steerAngle *
      this.spec.turnSpeed *
      speedFactor *
      highSpeedDamp *
      (this.speed >= 0 ? 1 : -1) *
      (input.handbrake ? 1.35 : 1.0);

    this.heading += turnRate * safeDt;

    // 3. Position integration
    const vx = Math.sin(this.heading) * this.speed;
    const vz = Math.cos(this.heading) * this.speed;
    let nextX = this.x + vx * safeDt;
    let nextZ = this.z + vz * safeDt;

    // Keep inside Kerala world bounds & out of deep Arabian Sea
    nextX = Math.max(-445, Math.min(1550, nextX));
    nextZ = Math.max(-1580, Math.min(1580, nextZ));

    this.x = nextX;
    this.z = nextZ;

    // 4. Terrain / Bridge Surface Height
    const groundY = getSurfaceHeight(this.x, this.z);
    this.y += (groundY - this.y) * Math.min(1, safeDt * 14);

    // 5. Suspension Pitch & Roll
    const targetPitch = -targetAccel * 0.0022;
    const targetRoll = turnRate * Math.min(1, Math.abs(this.speed) / 14) * 0.06;
    this.pitch += (targetPitch - this.pitch) * Math.min(1, safeDt * 8);
    this.roll += (targetRoll - this.roll) * Math.min(1, safeDt * 8);

    // 6. Apply to 3D Mesh Rig
    if (meshRig) {
      meshRig.root.position.set(this.x, this.y, this.z);
      meshRig.root.rotation.y = this.heading;
      meshRig.bodyGroup.rotation.x = this.pitch;
      meshRig.bodyGroup.rotation.z = this.roll;

      // Wheel spin & steering
      this.wheelSpin += (this.speed * safeDt) / Math.max(0.2, this.spec.wheelRadius);
      for (const w of meshRig.wheels) {
        w.rotation.x = this.wheelSpin;
      }
      for (const fw of meshRig.frontWheels) {
        fw.rotation.y = this.steerAngle * 0.85;
      }
      if (meshRig.steeringWheel) {
        meshRig.steeringWheel.rotation.z = -this.steerAngle * 3.2;
      }

      // Headlights, Brake Lights, Indicators & Emergency Siren
      if (meshRig.headlightSpot) {
        meshRig.headlightSpot.intensity = input.headlights ? 3.8 : 0;
        meshRig.headMat.color.setHex(input.headlights ? 0xffffff : 0x999977);
      }
      meshRig.brakeMat.color.setHex(input.brake > 0 || input.handbrake ? 0xff1744 : 0x550000);

      const blink = Math.floor(time * 2.8) % 2 === 0;
      meshRig.indLMat.color.setHex(input.leftInd && blink ? 0xffab00 : 0x442800);
      meshRig.indRMat.color.setHex(input.rightInd && blink ? 0xffab00 : 0x442800);

      if (meshRig.sirenLeft && meshRig.sirenRight) {
        const sirenOn = input.siren;
        const phase = Math.floor(time * 7) % 2 === 0;
        meshRig.sirenLeft.material.color.setHex(sirenOn && phase ? 0xff1744 : 0x550011);
        meshRig.sirenRight.material.color.setHex(sirenOn && !phase ? 0x2979ff : 0x001155);
      }
    }
  }

  getSpeedKmh() {
    return Math.round(Math.abs(this.speed) * 3.6);
  }
}
