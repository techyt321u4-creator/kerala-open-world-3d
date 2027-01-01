import { VEHICLES_DATA } from '../data/vehiclesData.js';
import { KERALA_DISTRICTS } from '../data/keralaMapData.js';
import { CURATED_MISSIONS } from '../gameplay/missions.js';
import { t } from '../i18n.js';

export class MenuController {
  constructor(callbacks) {
    this.cb = callbacks;
    this.screens = {
      menu: document.getElementById('screen-main-menu'),
      pause: document.getElementById('screen-pause'),
      missions: document.getElementById('screen-missions'),
      garage: document.getElementById('screen-garage'),
      map: document.getElementById('screen-map'),
      settings: document.getElementById('screen-settings'),
      hud: document.getElementById('game-hud')
    };
    this.prevScreen = 'menu';
    this._bindButtons();
  }

  showScreen(name) {
    Object.entries(this.screens).forEach(([k, el]) => {
      if (el) el.classList.toggle('hidden', k !== name);
    });
  }

  _bindButtons() {
    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    bind('btn-start-game', () => this.cb.onStartGame());
    bind('btn-open-missions', () => {
      this.prevScreen = 'menu';
      this.renderMissions(this.cb.getState());
      this.showScreen('missions');
    });
    bind('btn-open-garage', () => {
      this.prevScreen = 'menu';
      this.renderGarage(this.cb.getState());
      this.showScreen('garage');
    });
    bind('btn-open-map', () => {
      this.prevScreen = 'menu';
      this.renderMap(this.cb.getState());
      this.showScreen('map');
    });
    bind('btn-open-settings', () => {
      this.prevScreen = 'menu';
      this.renderSettings(this.cb.getState());
      this.showScreen('settings');
    });

    bind('btn-missions-back', () => this.showScreen(this.prevScreen));
    bind('btn-garage-back', () => this.showScreen(this.prevScreen));
    bind('btn-garage-drive', () => this.cb.onStartGame());

    bind('btn-map-back', () => this.showScreen(this.prevScreen));
    bind('btn-map-drive', () => this.cb.onStartGame());

    bind('btn-settings-back', () => this.showScreen(this.prevScreen));

    // Pause Menu buttons
    bind('btn-pause-resume', () => this.cb.onStartGame());
    bind('btn-pause-restart', () => this.cb.onRestartGame());
    bind('btn-pause-missions', () => {
      this.prevScreen = 'pause';
      this.renderMissions(this.cb.getState());
      this.showScreen('missions');
    });
    bind('btn-pause-garage', () => {
      this.prevScreen = 'pause';
      this.renderGarage(this.cb.getState());
      this.showScreen('garage');
    });
    bind('btn-pause-map', () => {
      this.prevScreen = 'pause';
      this.renderMap(this.cb.getState());
      this.showScreen('map');
    });
    bind('btn-pause-settings', () => {
      this.prevScreen = 'pause';
      this.renderSettings(this.cb.getState());
      this.showScreen('settings');
    });
    bind('btn-pause-menu', () => {
      this.cb.onPauseToMenu();
      this.showScreen('menu');
    });

    // In-game HUD pause/map/garage shortcuts
    bind('btn-hud-menu', () => {
      this.cb.onPause();
      this.showScreen('pause');
    });
    bind('btn-hud-map', () => {
      this.prevScreen = 'hud';
      this.renderMap(this.cb.getState());
      this.showScreen('map');
    });
    bind('btn-hud-garage', () => {
      this.prevScreen = 'hud';
      this.renderGarage(this.cb.getState());
      this.showScreen('garage');
    });
  }

  renderMissions(state) {
    const lang = state.settings.lang;
    const list = document.getElementById('missions-list');
    if (!list) return;
    list.innerHTML = '';

    for (const m of CURATED_MISSIONS) {
      const card = document.createElement('div');
      card.className = 'mission-select-card';
      card.innerHTML = `
        <div>
          <h3>${lang === 'ml' ? m.titleMl : m.titleEn}</h3>
          <p>${lang === 'ml' ? m.descMl : m.descEn}</p>
        </div>
        <div class="mission-reward-row">
          <span>🏁 ${m.checkpoints} Stop(s)</span>
          <span>₹${m.reward} • ${m.xp} XP</span>
        </div>
        <button class="btn-primary">${lang === 'ml' ? 'ദൗത്യം ആരംഭിക്കുക' : 'Start Mission'}</button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        this.cb.onStartCuratedMission(m);
      });
      list.appendChild(card);
    }
  }

  applyLanguage(state) {
    const lang = state.settings.lang;
    const setTxt = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t(lang, key);
    };

    setTxt('menu-title', 'gameTitle');
    setTxt('menu-subtitle', 'gameSubtitle');
    setTxt('btn-start-game', 'startGame');
    setTxt('btn-open-garage', 'selectVehicle');
    setTxt('btn-open-map', 'map');
    setTxt('btn-open-settings', 'settings');

    setTxt('garage-title', 'garage');
    setTxt('btn-garage-back', 'goBack');
    setTxt('btn-garage-drive', 'startJourney');

    setTxt('map-title', 'map');
    setTxt('btn-map-back', 'goBack');
    setTxt('btn-map-drive', 'startJourney');

    setTxt('settings-title', 'settings');
    setTxt('btn-settings-back', 'goBack');

    setTxt('btn-camera', 'cameraSwitch');
    setTxt('btn-horn', 'horn');
    setTxt('btn-handbrake', 'handbrake');
    setTxt('btn-headlights', 'headlights');
    setTxt('btn-reverse', 'reverse');
    setTxt('btn-accel', 'accel');
    setTxt('btn-brake', 'brake');
    setTxt('btn-steer-left', 'left');
    setTxt('btn-steer-right', 'right');
    setTxt('mirror-label-text', 'mirrorLabel');

    const menuMoney = document.getElementById('menu-money');
    if (menuMoney) menuMoney.textContent = `₹${state.money} • ${state.xp} XP`;
  }

  renderGarage(state) {
    const lang = state.settings.lang;
    const grid = document.getElementById('garage-grid');
    if (!grid) return;
    grid.innerHTML = '';

    for (const v of VEHICLES_DATA) {
      const isUnlocked = state.unlockedVehicles.includes(v.id);
      const isSelected = state.selectedVehicleId === v.id;

      const card = document.createElement('div');
      card.className = `vehicle-card ${isSelected ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="v-swatch" style="background: linear-gradient(135deg, ${v.primaryColor} 55%, ${v.secondaryColor} 55%);">
          <span class="v-badge">${v.brandText}</span>
        </div>
        <div class="v-info">
          <h3>${lang === 'ml' ? v.nameMl : v.nameEn}</h3>
          <p class="v-stats">${t(lang, 'topSpeed')}: ${v.maxSpeed} km/h</p>
        </div>
        <button class="v-action-btn ${isSelected ? 'btn-selected' : isUnlocked ? 'btn-select' : 'btn-unlock'}">
          ${isSelected ? t(lang, 'selected') : isUnlocked ? t(lang, 'select') : `${t(lang, 'unlockFor')}${v.price}`}
        </button>
      `;

      card.querySelector('button').addEventListener('click', () => {
        if (isUnlocked) {
          this.cb.onSelectVehicle(v.id);
          this.renderGarage(this.cb.getState());
        } else {
          this.cb.onUnlockVehicle(v);
          this.renderGarage(this.cb.getState());
        }
      });
      grid.appendChild(card);
    }
  }

  renderMap(state) {
    const lang = state.settings.lang;
    const regionsBar = document.getElementById('map-regions-bar');
    if (regionsBar) {
      const regions = [
        { id: 'ernakulam', labelMl: '🏙️ കൊച്ചി മെട്രോ സിറ്റി', labelEn: '🏙️ Kochi Metro City', weather: 'sunny' },
        { id: 'idukki', labelMl: '⛰️ മൂന്നാർ & ഇടുക്കി ഹിൽസ്', labelEn: '⛰️ Munnar & Idukki Hills', weather: 'fog' },
        { id: 'alappuzha', labelMl: '🌴 ആലപ്പുഴ ഗ്രാമം & കായൽ', labelEn: '🌴 Alappuzha Village & Backwaters', weather: 'sunny' },
        { id: 'kozhikode', labelMl: '🌊 മലബാർ കോസ്റ്റൽ ഹൈവേ', labelEn: '🌊 Malabar Coastal Highway', weather: 'rain' },
        { id: 'thiruvananthapuram', labelMl: '🏛️ തിരുവനന്തപുരം നഗരം', labelEn: '🏛️ Trivandrum Capital', weather: 'sunny' }
      ];
      regionsBar.innerHTML = '';
      for (const r of regions) {
        const chip = document.createElement('button');
        chip.className = 'region-chip';
        chip.textContent = lang === 'ml' ? r.labelMl : r.labelEn;
        chip.addEventListener('click', () => {
          this.cb.onSwitchMapRegion(r.id, r.weather);
          this.showScreen('hud');
        });
        regionsBar.appendChild(chip);
      }
    }

    const list = document.getElementById('map-districts-list');
    if (!list) return;
    list.innerHTML = '';

    for (const d of KERALA_DISTRICTS) {
      const isCurrent = state.currentDistrictId === d.id;
      const item = document.createElement('div');
      item.className = `district-card ${isCurrent ? 'selected' : ''}`;
      item.innerHTML = `
        <div class="d-num">${d.number}</div>
        <div class="d-info">
          <h3>${lang === 'ml' ? d.nameMl : d.nameEn}</h3>
          <p>${lang === 'ml' ? d.landmarkMl : d.landmarkEn}</p>
          <small>${lang === 'ml' ? d.descriptionMl : d.descriptionEn}</small>
        </div>
        <button class="d-travel-btn">${t(lang, 'fastTravel')}</button>
      `;
      item.querySelector('button').addEventListener('click', () => {
        this.cb.onFastTravel(d.id);
        this.showScreen('hud');
      });
      list.appendChild(item);
    }
  }

  renderSettings(state) {
    const lang = state.settings.lang;
    const container = document.getElementById('settings-list');
    if (!container) return;

    const s = state.settings;
    container.innerHTML = `
      <div class="setting-row">
        <span>${t(lang, 'language')}</span>
        <select id="set-lang">
          <option value="ml" ${s.lang === 'ml' ? 'selected' : ''}>മലയാളം (Malayalam)</option>
          <option value="en" ${s.lang === 'en' ? 'selected' : ''}>English</option>
        </select>
      </div>
      <div class="setting-row">
        <span>${t(lang, 'controlsType')}</span>
        <select id="set-controls">
          <option value="wheel" ${s.controlsType === 'wheel' ? 'selected' : ''}>${t(lang, 'steeringWheel')}</option>
          <option value="buttons" ${s.controlsType === 'buttons' ? 'selected' : ''}>${t(lang, 'leftRightButtons')}</option>
        </select>
      </div>
      <div class="setting-row">
        <span>${t(lang, 'weatherMode')}</span>
        <select id="set-weather">
          <option value="sunny" ${s.weather === 'sunny' ? 'selected' : ''}>${t(lang, 'weatherSunny')}</option>
          <option value="rain" ${s.weather === 'rain' ? 'selected' : ''}>${t(lang, 'weatherRain')}</option>
          <option value="fog" ${s.weather === 'fog' ? 'selected' : ''}>${t(lang, 'weatherFog')}</option>
        </select>
      </div>
      <div class="setting-row">
        <span>${t(lang, 'timeOfDay')}</span>
        <select id="set-time">
          <option value="auto" ${s.timeMode === 'auto' ? 'selected' : ''}>${t(lang, 'timeAuto')}</option>
          <option value="day" ${s.timeMode === 'day' ? 'selected' : ''}>${t(lang, 'timeDay')}</option>
          <option value="night" ${s.timeMode === 'night' ? 'selected' : ''}>${t(lang, 'timeNight')}</option>
        </select>
      </div>
      <div class="setting-row">
        <span>${t(lang, 'graphicsQuality')}</span>
        <select id="set-quality">
          <option value="low" ${s.quality === 'low' ? 'selected' : ''}>${t(lang, 'qualityLow')}</option>
          <option value="medium" ${s.quality === 'medium' ? 'selected' : ''}>${t(lang, 'qualityMedium')}</option>
          <option value="high" ${s.quality === 'high' ? 'selected' : ''}>${t(lang, 'qualityHigh')}</option>
        </select>
      </div>
      <div class="setting-row">
        <span>${t(lang, 'soundEffects')}</span>
        <button id="set-sound-btn" class="toggle-btn">${s.sound ? t(lang, 'on') : t(lang, 'off')}</button>
      </div>
      <div class="setting-row">
        <span>${t(lang, 'unlockAll')}</span>
        <button id="set-unlock-all" class="action-btn-sm">🔓 Unlock</button>
      </div>
      <div class="setting-row">
        <span>${t(lang, 'resetSave')}</span>
        <button id="set-reset-save" class="danger-btn-sm">🗑️ Reset</button>
      </div>
    `;

    container.querySelector('#set-lang').addEventListener('change', e => {
      this.cb.onUpdateSetting('lang', e.target.value);
      this.renderSettings(this.cb.getState());
    });
    container.querySelector('#set-controls').addEventListener('change', e => {
      this.cb.onUpdateSetting('controlsType', e.target.value);
    });
    container.querySelector('#set-weather').addEventListener('change', e => {
      this.cb.onUpdateSetting('weather', e.target.value);
    });
    container.querySelector('#set-time').addEventListener('change', e => {
      this.cb.onUpdateSetting('timeMode', e.target.value);
    });
    container.querySelector('#set-quality').addEventListener('change', e => {
      this.cb.onUpdateSetting('quality', e.target.value);
    });
    container.querySelector('#set-sound-btn').addEventListener('click', () => {
      this.cb.onUpdateSetting('sound', !this.cb.getState().settings.sound);
      this.renderSettings(this.cb.getState());
    });
    container.querySelector('#set-unlock-all').addEventListener('click', () => {
      this.cb.onUnlockAll();
    });
    container.querySelector('#set-reset-save').addEventListener('click', () => {
      if (confirm(t(lang, 'resetConfirm'))) {
        this.cb.onResetSave();
        this.renderSettings(this.cb.getState());
      }
    });
  }
}
