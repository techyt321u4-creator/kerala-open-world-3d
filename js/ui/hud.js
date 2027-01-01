import { KERALA_DISTRICTS, ROAD_CONNECTIONS, getDistrictById } from '../data/keralaMapData.js';
import { t } from '../i18n.js';

export class HUDController {
  constructor() {
    this.speedEl = document.getElementById('hud-speed');
    this.speedUnitEl = document.getElementById('hud-speed-unit');
    this.gearEl = document.getElementById('hud-gear');
    this.districtEl = document.getElementById('hud-district');
    this.moneyEl = document.getElementById('hud-money');
    this.xpEl = document.getElementById('hud-xp');
    this.missionTextEl = document.getElementById('hud-mission-text');
    this.missionBtn = document.getElementById('btn-mission-action');
    this.toastEl = document.getElementById('hud-toast');
    this.mirrorEl = document.getElementById('rear-mirror-hud');
    this.fuelBarEl = document.getElementById('hud-fuel-bar');
    this.fuelPctEl = document.getElementById('hud-fuel-pct');
    this.refuelBtn = document.getElementById('btn-refuel');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    this.lastDistrictId = null;
    this.toastTimer = null;
  }

  showToast(msg, duration = 3000) {
    if (!this.toastEl) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, duration);
  }

  update(saveState, physics, cameraMode, missionInfo, nearestDistrict) {
    const lang = saveState.settings.lang;

    if (this.speedEl) this.speedEl.textContent = physics.getSpeedKmh();
    if (this.speedUnitEl) this.speedUnitEl.textContent = t(lang, 'speedUnit');
    if (this.gearEl) this.gearEl.textContent = physics.gear;
    if (this.moneyEl) this.moneyEl.textContent = `₹${saveState.money}`;
    if (this.xpEl) this.xpEl.textContent = `${saveState.xp} XP`;

    // Fuel bar & Refuel button
    const fuelPct = Math.round(physics.fuel);
    if (this.fuelBarEl) {
      this.fuelBarEl.style.width = `${fuelPct}%`;
      this.fuelBarEl.style.background = fuelPct > 25 ? '#00e676' : fuelPct > 10 ? '#ffb300' : '#ff1744';
    }
    if (this.fuelPctEl) this.fuelPctEl.textContent = `${fuelPct}%`;
    if (this.refuelBtn) {
      this.refuelBtn.classList.toggle('hidden', fuelPct >= 45);
    }

    // Rear-view mirror visibility in 1st person cockpit
    if (this.mirrorEl) {
      this.mirrorEl.classList.toggle('hidden', cameraMode !== 1);
    }

    // District detection & welcome toast
    if (nearestDistrict && this.districtEl) {
      const distName = lang === 'ml' ? nearestDistrict.nameMl : nearestDistrict.nameEn;
      this.districtEl.textContent = `📍 ${distName}`;
      if (this.lastDistrictId && this.lastDistrictId !== nearestDistrict.id) {
        this.showToast(`${t(lang, 'welcomeDistrict')} ${distName}!`);
      }
      this.lastDistrictId = nearestDistrict.id;
    }

    // Mission HUD
    if (this.missionTextEl && this.missionBtn) {
      if (missionInfo && missionInfo.mission) {
        const m = missionInfo.mission;
        const typeLabel = t(lang, 'missionTypes')[m.type] || m.type;
        const destName = lang === 'ml'
          ? (m.stage === 'pickup' ? m.fromDist.nameMl : m.toDist.nameMl)
          : (m.stage === 'pickup' ? m.fromDist.nameEn : m.toDist.nameEn);
        const actionHint = m.stage === 'pickup'
          ? t(lang, 'pickupPrompt')
          : m.stage === 'checkpoint'
            ? (lang === 'ml' ? 'അടുത്ത ബസ് സ്റ്റോപ്പ് ചെക്ക്‌പോയിന്റിലേക്ക് ഓടിക്കുക' : 'Drive to the next Bus Stop Checkpoint (Cyan)')
            : t(lang, 'dropoffPrompt');
        this.missionTextEl.innerHTML =
          `<strong>${typeLabel}</strong> • ${destName} (${missionInfo.distanceMeters}m)<br><small>${actionHint}</small>`;
        this.missionBtn.textContent = t(lang, 'cancelMission');
      } else {
        this.missionTextEl.textContent = t(lang, 'noMission');
        this.missionBtn.textContent = t(lang, 'takeMission');
      }
    }

    this._drawMinimap(physics, missionInfo);
  }

  _drawMinimap(physics, missionInfo) {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(10, 25, 35, 0.85)';
    ctx.fillRect(0, 0, w, h);

    // Arabian sea strip on west
    ctx.fillStyle = 'rgba(2, 119, 189, 0.55)';
    ctx.fillRect(0, 0, w * 0.25, h);

    const toMapX = wx => ((wx + 800) / 1800) * w;
    const toMapY = wz => ((wz + 1600) / 3200) * h;

    // Highways
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    for (const c of ROAD_CONNECTIONS) {
      const d1 = getDistrictById(c.from);
      const d2 = getDistrictById(c.to);
      if (!d1 || !d2) continue;
      ctx.beginPath();
      ctx.moveTo(toMapX(d1.x), toMapY(d1.z));
      ctx.lineTo(toMapX(d2.x), toMapY(d2.z));
      ctx.stroke();
    }

    // District dots
    for (const d of KERALA_DISTRICTS) {
      ctx.fillStyle = '#80cbc4';
      ctx.beginPath();
      ctx.arc(toMapX(d.x), toMapY(d.z), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active mission target / checkpoint
    if (missionInfo && missionInfo.mission && missionInfo.currentStop) {
      const stop = missionInfo.currentStop;
      ctx.fillStyle = stop.kind === 'pickup' ? '#00e676' : stop.kind === 'checkpoint' ? '#00e5ff' : '#ffd600';
      ctx.beginPath();
      ctx.arc(toMapX(stop.x), toMapY(stop.z), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player arrow
    const px = toMapX(physics.x);
    const py = toMapY(physics.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-physics.heading + Math.PI);
    ctx.fillStyle = '#ff5252';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
