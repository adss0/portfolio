// Covers any three.js shape in words cut from a piece of source code, laid flat along its surface.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const { Vector3 } = THREE;
type Vec = THREE.Vector3;
type Axis = 'x' | 'y' | 'z';

const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const inOut = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const rgb = (hex: string) => new Vector3(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));

// ---------- Shaders ----------
const colour = /* glsl */ `
uniform vec3 uDeep, uMid, uTip, uAccent, uLight, uDepth;
uniform float uGlow, uShade, uAccented, uLit, uScale;

vec3 tint(float tone, float seed, vec3 n, vec3 p) {
  vec3 key = normalize(vec3(-0.45, 0.8, 0.5));
  float facing = dot(n, key);
  float light = 0.42 + 0.72 * pow(0.5 + 0.5 * facing, 1.5);
  vec3 toCursor = (uLight - p) / uScale;
  float cursor = uGlow * max(dot(n, normalize(toCursor)), 0.0) / (1.0 + 5.0 * dot(toCursor, toCursor));
  float sheen = 0.16 * pow(max(dot(n, normalize(key + vec3(0.0, 0.0, 1.0))), 0.0), 18.0);
  float deep = mix(0.3, 1.0, smoothstep(uDepth.x - uDepth.y, uDepth.x + uDepth.y * 0.55, p.z)) * uShade;
  if (uAccented > 0.5) return (uAccent * (0.8 + 0.3 * seed) * (light + cursor * 0.8 + uLit * 0.7) + uTip * sheen * 0.4) * deep * mix(0.7, 1.0, tone);
  vec3 c = mix(uDeep, uMid, smoothstep(0.05, 0.72, tone));
  c = mix(c, uTip, 0.2 * smoothstep(0.6, 1.0, tone) + 0.12 * seed * tone);
  c += uMid * 0.22 * max(-facing, 0.0) * tone;
  float shade = mix(0.5, 1.0, smoothstep(0.0, 0.6, tone)) * deep;
  return c * shade * (light + cursor + uLit) + uTip * sheen * shade;
}`;

const surfaceVertex = /* glsl */ `
attribute float aTone;
uniform float uReflect, uTime;
varying vec4 vPos;
varying vec3 vNormal, vAt;
varying float vWorldY;

void main() {
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p;
  n = mat3(instanceMatrix) * n;
#endif
  vAt = p.xyz;
  vec4 world = modelMatrix * p;
  vec4 view = viewMatrix * world;
  vWorldY = world.y;
  vPos = vec4(view.xyz, aTone);
  vNormal = normalMatrix * n;
  gl_Position = projectionMatrix * view;
  // The reflection ripples, like still water.
  if (uReflect > 0.5) gl_Position.x += (sin(world.y * 21.0 + uTime * 1.5) * 0.0035 + sin(world.y * 9.0 - uTime) * 0.003) * gl_Position.w;
}`;

const surfaceFragment = /* glsl */ `
uniform float uFill, uReflect, uFloor;
varying vec4 vPos;
varying vec3 vNormal, vAt;
varying float vWorldY;
${colour}
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }

void main() {
#ifdef FILLING
  if (hash(floor(vAt * 24.0) + 0.37) > uFill) discard;
#endif
  vec3 n = normalize(vNormal);
  if (dot(n, -vPos.xyz) < 0.0) n = -n;
  vec3 c = tint(vPos.w, 0.5, n, vPos.xyz) * (0.86 + 0.2 * hash(floor(vAt * vec3(34.0, 46.0, 34.0)))) * 0.8;
  c = uAccented < 0.5 ? mix(c, uDeep * dot(c, vec3(0.62)), 0.4) : c * 0.66;
  float a = 1.0;
  if (uReflect > 0.5) {
    a = smoothstep(uFloor - 0.95 * uScale, uFloor - 0.1, vWorldY);
    c *= 0.27 * a;
  }
  gl_FragColor = vec4(c, a);
}`;

const wordVertex = /* glsl */ `
attribute vec3 aDir;
attribute vec4 aLook; // three random numbers, then which word
attribute vec4 aCode; // column and row in the opening code, whether it's shown there, size (negative along edges)
attribute float aTone;
uniform float uType, uBurst, uGather, uScatter, uPixel, uCell, uWord, uStir, uAspect;
uniform vec2 uCentre, uPointer, uWind;
varying vec4 vInverse, vInk;
varying vec2 vCell;
varying float vSize;
${colour}
void main() {
  vec3 p = (modelViewMatrix * vec4(position, 1.0)).xyz;
  vec4 clip = projectionMatrix * vec4(p, 1.0);
  vec3 q = clip.xyz / clip.w;
  bool edge = aCode.w < 0.0;
  vec3 n = edge ? vec3(0.0, 0.0, 1.0) : normalize(normalMatrix * normal);
  float r1 = aLook.y;
  float r2 = aLook.z;
  float noise = fract(sin(dot(vec2(r1, r2), vec2(127.1, 311.7))) * 43758.5);

  // The code types itself out, bursts, then gathers onto the parts. Scrolling away scatters it again.
  vec2 code = uCentre + vec2((aCode.x + 1.5) * uCell * 0.62 / uAspect, -aCode.y * uCell * 1.45);
  float angle = r2 * 6.28318;
  float reach = 0.05 + 0.95 * r1 * r1 * r1;
  vec2 burst = uCentre + vec2(cos(angle) * reach * 1.5 / max(uAspect, 0.8), sin(angle) * reach * 0.7);
  burst.x += (burst.x - uCentre.x) * uBurst * 0.25;
  float order = 0.5 * r1 + 0.5 * noise;
  float gather = smoothstep(0.0, 1.0, clamp(uGather * 1.7 - order * 0.7, 0.0, 1.0));
  gather *= 1.0 - smoothstep(0.0, 1.0, clamp(uScatter * 1.8 - (1.0 - order) * 0.8, 0.0, 1.0));
  float thrown = smoothstep(0.0, 1.0, clamp(uBurst * 1.5 - r1 * 0.5, 0.0, 1.0));
  float flight = thrown * (1.0 - gather);
  vec2 pos = mix(mix(code, burst, thrown), q.xy, gather);

  // A quick sweep of the cursor shakes a few words loose.
  vec2 away = (pos - uPointer) * vec2(uAspect, 1.0);
  float near = exp(-dot(away, away) * 45.0) * uStir * gather * step(noise, 0.2);
  pos += (uWind * (0.25 + 0.75 * r1) + vec2(r2 - 0.5, 0.35 * r1) * 0.22) * near * vec2(1.0 / uAspect, 1.0);

  // Lay the word flat on the surface: A runs along the text and B up it, in pixels.
  vec3 along = normalize(normalMatrix * aDir);
  vec3 up = cross(n, along);
  float size = abs(aCode.w) * uWord * projectionMatrix[1][1] / clip.w * uPixel;
  vec2 A = along.xy * size * 2.0;
  vec2 B = up.xy * size;
  if (length(B) < 0.7) B = (length(B) > 0.001 ? normalize(B) : vec2(0.0, 1.0)) * 0.7;
  if (A.x < 0.0) { A = -A; B = -B; }
  float loose = clamp(max(1.0 - gather, near * 1.5), 0.0, 1.0);
  float upright = mix(uCell * 0.5, uCell * (0.34 + 0.4 * r2), thrown) * uPixel;
  A = mix(A, vec2(upright * 1.72, 0.0), loose);
  B = mix(B, vec2(0.0, upright), loose);
  float det = A.x * B.y - A.y * B.x;
  if (abs(det) < 0.4) det = det < 0.0 ? -0.4 : 0.4;
  vInverse = vec4(B.y, -B.x, -A.y, A.x) / det;
  vSize = min(2.0 * max(abs(A.x) + abs(B.x), abs(A.y) + abs(B.y)), 160.0);

  vec3 c = tint(aTone, aLook.x, n, p) * 1.8;
  if (edge) c = mix(c, uAccented > 0.5 ? uAccent * 1.3 : uTip, 0.5) * mix(0.6, 1.0, smoothstep(uDepth.x - uDepth.y, uDepth.x + uDepth.y * 0.4, p.z));
  c = mix(c, mix(uMid, uTip, r2), flight * 0.7 + near * 0.6);
  c = mix(mix(uTip, uMid, step(0.6, noise)) * 0.8, c, max(thrown, gather));
  float typed = aCode.z * smoothstep(0.0, 0.04, uType - (aCode.y + 17.0) / 36.0);
  float alpha = mix(typed * 0.8, 1.0, max(thrown, gather));
  alpha *= mix(1.0, step(fract(noise * 17.3), 0.13), smoothstep(0.05, 0.6, flight));
  if (!edge && gather > 0.6 && dot(n, -p) < 0.0) alpha = 0.0;

  vInk = vec4(c, alpha);
  vCell = vec2(mod(aLook.w, 16.0), floor(aLook.w / 16.0));
  gl_PointSize = vSize;
  gl_Position = alpha < 0.02 ? vec4(2.0) : vec4(pos, mix(q.z - (edge ? 0.0011 : 0.0007), -0.9, loose), 1.0);
}`;

const wordFragment = /* glsl */ `
uniform sampler2D uAtlas;
varying vec4 vInverse, vInk;
varying vec2 vCell;
varying float vSize;

void main() {
  vec2 d = (gl_PointCoord - 0.5) * vec2(1.0, -1.0) * vSize;
  vec2 at = vec2(dot(vInverse.xy, d), dot(vInverse.zw, d));
  if (abs(at.x) > 1.0 || abs(at.y) > 1.0) discard;
  vec2 uv = (vCell + vec2(at.x, -at.y) * 0.485 + 0.5) / vec2(16.0, 32.0);
  float a = min(texture2D(uAtlas, uv, -0.5).a * 1.6, 1.0) * vInk.a;
  if (a < 0.14) discard;
  gl_FragColor = vec4(vInk.rgb * a, a);
}`;

// ---------- Words ----------
type Piece = { text: string; col: number; row: number };
type Word = {
  at: [number, number, number];
  /** Missing for words along an edge, which always face the viewer. */
  normal?: Vec;
  along: [number, number, number];
  size: number;
  tone: number;
  piece: number;
  from: Piece;
  opening?: boolean;
};

/** Cuts the first lines of some code into four-character pieces. */
const cutPieces = (source: string): Piece[] =>
  source
    .split('\n')
    .filter((line) => line.trim())
    .slice(0, 34)
    .map((line) => line.slice(0, 64))
    .flatMap((line, row) => Array.from({ length: Math.ceil(line.length / 4) }, (_, i) => ({ text: line.slice(i * 4, i * 4 + 4), col: i * 4 - 32, row: row - 17 })))
    .filter(({ text }) => text.trim())
    .slice(0, 512);

const drawAtlas = (pieces: Piece[]) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.font = '700 26px ui-monospace, Consolas, Menlo, monospace';
    pieces.forEach(({ text }, i) => {
      [...text].forEach((char, k) => ctx.fillText(char, (i % 16) * 64 + 1.5 + k * 15.4, Math.floor(i / 16) * 32 + 17));
    });
  }
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.flipY = false;
  return atlas;
};

// ---------- Surfaces ----------
export type Style = {
  /** Brightness. */
  shade: number;
  /** Text runs around the axis or along it. */
  run: 'around' | 'along';
  axis: Axis;
  /** Use the palette's accent colour. */
  accent: boolean;
  /** Word size, and how many of the words this surface gets, relative to the rest. */
  size: number;
  dense: number;
  /** Outline sharp edges with a line of pale text. */
  edges: boolean;
};
type Surface = { mesh: THREE.Mesh; style: Style; uniforms: Record<string, THREE.IUniform>; tone: (p: Vec) => number };

export type Palette = { deep: string; mid: string; tip: string; accent: string };
export type CodeSurfaceOptions = { source: string; words: number; wordSize: number; scale: number; palette: Palette };

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve));
const cornerOf = ({ index }: THREE.BufferGeometry, i: number) => (index ? index.getX(i) : i);
const triangleCount = ({ index, attributes }: THREE.BufferGeometry) => (index ? index.count : attributes.position.count) / 3;

/** Running total of triangle areas, for picking evenly spread points. */
const sumAreas = (geometry: THREE.BufferGeometry) => {
  const { position } = geometry.attributes;
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  const sums = new Float32Array(triangleCount(geometry));
  let total = 0;
  for (let i = 0; i < sums.length; i++) {
    a.fromBufferAttribute(position, cornerOf(geometry, i * 3));
    b.fromBufferAttribute(position, cornerOf(geometry, i * 3 + 1)).sub(a);
    c.fromBufferAttribute(position, cornerOf(geometry, i * 3 + 2)).sub(a);
    total += b.cross(c).length() / 2;
    sums[i] = total;
  }
  return { sums, total };
};

const BLEND = {
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  toneMapped: false,
} as const;

export const createCodeSurface = ({ source, words: budget, wordSize, scale, palette }: CodeSurfaceOptions) => {
  const random = Math.random;
  const pieces = cutPieces(source);
  const fullPieces = pieces.flatMap(({ text }, i) => (text.replace(/ /g, '').length > 2 ? [i] : []));
  const pickPiece = () => ({ piece: fullPieces[Math.floor(random() * fullPieces.length)], from: pieces[Math.floor(random() * pieces.length)] });

  const uniforms = {
    uDeep: { value: rgb(palette.deep) },
    uMid: { value: rgb(palette.mid) },
    uTip: { value: rgb(palette.tip) },
    uAccent: { value: rgb(palette.accent) },
    /** Cursor light, in view space. */
    uLight: { value: new Vector3() },
    /** View-space depth of the object's middle, and how far it reaches either side. */
    uDepth: { value: new Vector3(0, 1, 0) },
    uGlow: { value: 0 },
    uScale: { value: scale },
    uTime: { value: 0 },
    uFill: { value: 0 },
    uReflect: { value: 0 },
    uFloor: { value: 0 },
    uType: { value: 0 },
    uBurst: { value: 0 },
    uGather: { value: 0 },
    uScatter: { value: 0 },
    uPixel: { value: 1 },
    uCell: { value: 0.02 },
    uWord: { value: wordSize },
    uStir: { value: 0 },
    uAspect: { value: 1 },
    uCentre: { value: new THREE.Vector2() },
    uPointer: { value: new THREE.Vector2() },
    uWind: { value: new THREE.Vector2() },
    uAtlas: { value: drawAtlas(pieces) },
  };

  const surfaces: Surface[] = [];
  const lookup = new Map<THREE.Object3D, Surface>();
  const clouds: THREE.Points[] = [];
  const swaps: { mesh: THREE.Mesh; whole: THREE.Material; filling: THREE.Material }[] = [];
  const slimmed = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();
  let solid: boolean | null = null;

  /** Shares vertices between triangles, which makes a big difference to drawing speed. */
  const slim = (geometry: THREE.BufferGeometry) => {
    const known = slimmed.get(geometry);
    if (known) return known;
    Object.keys(geometry.attributes).filter((name) => name !== 'position' && name !== 'normal').forEach((name) => geometry.deleteAttribute(name));
    const merged = mergeVertices(geometry, 1e-4);
    slimmed.set(geometry, merged);
    return merged;
  };

  /** Surfaces get lighter towards the top, or away from their axis. */
  const toneFor = ({ position }: THREE.BufferGeometry['attributes'], { run, axis }: Style) => {
    const p = new Vector3();
    const radius = (v: Vec) => Math.sqrt(Math.max(v.lengthSq() - v[axis] ** 2, 0));
    let widest = 1e-6;
    let low = Infinity;
    let high = -Infinity;
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position as THREE.BufferAttribute, i);
      widest = Math.max(widest, radius(p));
      low = Math.min(low, p.y);
      high = Math.max(high, p.y);
    }
    return run === 'around' ? (v: Vec) => 0.3 + (0.7 * radius(v)) / widest : (v: Vec) => 0.42 + (0.5 * (v.y - low)) / (high - low || 1);
  };

  const prepare = <M extends THREE.Mesh>(raw: THREE.BufferGeometry, style: Style, create: (geometry: THREE.BufferGeometry, material: THREE.Material) => M) => {
    const geometry = slim(raw);
    const { position } = geometry.attributes;
    const tone = toneFor(geometry.attributes, style);
    const p = new Vector3();
    const tones = Float32Array.from({ length: position.count }, (_, i) => tone(p.fromBufferAttribute(position, i)));
    geometry.setAttribute('aTone', new THREE.BufferAttribute(tones, 1));

    const own = { ...uniforms, uShade: { value: style.shade }, uAccented: { value: style.accent ? 1 : 0 }, uLit: { value: 0 } };
    const material = (defines: Record<string, number>) =>
      new THREE.ShaderMaterial({ vertexShader: surfaceVertex, fragmentShader: surfaceFragment, uniforms: own, defines, side: THREE.DoubleSide, ...BLEND });
    const whole = material({});
    const filling = material({ FILLING: 1 });
    const mesh = create(geometry, whole);
    mesh.frustumCulled = false;
    swaps.push({ mesh, whole, filling });
    const surface: Surface = { mesh, style, uniforms: own, tone };
    lookup.set(mesh, surface);
    return { mesh, surface };
  };
  const dress = (raw: THREE.BufferGeometry, style: Style) => {
    const { mesh, surface } = prepare(raw, style, (geometry, material) => new THREE.Mesh(geometry, material));
    surfaces.push(surface);
    return mesh;
  };
  const dressCopies = (raw: THREE.BufferGeometry, style: Style, copies: number) =>
    prepare(raw, style, (geometry, material) => new THREE.InstancedMesh(geometry, material, copies)).mesh;

  const addWords = ({ mesh, uniforms: own }: Surface, words: Word[]) => {
    const n = words.length;
    const position = new Float32Array(n * 3);
    const normal = new Float32Array(n * 3);
    const aDir = new Float32Array(n * 3);
    const aLook = new Float32Array(n * 4);
    const aCode = new Float32Array(n * 4);
    const aTone = new Float32Array(n);
    words.forEach((word, i) => {
      position.set(word.at, i * 3);
      word.normal?.toArray(normal, i * 3);
      aDir.set(word.along, i * 3);
      aLook.set([random(), random(), random(), word.piece], i * 4);
      aCode.set([word.from.col, word.from.row, word.opening ? 1 : 0, word.size], i * 4);
      aTone[i] = word.tone;
    });
    const geometry = new THREE.BufferGeometry();
    Object.entries({ position, normal, aDir, aLook, aCode, aTone }).forEach(([name, data]) => geometry.setAttribute(name, new THREE.BufferAttribute(data, data.length / n)));
    const cloud = new THREE.Points(geometry, new THREE.ShaderMaterial({ vertexShader: wordVertex, fragmentShader: wordFragment, uniforms: own, transparent: true, ...BLEND }));
    cloud.frustumCulled = false;
    cloud.renderOrder = 10;
    cloud.raycast = () => {};
    clouds.push(cloud);
    mesh.add(cloud);
    return { geometry, position, normal, aDir };
  };

  /** Lays words over a surface in rows, without overlaps. */
  const cover = ({ mesh: { geometry }, style, tone }: Surface, limit: number): Word[] => {
    const { position, normal } = geometry.attributes;
    const height = wordSize * style.size;
    const row = height * 1.72;
    const width = height * 4.1;
    const axis = new Vector3(+(style.axis === 'x'), +(style.axis === 'y'), +(style.axis === 'z'));
    const words: Word[] = [];

    // A grid of what's been placed, so each word only checks its neighbours.
    const grid = new Map<number, Word[]>();
    const cellKey = (x: number, y: number, z: number) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512;
    const cellAt = (v: Vec) => [Math.floor(v.x / width), Math.floor(v.y / width), Math.floor(v.z / width)] as const;
    const gap = new Vector3();
    const isFree = (at: Vec, along: Vec, up: Vec, facing: Vec | undefined, gapAlong: number, gapUp: number) => {
      const [x, y, z] = cellAt(at);
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
        for (const other of grid.get(cellKey(x + i, y + j, z + k)) ?? []) {
          if (facing && other.normal && other.normal.dot(facing) < 0.3) continue;
          gap.set(...other.at).sub(at);
          if (Math.abs(gap.dot(along)) < gapAlong && Math.abs(gap.dot(up)) < gapUp && Math.abs(facing ? gap.dot(facing) : 0) < row) return false;
        }
      }
      return true;
    };
    const place = (at: Vec, along: Vec, facing: Vec | undefined, size: number, toneHere: number) => {
      const word: Word = { at: at.toArray(), along: along.toArray(), normal: facing?.clone(), size, tone: toneHere, ...pickPiece() };
      const key = cellKey(...cellAt(at));
      words.push(word);
      const cell = grid.get(key);
      if (cell) cell.push(word);
      else grid.set(key, [word]);
    };

    const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
    const at = new Vector3();
    const along = new Vector3();
    const up = new Vector3();
    const facing = new Vector3();

    if (style.edges) {
      const edges = new THREE.EdgesGeometry(geometry, 34).attributes.position;
      const order = Array.from({ length: edges.count / 2 }, (_, i) => i).sort(() => random() - 0.5);
      for (const i of order) {
        if (words.length > limit * 0.34) break;
        a.fromBufferAttribute(edges, i * 2);
        b.fromBufferAttribute(edges, i * 2 + 1);
        const length = a.distanceTo(b);
        if (length < height * 0.2) continue;
        along.subVectors(b, a).divideScalar(length);
        up.set(along.y, along.z, along.x).cross(along).normalize();
        const steps = Math.max(1, Math.floor(length / (width * 0.8)));
        for (let k = 0; k < steps; k++) {
          at.lerpVectors(a, b, (k + 0.5) / steps);
          if (isFree(at, along, up, undefined, width * 0.72, row * 0.5)) place(at, along, undefined, -0.74 * style.size, 1);
        }
      }
    }

    const { sums, total } = sumAreas(geometry);
    const target = Math.min(limit, words.length + total / (row * width * 0.86));
    for (let tries = 0; words.length < target && tries < target * 3.2; tries++) {
      // A random point on the surface...
      const x = random() * total;
      let low = 0;
      let high = sums.length - 1;
      while (low < high) {
        const middle = (low + high) >> 1;
        if (sums[middle] < x) low = middle + 1;
        else high = middle;
      }
      let s = random();
      let t = random();
      if (s + t > 1) [s, t] = [1 - s, 1 - t];
      const corners = [0, 1, 2].map((k) => cornerOf(geometry, low * 3 + k));
      at.set(0, 0, 0);
      facing.set(0, 0, 0);
      [1 - s - t, s, t].forEach((share, k) => {
        at.addScaledVector(c.fromBufferAttribute(position, corners[k]), share);
        facing.addScaledVector(c.fromBufferAttribute(normal, corners[k]), share);
      });
      facing.normalize();

      // ...with text running along the shape, snapped to the nearest row.
      const isEnd = Math.abs(facing.dot(axis)) > 0.8;
      const around = style.run === 'around';
      if (around && isEnd) along.crossVectors(axis, c.copy(at).addScaledVector(axis, -at.dot(axis)));
      else if (around) along.crossVectors(axis, facing);
      else if (isEnd) along.set(+(style.axis !== 'x'), 0, +(style.axis === 'x'));
      else along.copy(axis);
      along.addScaledVector(facing, -along.dot(facing));
      if (along.lengthSq() < 1e-8) continue;
      along.normalize();
      up.crossVectors(facing, along);
      if (around && isEnd) {
        const height_ = at.dot(axis);
        at.addScaledVector(axis, -height_);
        const ring = Math.round(at.length() / row) * row;
        if (ring < row) continue;
        at.setLength(ring).addScaledVector(axis, height_);
      } else {
        const offset = at.dot(up);
        at.addScaledVector(up, Math.round(offset / row) * row - offset);
      }
      if (isFree(at, along, up, facing, width * 0.9, row * 0.62)) place(at, along, facing, (0.9 + random() * 0.18) * style.size, clamp(tone(at)));
    }
    return words;
  };

  return {
    uniforms,
    /** A mesh in the code-covered style. The words arrive with `write`. */
    dress,
    /** The same, for many copies of one shape. These only get words through `follow`. */
    dressCopies,

    /** Brightens one mesh. */
    light: (mesh: THREE.Object3D, amount: number) => {
      const surface = lookup.get(mesh);
      if (surface) surface.uniforms.uLit.value = amount;
    },

    /** Words for something that moves along a path. The caller positions them every frame. */
    follow: (mesh: THREE.Object3D, count: number, size: number) => {
      const surface = lookup.get(mesh);
      if (!surface) throw new Error('follow() needs a mesh made by dress()');
      const words = Array.from({ length: count }, (): Word => ({ at: [0, 0, 0], normal: new Vector3(1, 0, 0), along: [0, 1, 0], size, tone: 0.8, ...pickPiece() }));
      return addWords(surface, words);
    },

    /** Writes the words over everything dressed so far, pausing between surfaces to keep the page responsive. */
    write: async (signal: AbortSignal) => {
      const shares = surfaces.map(({ mesh, style }) => sumAreas(mesh.geometry).total ** 0.86 * style.dense);
      const total = shares.reduce((sum, share) => sum + share, 0);
      const covered = new Map<THREE.BufferGeometry, Word[]>();
      const sets: Word[][] = [];
      let started = performance.now();
      for (const [i, surface] of surfaces.entries()) {
        const { geometry } = surface.mesh;
        const words = covered.get(geometry) ?? cover(surface, Math.max(30, (budget * shares[i]) / total));
        covered.set(geometry, words);
        sets.push(words.map((word) => ({ ...word, ...pickPiece() })));
        if (performance.now() - started > 10) {
          await nextTask();
          if (signal.aborted) return;
          started = performance.now();
        }
      }
      // The opening code is spelled out by words that go on to land all over the object.
      const all = sets.flat();
      pieces.forEach((from, i) => {
        const j = i + Math.floor(random() * (all.length - i));
        [all[i], all[j]] = [all[j], all[i]];
        Object.assign(all[i], { piece: i, from, opening: true });
      });
      surfaces.forEach((surface, i) => addWords(surface, sets[i]));
    },

    showWords: (visible: boolean) => clouds.forEach((cloud) => { cloud.visible = visible; }),

    /** Moves the opening on to `t` seconds, and scatters the words by `scatter` (0 to 1). */
    setTime: (t: number, scatter: number) => {
      uniforms.uTime.value = t;
      uniforms.uType.value = t / 0.9;
      uniforms.uBurst.value = clamp((t - 1.25) / 0.9);
      uniforms.uGather.value = clamp((t - 1.75) / 2.3);
      uniforms.uScatter.value = scatter;
      uniforms.uFill.value = inOut(t - 3) * (1 - clamp(scatter * 3.5)) * 1.01;
      // Once it's whole, use the version of the shader without holes, which draws faster.
      const isSolid = uniforms.uFill.value > 1;
      if (isSolid !== solid) swaps.forEach(({ mesh, whole, filling }) => { mesh.material = isSolid ? whole : filling; });
      solid = isSolid;
    },

    dispose: () => {
      uniforms.uAtlas.value.dispose();
      slimmed.forEach((geometry) => geometry.dispose());
      swaps.forEach(({ whole, filling }) => { whole.dispose(); filling.dispose(); });
      clouds.forEach(({ geometry, material }) => { geometry.dispose(); (material as THREE.Material).dispose(); });
    },
  };
};
export type CodeSurface = ReturnType<typeof createCodeSurface>;
