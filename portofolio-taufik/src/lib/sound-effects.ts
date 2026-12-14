"use client";

const MUTE_STORAGE_KEY = "portfolio-sfx-muted";
const MUTE_EVENT = "portfolio-sfx-mute-change";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (isSoundMuted()) return null;

  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;

    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
    window.dispatchEvent(new Event(MUTE_EVENT));
  } catch {
    // ignore storage errors in private mode
  }
}

export function subscribeSoundMute(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(MUTE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(MUTE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  if (!next) {
    playButtonClick();
  }
  return next;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/** Deep subtle gravitational hum on black hole hover */
export function playBlackHoleHover(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(95, now);
  osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.06, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.21);
}

/** Cosmic wormhole whoosh when clicking a black hole */
export function playBlackHoleWarp(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Sub-bass gravitational drop
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  subOsc.type = "triangle";
  subOsc.frequency.setValueAtTime(140, now);
  subOsc.frequency.exponentialRampToValueAtTime(38, now + 0.5);
  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.14, now + 0.06);
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
  subOsc.connect(subGain);
  subGain.connect(ctx.destination);
  subOsc.start(now);
  subOsc.stop(now + 0.54);

  // Shimmering fifth harmonic
  const shimmerOsc = ctx.createOscillator();
  const shimmerGain = ctx.createGain();
  shimmerOsc.type = "sine";
  shimmerOsc.frequency.setValueAtTime(440, now);
  shimmerOsc.frequency.exponentialRampToValueAtTime(660, now + 0.35);
  shimmerGain.gain.setValueAtTime(0.001, now);
  shimmerGain.gain.linearRampToValueAtTime(0.045, now + 0.08);
  shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
  shimmerOsc.connect(shimmerGain);
  shimmerGain.connect(ctx.destination);
  shimmerOsc.start(now);
  shimmerOsc.stop(now + 0.46);

  // Bandpass noise sweep
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.52);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 3.5;
  filter.frequency.setValueAtTime(1200, now);
  filter.frequency.exponentialRampToValueAtTime(180, now + 0.5);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.linearRampToValueAtTime(0.09, now + 0.08);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.53);
}

/** Smooth airy glass whoosh + harmonic glide for About Me photo center-slide */
export function playPhotoShift(toCentered: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Soft filtered air swoosh
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.38);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 2.4;
  filter.frequency.setValueAtTime(toCentered ? 320 : 950, now);
  filter.frequency.exponentialRampToValueAtTime(toCentered ? 1100 : 320, now + 0.36);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.linearRampToValueAtTime(0.055, now + 0.07);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.39);

  // Warm harmonic tone
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(toCentered ? 330 : 494, now);
  osc.frequency.exponentialRampToValueAtTime(toCentered ? 494 : 330, now + 0.34);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.06, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.39);
}

/** Soaring meteor whoosh + crystalline arrival bell chime for Download CV */
export function playMeteorLaunch(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Soaring plasma noise sweep
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.65);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 4;
  filter.frequency.setValueAtTime(450, now);
  filter.frequency.exponentialRampToValueAtTime(3200, now + 0.58);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.linearRampToValueAtTime(0.085, now + 0.06);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.64);

  // Rising whistle streak
  const streakOsc = ctx.createOscillator();
  const streakGain = ctx.createGain();
  streakOsc.type = "sine";
  streakOsc.frequency.setValueAtTime(520, now);
  streakOsc.frequency.exponentialRampToValueAtTime(1480, now + 0.58);
  streakGain.gain.setValueAtTime(0.001, now);
  streakGain.gain.linearRampToValueAtTime(0.04, now + 0.08);
  streakGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
  streakOsc.connect(streakGain);
  streakGain.connect(ctx.destination);
  streakOsc.start(now);
  streakOsc.stop(now + 0.61);

  // Arrival crystalline bell chime synchronized at ~600ms
  const chimeTime = now + 0.6;
  const chimeFreqs = [1046.5, 1567.98]; // C6 + G6
  chimeFreqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, chimeTime);

    gain.gain.setValueAtTime(0.001, chimeTime);
    gain.gain.linearRampToValueAtTime(idx === 0 ? 0.075 : 0.045, chimeTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, chimeTime + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(chimeTime);
    osc.stop(chimeTime + 0.47);
  });
}

/** Warm rising arpeggio + subtle swell when opening the Spotlight Filter Card */
export function playFilterExpand(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [392.0, 493.88, 587.33]; // G4, B4, D5

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.055, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.3);
  });
}

/** Soft descending swoosh when closing the Spotlight Filter Card */
export function playFilterCollapse(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 392.0]; // C5 -> G4

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.05;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.05, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.24);
  });
}

/** Crisp tactile UI click for buttons, nav, and project cards */
export function playButtonClick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.075);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.095);
}

/** Light minimal tick for ProjectSlider carousel slides */
export function playSlideTick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(860, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.04, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);
}
