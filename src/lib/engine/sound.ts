// The engine's note, made from scratch with Web Audio. There are no recordings or samples in it:
// every wave is worked out from the moments this engine's cylinders fire.
import { FIRE, fireAngle } from './mechanism';

const IDLE_RPM = 950;
const TOP_RPM = 8200;
const HARMONICS = 200;
/** Fixed pitches the exhaust rings at, whatever the revs. They give it the brassy bark of an open race pipe. */
const PIPE_RINGS = [
  { frequency: 480, gain: 6, q: 1.1 },
  { frequency: 1250, gain: 8, q: 1.3 },
  { frequency: 2900, gain: 7, q: 1.2 },
];

/**
 * One wave holds a full cycle of one bank: six exhaust pulses, each at the angle where its cylinder fires.
 * `sharp` pulses howl and soft ones rumble. Uneven strengths between cylinders make it growl.
 */
const bankWave = (context: AudioContext, bank: number, sharp: number, unevenness: number) => {
  const real = new Float32Array(HARMONICS + 1);
  const imag = new Float32Array(HARMONICS + 1);
  FIRE.forEach((_, cylinder) => {
    const angle = fireAngle(bank, cylinder) / 2;
    const strength = 1 + Math.sin(cylinder * 2.4 + bank) * unevenness;
    for (let n = 1; n <= HARMONICS; n++) {
      const level = strength * Math.exp(-n / sharp);
      real[n] += Math.cos(n * angle) * level;
      imag[n] += Math.sin(n * angle) * level;
    }
  });
  return context.createPeriodicWave(real, imag);
};

/** Soft clipping, for a harder edge as it gets louder. */
const edge = () => Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2.6));

const noise = (context: AudioContext, seconds: number, channels: number, shape: (progress: number) => number) => {
  const buffer = context.createBuffer(channels, context.sampleRate * seconds, context.sampleRate);
  for (let channel = 0; channel < channels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / data.length);
  }
  return buffer;
};

const build = () => {
  const context = new AudioContext();
  const gain = (value: number) => {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  };
  const filter = (type: BiquadFilterType, frequency: number, q: number, boost = 0) => {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.gain.value = boost;
    return node;
  };
  const air = context.createBufferSource();
  air.buffer = noise(context, 2, 1, () => 1);
  air.loop = true;

  // Each bank has its own exhaust, one a little to the left and one to the right.
  const howls: OscillatorNode[] = [];
  const growls: OscillatorNode[] = [];
  const push = gain(1);
  const growlLevel = gain(0.8);
  const howlLevel = gain(0.5);
  [1, -1].forEach((bank) => {
    const side = context.createStereoPanner();
    side.pan.value = bank * 0.3;
    const howl = context.createOscillator();
    howl.setPeriodicWave(bankWave(context, bank, 80, 0.1));
    const growl = context.createOscillator();
    growl.setPeriodicWave(bankWave(context, bank, 12, 0.3));
    howl.connect(howlLevel);
    growl.connect(growlLevel);
    howl.connect(side).connect(push);
    howls.push(howl);
    growls.push(growl);
  });
  howlLevel.connect(push);
  growlLevel.connect(push);

  // No engine holds a perfectly steady speed.
  const wander = gain(0);
  air.connect(filter('lowpass', 9, 0.7)).connect(wander);
  [...howls, ...growls].forEach(({ detune }) => wander.connect(detune));

  // The intake roar pulses with the cylinders instead of hissing steadily.
  const airTone = filter('bandpass', 600, 0.8);
  const airLevel = gain(0);
  const rasp = gain(0);
  howls[0].connect(rasp).connect(airLevel.gain);

  const drive = context.createWaveShaper();
  drive.curve = edge();
  drive.oversample = '2x';
  const tone = filter('lowpass', 900, 0.9);
  const volume = gain(0);
  const rings = PIPE_RINGS.map(({ frequency, gain: boost, q }) => filter('peaking', frequency, q, boost));
  const voice = rings.reduce<AudioNode>((from, ring) => from.connect(ring), push.connect(drive).connect(filter('highpass', 45, 0.7)).connect(tone));
  air.connect(airTone).connect(airLevel).connect(tone);
  voice.connect(volume);

  const crackle = gain(0);
  air.connect(filter('bandpass', 850, 0.6)).connect(crackle);

  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.002;
  // A short echo, as if it were outdoors near a wall.
  const echo = context.createConvolver();
  echo.buffer = noise(context, 0.7, 2, (progress) => Math.exp(-progress * 7));
  const echoLevel = gain(0.22);
  [volume, crackle].forEach((source) => {
    source.connect(limiter);
    source.connect(echo);
  });
  echo.connect(echoLevel).connect(limiter);
  limiter.connect(gain(0.55)).connect(context.destination);
  [...howls, ...growls, air].forEach((source) => source.start());
  return { context, howls, growls, growlLevel, push, wander, airTone, airLevel, rasp, crackle, tone, volume };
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
      const { context, howls, growls, growlLevel, push, wander, airTone, airLevel, rasp, crackle, tone, volume } = rig;
      const now = context.currentTime;
      const ease = (param: AudioParam, value: number, seconds = 0.05) => param.setTargetAtTime(value, now, seconds);
      const rpm = IDLE_RPM + (TOP_RPM - IDLE_RPM) * revs;
      [...howls, ...growls].forEach(({ frequency }) => ease(frequency, rpm / 120, 0.03));
      // The growl gives way to the howl as the revs climb.
      ease(growlLevel.gain, 1 - 0.55 * revs);
      ease(push.gain, lifting ? 0.6 : 0.8 + 1.5 * revs);
      ease(wander.gain, 1500 - 600 * revs);
      ease(tone.frequency, (lifting ? 900 : 1300) + 9500 * revs ** 1.3);
      ease(airTone.frequency, 400 + 1600 * revs);
      ease(airLevel.gain, 0.03 + 0.08 * revs);
      ease(rasp.gain, 0.05 + 0.2 * revs);
      ease(volume.gain, loudness * (0.3 + 0.22 * revs) * (lifting ? 0.6 : 1), 0.04);
      if (lifting && revs > 0.15 && now > nextPop) {
        crackle.gain.setValueAtTime(loudness * (0.6 + Math.random() * 1.1), now);
        crackle.gain.setTargetAtTime(0, now + 0.004, 0.014 + Math.random() * 0.03);
        nextPop = now + 0.045 + Math.random() * 0.14;
      }
    },
    destroy: () => {
      void rig?.context.close();
      rig = null;
    },
  };
};
