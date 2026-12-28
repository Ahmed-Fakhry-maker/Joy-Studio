// Arcade sound effects for the hero joystick, synthesised with the Web Audio
// API: no audio files to download, and nothing plays until the visitor
// touches a control (browsers only allow audio after a user gesture).

export type ArcadeSound =
  | 'click'
  | 'boost'
  | 'shieldOn'
  | 'shieldOff'
  | 'modeOn'
  | 'modeOff'
  | 'trigger'
  | 'fire';

type Wave = OscillatorType;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const Context =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Context) return null;
    try {
      context = new Context();
    } catch {
      return null;
    }
    master = context.createGain();
    master.gain.value = 0.32;
    master.connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume().catch(() => {});
  return context;
}

/** One oscillator note with a fast attack and an exponential fade. */
function tone(
  ctx: AudioContext,
  wave: Wave,
  from: number,
  to: number,
  start: number,
  length: number,
  volume: number,
) {
  const at = ctx.currentTime + start;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, at);
  if (to !== from)
    oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(master!);
  oscillator.start(at);
  oscillator.stop(at + length + 0.03);
}

/** A burst of filtered white noise whose filter sweeps from one pitch to another. */
function noise(
  ctx: AudioContext,
  filter: BiquadFilterType,
  from: number,
  to: number,
  start: number,
  length: number,
  volume: number,
) {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const at = ctx.currentTime + start;
  const source = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = noiseBuffer;
  band.type = filter;
  band.frequency.setValueAtTime(from, at);
  if (to !== from) band.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(band).connect(gain).connect(master!);
  source.start(at);
  source.stop(at + length + 0.03);
}

function notes(
  ctx: AudioContext,
  wave: Wave,
  pitches: number[],
  step: number,
  length: number,
  volume: number,
) {
  pitches.forEach((pitch, i) =>
    tone(ctx, wave, pitch, pitch, i * step, length, volume),
  );
}

const sounds: Record<ArcadeSound, (ctx: AudioContext) => void> = {
  // The stick's micro-switch snapping as it enters or leaves a direction.
  click: (ctx) => {
    noise(ctx, 'highpass', 3200, 3200, 0, 0.018, 0.55);
    tone(ctx, 'square', 1900, 700, 0, 0.022, 0.12);
  },
  // Thrusters spooling up: a rising saw, an octave square and a rushing noise.
  boost: (ctx) => {
    tone(ctx, 'sawtooth', 160, 1100, 0, 0.38, 0.22);
    tone(ctx, 'square', 320, 2200, 0.04, 0.32, 0.08);
    noise(ctx, 'bandpass', 500, 5000, 0, 0.42, 0.3);
  },
  // Force field rising up around the ship, then collapsing when switched off.
  shieldOn: (ctx) => {
    notes(ctx, 'triangle', [523, 659, 784, 1047, 1319], 0.05, 0.12, 0.3);
    tone(ctx, 'sine', 1047, 2093, 0.05, 0.35, 0.12);
  },
  shieldOff: (ctx) => {
    notes(ctx, 'triangle', [1319, 1047, 784, 523, 392], 0.045, 0.11, 0.26);
    tone(ctx, 'sine', 1047, 260, 0, 0.3, 0.1);
  },
  // Precision mode: a two-tone blip, up when on and down when off.
  modeOn: (ctx) => notes(ctx, 'square', [660, 990], 0.07, 0.07, 0.14),
  modeOff: (ctx) => notes(ctx, 'square', [990, 660], 0.07, 0.07, 0.14),
  // A laser shot dropping in pitch, with a bright zap on top.
  trigger: (ctx) => {
    tone(ctx, 'square', 1700, 170, 0, 0.2, 0.2);
    tone(ctx, 'sine', 3400, 420, 0, 0.14, 0.12);
  },
  // The big action button: a punchy hit followed by a rising fanfare.
  fire: (ctx) => {
    noise(ctx, 'lowpass', 1600, 90, 0, 0.32, 0.5);
    tone(ctx, 'triangle', 140, 45, 0, 0.25, 0.4);
    notes(ctx, 'square', [392, 523, 659, 784, 1047], 0.05, 0.09, 0.12);
  },
};

/** Plays a sound now. Does nothing when muted or when audio is unavailable. */
export function playSound(name: ArcadeSound) {
  if (muted) return;
  const ctx = audio();
  if (!ctx || !master) return;
  try {
    sounds[name](ctx);
  } catch {
    // Audio is decoration: never let it break the controls.
  }
}

export const arcadeSounds = Object.keys(sounds) as ArcadeSound[];
