import * as THREE from '../lib/three.module.min.js';
import { KERALA_DISTRICTS, getDistrictById } from './data/keralaMapData.js';
import { VEHICLES_DATA, getVehicleById } from './data/vehiclesData.js';
import { buildTerrain } from './world/terrain.js';
import { buildRoads } from './world/roads.js';
import { buildEnvironment } from './world/environment.js';
import { buildVehicleMesh } from './vehicles/vehicleMesh.js';
import { VehiclePhysics } from './vehicles/vehiclePhysics.js';
import { DriverController } from './vehicles/driverController.js';
import { SoundEngine } from './audio/soundEngine.js';
import { TrafficSystem } from './gameplay/traffic.js';
import { WeatherSystem } from './gameplay/weather.js';
import { MissionSystem } from './gameplay/missions.js';
import { loadSave, writeSave, clearSave } from './gameplay/saveSystem.js';
import { InputController } from './ui/mobileControls.js';
import { HUDController } from './ui/hud.js';
import { MenuController } from './ui/menus.js';
import { t } from './i18n.js';

class KeralaOpenWorldGame {
  constructor() {
    this.saveState = loadSave();
    this.isPlaying = false;
    this.cameraMode = 0; // 0: 3rd person, 1: 1st person cockpit, 2: hood

    this.soundEngine = new SoundEngine();
    this.soundEngine.setEnabled(this.saveState.settings.sound);

    this.hud = new HUDController();
    this.input = new InputController(this.soundEngine, () => this.cycleCamera());
    this.input.setControlMode(this.saveState.settings.controlsType);

    this.menus = new MenuController({
      getState: () => this.saveState,
      onStartGame: () => this.startDriving(),
      onPause: () => {
        this.isPlaying = false;
        this.soundEngine.setEnabled(false);
        writeSave(this.saveState);
      },
      onRestartGame: () => {
        const d = getDistrictById(this.saveState.currentDistrictId) || KERALA_DISTRICTS[6];
        if (this.physics) {
          this.physics.resetAt(d.x, d.elevation + 0.5, d.z + 18, Math.PI, true);
        }
        if (this.missions) this.missions.cancelMission();
        this.startDriving();
        this.hud.showToast('🔄 Trip Restarted!', 2000);
      },
      onStartCuratedMission: missionDef => {
        if (this.missions) {
          const m = this.missions.startCuratedMission(missionDef);
          if (this.physics) {
            this.physics.resetAt(m.fromDist.x, m.fromDist.elevation + 0.5, m.fromDist.z + 18, Math.PI, true);
          }
          this.saveState.currentDistrictId = m.fromDist.id;
          writeSave(this.saveState);
          this.startDriving();
          const title = this.saveState.settings.lang === 'ml' ? missionDef.titleMl : missionDef.titleEn;
          this.hud.showToast(`🎯 ${title}`, 3200);
        }
      },
      onPauseToMenu: () => {
        this.isPlaying = false;
        this.soundEngine.setEnabled(false);
        writeSave(this.saveState);
      },
      onSelectVehicle: id => {
        this.saveState.selectedVehicleId = id;
        this.spawnPlayerVehicle(id, false);
        writeSave(this.saveState);
      },
      onUnlockVehicle: v => {
        if (this.saveState.money >= v.price) {
          this.saveState.money -= v.price;
          this.saveState.unlockedVehicles.push(v.id);
          this.saveState.selectedVehicleId = v.id;
          this.spawnPlayerVehicle(v.id, false);
          writeSave(this.saveState);
          this.menus.applyLanguage(this.saveState);
        } else {
          alert(`₹${v.price} ആവശ്യമാണ് (Need ₹${v.price})`);
        }
      },
      onFastTravel: districtId => {
        const d = getDistrictById(districtId);
        if (d && this.physics) {
          if (this.driver && this.driver.isOnFoot) this.toggleExitEnter(true);
          this.physics.resetAt(d.x, d.elevation + 0.5, d.z + 18, Math.PI);
          this.saveState.currentDistrictId = d.id;
          writeSave(this.saveState);
          this.startDriving();
          const name = this.saveState.settings.lang === 'ml' ? d.nameMl : d.nameEn;
          this.hud.showToast(`${t(this.saveState.settings.lang, 'welcomeDistrict')} ${name}!`);
        }
      },
      onSwitchMapRegion: (districtId, weatherMode) => {
        const d = getDistrictById(districtId);
        if (d && this.physics) {
          if (this.driver && this.driver.isOnFoot) this.toggleExitEnter(true);
          this.physics.resetAt(d.x, d.elevation + 0.5, d.z + 18, Math.PI);
          this.saveState.currentDistrictId = d.id;
          if (weatherMode && this.weather) {
            this.saveState.settings.weather = weatherMode;
            this.weather.setWeather(weatherMode);
          }
          writeSave(this.saveState);
          this.startDriving();
          const name = this.saveState.settings.lang === 'ml' ? d.nameMl : d.nameEn;
          this.hud.showToast(`🗺️ ${name}`, 2500);
        }
      },
      onUpdateSetting: (key, val) => {
        this.saveState.settings[key] = val;
        if (key === 'lang') this.menus.applyLanguage(this.saveState);
        if (key === 'controlsType') this.input.setControlMode(val);
        if (key === 'sound') this.soundEngine.setEnabled(val);
        if (key === 'weather' && this.weather) this.weather.setWeather(val);
        if (key === 'timeMode' && this.weather) this.weather.setTimeMode(val);
        if (key === 'quality' && this.renderer) this._applyQuality(val);
        writeSave(this.saveState);
      },
      onUnlockAll: () => {
        this.saveState.unlockedVehicles = VEHICLES_DATA.map(v => v.id);
        writeSave(this.saveState);
        this.hud.showToast(t(this.saveState.settings.lang, 'allVehiclesUnlocked'));
      },
      onResetSave: () => {
        this.saveState = clearSave();
        this.menus.applyLanguage(this.saveState);
        this.spawnPlayerVehicle(this.saveState.selectedVehicleId, true);
      }
    });

    this._initThree();
    this._bindMissionButton();
    this.menus.applyLanguage(this.saveState);
    this.menus.showScreen('menu');

    this.lastTime = performance.now();
    requestAnimationFrame(now => this._loop(now));
  }

  _initThree() {
    const canvas = document.getElementById('game-canvas');
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.3, 1400);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: this.saveState.settings.quality !== 'low',
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this._applyQuality(this.saveState.settings.quality);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const q = this.saveState.settings.quality;
    this.terrain = buildTerrain(this.scene, q);
    this.roads = buildRoads(this.scene);
    this.env = buildEnvironment(this.scene, q);
    this.weather = new WeatherSystem(this.scene, q);
    this.weather.setWeather(this.saveState.settings.weather);
    this.weather.setTimeMode(this.saveState.settings.timeMode);

    this.traffic = new TrafficSystem(this.scene, this.roads.roadSegments, (x, z) => this.roads.getSurfaceHeight(x, z), q);
    this.missions = new MissionSystem(this.scene);

    this.playerMesh = null;
    this.physics = null;
    this.spawnPlayerVehicle(this.saveState.selectedVehicleId, true);
  }

  _applyQuality(q) {
    const dpr = q === 'high' ? Math.min(window.devicePixelRatio, 2) : q === 'medium' ? Math.min(window.devicePixelRatio, 1.4) : 1;
    this.renderer.setPixelRatio(dpr);
  }

  spawnPlayerVehicle(vehicleId, resetPos = false) {
    const spec = getVehicleById(vehicleId);
    const oldState = this.physics
      ? { x: this.physics.x, y: this.physics.y, z: this.physics.z, heading: this.physics.heading }
      : null;

    if (this.playerMesh) {
      this.scene.remove(this.playerMesh.root);
    }

    this.playerMesh = buildVehicleMesh(spec, true);
    this.scene.add(this.playerMesh.root);
    this.physics = new VehiclePhysics(spec);

    if (resetPos || !oldState) {
      const startDist = getDistrictById(this.saveState.currentDistrictId) || KERALA_DISTRICTS[6];
      this.physics.resetAt(startDist.x, startDist.elevation + 0.5, startDist.z + 18, Math.PI);
    } else {
      this.physics.resetAt(oldState.x, oldState.y, oldState.z, oldState.heading);
    }

    this.soundEngine.setVehicleType(spec.soundType);

    // Show/hide siren button for emergency vehicles
    const sirenBtn = document.getElementById('btn-siren');
    if (sirenBtn) {
      sirenBtn.classList.toggle('hidden', !spec.hasSiren);
    }
  }

  _bindMissionButton() {
    const btn = document.getElementById('btn-mission-action');
    if (btn) {
      btn.addEventListener('click', () => {
        if (this.missions.activeMission) {
          this.missions.cancelMission();
        } else {
          const nearest = this._getNearestDistrict();
          this.missions.startRandomMission(this.physics.spec, nearest);
        }
      });
    }

    const refuelBtn = document.getElementById('btn-refuel');
    if (refuelBtn) {
      refuelBtn.addEventListener('click', () => {
        if (!this.physics) return;
        const cost = this.saveState.money >= 50 ? 50 : 0;
        this.saveState.money -= cost;
        this.physics.refuel();
        writeSave(this.saveState);
        this.hud.showToast(cost > 0 ? '⛽ Refueled! (-₹50)' : '⛽ Emergency Refuel!', 2200);
      });
    }

    const exitBtn = document.getElementById('btn-exit-enter');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => this.toggleExitEnter(false));
    }

    window.addEventListener('keydown', e => {
      if (e.code === 'Escape' && this.isPlaying) {
        this.isPlaying = false;
        this.soundEngine.setEnabled(false);
        writeSave(this.saveState);
        this.menus.showScreen('pause');
      } else if (e.code === 'KeyF' && this.isPlaying) {
        this.toggleExitEnter(false);
      }
    });
  }

  toggleExitEnter(forceEnter = false) {
    if (!this.driver || !this.physics) return;
    const exitBtn = document.getElementById('btn-exit-enter');
    if (forceEnter) {
      this.driver.enterVehicle();
      if (exitBtn) exitBtn.textContent = '🚪 ഇറങ്ങുക';
      return;
    }

    if (!this.driver.isOnFoot) {
      this.driver.exitVehicle(this.physics);
      if (exitBtn) exitBtn.textContent = '🚌 കയറുക';
      this.hud.showToast('🚶 ഇറങ്ങി — നടക്കുക (Walk around)', 2000);
    } else if (this.driver.canEnterVehicle(this.physics)) {
      this.driver.enterVehicle();
      if (exitBtn) exitBtn.textContent = '🚪 ഇറങ്ങുക';
      this.hud.showToast('🚌 വാഹനത്തിൽ കയറി!', 1800);
    } else {
      this.hud.showToast('വാഹനത്തിനടുത്തേക്ക് നടക്കുക (Walk closer to vehicle)', 2200);
    }
  }

  startDriving() {
    this.soundEngine.init();
    this.soundEngine.setEnabled(this.saveState.settings.sound);
    this.isPlaying = true;
    this.menus.showScreen('hud');
  }

  cycleCamera() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    const lang = this.saveState.settings.lang;
    const labels = [t(lang, 'camera3rd'), t(lang, 'camera1st'), t(lang, 'cameraHood')];
    this.hud.showToast(`📷 ${labels[this.cameraMode]}`, 1600);
  }

  _getNearestDistrict(px = this.physics.x, pz = this.physics.z) {
    let best = KERALA_DISTRICTS[0];
    let bestDist = Infinity;
    for (const d of KERALA_DISTRICTS) {
      const dist = Math.hypot(px - d.x, pz - d.z);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return best;
  }

  _updateCamera(dt) {
    if (this.driver && this.driver.isOnFoot) {
      const d = this.driver;
      const targetX = d.x - Math.sin(d.heading) * 4.5;
      const targetZ = d.z - Math.cos(d.heading) * 4.5;
      const targetY = d.y + 2.4;
      this.camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), Math.min(1, dt * 8));
      this.camera.lookAt(d.x + Math.sin(d.heading) * 3, d.y + 1.3, d.z + Math.cos(d.heading) * 3);
      return;
    }

    const p = this.physics;
    const spec = p.spec;

    if (this.cameraMode === 0) {
      // 3rd-Person Chase Camera
      const distBack = spec.length * 1.15 + 5.2;
      const heightUp = spec.height * 0.85 + 2.4;
      const targetX = p.x - Math.sin(p.heading) * distBack;
      const targetZ = p.z - Math.cos(p.heading) * distBack;
      const targetY = p.y + heightUp;

      this.camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), Math.min(1, dt * 7));
      this.camera.lookAt(
        p.x + Math.sin(p.heading) * 6,
        p.y + spec.height * 0.55,
        p.z + Math.cos(p.heading) * 6
      );
    } else if (this.cameraMode === 1) {
      // 1st-Person Cockpit Camera (Right-hand drive)
      const sideOffset = spec.category === 'bike' ? 0 : spec.width * 0.22;
      const cosH = Math.cos(p.heading);
      const sinH = Math.sin(p.heading);

      const camX = p.x + sinH * spec.cockpitZ + cosH * sideOffset;
      const camZ = p.z + cosH * spec.cockpitZ - sinH * sideOffset;
      const camY = p.y + spec.cockpitHeight;

      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(
        camX + sinH * 24,
        camY - 0.5,
        camZ + cosH * 24
      );
    } else {
      // Hood / Bumper Camera
      const frontZ = spec.length * 0.45;
      const camX = p.x + Math.sin(p.heading) * frontZ;
      const camZ = p.z + Math.cos(p.heading) * frontZ;
      const camY = p.y + spec.height * 0.58;
      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(
        camX + Math.sin(p.heading) * 28,
        camY - 0.3,
        camZ + Math.cos(p.heading) * 28
      );
    }
  }

  _loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const timeSec = now / 1000;

    if (this.isPlaying && this.physics) {
      const input = this.input.getInput();
      const onFoot = this.driver && this.driver.isOnFoot;

      if (onFoot) {
        this.driver.update(dt, input, (x, z) => this.roads.getSurfaceHeight(x, z));
        this.soundEngine.update(0, this.physics.spec.maxSpeed, false, timeSec);
      } else {
        this.physics.update(dt, input, (x, z) => this.roads.getSurfaceHeight(x, z), this.playerMesh, timeSec);
        this.soundEngine.update(
          this.physics.getSpeedKmh(),
          this.physics.spec.maxSpeed,
          this.physics.spec.hasSiren && input.siren,
          timeSec
        );
      }

      this._updateCamera(dt);

      const px = onFoot ? this.driver.x : this.physics.x;
      const py = onFoot ? this.driver.y : this.physics.y;
      const pz = onFoot ? this.driver.z : this.physics.z;
      const pSpeed = onFoot ? 0 : this.physics.getSpeedKmh();

      this.traffic.update(dt, px, pz);
      this.terrain.update(timeSec);
      this.weather.update(dt, px, py, pz, this.env);

      const nearest = this._getNearestDistrict(px, pz);
      this.saveState.currentDistrictId = nearest.id;

      const missionInfo = this.missions.update(
        px,
        pz,
        pSpeed,
        timeSec,
        () => {
          this.hud.showToast(t(this.saveState.settings.lang, 'dropoffPrompt'), 3200);
        },
        completed => {
          this.saveState.money += completed.reward;
          this.saveState.xp += completed.xp;
          this.saveState.completedMissions += 1;
          writeSave(this.saveState);
          const lang = this.saveState.settings.lang;
          this.hud.showToast(
            `🎉 ${t(lang, 'missionComplete')} +₹${completed.reward} • +${completed.xp} XP`,
            4200
          );
        },
        () => {
          this.saveState.money += 120;
          this.saveState.xp += 20;
          writeSave(this.saveState);
          this.hud.showToast('🏁 Bus Stop Checkpoint! +₹120 • +20 XP', 2600);
        }
      );

      this.hud.update(this.saveState, this.physics, this.cameraMode, missionInfo, nearest);
    } else if (this.physics) {
      // Gentle scenic camera orbit behind vehicle on Menu screen
      const angle = timeSec * 0.18;
      this.camera.position.set(
        this.physics.x + Math.sin(angle) * 14,
        this.physics.y + 6.5,
        this.physics.z + Math.cos(angle) * 14
      );
      this.camera.lookAt(this.physics.x, this.physics.y + 1.5, this.physics.z);
      this.terrain.update(timeSec);
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(n => this._loop(n));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__keralaGame = new KeralaOpenWorldGame();
});
