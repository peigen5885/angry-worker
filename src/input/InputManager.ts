export interface InputSnapshot {
  moveX: number;
  moveY: number;
  running: boolean;
  lightJustPressed: boolean;
  heavyJustPressed: boolean;
  dodgeJustPressed: boolean;
  halfRageJustPressed: boolean;
  rageJustPressed: boolean;
  signatureUltJustPressed: boolean;
  switchWeaponStep: boolean;
  switchWeaponSlot: number | null;
}

export class InputManager {
  private keys = new Set<string>();
  private joyX = 0;
  private joyY = 0;
  private joyPointerId: number | null = null;
  private joyOriginX = 0;
  private joyOriginY = 0;
  private rotated90 = false;

  private lightQueue = false;
  private heavyQueue = false;
  private dodgeQueue = false;
  private halfRageQueue = false;
  private rageQueue = false;
  private sigUltQueue = false;
  private switchStepQueue = false;
  private switchSlotQueue: number | null = null;

  private joystickZone: HTMLElement;
  private joystickBase: HTMLElement;
  private joystickStick: HTMLElement;
  private btnLight: HTMLElement;
  private btnHeavy: HTMLElement;
  private btnDodge: HTMLElement;
  private btnHalfRage: HTMLElement;
  private btnRage: HTMLElement;
  private btnSigUlt: HTMLElement | null;
  private btnSwitchWpn: HTMLElement | null;

  constructor() {
    this.joystickZone = document.getElementById('joystick-zone')!;
    this.joystickBase = document.getElementById('joystick-base')!;
    this.joystickStick = document.getElementById('joystick-stick')!;
    this.btnLight = document.getElementById('btn-light')!;
    this.btnHeavy = document.getElementById('btn-heavy')!;
    this.btnDodge = document.getElementById('btn-dodge')!;
    this.btnHalfRage = document.getElementById('btn-half-rage')!;
    this.btnRage = document.getElementById('btn-rage')!;
    this.btnSigUlt = document.getElementById('btn-sig-ult');
    this.btnSwitchWpn = document.getElementById('btn-switch-wpn');

    this.bindKeyboard();
    this.bindTouchJoystick();
    this.bindButtons();
  }

  public queueWeaponSlot(slot: number): void {
    this.switchSlotQueue = slot;
  }

  public setRotated90(rotated: boolean): void {
    if (this.rotated90 !== rotated) {
      this.rotated90 = rotated;
      this.resetJoystick();
    }
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (code === 'KeyJ') this.lightQueue = true;
        if (code === 'KeyK') this.heavyQueue = true;
        if (code === 'KeyL') this.dodgeQueue = true;
        if (code === 'KeyE') this.halfRageQueue = true;
        if (code === 'Space' || code === 'KeyU') this.rageQueue = true;
        if (code === 'KeyR') this.sigUltQueue = true;
        if (code === 'Tab' || code === 'KeyQ') this.switchStepQueue = true;
        if (code.startsWith('Digit')) {
          const n = Number(code.slice(5));
          if (n >= 1 && n <= 7) this.switchSlotQueue = n;
        }
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.resetJoystick();
    });
  }

  private bindTouchJoystick(): void {
    const maxRadius = 36;

    this.joystickZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.joyPointerId !== null) return;
      this.joyPointerId = e.pointerId;
      const rect = this.joystickBase.getBoundingClientRect();
      this.joyOriginX = rect.left + rect.width / 2;
      this.joyOriginY = rect.top + rect.height / 2;
      this.joystickZone.setPointerCapture(e.pointerId);
      this.updateJoystick(e.clientX, e.clientY, maxRadius);
    });

    this.joystickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      this.updateJoystick(e.clientX, e.clientY, maxRadius);
    });

    const release = (e: PointerEvent) => {
      if (e.pointerId !== this.joyPointerId) return;
      this.resetJoystick();
    };

    this.joystickZone.addEventListener('pointerup', release);
    this.joystickZone.addEventListener('pointercancel', release);
  }

  private updateJoystick(cx: number, cy: number, maxRadius: number): void {
    const rawDx = cx - this.joyOriginX;
    const rawDy = cy - this.joyOriginY;
    // Transform viewport coordinates into +90deg clockwise rotated stage coordinates
    const dx = this.rotated90 ? rawDy : rawDx;
    const dy = this.rotated90 ? -rawDx : rawDy;

    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);

    const sx = Math.cos(angle) * clamped;
    const sy = Math.sin(angle) * clamped;

    this.joystickStick.style.transform = `translate(${sx}px, ${sy}px)`;
    if (dist < 6) {
      this.joyX = 0;
      this.joyY = 0;
    } else {
      this.joyX = sx / maxRadius;
      this.joyY = sy / maxRadius;
    }
  }

  public resetJoystick(): void {
    this.joyPointerId = null;
    this.joyX = 0;
    this.joyY = 0;
    this.joystickStick.style.transform = 'translate(0px, 0px)';
  }

  private bindButtons(): void {
    const bindBtn = (el: HTMLElement, onPress: () => void) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.classList.add('pressed');
        onPress();
      });
      const unpress = () => el.classList.remove('pressed');
      el.addEventListener('pointerup', unpress);
      el.addEventListener('pointercancel', unpress);
      el.addEventListener('pointerleave', unpress);
    };

    bindBtn(this.btnLight, () => {
      this.lightQueue = true;
    });
    bindBtn(this.btnHeavy, () => {
      this.heavyQueue = true;
    });
    bindBtn(this.btnDodge, () => {
      this.dodgeQueue = true;
    });
    bindBtn(this.btnHalfRage, () => {
      this.halfRageQueue = true;
    });
    bindBtn(this.btnRage, () => {
      this.rageQueue = true;
    });
    if (this.btnSigUlt) {
      bindBtn(this.btnSigUlt, () => {
        this.sigUltQueue = true;
      });
    }
    if (this.btnSwitchWpn) {
      bindBtn(this.btnSwitchWpn, () => {
        this.switchStepQueue = true;
      });
    }
  }

  public consume(): InputSnapshot {
    let kx = 0;
    let ky = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky += 1;

    if (kx !== 0 && ky !== 0) {
      const inv = 1 / Math.SQRT2;
      kx *= inv;
      ky *= inv;
    }

    const useTouch = Math.hypot(this.joyX, this.joyY) > 0.05;
    const moveX = useTouch ? this.joyX : kx;
    const moveY = useTouch ? this.joyY : ky;
    const mag = Math.hypot(moveX, moveY);
    const running = useTouch ? mag >= 0.78 : this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    const snap: InputSnapshot = {
      moveX,
      moveY,
      running,
      lightJustPressed: this.lightQueue,
      heavyJustPressed: this.heavyQueue,
      dodgeJustPressed: this.dodgeQueue,
      halfRageJustPressed: this.halfRageQueue,
      rageJustPressed: this.rageQueue,
      signatureUltJustPressed: this.sigUltQueue,
      switchWeaponStep: this.switchStepQueue,
      switchWeaponSlot: this.switchSlotQueue
    };

    this.lightQueue = false;
    this.heavyQueue = false;
    this.dodgeQueue = false;
    this.halfRageQueue = false;
    this.rageQueue = false;
    this.sigUltQueue = false;
    this.switchStepQueue = false;
    this.switchSlotQueue = null;

    return snap;
  }
}
