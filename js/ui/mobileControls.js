// Mobile Touch + Desktop Keyboard Input Controller

export class InputController {
  constructor(soundEngine, onCameraSwitch) {
    this.soundEngine = soundEngine;
    this.onCameraSwitch = onCameraSwitch;

    this.state = {
      throttle: 0,
      brake: 0,
      steer: 0, // -1 (right) to +1 (left) in Three.js heading
      handbrake: false,
      reverseMode: false,
      headlights: false,
      leftInd: false,
      rightInd: false,
      siren: false
    };

    this.keys = {};
    this.touchSteer = 0;
    this.touchThrottle = 0;
    this.touchBrake = 0;
    this.touchHandbrake = false;

    this.wheelEl = document.getElementById('steering-wheel-ui');
    this.wheelWrap = document.getElementById('wheel-control-wrap');
    this.btnSteerWrap = document.getElementById('buttons-control-wrap');

    this._bindKeyboard();
    this._bindTouchControls();
  }

  setControlMode(mode) {
    if (mode === 'buttons') {
      this.wheelWrap.classList.add('hidden');
      this.btnSteerWrap.classList.remove('hidden');
    } else {
      this.wheelWrap.classList.remove('hidden');
      this.btnSteerWrap.classList.add('hidden');
    }
  }

  _bindKeyboard() {
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'KeyC') this.onCameraSwitch();
      if (e.code === 'KeyH') this.soundEngine.playHorn();
      if (e.code === 'KeyL') {
        this.state.headlights = !this.state.headlights;
        this._syncToggleUI('btn-headlights', this.state.headlights);
      }
      if (e.code === 'KeyR') {
        this.state.reverseMode = !this.state.reverseMode;
        this._syncToggleUI('btn-reverse', this.state.reverseMode);
      }
      if (e.code === 'KeyQ') {
        this.state.leftInd = !this.state.leftInd;
        if (this.state.leftInd) this.state.rightInd = false;
        this._syncToggleUI('btn-ind-left', this.state.leftInd);
        this._syncToggleUI('btn-ind-right', this.state.rightInd);
      }
      if (e.code === 'KeyE') {
        this.state.rightInd = !this.state.rightInd;
        if (this.state.rightInd) this.state.leftInd = false;
        this._syncToggleUI('btn-ind-right', this.state.rightInd);
        this._syncToggleUI('btn-ind-left', this.state.leftInd);
      }
      if (e.code === 'KeyF') {
        this.state.siren = !this.state.siren;
        this._syncToggleUI('btn-siren', this.state.siren);
      }
    });

    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });
  }

  _syncToggleUI(id, active) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', active);
  }

  _bindHold(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = e => {
      e.preventDefault();
      this.soundEngine.init();
      el.classList.add('pressed');
      onDown();
    };
    const end = e => {
      e.preventDefault();
      el.classList.remove('pressed');
      onUp();
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  }

  _bindTouchControls() {
    // Gas, Brake, Handbrake, Left/Right buttons
    this._bindHold('btn-accel', () => (this.touchThrottle = 1), () => (this.touchThrottle = 0));
    this._bindHold('btn-brake', () => (this.touchBrake = 1), () => (this.touchBrake = 0));
    this._bindHold('btn-handbrake', () => (this.touchHandbrake = true), () => (this.touchHandbrake = false));
    this._bindHold('btn-steer-left', () => (this.touchSteer = 1), () => (this.touchSteer = 0));
    this._bindHold('btn-steer-right', () => (this.touchSteer = -1), () => (this.touchSteer = 0));

    // Horn
    const hornBtn = document.getElementById('btn-horn');
    if (hornBtn) {
      hornBtn.addEventListener('pointerdown', e => {
        e.preventDefault();
        hornBtn.classList.add('pressed');
        this.soundEngine.playHorn();
      });
      hornBtn.addEventListener('pointerup', () => hornBtn.classList.remove('pressed'));
    }

    // Camera switch
    const camBtn = document.getElementById('btn-camera');
    if (camBtn) {
      camBtn.addEventListener('click', () => this.onCameraSwitch());
    }

    // Reverse Toggle
    const revBtn = document.getElementById('btn-reverse');
    if (revBtn) {
      revBtn.addEventListener('click', () => {
        this.state.reverseMode = !this.state.reverseMode;
        this._syncToggleUI('btn-reverse', this.state.reverseMode);
      });
    }

    // Headlights Toggle
    const hlBtn = document.getElementById('btn-headlights');
    if (hlBtn) {
      hlBtn.addEventListener('click', () => {
        this.state.headlights = !this.state.headlights;
        this._syncToggleUI('btn-headlights', this.state.headlights);
      });
    }

    // Indicators
    const indL = document.getElementById('btn-ind-left');
    const indR = document.getElementById('btn-ind-right');
    if (indL) {
      indL.addEventListener('click', () => {
        this.state.leftInd = !this.state.leftInd;
        if (this.state.leftInd) this.state.rightInd = false;
        this._syncToggleUI('btn-ind-left', this.state.leftInd);
        this._syncToggleUI('btn-ind-right', this.state.rightInd);
      });
    }
    if (indR) {
      indR.addEventListener('click', () => {
        this.state.rightInd = !this.state.rightInd;
        if (this.state.rightInd) this.state.leftInd = false;
        this._syncToggleUI('btn-ind-right', this.state.rightInd);
        this._syncToggleUI('btn-ind-left', this.state.leftInd);
      });
    }

    // Emergency Siren
    const sirenBtn = document.getElementById('btn-siren');
    if (sirenBtn) {
      sirenBtn.addEventListener('click', () => {
        this.state.siren = !this.state.siren;
        this._syncToggleUI('btn-siren', this.state.siren);
      });
    }

    // Interactive Steering Wheel Drag
    if (this.wheelEl) {
      let dragging = false;
      let centerX = 0;

      const updateWheel = clientX => {
        const dx = clientX - centerX;
        const norm = Math.max(-1, Math.min(1, dx / 55));
        this.touchSteer = -norm; // Left drag -> positive Three.js turn
        this.wheelEl.style.transform = `rotate(${norm * 115}deg)`;
      };

      this.wheelEl.addEventListener('pointerdown', e => {
        e.preventDefault();
        this.soundEngine.init();
        dragging = true;
        const rect = this.wheelEl.getBoundingClientRect();
        centerX = rect.left + rect.width / 2;
        this.wheelEl.setPointerCapture(e.pointerId);
        updateWheel(e.clientX);
      });

      this.wheelEl.addEventListener('pointermove', e => {
        if (!dragging) return;
        updateWheel(e.clientX);
      });

      const resetWheel = () => {
        dragging = false;
        this.touchSteer = 0;
        this.wheelEl.style.transform = 'rotate(0deg)';
      };
      this.wheelEl.addEventListener('pointerup', resetWheel);
      this.wheelEl.addEventListener('pointercancel', resetWheel);
    }
  }

  getInput() {
    const kbThrottle = this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0;
    const kbBrake = this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0;
    const kbLeft = this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0;
    const kbRight = this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0;
    const kbHandbrake = !!this.keys['Space'];

    this.state.throttle = Math.max(kbThrottle, this.touchThrottle);
    this.state.brake = Math.max(kbBrake, this.touchBrake);
    this.state.handbrake = kbHandbrake || this.touchHandbrake;
    this.state.steer = Math.max(-1, Math.min(1, (kbLeft - kbRight) + this.touchSteer));

    return this.state;
  }
}
