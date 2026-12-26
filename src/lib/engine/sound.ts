// The engine's note, made from scratch with Web Audio. There is no recording: it's inspired by the high-revving,
// naturally aspirated V12 in the Aston Martin Valkyrie, and built from the moments these cylinders fire.
import { FIRE, fireAngle } from './mechanism';

const IDLE_RPM = 1000;
const TOP_RPM = 11100;
const HARMONICS = 240;

/**
 * One wave holds a full cycle: twelve exhaust pulses, each at the angle where its cylinder fires.
 * Sharp pulses scream and soft ones rumble. Uneven strengths between cylinders make it growl.
 */
const exhaustWave = (context: AudioContext, sharp: number, unevenness: number) => {
  const pulses = [1, -1].flatMap((bank) => FIRE.map((_, cylinder) => ({ angle: fireAngle(bank, cylinder) / 2, strength: (bank > 0 ? 1 : 1 - unevenness) * (1 + (Math.random() - 0.5) * unevenness) })));
  const real = new Float32Array(HARMONICS + 1);
  const imag = new Float32Array(HARMONICS + 1);
  for (let n = 1; n <= HARMONICS; n++) {
    const sharpness = Math.exp(-n / sharp);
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
  const gain = (value: number) => {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  };
  const scream = context.createOscillator();
  scream.setPeriodicWave(exhaustWave(context, 90, 0.25));
  const growl = context.createOscillator();
  growl.setPeriodicWave(exhaustWave(context, 14, 0.5));
  const growlLevel = gain(0.8);
  // How hard the note is pushed into the clipping below.
  const push = gain(1);
  const air = hiss(context);
  const airTone = context.createBiquadFilter();
  airTone.type = 'bandpass';
  airTone.Q.value = 0.8;
  const airLevel = gain(0);
  // The intake roar pulses with the cylinders instead of hissing steadily.
  const rasp = gain(0);
  const tone = context.createBiquadFilter();
  tone.type = 'lowpass';
  tone.Q.value = 1.2;
  // The exhaust pipe rings at one pitch more than the rest.
  const pipe = context.createBiquadFilter();
  pipe.type = 'peaking';
  pipe.Q.value = 1.4;
  pipe.gain.value = 9;
  const drive = context.createWaveShaper();
  drive.curve = edge();
  const volume = gain(0);
  const crackle = gain(0);
  const crackleTone = context.createBiquadFilter();
  crackleTone.type = 'bandpass';
  crackleTone.frequency.value = 900;
  crackleTone.Q.value = 0.6;
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.002;
  scream.connect(push);
  growl.connect(growlLevel).connect(push);
  push.connect(drive).connect(tone);
  scream.connect(rasp).connect(airLevel.gain);
  air.connect(crackleTone).connect(crackle).connect(limiter);
  air.connect(airTone).connect(airLevel).connect(tone);
  tone.connect(pipe).connect(volume).connect(limiter).connect(gain(0.7)).connect(context.destination);
  scream.start();
  growl.start();
  air.start();
  return { context, scream, growl, push, airTone, airLevel, rasp, crackle, tone, pipe, volume };
};

/** Silent, and not even created, until `unlock` is called from a click or tap. */
export const createEngineSound = () => {
  let rig: ReturnType<typeof build> | null = null;
  let nextPop = 0;
  return {
    unlock: () => {
      try {
        rig ??= build();
        void rig.context.resume();
      } catch {
        // No sound on this device; the engine still revs.
      }
    },
    /** `revs` runs from 0 (idle) to 1 (flat out), and `loudness` from 0 to 1. The exhaust crackles while `lifting` off the throttle. */
    set: (revs: number, loudness: number, lifting = false) => {
      if (!rig) return;
      const { context, scream, growl, push, airTone, airLevel, rasp, crackle, tone, pipe, volume } = rig;
      const now = context.currentTime;
      const rpm = IDLE_RPM + (TOP_RPM - IDLE_RPM) * revs;
      [scream, growl].forEach(({ frequency }) => frequency.setTargetAtTime(rpm / 120, now, 0.03));
      push.gain.setTargetAtTime(lifting ? 0.8 : 1.2 + 2 * revs, now, 0.05);
      tone.frequency.setTargetAtTime(900 + 9600 * revs, now, 0.05);
      pipe.frequency.setTargetAtTime(420 + 2500 * revs, now, 0.05);
      airTone.frequency.setTargetAtTime(400 + 1800 * revs, now, 0.05);
      airLevel.gain.setTargetAtTime(0.05 + 0.16 * revs, now, 0.05);
      rasp.gain.setTargetAtTime(0.1 + 0.4 * revs, now, 0.05);
      volume.gain.setTargetAtTime(loudness * (0.24 + 0.2 * revs) * (lifting ? 0.6 : 1), now, 0.04);
      if (lifting && revs > 0.12 && now > nextPop) {
        crackle.gain.setValueAtTime(loudness * (0.5 + Math.random() * 0.9), now);
        crackle.gain.setTargetAtTime(0, now + 0.004, 0.012 + Math.random() * 0.02);
        nextPop = now + 0.05 + Math.random() * 0.13;
      }
    },
    destroy: () => {
      void rig?.context.close();
      rig = null;
    },
  };
};
