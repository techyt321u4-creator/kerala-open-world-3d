import * as THREE from '../../lib/three.module.min.js';

export class WeatherSystem {
  constructor(scene, quality = 'medium') {
    this.scene = scene;
    this.weatherMode = 'sunny'; // 'sunny' | 'rain' | 'fog'
    this.timeMode = 'auto'; // 'auto' | 'day' | 'night'
    this.timeOfDay = 0.35; // 0..1 (0.25=sunrise, 0.5=noon, 0.75=sunset, 0.0/1.0=midnight)

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xdff4ff, 0x2e5c2e, 0.85);
    scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e0, 1.15);
    this.sunLight.position.set(180, 260, 140);
    scene.add(this.sunLight);

    // Fog
    this.fog = new THREE.FogExp2(0x87ceeb, 0.0012);
    scene.fog = this.fog;

    // Rain Particles
    const rainCount = quality === 'high' ? 1200 : quality === 'medium' ? 750 : 400;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 90;
      rainPos[i * 3 + 1] = Math.random() * 45;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xb3e5fc,
      size: 0.45,
      transparent: true,
      opacity: 0.75
    });
    this.rainSystem = new THREE.Points(rainGeo, rainMat);
    this.rainSystem.visible = false;
    scene.add(this.rainSystem);

    this.isNight = false;
  }

  setWeather(mode) {
    this.weatherMode = mode;
    this.rainSystem.visible = mode === 'rain';
  }

  setTimeMode(mode) {
    this.timeMode = mode;
    if (mode === 'day') this.timeOfDay = 0.45;
    if (mode === 'night') this.timeOfDay = 0.02;
  }

  update(dt, playerX, playerY, playerZ, envSystem) {
    if (this.timeMode === 'auto') {
      this.timeOfDay = (this.timeOfDay + dt * 0.0045) % 1;
    }

    // Sun angle
    const angle = this.timeOfDay * Math.PI * 2 - Math.PI / 2;
    const sunY = Math.sin(angle);
    this.isNight = sunY < 0.08;

    const dayFactor = Math.max(0, Math.min(1, (sunY + 0.15) / 0.85));

    // Sky & Fog colors
    const daySky = new THREE.Color(
      this.weatherMode === 'rain' ? 0x546e7a : this.weatherMode === 'fog' ? 0xb0bec5 : 0x64b5f6
    );
    const sunsetSky = new THREE.Color(0xff8a65);
    const nightSky = new THREE.Color(0x0a1324);

    let skyColor;
    if (dayFactor > 0.35) {
      skyColor = daySky;
    } else if (dayFactor > 0.08) {
      const t = (dayFactor - 0.08) / 0.27;
      skyColor = sunsetSky.clone().lerp(daySky, t);
    } else {
      const t = dayFactor / 0.08;
      skyColor = nightSky.clone().lerp(sunsetSky, t);
    }

    this.scene.background = skyColor;
    this.fog.color.copy(skyColor);

    if (this.weatherMode === 'fog') {
      this.fog.density = 0.0075;
    } else if (this.weatherMode === 'rain') {
      this.fog.density = 0.0034;
    } else {
      this.fog.density = this.isNight ? 0.0022 : 0.001;
    }

    this.hemiLight.intensity = 0.25 + dayFactor * 0.7;
    this.sunLight.intensity = Math.max(0.08, dayFactor * 1.2);
    this.sunLight.position.set(
      playerX + Math.cos(angle) * 180,
      Math.max(25, sunY * 240),
      playerZ + 120
    );

    if (envSystem) {
      envSystem.setNightMode(this.isNight);
    }

    // Update Rain particles around player
    if (this.rainSystem.visible) {
      this.rainSystem.position.set(playerX, playerY, playerZ);
      const pos = this.rainSystem.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 42;
        if (y < -2) y = 42;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  }
}
