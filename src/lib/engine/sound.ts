// The engine's note, made from scratch with Web Audio. There is no recording: it's inspired by the high-revving,
// naturally aspirated V12 in the Aston Martin Valkyrie, and built from the moments these cylinders fire.
import { FIRE, fireAngle } from './mechanism';

const IDLE_RPM = 1000;
const TOP_RPM = 11100;
const HARMONICS = 240;

/** One wave holds a full cycle: twelve sharp exhaust pulses, each at the angle where its cylinder fires. */
const exhaustWave = (context: AudioContext) => {
  const pulses = [1, -1].flatMap((bank) => FIRE.map((_, cylinder) => ({ angle: fireAngle(bank, cylinder) / 2, strength: (bank > 0 ? 1 : 0.86) * (0.96 + Math.random() * 0.08) })));
  const real = new Float32Array(HARMONICS + 1);
  const imag = new Float32Array(HARMONICS + 1);
  for (let n = 1; n <= HARMONICS; n++) {
    // Short pulses keep the high harmonics strong, which is what makes it scream.
    const sharpness = Math.exp(-n / 70);
    pulses.forEach(({ angle, strength }) => {
      real[n] += Math.cos(n * angle) * strength * sharpness;
      imag[n] += Math.sin(n * angle) * strength * sharpness;
    });
  }
  return context.createPeriodicWave(real, imag);
};

/** Soft clipping, for a harder edge as it gets louder. */
const edge = () => Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 3));

const hiss = (context: AudioContext) => {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
};

const build = () => {
  const context = new AudioContext();
  const note = context.createOscillator();
  note.setPeriodicWave(exhaustWave(context));
  const air = hiss(context);
  const airTone = context.createBiquadFilter();
  airTone.type = 'bandpass';
  airTone.Q.value = 0.8;
  const airLevel = context.createGain();
  airLevel.gain.value = 0;
  const tone = context.createBiquadFilter();
  tone.type = 'lowpass';
  tone.Q.value = 1.2;
  // The exhaust pipe rings at one pitch more than the rest.
  const pipe = context.createBiquadFilter();
  pipe.type = 'peaking';
  pipe.Q.value = 1.4;
  pipe.gain.value = 7;
  const drive = context.createWaveShaper();
  drive.curve = edge();
  const volume = context.createGain();
  volume.gain.value = 0;
  const limiter = context.createDynamicsCompressor();
  note.connect(drive).connect(tone);
  air.connect(airTone).connect(airLevel).connect(tone);
  tone.connect(pipe).connect(volume).connect(limiter).connect(context.destination);
  note.start();
  air.start();
  return { context, note, airTone, airLevel, tone, pipe, volume };
};

/** Silent, and not even created, until `unlock` is called from a click or tap. */
export const createEngineSound = () => {
  let rig: ReturnType<typeof build> | null = null;
  return {
    unlock: () => {
      try {
        rig ??= build();
        void rig.context.resume();
      } catch {
        // No sound on this device; the engine still revs.
      }
    },
    /** `revs` runs from 0 (idle) to 1 (flat out), and `loudness` from 0 to 1. */
    set: (revs: number, loudness: number) => {
      if (!rig) return;
      const { context, note, airTone, airLevel, tone, pipe, volume } = rig;
      const now = context.currentTime;
      const rpm = IDLE_RPM + (TOP_RPM - IDLE_RPM) * revs;
      note.frequency.setTargetAtTime(rpm / 120, now, 0.03);
      tone.frequency.setTargetAtTime(700 + 8300 * revs, now, 0.05);
      pipe.frequency.setTargetAtTime(420 + 2500 * revs, now, 0.05);
      airTone.frequency.setTargetAtTime(400 + 1800 * revs, now, 0.05);
      airLevel.gain.setTargetAtTime(0.04 + 0.12 * revs, now, 0.05);
      volume.gain.setTargetAtTime(loudness * (0.13 + 0.12 * revs), now, 0.06);
    },
    destroy: () => {
      void rig?.context.close();
      rig = null;
    },
  };
};
