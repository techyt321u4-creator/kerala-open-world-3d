// Procedural Web Audio API Engine, Horn & Siren Synthesizer (100% Offline Mobile Friendly)

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.engineOsc = null;
    this.engineSub = null;
    this.engineGain = null;
    this.sirenOsc = null;
    this.sirenGain = null;
    this.soundType = 'bus_diesel';
    this.initialized = false;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.engineOsc = this.ctx.createOscillator();
    this.engineSub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineOsc.type = 'sawtooth';
    this.engineSub.type = 'triangle';
    this.engineOsc.frequency.value = 55;
    this.engineSub.frequency.value = 28;

    this.engineOsc.connect(filter);
    this.engineSub.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);

    this.engineOsc.start();
    this.engineSub.start();

    // Emergency Siren Oscillator
    this.sirenOsc = this.ctx.createOscillator();
    this.sirenGain = this.ctx.createGain();
    this.sirenOsc.type = 'sine';
    this.sirenGain.gain.value = 0;
    this.sirenOsc.connect(this.sirenGain);
    this.sirenGain.connect(this.ctx.destination);
    this.sirenOsc.start();

    this.initialized = true;
  }

  setEnabled(val) {
    this.enabled = val;
    if (!val && this.engineGain && this.ctx) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      this.sirenGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  setVehicleType(soundType) {
    this.soundType = soundType || 'petrol_car';
    if (!this.initialized) return;
    if (this.soundType === 'two_stroke' || this.soundType === 'bike') {
      this.engineOsc.type = 'square';
    } else {
      this.engineOsc.type = 'sawtooth';
    }
  }

  update(speedKmh, maxSpeedKmh, isSirenOn, time) {
    if (!this.initialized || !this.enabled || !this.ctx) return;
    if (this.ctx.state === 'suspended') return;

    const now = this.ctx.currentTime;
    const ratio = Math.min(1, speedKmh / Math.max(40, maxSpeedKmh));

    let baseFreq = 46;
    let maxFreq = 145;
    if (this.soundType === 'bus_diesel' || this.soundType === 'heavy_truck') {
      baseFreq = 36;
      maxFreq = 108;
    } else if (this.soundType === 'tractor') {
      baseFreq = 28;
      maxFreq = 82;
    } else if (this.soundType === 'two_stroke') {
      baseFreq = 65;
      maxFreq = 210;
    } else if (this.soundType === 'bike') {
      baseFreq = 58;
      maxFreq = 195;
    }

    const freq = baseFreq + ratio * (maxFreq - baseFreq);
    this.engineOsc.frequency.setTargetAtTime(freq, now, 0.06);
    this.engineSub.frequency.setTargetAtTime(freq * 0.5, now, 0.06);
    this.engineGain.gain.setTargetAtTime(0.035 + ratio * 0.055, now, 0.08);

    if (isSirenOn) {
      const sirenFreq = 620 + Math.sin(time * 8) * 220;
      this.sirenOsc.frequency.setTargetAtTime(sirenFreq, now, 0.03);
      this.sirenGain.gain.setTargetAtTime(0.06, now, 0.05);
    } else {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  playHorn() {
    this.init();
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const isHeavy =
      this.soundType === 'bus_diesel' ||
      this.soundType === 'bus_modern' ||
      this.soundType === 'heavy_truck';

    const f1 = isHeavy ? 290 : 410;
    const f2 = isHeavy ? 365 : 510;

    [f1, f2].forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isHeavy ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }
}
