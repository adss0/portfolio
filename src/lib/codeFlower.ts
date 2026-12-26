// A peony drawn with its own source code.
//
// The page opens on the petal() code below. It bursts apart, gathers into a bud and
// blooms: every petal is covered in four-character pieces of that same code. It is
// plain WebGL with no libraries; the graphics card works out all of the shapes.

// ---------- Shape ----------
// One set of maths places the petals, the words written on them and the reflection.
const PETALS = 38;
const STEM = 1.42;
const surface = `
precision highp float;
attribute vec4 aSurf;  // kind (0 petal, 1 leaf, 2 stem, 3 sepal), u, v, t (0 inner petal to 1 outer)
attribute vec4 aLook;  // angle, seed, seed, word
uniform float uTime, uBloom, uYaw, uPitch, uMirror, uAspect;
uniform vec2 uCentre, uUnit, uSway;
uniform vec2 uBend[${PETALS}]; // how far each petal is pushed: lean, twist
const float STEM = ${STEM};

float seedOf(float angle, float t) { return fract(angle * 7.31 + t * 3.7); }

vec3 petal(float u, float v, float t, float angle, float seed, vec2 bend) {
  // Outer petals fall open first, one after another.
  float open = smoothstep(0.0, 1.0, clamp(uBloom * 2.2 - (1.0 - t) * 0.85 - seed * 0.35, 0.0, 1.0));
  float len = mix(1.12 - 0.1 * t - 0.14 * seed, mix(0.48, 1.14, pow(t, 0.55)) * (0.93 + 0.14 * seed), open);
  float lean = mix(1.14 + 0.12 * t + 0.08 * seed, mix(0.62, 2.12, pow(t, 0.8)) + 0.16 * (seed - 0.5), open);
  float curl = mix(-2.15, mix(-1.55, -0.8, t) - 0.25 * (seed - 0.5), open);
  lean += (sin(uTime * 0.8 + angle * 3.0) * 0.012 + bend.x) * mix(0.35, 1.0, open);
  curl += bend.x * 0.9;
  // The rim dips and swells a little, like a real peony petal.
  float outline = 1.0 - open * smoothstep(0.55, 1.0, u) * (0.07 * exp(-v * v * 30.0) + 0.035 * sin(v * 5.0 + seed * 50.0));
  float end = lean + curl * u * outline;
  float r = len * (cos(lean) - cos(end)) / curl + 0.025;
  float y = len * (sin(end) - sin(lean)) / curl;
  float round = pow(u, 0.62) * sqrt(max(0.0, 1.0 - pow(u, 6.5)));
  float width = len * mix(0.42, 0.76, open) * round;
  width *= 1.0 + 0.03 * sin(u * 17.0 + seed * 30.0 + v) * u;
  // The rim ruffles; the heart of the petal stays smooth.
  float rim = smoothstep(0.35, 1.0, max(abs(v) * 0.95, u)) * u;
  float ruffle = (sin(v * 4.6 + seed * 40.0) * 0.7 + sin(v * 8.5 + u * 4.0 + seed * 90.0) * 0.34 + sin(v * 17.0 - u * 7.0 + seed * 17.0) * 0.07) * 0.05 * rim * open * len;
  float crease = -0.012 * exp(-v * v * 22.0) * u * open;
  float cup = v * v * width * mix(0.22, 0.13, open) + ruffle + crease;
  r -= cos(end) * cup;
  y += sin(end) * cup;
  y -= v * v * len * u * mix(0.34 + 0.12 * seed, 0.03, open);
  float a = angle + bend.y * u + v * width / (max(r, 0.0) + mix(0.1, 0.24, open));
  return vec3(cos(a) * r, y, sin(a) * r);
}

vec3 stemAt(float u) { return vec3(0.1 * sin(u * 2.6), -STEM * u, 0.05 * sin(u * 3.0)); }

vec3 place(float kind, float u, float v, float t, float angle, float seed, vec2 bend) {
  if (kind < 0.5) return petal(u, v, t, angle, seed, bend);
  if (kind < 1.5) {
    float grown = smoothstep(0.0, 0.35, uBloom + 0.12);
    float along = u * (0.5 + 0.2 * seed) * grown;
    float blade = max(u - 0.14, 0.0) / 0.86;
    float width = 0.15 * pow(sin(3.14159 * pow(blade, 0.72)), 0.9) * (1.0 + 0.05 * sin(u * 70.0)) * grown + 0.008;
    vec3 dir = vec3(cos(angle), 0.0, sin(angle));
    vec3 p = stemAt(t) + dir * along;
    p.y += along * 0.7 - along * along * 1.15 + abs(v) * width * 0.4 + sin(uTime * 0.9 + angle) * 0.012 * u;
    return p + vec3(-dir.z, 0.0, dir.x) * v * width;
  }
  if (kind < 2.5) {
    float a = v * 3.14159;
    return stemAt(u) + vec3(cos(a), 0.0, sin(a)) * (0.024 + 0.022 * exp(-u * 26.0));
  }
  float lean = mix(1.25, 2.0, uBloom), end = lean - 0.5 * u;
  float r = 0.3 * (cos(end) - cos(lean)) / 0.5 + 0.03;
  float y = 0.3 * (sin(lean) - sin(end)) / 0.5 - 0.02;
  float a = angle + v * 0.55 * sin(3.14159 * pow(u, 0.6)) + v * 0.12;
  return vec3(cos(a) * r, y, sin(a) * r);
}

vec3 view(vec3 p) {
  float height = clamp((p.y + STEM) / STEM, 0.0, 1.6);
  if (uMirror > 0.5) p.y = -STEM - 0.05 + (-STEM - 0.05 - p.y) * 0.72;
  float s = sin(uYaw), c = cos(uYaw);
  p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
  p.xz += vec2(uSway.x, -uSway.y) * height * height;
  s = sin(uPitch); c = cos(uPitch);
  return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}

vec3 vAlongDir, vAcrossDir;
vec3 locate(out vec3 normal, out float seed) {
  float kind = aSurf.x, u = aSurf.y, v = aSurf.z, t = aSurf.w, angle = aLook.x;
  seed = seedOf(angle, t);
  vec2 bend = kind < 0.5 ? uBend[int(t * ${(PETALS - 1).toFixed(1)} + 0.5)] : vec2(0.0);
  vec3 p = view(place(kind, u, v, t, angle, seed, bend));
  float du = u > 0.5 ? -0.02 : 0.02, dv = v > 0.0 ? -0.03 : 0.03;
  vAlongDir = (view(place(kind, u + du, v, t, angle, seed, bend)) - p) * sign(du);
  vAcrossDir = (view(place(kind, u, v + dv, t, angle, seed, bend)) - p) * sign(dv);
  normal = normalize(cross(vAlongDir, vAcrossDir) + vec3(0.0, 0.0, 1e-7));
  if (normal.z < 0.0) normal = -normal;
  return p;
}

vec4 project(vec3 p) {
  float persp = 5.2 / (5.2 - p.z);
  return vec4(uCentre + p.xy * persp * uUnit, -p.z * 0.22, persp);
}
`;

// Light and colour, shared by the petals and the words on them.
const colour = `
uniform vec3 uDeep, uMid, uTip, uLeaf, uLight;
uniform float uGlow;
vec3 tint(float kind, float u, float v, float t, float seed, vec3 n, vec3 p) {
  vec3 key = normalize(vec3(-0.45, 0.8, 0.5));
  float facing = dot(n, key);
  float light = 0.42 + 0.72 * pow(0.5 + 0.5 * facing, 1.5);
  vec3 toCursor = uLight - p;
  float cursor = uGlow * max(dot(n, normalize(toCursor)), 0.0) / (1.0 + 5.0 * dot(toCursor, toCursor));
  float sheen = 0.16 * pow(max(dot(n, normalize(key + vec3(0.0, 0.0, 1.0))), 0.0), 18.0);
  if (kind > 0.5 && kind < 2.5 || kind > 2.5) {
    vec3 green = uLeaf * (kind < 1.5 ? 0.85 + 0.3 * seed : 0.75);
    return green * (light + cursor * 0.8) + uTip * sheen * 0.4;
  }
  float edge = max(abs(v), u);
  vec3 c = mix(uDeep, uMid, smoothstep(0.05, 0.72, u));
  c = mix(c, uTip, 0.2 * smoothstep(0.6, 1.0, edge) + 0.12 * seed * u);
  // Thin petals let light through where they face away from it.
  c += uMid * 0.22 * max(-facing, 0.0) * u;
  float shade = mix(0.34, 1.0, smoothstep(0.0, 0.6, u)) * mix(0.9, 1.0, t);
  return c * shade * (light + cursor) + uTip * sheen * shade;
}
`;

const petalVertex = surface + `
varying vec4 vSurf; varying vec4 vPos; varying vec3 vNormal;
void main() {
  vec3 n; float seed;
  vec3 p = locate(n, seed);
  vec4 q = project(p);
  if (uMirror > 0.5) q.x += sin(q.y * 70.0 + uTime * 1.5) * 0.0035 + sin(q.y * 31.0 - uTime) * 0.003;
  vSurf = aSurf; vPos = vec4(p, seed); vNormal = n;
  gl_Position = vec4(q.xyz, 1.0);
}`;
const petalFragment = `
precision highp float;
varying vec4 vSurf; varying vec4 vPos; varying vec3 vNormal;
uniform float uFill, uReflect;
` + colour + `
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float kind = floor(vSurf.x + 0.5), u = vSurf.y, v = vSurf.z, t = vSurf.w, seed = vPos.w;
  if (hash(floor(vSurf.yz * 60.0) + seed) > uFill) discard;
  vec3 c = tint(kind, u, v, t, seed, normalize(vNormal), vPos.xyz);
  if (kind < 0.5) {
    // Veins fan out from the base, with finer fibres between them.
    float wander = sin(u * 5.0 + seed * 20.0) * 0.5 + sin(u * 13.0 + v * 4.0) * 0.18;
    float vein = pow(abs(sin(v * 17.0 + wander)), 14.0);
    float fibre = hash(vec2(floor(v * 90.0 + wander * 2.0), floor(seed * 99.0)));
    c *= 0.86 + 0.2 * fibre - 0.22 * vein * smoothstep(0.1, 0.4, u) * (1.0 - 0.5 * u);
    c *= mix(0.86, 0.7, t);
    c = mix(c, uDeep * dot(c, vec3(0.62)), 0.4);
    float rim = max(smoothstep(0.955, 0.99, abs(v)), smoothstep(0.965, 0.99, u));
    c = mix(c, uTip * 0.85, 0.42 * rim * smoothstep(0.2, 0.6, u));
  } else if (kind < 1.5) {
    float side = pow(abs(sin((u * 9.0 - abs(v) * 2.6) * 3.14159)), 18.0);
    float rib = 1.0 - smoothstep(0.02, 0.07, abs(v));
    c *= 0.6 + 0.35 * max(rib, side * 0.7);
  } else c *= 0.62;
  float a = 1.0;
  if (uReflect > 0.5) { a = smoothstep(-2.75, -1.3, vPos.y); c *= 0.27 * a; }
  gl_FragColor = vec4(c, a);
}`;

const wordVertex = surface + colour + `
attribute vec4 aCode; // column, row, 1 when part of the opening code, size (negative: runs across the petal)
uniform float uType, uBurst, uGather, uScatter, uPixel, uCell, uWord, uStir;
uniform vec2 uPointer, uWind;
varying vec4 vInverse; varying vec4 vInk; varying vec2 vCell; varying float vSize;
void main() {
  vec3 n; float seed;
  vec3 p = locate(n, seed);
  vec4 q = project(p);
  float r1 = aLook.y, r2 = aLook.z;
  float noise = fract(sin(dot(vec2(r1, r2), vec2(127.1, 311.7))) * 43758.5);

  // Opening code, then a sideways burst, then a place on the flower.
  vec2 code = uCentre + vec2((aCode.x + 1.5) * uCell * 0.62 / uAspect, -aCode.y * uCell * 1.45);
  float dir = r2 * 6.28318, reach = 0.05 + 0.95 * r1 * r1 * r1;
  vec2 burst = uCentre + vec2(cos(dir) * reach * 1.5 / max(uAspect, 0.8), sin(dir) * reach * 0.7);
  burst.x += (burst.x - uCentre.x) * uBurst * 0.25;
  float order = 0.5 * r1 + 0.5 * noise;
  float gather = smoothstep(0.0, 1.0, clamp(uGather * 1.7 - order * 0.7, 0.0, 1.0));
  gather *= 1.0 - smoothstep(0.0, 1.0, clamp(uScatter * 1.8 - (1.0 - order) * 0.8, 0.0, 1.0));
  float thrown = smoothstep(0.0, 1.0, clamp(uBurst * 1.5 - r1 * 0.5, 0.0, 1.0));
  vec2 pos = mix(mix(code, burst, thrown), q.xy, gather);
  float flight = thrown * (1.0 - gather);

  // A quick sweep of the cursor shakes a few words loose; they drift with it and settle back.
  vec2 away = (pos - uPointer) * vec2(uAspect, 1.0);
  float near = exp(-dot(away, away) * 45.0) * uStir * gather * step(noise, 0.2);
  pos += (uWind * (0.25 + 0.75 * r1) + vec2(r2 - 0.5, 0.35 * r1) * 0.22) * near * vec2(1.0 / uAspect, 1.0);

  // Lay the word flat on the petal by projecting its two axes to the screen.
  bool acrossPetal = aCode.w < 0.0;
  vec3 along = normalize(acrossPetal ? vAcrossDir : vAlongDir);
  vec3 up = cross(n, along);
  float half_ = abs(aCode.w) * uWord * uUnit.y * uPixel * q.w;
  vec2 A = along.xy * half_ * 2.0, B = up.xy * half_;
  if (length(B) < 0.7) B = (length(B) > 0.001 ? normalize(B) : vec2(0.0, 1.0)) * 0.7;
  if (A.x < 0.0) { A = -A; B = -B; }
  float loose = clamp(max(1.0 - gather, near * 1.5), 0.0, 1.0);
  float flat_ = mix(uCell * 0.5, uCell * (0.34 + 0.4 * r2), thrown) * uPixel;
  A = mix(A, vec2(flat_ * 1.72, 0.0), loose); B = mix(B, vec2(0.0, flat_), loose);
  float det = A.x * B.y - A.y * B.x;
  if (abs(det) < 0.4) det = det < 0.0 ? -0.4 : 0.4;
  vInverse = vec4(B.y, -B.x, -A.y, A.x) / det;
  float size = min(2.0 * max(abs(A.x) + abs(B.x), abs(A.y) + abs(B.y)), 160.0);
  vSize = size;

  vec3 c = tint(aSurf.x, aSurf.y, aSurf.z, aSurf.w, seed, n, p) * 1.55;
  bool rim = aSurf.x < 0.5 && (abs(aSurf.z) > 0.97 || aSurf.y > 0.97);
  if (rim) c = mix(c, uTip, 0.4);
  c = mix(c, mix(uMid, uTip, r2), flight * 0.7 + near * 0.6);
  c = mix(mix(uTip, uMid, step(0.6, noise)) * 0.8, c, max(thrown, gather));
  float typed = aCode.z * smoothstep(0.0, 0.04, uType - (aCode.y + 17.0) / 36.0);
  float alpha = mix(typed * 0.8, 1.0, max(thrown, gather));
  alpha *= mix(1.0, step(fract(noise * 17.3), 0.13), smoothstep(0.05, 0.6, flight));
  vInk = vec4(c, alpha);
  vCell = vec2(mod(aLook.w, 16.0), floor(aLook.w / 16.0));
  gl_PointSize = size;
  gl_Position = alpha < 0.02 ? vec4(2.0) : vec4(pos, q.z - 0.004 - 0.3 * loose, 1.0);
}`;
const wordFragment = `
precision highp float;
varying vec4 vInverse; varying vec4 vInk; varying vec2 vCell; varying float vSize;
uniform sampler2D uAtlas;
void main() {
  vec2 d = (gl_PointCoord - 0.5) * vec2(1.0, -1.0) * vSize;
  vec2 at = vec2(dot(vInverse.xy, d), dot(vInverse.zw, d));
  if (abs(at.x) > 1.0 || abs(at.y) > 1.0) discard;
  vec2 uv = (vCell + vec2(at.x, -at.y) * 0.485 + 0.5) / vec2(16.0, 32.0);
  float a = min(texture2D(uAtlas, uv, -0.5).a * 1.6, 1.0) * vInk.a;
  if (a < 0.14) discard;
  gl_FragColor = vec4(vInk.rgb * a, a);
}`;

// ---------- Geometry ----------
type Part = { kind: number; t: number; angle: number };
type Piece = { text: string; col: number; row: number };

const petals: Part[] = Array.from({ length: PETALS }, (_, i) => ({ kind: 0, t: i / (PETALS - 1), angle: (i * 2.39996) % 6.28318 }));
const leaves: Part[] = [{ kind: 1, t: 0.34, angle: 0.35 }, { kind: 1, t: 0.52, angle: 3.3 }, { kind: 1, t: 0.7, angle: 1.9 }];
const sepals: Part[] = Array.from({ length: 5 }, (_, i) => ({ kind: 3, t: 0, angle: i * 1.2566 + 0.3 }));
const stem: Part = { kind: 2, t: 0, angle: 0 };

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

const buildSurfaces = () => {
  const data: number[] = [];
  const index: number[] = [];
  for (const { kind, t, angle } of [...petals, ...leaves, ...sepals, stem]) {
    const rows = 20;
    const cols = kind === 0 ? 24 : 8;
    const first = data.length / 8;
    const edge = kind === 0 ? 0.985 : 1;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) data.push(kind, (i / rows) * edge, ((j / cols) * 2 - 1) * edge, t, angle, 0, 0, 0);
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = first + i * (cols + 1) + j;
        const b = a + cols + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
};

// The words on the petals are this file's own petal code, cut into four-character pieces.
const codeLines = surface.split('\n').filter((line) => line.trim()).slice(11, 45).map((line) => line.slice(0, 64));
const pieces: Piece[] = codeLines
  .flatMap((line, row) => Array.from({ length: Math.ceil(line.length / 4) }, (_, i) => ({ text: line.slice(i * 4, i * 4 + 4), col: i * 4 - 32, row: row - 17 })))
  .filter(({ text }) => text.trim())
  .slice(0, 512);
const fullPieces = pieces.flatMap(({ text }, i) => (text.replace(/ /g, '').length > 2 ? [i] : []));

const buildWords = (count: number) => {
  const R = Math.random;
  const weights = petals.map(({ t }) => 0.22 + 0.78 * t);
  const total = weights.reduce((a, b) => a + b, 0);
  const pickPetal = () => {
    let x = R() * total;
    return petals[Math.max(0, weights.findIndex((w) => (x -= w) <= 0))];
  };
  const out = new Float32Array(count * 12);
  for (let i = 0; i < count; i++) {
    const what = R();
    let size = 0.85 + R() * 0.3;
    let part = stem;
    let u = R();
    let v = R() * 2 - 1;
    if (what < 0.93) {
      part = pickPetal();
      const spot = R();
      if (spot < 0.1) {
        u = 0.12 + R() * 0.86;
        v = R() < 0.5 ? -0.985 : 0.985;
        size *= 0.62;
      } else if (spot < 0.15) {
        u = 0.982;
        v *= 0.95;
        size *= -0.62;
      } else {
        while (R() > Math.pow(u, 0.62) * Math.sqrt(1 - Math.pow(u, 6.5)) + 0.05) u = R();
        // Rows of text follow the veins from base to rim.
        v = clamp(Math.round(v * 19) / 19 + (R() - 0.5) * 0.012, -0.97, 0.97);
      }
    } else if (what < 0.975) {
      part = pick(leaves);
      u = 0.1 + u * 0.9;
      const spot = R();
      v = spot < 0.2 ? Math.sign(v) * 0.97 : spot < 0.32 ? 0 : Math.round(v * 5) / 5;
      size *= 0.75;
    } else {
      if (what < 0.985) part = pick(sepals);
      size *= 0.7;
    }
    const opening = i < pieces.length;
    const from = opening ? pieces[i] : pick(pieces);
    out.set([part.kind, u, v, part.t, part.angle, R(), R(), opening ? i : pick(fullPieces), from.col, from.row, opening ? 1 : 0, size], i * 12);
  }
  return out;
};

const drawAtlas = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.font = '700 26px ui-monospace, Consolas, Menlo, monospace';
  pieces.forEach(({ text }, i) => {
    [...text].forEach((char, k) => ctx.fillText(char, (i % 16) * 64 + 1.5 + k * 15.4, Math.floor(i / 16) * 32 + 17));
  });
  return canvas;
};

// ---------- Scene ----------
type Value = number | number[] | Float32Array;
type Program = { program: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const PINK = { uDeep: rgb('#c00a45'), uMid: rgb('#ff5585'), uTip: rgb('#ffc6d3'), uLeaf: rgb('#3dbd84') };

const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const inOut = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };

const REST_PITCH = 0.7;
const INTRO_SECONDS = 8;
const MAX_PIXELS = 3_600_000;

const createProgram = (gl: WebGLRenderingContext, vertex: string, fragment: string): Program | null => {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  ['aSurf', 'aLook', 'aCode'].forEach((name, i) => gl.bindAttribLocation(program, i, name));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Code flower: shader failed', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  const at: Program['at'] = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(program, i)?.name.replace('[0]', '');
    if (name) at[name] = gl.getUniformLocation(program, name);
  }
  return { program, at };
};

export type CodeFlowerOptions = {
  /** The element whose box says where the flower stands. The canvas itself covers the whole hero. */
  slot: HTMLElement;
  /** How many four-character words to draw. */
  count: number;
  /** Small layouts get a larger flower within the slot, with larger words. */
  narrow: () => boolean;
  /** Draw one still frame, with no motion. */
  still: boolean;
  /** Skip the opening and start in full bloom. */
  startOpen: boolean;
  onBloomed?: () => void;
  onTurn?: () => void;
};

/** Grows the flower on the canvas. Returns a clean-up function, or null when WebGL isn't available. */
export const createCodeFlower = (canvas: HTMLCanvasElement, options: CodeFlowerOptions): (() => void) | null => {
  const { slot, count, narrow, still, startOpen, onBloomed, onTurn } = options;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const mesh = buildSurfaces();
  const words = buildWords(count);
  const setup = () => {
    const petal = createProgram(gl, petalVertex, petalFragment);
    const word = createProgram(gl, wordVertex, wordFragment);
    if (!petal || !word) return null;
    const buffer = (target: number, data: Float32Array | Uint16Array) => {
      const b = gl.createBuffer();
      gl.bindBuffer(target, b);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return b;
    };
    const meshData = buffer(gl.ARRAY_BUFFER, mesh.data);
    const meshIndex = buffer(gl.ELEMENT_ARRAY_BUFFER, mesh.index);
    const wordData = buffer(gl.ARRAY_BUFFER, words);
    const atlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return { petal, word, meshData, meshIndex, wordData, atlas };
  };
  let kit = setup();
  if (!kit) return null;

  let clock = still || startOpen ? INTRO_SECONDS + 1 : 0;
  let bloomed = clock > INTRO_SECONDS;
  let time = 0;
  let last = performance.now();
  let frame = 0;
  let visible = true;
  let shown = count;
  let slowFrames = 0;
  let scatter = 0;
  // Where the flower stands, in canvas pixels (CSS) and clip space.
  let place = { x: 0, y: 0, unit: 1, centre: [0, 0], scale: [1, 1], cell: 0.02, width: 1, height: 1, small: false };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, on: 0, want: 0, stir: 0 };
  // Turning: a drag spins the flower, which carries on and slows down like a real object.
  const turn = { yaw: 0.4, pitch: REST_PITCH, vYaw: 0, vPitch: 0, dragging: false, idle: 99 };
  const sway = { x: 0, y: 0, vx: 0, vy: 0 };
  // Every petal is its own damped spring.
  const springs = petals.map(() => ({ lean: 0, vLean: 0, twist: 0, vTwist: 0 }));
  const bends = new Float32Array(PETALS * 2);

  const measure = () => {
    const box = canvas.getBoundingClientRect();
    const spot = slot.getBoundingClientRect();
    const small = narrow();
    const x = spot.left - box.left + spot.width * (small ? 0.5 : 0.59);
    const y = spot.top - box.top + spot.height * (small ? 0.38 : 0.36);
    const unit = spot.width * (small ? 0.36 : 0.295);
    const width = Math.max(box.width, 1);
    const height = Math.max(box.height, 1);
    place = {
      x, y, unit, width, height, small,
      centre: [(x / width) * 2 - 1, 1 - (y / height) * 2],
      scale: [(unit * 2) / width, (unit * 2) / height],
      // The opening code is 64 characters wide and fills most of the slot, or less where the headline sits above it.
      cell: ((spot.width * (small ? 0.6 : 0.82)) / 64 / 0.62) * (2 / height),
    };
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  };

  // Where a petal's outer part is on screen, so the cursor can touch it. Mirrors petal() in the shader.
  const petalOnScreen = ({ t, angle }: Part, bloom: number, size: number[]) => {
    const seed = (angle * 7.31 + t * 3.7) % 1;
    const open = inOut(bloom * 2.2 - (1 - t) * 0.85 - seed * 0.35);
    const len = mix(1.12 - 0.1 * t - 0.14 * seed, mix(0.48, 1.14, t ** 0.55) * (0.93 + 0.14 * seed), open);
    const lean = mix(1.14 + 0.12 * t + 0.08 * seed, mix(0.62, 2.12, t ** 0.8) + 0.16 * (seed - 0.5), open);
    const curl = mix(-2.15, mix(-1.55, -0.8, t) - 0.25 * (seed - 0.5), open);
    const end = lean + curl * 0.75;
    const r = (len * (Math.cos(lean) - Math.cos(end))) / curl + 0.025;
    const y = (len * (Math.sin(end) - Math.sin(lean))) / curl;
    const x = Math.cos(angle - turn.yaw) * r;
    const z = Math.sin(angle - turn.yaw) * r;
    const cp = Math.cos(turn.pitch);
    const sp = Math.sin(turn.pitch);
    const depth = sp * y + cp * z;
    const persp = 5.2 / (5.2 - depth);
    return { x: place.centre[0] + x * persp * size[0], y: place.centre[1] + (cp * y - sp * z) * persp * size[1], z: depth };
  };

  const simulate = (dt: number, bloom: number, aspect: number, size: number[]) => {
    const steps = Math.max(1, Math.ceil(dt / 0.012));
    const h = dt / steps;
    const touches = petals.map((petal) => {
      const at = petalOnScreen(petal, bloom, size);
      const dx = (at.x - pointer.x) * aspect;
      const dy = at.y - pointer.y;
      const near = Math.exp(-(dx * dx + dy * dy) * 26) * pointer.on * clamp(0.6 + at.z * 1.6, 0.12, 1);
      const ox = (at.x - place.centre[0]) * aspect;
      const oy = at.y - place.centre[1];
      const length = Math.hypot(ox, oy) || 1;
      return { near, along: (pointer.vx * ox + pointer.vy * oy) / length, side: (pointer.vy * ox - pointer.vx * oy) / length };
    });
    const head = Math.exp(-(((pointer.x - place.centre[0]) * aspect) ** 2 + (pointer.y - place.centre[1]) ** 2) * 5) * pointer.on;
    for (let n = 0; n < steps; n++) {
      springs.forEach((spring, i) => {
        const { near, along, side } = touches[i];
        spring.vLean += (-(spring.lean - near * 0.13) * 95 - spring.vLean * 6.5 + near * along * 16) * h;
        spring.vTwist += (-spring.twist * 80 - spring.vTwist * 6 - near * side * 11) * h;
        spring.lean = clamp(spring.lean + spring.vLean * h, -0.45, 0.45);
        spring.twist = clamp(spring.twist + spring.vTwist * h, -0.4, 0.4);
      });
      sway.vx += (-sway.x * 30 - sway.vx * 2.6 + pointer.vx * head * 1.5 - turn.vYaw * 0.12) * h;
      sway.vy += (-sway.y * 30 - sway.vy * 2.6 + pointer.vy * head * 0.8) * h;
      sway.x = clamp(sway.x + sway.vx * h, -0.22, 0.22);
      sway.y = clamp(sway.y + sway.vy * h, -0.18, 0.18);
    }
    springs.forEach((spring, i) => {
      bends[i * 2] = spring.lean;
      bends[i * 2 + 1] = spring.twist;
    });
    const speed = Math.hypot(pointer.vx, pointer.vy);
    pointer.stir += (clamp(speed * 0.45) - pointer.stir) * (1 - Math.exp(-dt * (speed > 1 ? 14 : 2.2)));
  };

  const bind = (stride: number, attributes: number) => {
    for (let i = 0; i < 3; i++) {
      if (i < attributes) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, stride, i * 16);
      } else gl.disableVertexAttribArray(i);
    }
  };
  const set = (at: Program['at'], values: Record<string, Value>) => {
    for (const [name, value] of Object.entries(values)) {
      if (!at[name]) continue;
      if (typeof value === 'number') gl.uniform1f(at[name], value);
      else if (value === bends || value.length === 2) gl.uniform2fv(at[name], value);
      else gl.uniform3fv(at[name], value);
    }
  };

  const draw = (now: number) => {
    if (!kit) return;
    const ms = now - last;
    const dt = clamp(ms / 1000, 0.0001, 0.1);
    last = now;
    time += dt;
    clock = Math.min(clock + dt, 60);
    if (!bloomed && clock > INTRO_SECONDS) {
      bloomed = true;
      onBloomed?.();
    }
    const aspect = place.width / place.height;
    const bloom = inOut((clock - 3.9) / 3.7);
    // The camera starts close to the bud and eases back as it opens.
    const zoom = 1.16 - 0.16 * inOut((clock - 5.6) / 2.4);
    const size = [place.scale[0] * zoom, place.scale[1] * zoom];

    const ease = 1 - Math.exp(-dt * 16);
    const fromX = pointer.x;
    const fromY = pointer.y;
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    pointer.vx = clamp(((pointer.x - fromX) * aspect) / dt, -5, 5) * pointer.on;
    pointer.vy = clamp((pointer.y - fromY) / dt, -5, 5) * pointer.on;
    pointer.on += ((turn.dragging ? 0 : pointer.want) - pointer.on) * (1 - Math.exp(-dt * 8));

    if (!still) {
      if (!turn.dragging) {
        turn.idle += dt;
        const calm = inOut((turn.idle - 3) / 3);
        turn.vYaw *= Math.exp(-dt * 1.7);
        turn.vPitch *= Math.exp(-dt * 3.5);
        turn.yaw += (turn.vYaw + 0.13 * calm) * dt;
        turn.pitch += turn.vPitch * dt;
        turn.pitch += (REST_PITCH - turn.pitch) * calm * (1 - Math.exp(-dt * 0.8));
      }
      turn.pitch = clamp(turn.pitch, 0.02, 1.5);
      simulate(dt, bloom, aspect, size);
      const wanted = clamp((window.scrollY / place.height - 0.12) * 1.7);
      scatter += (wanted - scatter) * (1 - Math.exp(-dt * 7));
    }
    // Drop detail on slow devices rather than stutter.
    slowFrames = ms > 24 && ms < 100 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 30 && shown > count * 0.35) {
      shown = Math.floor(shown * 0.75);
      slowFrames = 0;
    }

    const fill = inOut(clock - 3) * (1 - clamp(scatter * 3.5)) * 1.01;
    const uniforms: Record<string, Value> = {
      ...PINK, uBend: bends, uTime: time, uBloom: bloom, uAspect: aspect, uScatter: scatter, uYaw: turn.yaw,
      uPitch: mix(0.12, turn.pitch, inOut((clock - 3.6) / 3)), uSway: [sway.x, sway.y], uCentre: place.centre, uUnit: size,
      uType: clock / 0.9, uBurst: clamp((clock - 1.25) / 0.9), uGather: clamp((clock - 1.75) / 2.3), uFill: fill,
      uPointer: [pointer.x, pointer.y], uWind: [pointer.vx * 0.07, pointer.vy * 0.07], uStir: pointer.stir,
      uLight: [(pointer.x - place.centre[0]) / size[0], (pointer.y - place.centre[1]) / size[1], 1.15], uGlow: pointer.on * 1.5,
      uPixel: canvas.height / 2, uCell: place.cell, uWord: place.small ? 0.0165 : 0.0128, uMirror: 0, uReflect: 0,
    };
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (fill > 0.01) {
      gl.useProgram(kit.petal.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, kit.meshData);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kit.meshIndex);
      bind(32, 2);
      set(kit.petal.at, { ...uniforms, uMirror: 1, uReflect: 1 });
      gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      set(kit.petal.at, { uMirror: 0, uReflect: 0 });
      gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0);
    }
    gl.useProgram(kit.word.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, kit.wordData);
    bind(48, 3);
    set(kit.word.at, uniforms);
    gl.drawArrays(gl.POINTS, 0, shown);
  };

  const loop = (now: number) => {
    // Rest while a case study covers the page.
    if (document.body.classList.contains('case-open')) last = now;
    else draw(now);
    frame = requestAnimationFrame(loop);
  };
  const stop = () => cancelAnimationFrame(frame);
  const start = () => {
    stop();
    last = performance.now();
    if (still) draw(last);
    else if (visible) frame = requestAnimationFrame(loop);
  };

  const overFlower = (clientX: number, clientY: number) => {
    const box = canvas.getBoundingClientRect();
    return Math.hypot(clientX - box.left - place.x, clientY - box.top - place.y) < place.unit * 1.35;
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointer.tx = ((event.clientX - box.left) / box.width) * 2 - 1;
    pointer.ty = 1 - ((event.clientY - box.top) / box.height) * 2;
    if (!pointer.want) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.want = 1;
    canvas.classList.toggle('grab', overFlower(event.clientX, event.clientY));
  };
  const onLeave = () => { pointer.want = 0; };

  let held: { x: number; y: number; at: number } | null = null;
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || !overFlower(event.clientX, event.clientY)) return;
    held = { x: event.clientX, y: event.clientY, at: performance.now() };
    turn.dragging = true;
    turn.vYaw = turn.vPitch = 0;
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('held');
  };
  const onDrag = (event: PointerEvent) => {
    if (!held) return;
    const now = performance.now();
    const dt = Math.max((now - held.at) / 1000, 0.004);
    const yaw = (event.clientX - held.x) * 0.0075;
    const pitch = (event.clientY - held.y) * 0.006;
    turn.yaw += yaw;
    turn.pitch = clamp(turn.pitch + pitch, 0.02, 1.5);
    turn.vYaw = mix(turn.vYaw, clamp(yaw / dt, -7, 7), 0.35);
    turn.vPitch = mix(turn.vPitch, clamp(pitch / dt, -4, 4), 0.35);
    held = { x: event.clientX, y: event.clientY, at: now };
    if (yaw || pitch) onTurn?.();
    if (still) draw(now);
  };
  const onRelease = () => {
    if (!held) return;
    // Letting go after a pause means "stop here", not "throw".
    if (performance.now() - held.at > 90) turn.vYaw = turn.vPitch = 0;
    held = null;
    turn.dragging = false;
    turn.idle = 0;
    canvas.classList.remove('held');
  };

  const onLost = (event: Event) => {
    event.preventDefault();
    stop();
    kit = null;
  };
  const onRestored = () => {
    kit = setup();
    start();
  };

  const sizeWatcher = new ResizeObserver(() => {
    measure();
    draw(performance.now());
  });
  sizeWatcher.observe(canvas);
  sizeWatcher.observe(slot);
  const viewWatcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  viewWatcher.observe(canvas);

  const events = new AbortController();
  const { signal } = events;
  window.addEventListener('pointermove', onMove, { passive: true, signal });
  document.documentElement.addEventListener('pointerleave', onLeave, { signal });
  canvas.addEventListener('pointerdown', onDown, { signal });
  canvas.addEventListener('pointermove', onDrag, { signal });
  canvas.addEventListener('pointerup', onRelease, { signal });
  canvas.addEventListener('pointercancel', onRelease, { signal });
  canvas.addEventListener('lostpointercapture', onRelease, { signal });
  canvas.addEventListener('webglcontextlost', onLost, { signal });
  canvas.addEventListener('webglcontextrestored', onRestored, { signal });
  measure();
  start();

  return () => {
    stop();
    events.abort();
    sizeWatcher.disconnect();
    viewWatcher.disconnect();
    if (!kit) return;
    gl.deleteProgram(kit.petal.program);
    gl.deleteProgram(kit.word.program);
    gl.deleteBuffer(kit.meshData);
    gl.deleteBuffer(kit.meshIndex);
    gl.deleteBuffer(kit.wordData);
    gl.deleteTexture(kit.atlas);
  };
};
