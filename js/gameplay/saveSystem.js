import { VEHICLES_DATA } from '../data/vehiclesData.js';

const SAVE_KEY = 'kerala_open_world_3d_save_v1';

export function getDefaultSave() {
  return {
    money: 2500,
    xp: 0,
    completedMissions: 0,
    selectedVehicleId: 'ksrtc_ordinary',
    unlockedVehicles: VEHICLES_DATA.filter(v => v.unlockedByDefault).map(v => v.id),
    currentDistrictId: 'ernakulam',
    settings: {
      lang: 'ml', // Default Malayalam!
      controlsType: 'wheel', // 'wheel' | 'buttons'
      quality: 'medium', // 'low' | 'medium' | 'high'
      sound: true,
      weather: 'sunny',
      timeMode: 'auto'
    }
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return getDefaultSave();
    const parsed = JSON.parse(raw);
    const def = getDefaultSave();
    return {
      ...def,
      ...parsed,
      settings: { ...def.settings, ...(parsed.settings || {}) },
      unlockedVehicles: Array.isArray(parsed.unlockedVehicles)
        ? parsed.unlockedVehicles
        : def.unlockedVehicles
    };
  } catch {
    return getDefaultSave();
  }
}

export function writeSave(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  return getDefaultSave();
}
