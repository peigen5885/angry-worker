class ArcadeSfx {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmIntense = false;
  public muted = false;

  constructor() {
    try {
      this.muted = localStorage.getItem('aw_muted') === '1';
    } catch {
      this.muted = false;
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
    }
    try {
      localStorage.setItem('aw_muted', this.muted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    return this.muted;
  }

  public startBgm(intense = false): void {
    this.bgmIntense = intense;
    if (this.bgmTimer !== null) return;
    this.unlock();
    const tick = (): void => {
      if (!this.muted && this.ctx) {
        const now = this.ctx.currentTime;
        const step = this.bgmStep % 16;
        // Arcade Funk/Rock Kick on 0, 4, 8, 10, 12
        if (step === 0 || step === 4 || step === 8 || step === 10 || step === 12) {
          const kick = this.ctx.createOscillator();
          const kg = this.ctx.createGain();
          kick.type = 'sine';
          kick.frequency.setValueAtTime(118, now);
          kick.frequency.exponentialRampToValueAtTime(40, now + 0.09);
          kg.gain.setValueAtTime(0.09, now);
          kg.gain.exponentialRampToValueAtTime(0.002, now + 0.1);
          kick.connect(kg).connect(this.ctx.destination);
          kick.start(now);
          kick.stop(now + 0.11);
        }
        // Snare crack on 4 and 12
        if (step === 4 || step === 12) {
          const osc = this.ctx.createOscillator();
          const sg = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
          sg.gain.setValueAtTime(0.055, now);
          sg.gain.exponentialRampToValueAtTime(0.002, now + 0.07);
          osc.connect(sg).connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
        }
        // Funk synth bassline riff
        const bassPattern = this.bgmIntense
          ? [110, 110, 146.8, 130.8, 110, 0, 164.8, 146.8, 98, 98, 130.8, 110, 146.8, 164.8, 196, 164.8]
          : [98, 0, 110, 130.8, 98, 0, 146.8, 130.8, 87.3, 0, 98, 110, 130.8, 0, 146.8, 110];
        const note = bassPattern[step];
        if (note > 0) {
          const bass = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const bg = this.ctx.createGain();
          bass.type = 'sawtooth';
          bass.frequency.setValueAtTime(note, now);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(this.bgmIntense ? 720 : 520, now);
          bg.gain.setValueAtTime(0.045, now);
          bg.gain.exponentialRampToValueAtTime(0.002, now + 0.14);
          bass.connect(filter).connect(bg).connect(this.ctx.destination);
          bass.start(now);
          bass.stop(now + 0.15);
        }
        this.bgmStep++;
      }
      this.bgmTimer = window.setTimeout(tick, this.bgmIntense ? 112 : 132);
    };
    tick();
  }

  public setBgmIntensity(intense: boolean): void {
    this.bgmIntense = intense;
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private ready(): AudioContext | null {
    if (this.muted) return null;
    this.unlock();
    return this.ctx;
  }

  public playSwing(heavy = false): void {
    const ctx = this.ready();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = heavy ? 0.14 : 0.09;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 450 : 750, now);
    filter.frequency.exponentialRampToValueAtTime(heavy ? 180 : 320, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(heavy ? 0.25 : 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  public playHit(heavy = false, combo = 1, keyboard = false): void {
    const ctx = this.ready();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const pitchBoost = Math.min(1.5, 1 + combo * 0.018);
    osc.type = keyboard ? 'square' : 'triangle';
    osc.frequency.setValueAtTime((heavy ? 150 : 210) * pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + (heavy ? 0.16 : 0.09));

    gain.gain.setValueAtTime(heavy ? 0.42 : 0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + (heavy ? 0.17 : 0.1));

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (heavy ? 0.18 : 0.11));

    if (keyboard) {
      this.playKeyboardClack();
    } else {
      // Crisp slap noise transient
      const dur = 0.05;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 2);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(heavy ? 0.28 : 0.18, now);
      ng.gain.exponentialRampToValueAtTime(0.01, now + dur);
      noise.connect(ng).connect(ctx.destination);
      noise.start(now);
    }
  }

  public playKeyboardClack(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.028;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1100 + i * 320, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.03);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.005, t + 0.035);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    }
  }

  public playCtrlZ(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.18);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playRageBurst(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.52);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.56);
  }

  public playPickup(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 780].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      g.gain.setValueAtTime(0.18, now + idx * 0.07);
      g.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.07 + 0.12);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.13);
    });
  }

  public playBossAlarm(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.22;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.linearRampToValueAtTime(620, t + 0.16);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + 0.19);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  public playCrateBreak(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.18;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + dur);
    src.connect(g).connect(ctx.destination);
    src.start(now);
  }

  public playFoamSpray(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.26;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - (i / d.length) * 0.7);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1400, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.01, now + dur);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(now);
  }

  public playDialogBlip(pitch = 420): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(pitch, now);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.002, now + 0.055);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}

export const sfx = new ArcadeSfx();
