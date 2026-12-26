// A V12 drawn with its own source code: it types itself out, bursts, gathers into parts, bolts itself together and runs.
import * as THREE from 'three';
import { createCodeSurface, type Style } from './codeSurface';
import * as shapes from './geometry';
import { CYCLE, FIRE, VEE, fireAngle, glow, pistonAt, valveLift } from './mechanism';
import { createEngineSound } from './sound';
import source from './mechanism.ts?raw';

const { PI } = Math;
const { Vector2, Vector3 } = THREE;
const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const smooth = (x: number) => { const c = clamp(x); return c * c * c * (c * (c * 6 - 15) + 10); };
/** How far to move towards a target in `dt` seconds, at any frame rate. */
const ease = (speed: number, dt: number) => 1 - Math.exp(-dt * speed);

const PALETTE = { deep: '#cc1c0a', mid: '#ff5a1c', tip: '#ffdca6', accent: '#4fc0ee' };
const WORD_SIZE = 0.026;
const INTRO_SECONDS = 99;
const INTRO_DONE = 4; // seconds until the code has become parts
const HOLD_APART = 3.5; // seconds before the parts start coming together
const TRAVEL = 0.2; // share of the assembly each part spends flying
const IDLE = 5.2; // radians a second
const FLAT_OUT = 38;
const REST = { yaw: -0.74, pitch: 0.13 };
const MAX_PIXELS = 3_200_000;

// ---------- Styles ----------
const style = (shade: number, run: Style['run'], axis: Style['axis'], extra: Partial<Style> = {}): Style => ({ shade, run, axis, accent: false, size: 1, dense: 1, edges: true, ...extra });
const LOOK = {
  block: style(0.4, 'along', 'x'),
  cut: style(0.95, 'along', 'x'),
  liner: style(0.5, 'around', 'y'),
  sump: style(0.62, 'along', 'x'),
  filter: style(0.85, 'around', 'z', { accent: true }),
  crank: style(1.1, 'around', 'x', { accent: true }),
  flywheel: style(0.8, 'around', 'x', { accent: true, size: 0.9 }),
  pulley: style(1, 'around', 'x', { accent: true, size: 0.8 }),
  rod: style(1.05, 'along', 'y', { size: 0.8 }),
  shell: style(1.1, 'around', 'x', { size: 0.6 }),
  piston: style(1.6, 'around', 'y', { size: 0.85, dense: 1.3 }),
  pin: style(1.2, 'around', 'x', { size: 0.6 }),
  ring: style(1.4, 'around', 'y', { size: 0.5, edges: false }),
  gasket: style(1.15, 'along', 'x'),
  head: style(0.55, 'along', 'x'),
  passage: style(0.3, 'along', 'x', { size: 0.7 }),
  bolt: style(1.3, 'around', 'y', { size: 0.6 }),
  valve: style(1.25, 'around', 'y', { size: 0.6 }),
  bucket: style(1.2, 'around', 'y', { size: 0.6 }),
  spring: style(1.15, 'around', 'y', { accent: true, size: 0.62, dense: 1.6, edges: false }),
  cam: style(1.2, 'around', 'x', { size: 0.75, dense: 1.3 }),
  sprocket: style(1.05, 'around', 'x', { accent: true, size: 0.75 }),
  chain: style(1.1, 'along', 'x', { accent: true }),
  plug: style(1.35, 'around', 'y', { size: 0.6 }),
  trumpet: style(1.15, 'around', 'y', { size: 0.9 }),
  cover: style(0.95, 'along', 'x'),
};

type Triple = [number, number, number];
type Part = {
  name: string;
  group: THREE.Group;
  /** Where the part floats while the engine is apart. */
  away: THREE.Vector3;
  direction: THREE.Vector3;
  /** When it flies home during the assembly, from 0 to 1. */
  at: number;
  /** How far it still is from home: 1 is fully apart. */
  apart: number;
  seed: number;
  middle: THREE.Vector3;
  lowest: number;
  // A spring, so parts recoil from the cursor.
  pull: number;
  pullSpeed: number;
};

export type EngineOptions = {
  /** The element whose box says where the engine stands. The canvas itself covers the whole hero. */
  slot: HTMLElement;
  /** How many four-character words to draw. */
  words: number;
  /** Small layouts get larger words. */
  narrow: () => boolean;
  /** Draw one still frame, with no motion. */
  still: boolean;
  signal: AbortSignal;
  onTurn?: () => void;
  /** The part under the cursor (or a tap) while the engine is apart, and where on the page to label it. */
  onPoint?: (part: { name: string; x: number; y: number } | null) => void;
};
export type Engine = {
  /** Holds the throttle open or lets go. The longer it's held, the higher it revs. Call it from a click or key press so it may make a sound. */
  setThrottle: (open: boolean) => void;
  /** Takes the engine apart, or puts it back together. */
  setApart: (apart: boolean) => void;
  destroy: () => void;
};

/** Builds the engine on the canvas. Resolves to null when WebGL isn't available or it was cancelled. */
export const createEngine = async (canvas: HTMLCanvasElement, { slot, words, narrow, still, signal, onTurn, onPoint }: EngineOptions): Promise<Engine | null> => {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 80);
  const surface = createCodeSurface({ source, words, wordSize: WORD_SIZE * (narrow() ? 1.35 : 1), scale: 3.4, palette: PALETTE });
  const { uniforms } = surface;
  const sound = createEngineSound();
  const mesh = surface.dress;

  // ---------- Assembly ----------
  const engine = new THREE.Group();
  scene.add(engine);
  const parts: Part[] = [];
  const addPart = (parent: THREE.Object3D, name: string, away: Triple, at: number, ...items: THREE.Object3D[]) => {
    const group = new THREE.Group();
    group.add(...items);
    parent.add(group);
    const offset = new Vector3(...away);
    const direction = offset.lengthSq() ? offset.clone().normalize() : new Vector3(0, -1, 0);
    const part: Part = { name, group, away: offset, direction, at, apart: 1, seed: parts.length * 1.7, middle: new Vector3(), lowest: 0, pull: 0, pullSpeed: 0 };
    parts.push(part);
    return part;
  };

  // Everything the two banks share.
  const crank = mesh(shapes.crank(), LOOK.crank);
  const flywheel = mesh(shapes.flywheel(), LOOK.flywheel);
  const pulley = mesh(shapes.damper(), LOOK.pulley);
  addPart(engine, 'Oil sump', [0, -1, 0], 0, mesh(shapes.pan(), LOOK.sump));
  addPart(engine, 'Crankcase', [0, 0, -1.5], 0.05, mesh(shapes.crankcase(), LOOK.block), mesh(shapes.caseCuts(), LOOK.cut));
  addPart(engine, 'Oil filter', [0.3, 0, -2.6], 0.2, mesh(shapes.oilFilter(), LOOK.filter));
  addPart(engine, 'Crankshaft', [0, -0.3, 0], 0.12, crank);
  addPart(engine, 'Flywheel', [-1.1, -0.3, 0], 0.3, flywheel);
  addPart(engine, 'Crank pulley', [1.2, -0.3, 0], 0.88, pulley);

  const shape = {
    block: shapes.block(), cuts: shapes.blockCuts(), liners: shapes.liners(), rod: shapes.rod(), shell: shapes.shells(), piston: shapes.piston(), pin: shapes.pin(), rings: shapes.rings(),
    gasket: shapes.gasket(), head: shapes.head(), headCut: shapes.headCut(), passages: shapes.passages(), capBolts: shapes.capBolts(), valve: shapes.valve(), spring: shapes.spring(), bucket: shapes.retainer(),
    sprocket: shapes.camSprocket(), crankSprocket: shapes.crankSprocket(), plug: shapes.plug(), trumpets: shapes.trumpets(), bolt: shapes.headBolt(), cover: shapes.cover(), coverBolts: shapes.coverBolts(),
  };
  const chainPath = shapes.chain();
  const pistons: { bank: number; cylinder: number; x: number; fire: number; rod: THREE.Object3D; riding: THREE.Object3D[] }[] = [];
  const valves: { fire: number; peak: number; valve: THREE.Object3D; bucket: THREE.Object3D; spring: THREE.Object3D }[] = [];
  const camshafts: { bank: number; turning: THREE.Object3D[] }[] = [];
  const chains: { bank: number; links: THREE.InstancedMesh[] }[] = [];
  const bolts: { bolt: THREE.Object3D; part: Part }[] = [];
  const crankSprockets: THREE.Object3D[] = [];

  // The second bank is the first one in a mirror, half a rod's width along the crank.
  [1, -1].forEach((bank) => {
    const group = new THREE.Group();
    group.rotation.x = bank * VEE;
    group.scale.z = bank;
    group.position.x = -0.1 * bank;
    engine.add(group);
    const fire = FIRE.map((_, cylinder) => fireAngle(bank, cylinder));
    const late = bank < 0 ? 0.022 : 0;
    const add = (name: string, [x, y, z]: Triple, at: number, ...items: THREE.Object3D[]) => addPart(group, name, [x, y * 0.7, z], at + late, ...items);

    const crankSprocket = mesh(shape.crankSprocket, LOOK.sprocket);
    crankSprocket.position.x = group.position.x;
    crankSprockets.push(crankSprocket);

    add('Cylinder block', [0, 0.35, -0.1], 0.08, mesh(shape.block, LOOK.block), mesh(shape.cuts, LOOK.cut));
    add('Cylinder liners', [0, 1, 0.35], 0.16, mesh(shape.liners, LOOK.liner));
    shapes.cylX.forEach((x, cylinder) => {
      const at = 0.3 + cylinder * 0.022;
      const rod = new THREE.Group();
      rod.add(mesh(shape.rod, LOOK.rod), mesh(shape.shell, LOOK.shell));
      const piston = mesh(shape.piston, LOOK.piston);
      const pin = mesh(shape.pin, LOOK.pin);
      const rings = mesh(shape.rings, LOOK.ring);
      add('Connecting rod', [0, 0.5, 1.25], at, rod);
      add('Piston', [0, 1.25, 1.2], at + 0.03, piston);
      add('Wrist pin', [0, 0.95, 1.9], at + 0.05, pin);
      add('Piston rings', [0, 1.75, 1.2], at + 0.06, rings);
      pistons.push({ bank, cylinder, x, fire: fire[cylinder], rod, riding: [piston, pin, rings] });
    });
    add('Head gasket', [0, 2.05, 0], 0.46, mesh(shape.gasket, LOOK.gasket));
    add('Cylinder head', [0, 2.6, -0.1], 0.5, mesh(shape.head, LOOK.head), mesh(shape.headCut, LOOK.cut), mesh(shape.passages, LOOK.passage), mesh(shape.capBolts, LOOK.bolt));

    // Four valves a cylinder: the exhaust pair on the outside, the intake pair facing the valley.
    [1, -1].forEach((side) => {
      const sideDelay = side > 0 ? 0 : 0.03;
      const label = side > 0 ? 'Exhaust' : 'Intake';
      const hold = (geometry: THREE.BufferGeometry, look: Style) => {
        const items = shapes.cylX.map((x) => {
          const holder = new THREE.Group();
          holder.position.set(x, shapes.SEAT, side * 0.2);
          holder.rotation.x = side * shapes.TILT;
          holder.add(mesh(geometry, look));
          return holder;
        });
        return { items, bodies: items.map((holder) => holder.children[0]) };
      };
      const [valve, spring, bucket] = [hold(shape.valve, LOOK.valve), hold(shape.spring, LOOK.spring), hold(shape.bucket, LOOK.bucket)];
      add(`${label} valves`, [0, 1.75, side * 0.6], 0.58 + sideDelay, ...valve.items);
      add('Valve springs', [0, 3.35, side * 0.4], 0.62 + sideDelay, ...spring.items);
      add('Cam followers', [0, 3.85, side * 0.45], 0.65 + sideDelay, ...bucket.items);
      const peak = side > 0 ? shapes.EX_PEAK : shapes.IN_PEAK;
      fire.forEach((angle, i) => valves.push({ fire: angle, peak, valve: valve.bodies[i], bucket: bucket.bodies[i], spring: spring.bodies[i] }));

      const shaft = mesh(shapes.cam(side, bank, fire), LOOK.cam);
      const sprocket = mesh(shape.sprocket, LOOK.sprocket);
      [shaft, sprocket].forEach((item) => item.position.set(0, shapes.camY, side * shapes.camZ));
      camshafts.push({ bank, turning: [shaft, sprocket] });
      add(`${label} camshaft`, [0, 4.1, side * 0.55], 0.7 + sideDelay, shaft);
      add('Cam sprocket', [0.7, 3.6, side * 0.45], 0.78, sprocket);
    });

    const plugs = shapes.cylX.map((x) => {
      const plug = new THREE.Group();
      plug.add(mesh(shape.plug.metal, LOOK.plug), mesh(shape.plug.ceramic, LOOK.plug));
      plug.position.x = x;
      return plug;
    });
    add('Spark plugs', [0, 4.75, 0], 0.76, ...plugs);
    add('Intake trumpets', [0, 3, -0.2], 0.74, mesh(shape.trumpets, LOOK.trumpet));
    const links = [true, false].map((outer) => surface.dressCopies(shapes.link(outer), LOOK.chain, Math.ceil(chainPath.count / 2)));
    links[1].count = Math.floor(chainPath.count / 2);
    chains.push({ bank, links });
    add('Timing chain', [1.2, 0.9, 0], 0.83, ...links);
    shapes.boltSpots.forEach((spot, i) => {
      const bolt = mesh(shape.bolt, LOOK.bolt);
      bolt.position.set(...spot);
      bolts.push({ bolt, part: add('Head bolt', [0, 5.5, 0], 0.8 + i * 0.009, bolt) });
    });
    add('Cam cover', [0, 5.6, -0.2], 0.93, mesh(shape.cover, LOOK.cover), mesh(shape.coverBolts, LOOK.bolt));
  });
  addPart(engine, 'Crank sprockets', [0.75, -0.3, 0], 0.8, ...crankSprockets);

  // ---------- Mechanism ----------
  const WORDS_PER_LINK = 6;
  const chainWords = chains.map(({ links }) => surface.follow(links[0], chainPath.count * WORDS_PER_LINK, 0.55));
  const from = new Vector2();
  const to = new Vector2();
  const linkMatrix = new THREE.Matrix4();
  const moveChain = (index: number, angle: number) => {
    const { bank, links } = chains[index];
    const { geometry, position, normal, aDir } = chainWords[index];
    const step = chainPath.total / chainPath.count;
    for (let i = 0; i < chainPath.count; i++) {
      chainPath.sample(bank * angle * 0.2 + i * step, from);
      chainPath.sample(bank * angle * 0.2 + (i + 1) * step, to);
      const dz = (to.x - from.x) / step;
      const dy = (to.y - from.y) / step;
      const z = (from.x + to.x) / 2;
      const y = (from.y + to.y) / 2;
      linkMatrix.makeRotationX(-Math.atan2(dy, dz)).setPosition(shapes.CHAIN_X, y, z);
      links[i % 2].setMatrixAt(i >> 1, linkMatrix);
      // Two words on each face of the link, and one on each edge.
      for (let k = 0; k < WORDS_PER_LINK; k++) {
        const at = (i * WORDS_PER_LINK + k) * 3;
        const side = k < 4 ? (k < 2 ? 1 : -1) : 0;
        const out = side ? (k % 2 ? 0.017 : -0.017) : k === 4 ? 0.036 : -0.036;
        position.set([shapes.CHAIN_X + side * 0.075, y - dz * out, z + dy * out], at);
        normal.set(side ? [side, 0, 0] : [0, -dz * Math.sign(out), dy * Math.sign(out)], at);
        aDir.set([0, dy, dz], at);
      }
    }
    links.forEach(({ instanceMatrix }) => { instanceMatrix.needsUpdate = true; });
    ['position', 'normal', 'aDir'].forEach((name) => { geometry.attributes[name].needsUpdate = true; });
  };

  const runMechanism = (angle: number, speed: number) => {
    [crank, flywheel, pulley, ...crankSprockets].forEach(({ rotation }) => { rotation.x = angle; });
    camshafts.forEach(({ bank, turning }) => turning.forEach(({ rotation }) => { rotation.x = (bank * angle) / 2; }));
    pistons.forEach(({ bank, cylinder, x, fire, rod, riding }) => {
      const { y, z, wrist, lean } = pistonAt(bank, cylinder, angle);
      rod.position.set(x, y, z);
      rod.rotation.x = lean;
      riding.forEach(({ position }) => position.set(x, wrist, 0));
      surface.light(riding[0], clamp(speed / 4) * glow(fire, angle) * 0.9);
    });
    valves.forEach(({ fire, peak, valve, bucket, spring }) => {
      const open = valveLift(fire, peak, angle);
      const length = shapes.SPRING_TO - shapes.SPRING_FROM;
      valve.position.y = bucket.position.y = -open;
      spring.position.y = shapes.SPRING_FROM;
      spring.scale.y = (length - open) / length;
    });
    chains.forEach((_, i) => moveChain(i, angle));
  };

  // ---------- State ----------
  const turn = { yaw: still ? REST.yaw : REST.yaw - 0.5, pitch: REST.pitch, yawSpeed: 0, pitchSpeed: 0, idle: 99, held: false, x: 0, y: 0, moved: 0 };
  const pointer = { x: 0, y: 0, inside: false };
  const cursor = { x: 0, y: 0, on: 0, stir: 0 };
  let place = { x: 0, y: 0, width: 1, height: 1, slotWidth: 1, slotHeight: 1, pageY: 0 };
  let clock = still ? INTRO_SECONDS : 0;
  let time = 0;
  let build = still ? 1 : 0;
  let wantTogether = true;
  let wait = HOLD_APART;
  let angle = 0.6;
  let speed = 0;
  let rev = 0;
  let throttle = false;
  let blip = 0; // seconds of throttle a quick tap still owes
  let loudness = 0;
  let pointed: Part | null = null;
  let pointedAt = 0;
  let scatter = 0;
  let jolt = 0;
  let frame = 0;
  let last = performance.now();
  let visible = true;
  let slowFrames = 0;
  let quality = Math.min(window.devicePixelRatio || 1, 1.75);

  const measure = () => {
    const box = canvas.getBoundingClientRect();
    const spot = slot.getBoundingClientRect();
    const width = Math.max(box.width, 1);
    const height = Math.max(box.height, 1);
    place = { x: spot.left - box.left + spot.width / 2, y: spot.top - box.top + spot.height / 2, width, height, slotWidth: spot.width, slotHeight: spot.height, pageY: spot.top + window.scrollY + spot.height / 2 };
    renderer.setPixelRatio(Math.min(quality, Math.sqrt(MAX_PIXELS / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const poseParts = (dt: number) => {
    parts.forEach((part) => {
      const { group, away, direction, seed } = part;
      const before = part.apart;
      const k = 1 - smooth((build * (1 + TRAVEL) - part.at) / TRAVEL);
      part.apart = k;
      if (wantTogether && before > 0.002 && k <= 0.002) jolt = Math.min(jolt + 0.5, 1);
      const drift = k * 0.05;
      group.position.set(away.x * k + Math.sin(time * 0.6 + seed) * drift, away.y * k + Math.sin(time * 0.8 + seed * 2) * drift, away.z * k + Math.cos(time * 0.5 + seed) * drift);
      group.position.addScaledVector(direction, part.pull);
      group.rotation.set(Math.sin(time * 0.5 + seed) * k * 0.02, 0, Math.sin(time * 0.4 + seed * 3) * k * 0.012);
    });
    bolts.forEach(({ bolt, part }) => { bolt.rotation.y = part.apart * 16; });

    const h = Math.min(dt, 0.03);
    const onScreen = new Vector3();
    parts.forEach((part) => {
      part.group.localToWorld(onScreen.copy(part.middle)).project(camera);
      const dx = ((onScreen.x - cursor.x) * place.width) / place.height;
      const dy = onScreen.y - cursor.y;
      const near = Math.exp(-(dx * dx + dy * dy) * 22) * cursor.on;
      part.pullSpeed += ((near * mix(0.05, 0.3, smooth(part.apart * 3)) - part.pull) * 95 - part.pullSpeed * 6.5) * h;
      part.pull += part.pullSpeed * h;
    });
  };

  const turnEngine = (dt: number) => {
    if (turn.held) return;
    turn.idle += dt;
    turn.yawSpeed *= Math.exp(-dt * 1.7);
    turn.pitchSpeed *= Math.exp(-dt * 3.5);
    turn.yaw += turn.yawSpeed * dt;
    turn.pitch = clamp(turn.pitch + turn.pitchSpeed * dt, -0.05, 1.35);
    // Left alone, it drifts back to its best side.
    const calm = still ? 0 : smooth((turn.idle - 3) / 3);
    const rest = REST.yaw + Math.sin(time * 0.22) * 0.32 - (1 - smooth(build)) * 0.35;
    turn.yaw += Math.atan2(Math.sin(rest - turn.yaw), Math.cos(rest - turn.yaw)) * calm * ease(1.1, dt);
    turn.pitch += (REST.pitch - turn.pitch) * calm * ease(0.9, dt);
  };

  const look = new Vector3();
  const middle = new Vector3();
  const aim = () => {
    // Wide while the parts hang in the air, closer once it's whole.
    const open = 1 - smooth((build - 0.6) / 0.4);
    const { width, height, slotWidth, slotHeight, x, y } = place;
    const unit = Math.min(slotWidth / mix(9.6, 11.6, open), slotHeight / mix(5.8, 9.8, open));
    const halfView = Math.tan((camera.fov * PI) / 360);
    const distance = height / unit / (2 * halfView);
    const shake = jolt * 0.012 + (speed / FLAT_OUT) ** 2 * 0.016;
    look.set(0.1, mix(1.3, 2.1, open), 0);
    camera.position.set(0, Math.sin(turn.pitch) * distance, Math.cos(turn.pitch) * distance).add(look);
    camera.lookAt(look);
    camera.setViewOffset(width, height, width / 2 - x, height / 2 - y, width, height);
    engine.rotation.y = turn.yaw;
    engine.position.set(Math.sin(time * 71) * shake, Math.sin(time * 93) * shake, 0);
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();

    const centreX = (x / width) * 2 - 1;
    const centreY = 1 - (y / height) * 2;
    middle.set(0, 1.4, 0).applyMatrix4(engine.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    uniforms.uAspect.value = width / height;
    uniforms.uCentre.value.set(centreX, centreY);
    // The opening code is 64 characters wide and fits inside the slot.
    uniforms.uCell.value = ((slotWidth * 0.7) / 64 / 0.62) * (2 / height);
    uniforms.uPixel.value = canvas.height / 2;
    uniforms.uLight.value.set((cursor.x - centreX) * halfView * distance * (width / height), (cursor.y - centreY) * halfView * distance, 3 - distance);
    uniforms.uDepth.value.set(middle.z, mix(2.6, 6, open), 0);
    uniforms.uFloor.value = -1.16 - open;
  };

  const followCursor = (dt: number) => {
    const { x, y } = cursor;
    const aspect = place.width / place.height;
    cursor.x += (pointer.x - x) * ease(16, dt);
    cursor.y += (pointer.y - y) * ease(16, dt);
    cursor.on += ((pointer.inside && !turn.held ? 1 : 0) - cursor.on) * ease(8, dt);
    const vx = clamp(((cursor.x - x) * aspect) / dt, -5, 5) * cursor.on;
    const vy = clamp((cursor.y - y) / dt, -5, 5) * cursor.on;
    const fast = Math.hypot(vx, vy);
    cursor.stir += (clamp(fast * 0.45) - cursor.stir) * ease(fast > 1 ? 14 : 2.2, dt);
    uniforms.uPointer.value.set(cursor.x, cursor.y);
    uniforms.uWind.value.set(vx * 0.07, vy * 0.07);
    uniforms.uStir.value = cursor.stir;
    uniforms.uGlow.value = cursor.on * 1.5;
  };

  /** Names a part, and lights it up. */
  const point = (part: Part | null, x = 0, y = 0) => {
    if (part !== pointed) pointed?.group.traverse((item) => surface.light(item, 0));
    pointed = part;
    onPoint?.(part && { name: part.name, x, y });
  };
  const ray = new THREE.Raycaster();
  const partAt = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    // A few tries around the cursor, so thin parts are easy to hit.
    for (const [dx, dy] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]]) {
      ray.setFromCamera(new Vector2(((x + dx - box.left) / box.width) * 2 - 1, 1 - ((y + dy - box.top) / box.height) * 2), camera);
      let hit: THREE.Object3D | null = ray.intersectObject(engine)[0]?.object ?? null;
      while (hit) {
        const part = parts.find(({ group }) => group === hit);
        if (part) return part.apart > 0.5 ? part : null;
        hit = hit.parent;
      }
    }
    return null;
  };

  const draw = () => {
    renderer.clear();
    if (uniforms.uFill.value > 0.01) {
      // A dim reflection first: the same scene, flipped below the floor. Parts too high to show in it are skipped.
      const floor = uniforms.uFloor.value;
      const origin = new Vector3();
      parts.forEach(({ group, lowest }) => { group.visible = group.getWorldPosition(origin).y + lowest < floor + 3.1; });
      scene.scale.y = -0.72;
      scene.position.y = floor * 1.72;
      surface.showWords(false);
      uniforms.uReflect.value = 1;
      renderer.render(scene, camera);
      renderer.clearDepth();
      uniforms.uReflect.value = 0;
      surface.showWords(true);
      scene.scale.y = 1;
      scene.position.y = 0;
      parts.forEach(({ group }) => { group.visible = true; });
    }
    renderer.render(scene, camera);
  };

  const step = (dt: number) => {
    time += dt;
    clock += dt;
    if (wait > 0) wait -= dt;
    else build = clamp(build + (wantTogether ? dt / 5 : -dt / 2.4));
    // Scrolling away breaks the engine back into code.
    const top = (place.pageY - window.scrollY) / window.innerHeight;
    const gone = clamp((0.34 - top) / 0.42) * clamp(window.scrollY / 80);
    scatter += (gone - scatter) * ease(6, dt);

    const running = build >= 0.999 && !still;
    const revving = running && (throttle || blip > 0);
    if (revving) blip -= dt;
    rev = clamp(rev + (revving ? dt / 1.7 : -dt / 1.1));
    speed += ((running ? IDLE + (FLAT_OUT - IDLE) * rev : 0) - speed) * ease(running ? 5 : 4, dt);
    loudness += ((revving || rev > 0.05 ? 1 : 0) - loudness) * ease(revving ? 12 : 2.5, dt);
    sound.set(clamp((speed - IDLE) / (FLAT_OUT - IDLE)), visible ? loudness : 0, running && !revving && rev > 0.05);
    angle = (angle + speed * dt) % CYCLE;
    jolt *= Math.exp(-dt * 9);

    followCursor(dt);
    turnEngine(dt);
    poseParts(dt);
    runMechanism(angle, speed);
    if (pointed && pointed.apart < 0.5) point(null);
    pointed?.group.traverse((item) => surface.light(item, 0.55));
    aim();
    surface.setTime(clock, still ? 0 : scatter);
    draw();
  };

  // ---------- Write the code over it ----------
  engine.updateMatrixWorld(true);
  runMechanism(angle, 0);
  engine.updateMatrixWorld(true);
  parts.forEach((part) => {
    const box = new THREE.Box3().setFromObject(part.group);
    part.lowest = box.min.y;
    part.group.worldToLocal(box.getCenter(part.middle));
  });
  await surface.write(signal);
  const dispose = () => { surface.dispose(); renderer.dispose(); sound.destroy(); };
  if (signal.aborted) {
    dispose();
    return null;
  }

  // ---------- Input ----------
  const listeners = new AbortController();
  const listen = <K extends keyof HTMLElementEventMap>(type: K, handler: (event: HTMLElementEventMap[K]) => void) => canvas.addEventListener(type, handler, { signal: listeners.signal });
  const redraw = () => { if (still) step(0.0001); };
  const release = () => {
    if (!turn.held) return;
    if (performance.now() - turn.moved > 90) turn.yawSpeed = turn.pitchSpeed = 0;
    turn.held = false;
    turn.idle = 0;
    canvas.classList.remove('held');
  };
  let pressed = { x: 0, y: 0 };
  let tapLabel = 0;
  canvas.classList.add('grab');
  listen('pointerdown', (event) => {
    if (event.button) return;
    Object.assign(turn, { held: true, yawSpeed: 0, pitchSpeed: 0, x: event.clientX, y: event.clientY, moved: performance.now() });
    pressed = { x: event.clientX, y: event.clientY };
    point(null);
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('held');
  });
  listen('pointermove', (event) => {
    if (turn.held) {
      const now = performance.now();
      const dt = Math.max((now - turn.moved) / 1000, 0.004);
      const yaw = (event.clientX - turn.x) * 0.0068;
      const pitch = (event.clientY - turn.y) * 0.0052;
      turn.yaw += yaw;
      turn.pitch = clamp(turn.pitch + pitch, -0.05, 1.35);
      turn.yawSpeed = mix(turn.yawSpeed, clamp(yaw / dt, -6, 6), 0.35);
      turn.pitchSpeed = mix(turn.pitchSpeed, clamp(pitch / dt, -4, 4), 0.35);
      Object.assign(turn, { x: event.clientX, y: event.clientY, moved: now });
      onTurn?.();
      redraw();
    } else if (event.pointerType !== 'touch') {
      const box = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.y = 1 - ((event.clientY - box.top) / box.height) * 2;
      if (!pointer.inside) Object.assign(cursor, { x: pointer.x, y: pointer.y });
      pointer.inside = true;
      const now = performance.now();
      if (now - pointedAt > 50 && clock > INTRO_DONE) {
        pointedAt = now;
        point(partAt(event.clientX, event.clientY), event.clientX, event.clientY);
        redraw();
      }
    }
  });
  listen('pointerleave', () => { pointer.inside = false; if (!turn.held) point(null); });
  listen('pointerup', (event) => {
    release();
    // Touch screens have no hover, so a tap names the part instead.
    if (event.pointerType !== 'touch' || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 10) return;
    window.clearTimeout(tapLabel);
    point(partAt(event.clientX, event.clientY), event.clientX, event.clientY);
    redraw();
    tapLabel = window.setTimeout(() => { point(null); redraw(); }, 2500);
  });
  listen('pointercancel', release);
  listen('lostpointercapture', release);

  // ---------- Loop ----------
  const loop = (now: number) => {
    const ms = now - last;
    last = now;
    // Drop the resolution if the device can't keep up.
    slowFrames = ms > 26 && ms < 120 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 40 && quality > 0.8) {
      quality *= 0.82;
      slowFrames = 0;
      measure();
    }
    step(clamp(ms / 1000, 0.0001, 0.05));
    frame = requestAnimationFrame(loop);
  };
  const play = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (visible && !still) frame = requestAnimationFrame(loop);
  };
  const resize = new ResizeObserver(() => { measure(); step(0.0001); });
  resize.observe(canvas);
  resize.observe(slot);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { throttle = false; sound.set(0, 0); }
    play();
  });
  const hush = () => { if (document.hidden) { throttle = false; loudness = 0; sound.set(0, 0); } };
  document.addEventListener('visibilitychange', hush, { signal: listeners.signal });
  watch.observe(canvas);
  measure();
  play();
  redraw();

  return {
    setThrottle: (open) => {
      sound.unlock();
      if (open) {
        wantTogether = true;
        wait = 0;
        blip = 0.45;
      }
      throttle = open;
    },
    setApart: (apart) => {
      wantTogether = !apart;
      wait = 0;
      if (still) build = apart ? 0 : 1;
      redraw();
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(tapLabel);
      listeners.abort();
      resize.disconnect();
      watch.disconnect();
      dispose();
    },
  };
};
