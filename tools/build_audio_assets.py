#!/usr/bin/env python3
"""Generate rich layered arcade WAV SFX and 2-track loopable BGM for Angry Worker."""
import math
import os
import wave
import numpy as np

SR = 22050
OUT_DIR = "/Users/peigen/ceshi/angry-worker/public/assets/audio"
os.makedirs(OUT_DIR, exist_ok=True)


def save_wav(name: str, samples: np.ndarray) -> None:
    peak = float(np.max(np.abs(samples)))
    if peak > 0.96:
        samples = samples * (0.94 / peak)
    pcm = np.clip(samples * 32767.0, -32767, 32767).astype(np.int16)
    path = os.path.join(OUT_DIR, name)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    size_kb = os.path.getsize(path) / 1024.0
    print(f"wrote {name:20s} ({len(samples)/SR:.2f}s, {size_kb:.1f} KB)")


def lowpass(sig: np.ndarray, alpha: float) -> np.ndarray:
    out = np.empty_like(sig)
    prev = 0.0
    for i in range(len(sig)):
        prev = prev + alpha * (sig[i] - prev)
        out[i] = prev
    return out


def env_exp(t: np.ndarray, tau: float) -> np.ndarray:
    return np.exp(-t / max(1e-5, tau))


def build_sfx() -> None:
    rng = np.random.default_rng(42)

    # 1. punch_light.wav (0.14s): punchy snap + chest thud
    t = np.linspace(0, 0.14, int(SR * 0.14), endpoint=False)
    f_drop = 190 * np.exp(-t * 28) + 52
    phase = 2 * np.pi * np.cumsum(f_drop) / SR
    thud = np.sin(phase) * env_exp(t, 0.045)
    crack = lowpass(rng.standard_normal(len(t)), 0.45) * env_exp(t, 0.018) * 0.8
    save_wav("punch_light.wav", thud * 0.85 + crack * 0.65)

    # 2. punch_heavy.wav (0.34s): massive sub-bass drop + meaty crunch + tail
    t = np.linspace(0, 0.34, int(SR * 0.34), endpoint=False)
    f_sub = 160 * np.exp(-t * 16) + 36
    sub = np.tanh(np.sin(2 * np.pi * np.cumsum(f_sub) / SR) * 1.9) * env_exp(t, 0.14)
    crunch = lowpass(rng.standard_normal(len(t)), 0.28) * env_exp(t, 0.075) * 0.9
    snap = np.sin(2 * np.pi * 620 * t) * env_exp(t, 0.014) * 0.35
    save_wav("punch_heavy.wav", sub * 0.9 + crunch * 0.6 + snap)

    # 3. keyboard_clack.wav (0.16s): crisp blue-switch double-click + zap
    t = np.linspace(0, 0.16, int(SR * 0.16), endpoint=False)
    click1 = (np.sin(2 * np.pi * 2450 * t) + 0.7 * np.sin(2 * np.pi * 4900 * t)) * env_exp(t, 0.008)
    t2 = np.maximum(0.0, t - 0.028)
    click2 = ((t >= 0.028) * (np.sin(2 * np.pi * 2800 * t2) + 0.6 * rng.standard_normal(len(t))) * env_exp(t2, 0.01))
    zap = np.sin(2 * np.pi * (900 - 450 * t / 0.16) * t) * env_exp(t, 0.045) * 0.35
    save_wav("keyboard_clack.wav", click1 * 0.7 + click2 * 0.65 + zap)

    # 4. chair_clang.wav (0.32s): steel folding chair metallic hit
    t = np.linspace(0, 0.32, int(SR * 0.32), endpoint=False)
    modes = (
        np.sin(2 * np.pi * 418 * t) * 0.6
        + np.sin(2 * np.pi * 736 * t) * 0.55
        + np.sin(2 * np.pi * 1190 * t) * 0.42
        + np.sin(2 * np.pi * 1940 * t) * 0.25
    ) * env_exp(t, 0.11)
    slap = lowpass(rng.standard_normal(len(t)), 0.5) * env_exp(t, 0.015) * 0.8
    save_wav("chair_clang.wav", modes * 0.75 + slap * 0.65)

    # 5. buddha_palm.wav (1.45s): deep temple bell -> wind dive -> ground quake!
    t = np.linspace(0, 1.45, int(SR * 1.45), endpoint=False)
    bell = (
        np.sin(2 * np.pi * 146.8 * t) * 0.65
        + np.sin(2 * np.pi * 293.6 * t) * 0.38
        + np.sin(2 * np.pi * 440.0 * t) * 0.22
    ) * env_exp(t, 0.55)
    whoosh_mask = (t >= 0.08) & (t <= 0.36)
    whoosh_t = np.clip((t - 0.08) / 0.28, 0, 1)
    whoosh = lowpass(rng.standard_normal(len(t)), 0.15) * whoosh_mask * np.sin(np.pi * whoosh_t) * 0.8
    imp_t = np.maximum(0.0, t - 0.34)
    imp_mask = (t >= 0.34).astype(float)
    f_quake = 140 * np.exp(-imp_t * 9.0) + 34
    quake = np.tanh(np.sin(2 * np.pi * np.cumsum(f_quake) / SR) * 2.1) * env_exp(imp_t, 0.32) * imp_mask
    rumble = lowpass(rng.standard_normal(len(t)), 0.09) * env_exp(imp_t, 0.38) * imp_mask * 1.15
    save_wav("buddha_palm.wav", bell * 0.55 + whoosh + quake * 0.95 + rumble * 0.75)

    # 6. bsod_crash.wav (0.75s): Windows error dissonance + glitch burst
    t = np.linspace(0, 0.75, int(SR * 0.75), endpoint=False)
    chord = (
        np.sign(np.sin(2 * np.pi * 220 * t)) * 0.25
        + np.sign(np.sin(2 * np.pi * 233.08 * t)) * 0.25
        + np.sin(2 * np.pi * 587.33 * t) * 0.35
    ) * env_exp(t, 0.24)
    glitch = ((rng.random(len(t)) > 0.5).astype(float) * 2 - 1) * ((np.floor(t * 48) % 3) == 0) * env_exp(t, 0.18) * 0.3
    save_wav("bsod_crash.wav", lowpass(chord + glitch, 0.38))

    # 7. shield_break.wav (0.42s): crystalline shatter
    t = np.linspace(0, 0.42, int(SR * 0.42), endpoint=False)
    glass = sum(
        np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * env_exp(np.maximum(0, t - idx * 0.022), 0.09)
        for idx, f in enumerate([1820, 2460, 3190, 4120, 2940])
    ) * 0.28
    boom = np.sin(2 * np.pi * (120 * np.exp(-t * 14) + 45) * t) * env_exp(t, 0.1) * 0.55
    save_wav("shield_break.wav", glass + boom)

    # 8. telegraph_alert.wav (0.14s): clean crisp warning ping
    t = np.linspace(0, 0.14, int(SR * 0.14), endpoint=False)
    ping = (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * env_exp(t, 0.045)
    save_wav("telegraph_alert.wav", ping * 0.55)


def synth_bgm(name: str, bpm: float, intense: bool) -> None:
    rng = np.random.default_rng(99 if intense else 77)
    step_dur = 60.0 / bpm / 4.0  # 16th note
    n_steps = 64  # 4 bars (16 steps * 4)
    total_samples = int(round(n_steps * step_dur * SR))
    buf = np.zeros(total_samples, dtype=np.float64)

    bass_notes = (
        [55.0, 0, 55.0, 65.4, 73.4, 0, 82.4, 0, 55.0, 0, 98.0, 0, 82.4, 73.4, 65.4, 0] * 4
        if intense
        else [65.4, 0, 65.4, 0, 77.8, 0, 87.3, 98.0, 65.4, 0, 98.0, 0, 87.3, 0, 77.8, 73.4] * 4
    )
    lead_notes = (
        [440, 0, 523.25, 0, 587.3, 659.25, 0, 523.25, 440, 0, 659.25, 0, 784.0, 659.25, 587.3, 0] * 2
        + [523.25, 0, 659.25, 0, 784.0, 880.0, 0, 659.25, 587.3, 0, 659.25, 587.3, 523.25, 0, 440, 0] * 2
        if intense
        else [261.6, 0, 311.1, 0, 392.0, 0, 349.2, 0, 261.6, 0, 392.0, 466.16, 392.0, 0, 311.1, 0] * 4
    )

    step_samples = int(round(step_dur * SR))
    for s in range(n_steps):
        start = s * step_samples
        end = min(total_samples, start + step_samples + int(0.08 * SR))
        lt = np.arange(end - start) / SR

        # Kick on 0, 4, 8, 12 (+ extra syncopation in intense mode)
        if s % 4 == 0 or (intense and s % 16 in (6, 14)):
            f_k = 135 * np.exp(-lt * 26) + 44
            kick = np.sin(2 * np.pi * np.cumsum(f_k) / SR) * np.exp(-lt * 14) * 0.62
            buf[start:end] += kick

        # Snare on 4, 12
        if s % 16 in (4, 12):
            sn = lowpass(rng.standard_normal(len(lt)), 0.42) * np.exp(-lt * 22) * 0.34
            sn += np.sin(2 * np.pi * 195 * lt) * np.exp(-lt * 24) * 0.24
            buf[start:end] += sn

        # Crisp hi-hat on off-beats or every 2 steps
        if s % 2 == 1 or (intense and s % 2 == 0):
            hh = rng.standard_normal(len(lt)) * np.exp(-lt * 55) * (0.12 if s % 2 == 1 else 0.06)
            buf[start:end] += hh

        # Punchy slapped bass
        bf = bass_notes[s]
        if bf > 0:
            bass = (np.sin(2 * np.pi * bf * lt) * 0.65 + np.tanh(np.sin(2 * np.pi * bf * 2 * lt) * 1.4) * 0.3) * np.exp(-lt * 7.5)
            buf[start:end] += bass * 0.38

        # Staccato arcade synth lead
        lf = lead_notes[s]
        if lf > 0:
            lead = (np.sin(2 * np.pi * lf * lt) * 0.55 + np.sign(np.sin(2 * np.pi * lf * lt)) * 0.18) * np.exp(-lt * 10.5)
            buf[start:end] += lead * (0.22 if intense else 0.16)

    # Smooth micro-fade at loop edges so loop transitions have zero clicks
    fade = int(0.015 * SR)
    buf[:fade] *= np.linspace(0, 1, fade)
    buf[-fade:] *= np.linspace(1, 0, fade)
    save_wav(name, buf * 0.72)


if __name__ == "__main__":
    build_sfx()
    synth_bgm("bgm_office.wav", bpm=122.0, intense=False)
    synth_bgm("bgm_boss.wav", bpm=138.0, intense=True)
