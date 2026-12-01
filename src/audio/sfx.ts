const AUDIO_FILES = {
  punch_light: './assets/audio/punch_light.wav',
  punch_heavy: './assets/audio/punch_heavy.wav',
  keyboard_clack: './assets/audio/keyboard_clack.wav',
  chair_clang: './assets/audio/chair_clang.wav',
  buddha_palm: './assets/audio/buddha_palm.wav',
  bsod_crash: './assets/audio/bsod_crash.wav',
  shield_break: './assets/audio/shield_break.wav',
  telegraph_alert: './assets/audio/telegraph_alert.wav',
  bgm_office: './assets/audio/bgm_office.wav',
  bgm_boss: './assets/audio/bgm_boss.wav'
} as const;

type AudioKey = keyof typeof AUDIO_FILES;

class ArcadeSfx {
  private ctx: AudioContext | null = null;
  private buffers = new Map<AudioKey, AudioBuffer>();
  private loadingStarted = false;

  private bgmPlaying = false;
  private bgmIntense = false;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmCurrentTrack: 'bgm_office' | 'bgm_boss' | null = null;
  private fallbackTimer: number | null = null;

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
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.ctx && !this.loadingStarted) {
      this.loadingStarted = true;
      void this.loadAllBuffers();
    }
  }

  private async loadAllBuffers(): Promise<void> {
    if (!this.ctx) return;
    await Promise.all(
      (Object.keys(AUDIO_FILES) as AudioKey[]).map(async (key) => {
        try {
          const res = await fetch(AUDIO_FILES[key]);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, decoded);
          if (this.bgmPlaying && (key === 'bgm_office' || key === 'bgm_boss') && !this.bgmSource) {
            this.syncBgmSource();
          }
        } catch {
          // Graceful fallback if offline/blocked
        }
      })
    );
  }

  private playBuffer(key: AudioKey, volume = 0.7, rate = 1.0): boolean {
    const ctx = this.ready();
    const buf = this.buffers.get(key);
    if (!ctx || !buf) return false;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain).connect(ctx.destination);
    src.start(ctx.currentTime);
    return true;
  }

  private duckBgm(duckTo = 0.08, durationSec = 0.85): void {
    if (!this.ctx || !this.bgmGain || this.muted) return;
    const now = this.ctx.currentTime;
    const targetVol = this.bgmIntense ? 0.3 : 0.24;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
    this.bgmGain.gain.linearRampToValueAtTime(duckTo, now + 0.04);
    this.bgmGain.gain.linearRampToValueAtTime(targetVol, now + durationSec);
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
    this.bgmPlaying = true;
    this.bgmIntense = intense;
    this.unlock();
    this.syncBgmSource();
  }

  private syncBgmSource(): void {
    if (!this.bgmPlaying || this.muted || !this.ctx) return;
    const desired: 'bgm_office' | 'bgm_boss' = this.bgmIntense ? 'bgm_boss' : 'bgm_office';
    if (this.bgmSource && this.bgmCurrentTrack === desired) return;

    const buf = this.buffers.get(desired) ?? this.buffers.get('bgm_office');
    if (buf) {
      if (this.fallbackTimer !== null) {
        window.clearTimeout(this.fallbackTimer);
        this.fallbackTimer = null;
      }
      if (this.bgmSource) {
        try {
          this.bgmSource.stop();
        } catch {
          // already stopped
        }
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const gain = this.ctx.createGain();
      gain.gain.value = this.bgmIntense ? 0.3 : 0.24;
      src.connect(gain).connect(this.ctx.destination);
      src.start(this.ctx.currentTime);
      this.bgmSource = src;
      this.bgmGain = gain;
      this.bgmCurrentTrack = desired;
    }
  }

  public setBgmIntensity(intense: boolean): void {
    if (this.bgmIntense === intense) return;
    this.bgmIntense = intense;
    if (this.bgmPlaying) {
      this.syncBgmSource();
    }
  }

  public stopBgm(): void {
    this.bgmPlaying = false;
    this.bgmCurrentTrack = null;
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
      } catch {
        // ignore
      }
      this.bgmSource = null;
      this.bgmGain = null;
    }
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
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
    const dur = heavy ? 0.14 : 0.085;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 450 : 760, now);
    filter.frequency.exponentialRampToValueAtTime(heavy ? 160 : 310, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(heavy ? 0.24 : 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  public playHit(heavy = false, combo = 1, keyboard = false): void {
    const jitter = 0.94 + Math.random() * 0.12 + Math.min(0.14, combo * 0.008);
    if (keyboard) {
      if (this.playBuffer('keyboard_clack', heavy ? 0.78 : 0.62, jitter)) {
        if (heavy) this.playBuffer('punch_heavy', 0.55, 0.95);
        return;
      }
    } else if (heavy) {
      if (this.playBuffer('punch_heavy', 0.85, 0.95 + Math.random() * 0.1)) {
        this.duckBgm(0.12, 0.35);
        return;
      }
    } else if (this.playBuffer('punch_light', 0.72, jitter)) {
      return;
    }

    // Fallback synth while buffers decode
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = keyboard ? 'square' : 'triangle';
    osc.frequency.setValueAtTime((heavy ? 150 : 210) * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + (heavy ? 0.16 : 0.09));
    gain.gain.setValueAtTime(heavy ? 0.4 : 0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + (heavy ? 0.17 : 0.1));
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (heavy ? 0.18 : 0.11));
  }

  public playChairClang(): void {
    if (this.playBuffer('chair_clang', 0.82, 0.95 + Math.random() * 0.1)) {
      this.duckBgm(0.12, 0.3);
      return;
    }
    this.playHit(true, 1, false);
  }

  public playBuddhaPalm(): void {
    this.duckBgm(0.04, 1.5);
    if (!this.playBuffer('buddha_palm', 0.95, 1.0)) {
      this.playRageBurst();
    }
  }

  public playBsodCrash(): void {
    this.duckBgm(0.05, 1.1);
    if (!this.playBuffer('bsod_crash', 0.9, 1.0)) {
      this.playRageBurst();
    }
  }

  public playShieldBreak(): void {
    this.duckBgm(0.08, 0.55);
    if (!this.playBuffer('shield_break', 0.88, 1.0)) {
      this.playBossAlarm();
    }
  }

  public playTelegraphAlert(): void {
    this.playBuffer('telegraph_alert', 0.45, 0.96 + Math.random() * 0.08);
  }

  public playKeyboardClack(): void {
    if (this.playBuffer('keyboard_clack', 0.65, 0.92 + Math.random() * 0.18)) return;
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
    this.duckBgm(0.08, 0.7);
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
    if (this.playBuffer('punch_heavy', 0.58, 1.25)) return;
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
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.002, now + 0.055);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** ⚡ High-voltage crackling taser arc */
  public playTaser(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.036;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(760 + (i % 2) * 520, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.045);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.005, t + 0.05);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.055);
    }
  }

  /** ⚔️ Cold metallic Katana unsheathe & slice */
  public playKatanaSlash(heavy = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const ring = ctx.createOscillator();
    const rg = ctx.createGain();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(heavy ? 2250 : 1850, now);
    ring.frequency.exponentialRampToValueAtTime(980, now + (heavy ? 0.28 : 0.16));
    rg.gain.setValueAtTime(heavy ? 0.22 : 0.15, now);
    rg.gain.exponentialRampToValueAtTime(0.003, now + (heavy ? 0.3 : 0.18));
    ring.connect(rg).connect(ctx.destination);
    ring.start(now);
    ring.stop(now + (heavy ? 0.32 : 0.19));

    const dur = heavy ? 0.2 : 0.12;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(heavy ? 3200 : 2400, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.005, now + dur);
    src.connect(bp).connect(ng).connect(ctx.destination);
    src.start(now);
  }

  /** 🔫 Sci-fi plasma laser pulse / heavy cannon boom */
  public playLaserShot(cannon = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = cannon ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(cannon ? 960 : 1480, now);
    osc.frequency.exponentialRampToValueAtTime(cannon ? 75 : 220, now + (cannon ? 0.36 : 0.14));
    g.gain.setValueAtTime(cannon ? 0.28 : 0.18, now);
    g.gain.exponentialRampToValueAtTime(0.004, now + (cannon ? 0.38 : 0.15));
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (cannon ? 0.4 : 0.16));
  }

  /** 🧹 Wet sloppy mop splash */
  public playMopSplash(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.18);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.19);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** 🍳 Heavy iron wok DONG + sizzle flame */
  public playWokClang(fire = false): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(fire ? 310 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(fire ? 140 : 285, now + 0.22);
    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.004, now + 0.24);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
    if (fire) this.playFoamSpray();
  }

  /** 📦 Packing tape gun zip & snap */
  public playTapeShot(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.07);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.005, now + 0.08);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** 🔄 Crisp Switch-weapon click */
  public playWeaponSwitch(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1440, now + 0.065);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.004, now + 0.075);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** 💰 Arcade coin pickup bling */
  public playCoinPickup(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1318, 1760].forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.003, t + 0.14);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /** 🌟 High-barrier [R] Signature Artifact Ultimate */
  public playSignatureUlt(isTech: boolean): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = isTech ? [220, 440, 880, 1320] : [130, 196, 261, 392];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = isTech ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(isTech ? f * 0.5 : f * 0.72, t + 0.45);
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.004, t + 0.48);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  public playWeaponPreview(id: string): void {
    this.unlock();
    if (id === 'baton') this.playTaser();
    else if (id === 'katana') this.playKatanaSlash(true);
    else if (id === 'laser') this.playLaserShot(true);
    else if (id === 'mop') this.playMopSplash();
    else if (id === 'wok') this.playWokClang(true);
    else if (id === 'tapegun') this.playTapeShot();
    else this.playHit(true, 5, false);
  }
}

export const sfx = new ArcadeSfx();
