// The shape of every engine part. One unit is roughly a cylinder's spacing; the crankshaft runs along x.
import * as T from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FIRE, ROD, THROW, lift } from './mechanism';

type Geo = T.BufferGeometry;
type Point = [number, number];
type Hole = [number, number, number];

const { PI } = Math;
const SPACING = 1;
const BORE = 0.43;
const CAM_S = 0.968;
const CAM_BASE = 0.12;
/** Half the length of the block. */
const HX = 3 * SPACING + 0.15;
/** How far each valve leans, and where the valves meet the head. */
export const TILT = PI / 9;
export const SEAT = 2.12;
export const cylX = [0, 1, 2, 3, 4, 5].map((i) => (i - 2.5) * SPACING);
/** Crank angle after firing at which the exhaust and intake valves are widest open. */
export const EX_PEAK = (250 * PI) / 180;
export const IN_PEAK = (470 * PI) / 180;
export const camY = SEAT + CAM_S * Math.cos(TILT);
export const camZ = 0.2 + CAM_S * Math.sin(TILT);
const mains = [-3, -2, -1, 0, 1, 2, 3].map((i) => i * SPACING);

// ---------- geometry helpers ----------
const prep = (g: Geo) => {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
  return n;
};
type Nested = Geo | Nested[];
const merge = (...list: Nested[]): Geo => mergeGeometries((list.flat(9 as 1) as Geo[]).map(prep));
const at = (g: Geo, x = 0, y = 0, z = 0) => g.translate(x, y, z);
const box = (w: number, h: number, d: number, r = 0.03, x = 0, y = 0, z = 0) =>
  at(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), x, y, z);
const rodAlongX = (r: number, len: number, x = 0, seg = 24, bevel = 0.012) =>
  lathe(
    [
      [0, -len / 2],
      [r - bevel, -len / 2],
      [r, -len / 2 + bevel],
      [r, len / 2 - bevel],
      [r - bevel, len / 2],
      [0, len / 2],
    ],
    seg,
  )
    .rotateZ(-PI / 2)
    .translate(x, 0, 0);
const lathe = (pts: Point[], seg = 48) =>
  toCreasedNormals(
    new T.LatheGeometry(
      pts.map(([x, y]) => new T.Vector2(Math.max(x, 0), y)),
      seg,
    ),
    0.5,
  );
const extrude = (shape: T.Shape, depth: number, bevel = 0.015, seg = 24, crease = 0.5) =>
  toCreasedNormals(
    new T.ExtrudeGeometry(shape, {
      depth: depth - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelOffset: -bevel,
      bevelSegments: 2,
      curveSegments: seg,
    }).translate(0, 0, bevel),
    crease,
  );
// A (z, y) profile swept along x.
const sweep = (pts: Point[], len: number, bevel = 0.02) => {
  const s = new T.Shape(pts.map(([z, y]) => new T.Vector2(-z, y)));
  return extrude(s, len, bevel)
    .rotateY(PI / 2)
    .translate(-len / 2, 0, 0);
};
const circle = (s: T.Shape, x: number, y: number, r: number) => {
  const h = new T.Path();
  h.absarc(x, y, r, 0, PI * 2, true);
  s.holes.push(h);
  return s;
};
const hex = (r: number, h: number) =>
  extrude(new T.Shape(Array.from({ length: 6 }, (_, i) => new T.Vector2(r * Math.cos((i * PI) / 3), r * Math.sin((i * PI) / 3)))), h, 0.012, 1).rotateX(-PI / 2);
const gear = (r: number, teeth: number, depth: number, len: number, holes: Hole[] = [], tooth = 0.5) => {
  const s = new T.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * PI * 2,
      w = PI / teeth;
    [
      [-w * tooth * 1.5, r - depth],
      [-w * tooth * 0.62, r],
      [w * tooth * 0.62, r],
      [w * tooth * 1.5, r - depth],
    ].forEach(([o, q], k) => s[i || k ? 'lineTo' : 'moveTo'](q * Math.cos(a + o), q * Math.sin(a + o)));
  }
  s.closePath();
  holes.forEach(([x, y, q]) => circle(s, x, y, q));
  return extrude(s, len, 0.01, 20)
    .translate(0, 0, -len / 2)
    .rotateY(PI / 2);
};
const ringHoles = (n: number, r: number, q: number, off = 0) =>
  Array.from({ length: n }, (_, i): Hole => [r * Math.cos((i / n) * PI * 2 + off), r * Math.sin((i / n) * PI * 2 + off), q]);

// ---------- parts ----------
export const block = () => {
  const s = new T.Shape(),
    R = BORE + 0.05;
  s.moveTo(-HX, 0);
  cylX.forEach((x) => {
    s.lineTo(x - R, 0);
    s.absarc(x, 0, R, PI, 0, true);
  });
  s.lineTo(HX, 0);
  s.lineTo(HX, 0.62);
  s.quadraticCurveTo(HX, 0.74, HX - 0.12, 0.74);
  s.lineTo(0.12 - HX, 0.74);
  s.quadraticCurveTo(-HX, 0.74, -HX, 0.62);
  s.closePath();
  const upper = extrude(s, 1.35, 0.012, 22)
    .rotateX(-PI / 2)
    .translate(0, 0.75, 0);
  const ribs = mains.slice(1).map((x) => box(0.09, 1.2, 0.12, 0.03, x - 0.5, 1.35, -0.77));
  const rail = [box(HX * 2, 0.1, 0.1, 0.03, 0, 2.03, -0.76), box(HX * 2, 0.09, 0.12, 0.03, 0, 0.82, -0.77)];
  return merge(upper, ribs, rail);
};
export const crankcase = () => {
  const wall = sweep(
    [
      [-0.6, 0.5],
      [-0.74, 0.5],
      [-0.86, 0.35],
      [-0.88, -0.45],
      [-0.95, -0.47],
      [-0.95, -0.56],
      [-0.6, -0.56],
      [-0.6, -0.48],
      [-0.78, -0.42],
      [-0.76, 0.3],
    ],
    HX * 2,
  );
  const bulk = mains.map((x) => {
    const p = new T.Shape(); // drawn as (-z, y)
    p.moveTo(0, 0.62);
    p.lineTo(0, 0.205);
    p.absarc(0, 0, 0.205, PI / 2, -PI / 2, true);
    p.lineTo(0, -0.45);
    p.lineTo(0.3, -0.45);
    p.lineTo(0.8, -0.3);
    p.lineTo(0.8, 0.45);
    p.lineTo(0.5, 0.62);
    p.closePath();
    return extrude(p, 0.16, 0.01, 20)
      .rotateY(PI / 2)
      .translate(x - 0.08, 0, 0);
  });
  return merge(wall, bulk);
};
export const blockCuts = () => {
  const R = BORE + 0.05,
    y0 = 0.77,
    y1 = 2.085,
    strips: Geo[] = [];
  const edges = [0.015 - HX, ...cylX.flatMap((x) => [x - R, x + R]), HX - 0.015];
  for (let i = 0; i < edges.length; i += 2)
    strips.push(at(new T.PlaneGeometry(edges[i + 1] - edges[i] - 0.012, y1 - y0), (edges[i] + edges[i + 1]) / 2, (y0 + y1) / 2, 0.003));
  return merge(strips);
};
export const caseCuts = () => merge(mains.map((x) => [at(new T.PlaneGeometry(0.135, 0.38), x, 0.41, 0.003), at(new T.PlaneGeometry(0.135, 0.22), x, -0.33, 0.003)]));
export const liners = () =>
  merge(
    cylX.map((x) => {
      const s = new T.Shape();
      s.absarc(0, 0, BORE + 0.05, 0, PI, false);
      s.absarc(0, 0, BORE + 0.004, PI, 0, true);
      s.closePath();
      return extrude(s, 1.4, 0.004, 22)
        .rotateX(-PI / 2)
        .translate(x, 0.72, 0);
    }),
  );
export const oilFilter = () =>
  lathe(
    [
      [0, 0],
      [0.2, 0],
      [0.24, 0.04],
      [0.24, 0.5],
      [0.2, 0.56],
      [0, 0.56],
    ],
    36,
  )
    .rotateX(-PI / 2)
    .translate(1.2, 0.2, -0.85);

export const pan = () => {
  const outer = sweep(
    [
      [0.72, -0.58],
      [0.72, -0.66],
      [0.62, -0.68],
      [0.5, -1.02],
      [-0.62, -1.08],
      [-0.82, -0.68],
      [-0.95, -0.66],
      [-0.95, -0.58],
    ],
    HX * 2,
    0.025,
  );
  const fins = Array.from({ length: 27 }, (_, i) => box(0.045, 0.3, 0.12, 0.015, -2.89 + i * 0.222, -0.84, 0.575));
  const bolts = Array.from({ length: 13 }, (_, i) => hex(0.045, 0.05).translate(-3.0 + i * 0.5, -0.575, 0.655));
  return merge(
    outer,
    fins,
    bolts,
    lathe(
      [
        [0, 0],
        [0.09, 0],
        [0.09, 0.06],
        [0, 0.06],
      ],
      6,
    )
      .rotateX(PI / 2)
      .translate(2.7, -0.86, 0.56),
  );
};

export const crank = () => {
  const web = () => {
    const s = new T.Shape();
    s.moveTo(-0.2, THROW + 0.02);
    s.absarc(0, THROW + 0.02, 0.2, PI, 0, true);
    s.lineTo(0.24, 0.02);
    s.lineTo(0.5, -0.2);
    s.absarc(0, 0, 0.575, -0.42, PI + 0.42, true);
    s.lineTo(-0.24, 0.02);
    s.closePath();
    return extrude(s, 0.13, 0.02, 16);
  };
  const list: Geo[] = mains.map((x) => rodAlongX(0.2, 0.3, x));
  cylX.forEach((x, i) => {
    const throwParts = [
      rodAlongX(0.17, 0.44).translate(x, THROW, 0),
      web()
        .rotateY(PI / 2)
        .translate(x - 0.34, 0, 0),
      web()
        .rotateY(PI / 2)
        .translate(x + 0.21, 0, 0),
    ];
    throwParts.forEach((g) => {
      g.rotateX(-FIRE[i]);
      list.push(g);
    });
  });
  return merge(list, rodAlongX(0.13, 1.3, 3.45), rodAlongX(0.24, 0.3, -3.2));
};
export const damper = () =>
  merge(
    lathe(
      [
        [0, -0.1],
        [0.36, -0.1],
        [0.4, -0.08],
        [0.4, -0.05],
        [0.35, -0.035],
        [0.4, -0.02],
        [0.4, 0],
        [0.35, 0.015],
        [0.4, 0.03],
        [0.4, 0.05],
        [0.35, 0.065],
        [0.4, 0.08],
        [0.36, 0.1],
        [0.31, 0.1],
        [0.28, 0.05],
        [0.17, 0.05],
        [0.15, 0.11],
        [0, 0.11],
      ],
      40,
    ).rotateZ(-PI / 2),
    hex(0.1, 0.09)
      .rotateZ(-PI / 2)
      .translate(0.1, 0, 0),
  ).translate(3.95, 0, 0);
export const flywheel = () =>
  merge(
    gear(0.86, 72, 0.035, 0.1, [...ringHoles(8, 0.56, 0.075), [0, 0, 0.12]]),
    lathe(
      [
        [0.36, -0.05],
        [0.4, -0.09],
        [0.74, -0.09],
        [0.76, -0.05],
      ],
      44,
    ).rotateZ(PI / 2),
    ringHoles(6, 0.24, 0).map(([y, z]) =>
      hex(0.05, 0.07)
        .rotateZ(PI / 2)
        .translate(-0.05, y, z),
    ),
  ).translate(-3.46, 0, 0);

export const rod = () => {
  const s = new T.Shape(),
    big = 0.275,
    small = 0.165;
  s.absarc(0, 0, big, PI / 2 + 0.52, PI / 2 - 0.52, false);
  s.quadraticCurveTo(0.09, 0.42, 0.075, 0.7);
  s.lineTo(0.068, ROD - small - 0.08);
  s.quadraticCurveTo(0.08, ROD - small, small * Math.cos(-0.75), ROD + small * Math.sin(-0.75));
  s.absarc(0, ROD, small, -0.75, PI + 0.75, false);
  s.quadraticCurveTo(-0.08, ROD - small, -0.068, ROD - small - 0.08);
  s.lineTo(-0.075, 0.7);
  s.quadraticCurveTo(-0.09, 0.42, big * Math.cos(PI / 2 + 0.52), big * Math.sin(PI / 2 + 0.52));
  s.closePath();
  circle(s, 0, 0, 0.18);
  circle(s, 0, ROD, 0.095);
  const recess = new T.Path(
    [
      [-0.05, 0.42],
      [-0.038, ROD - 0.27],
      [0.038, ROD - 0.27],
      [0.05, 0.42],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  s.holes.push(recess);
  const web = box(0.12, ROD - 0.62, 0.05, 0.01, 0, (ROD + 0.15) / 2, 0);
  const lugs = [-1, 1].map((k) => box(0.13, 0.3, 0.17, 0.03, k * 0.27, 0, 0));
  const bolts = [-1, 1].map((k) =>
    hex(0.05, 0.06)
      .rotateX(PI)
      .translate(k * 0.275, -0.14, 0),
  );
  return merge(extrude(s, 0.19, 0.018, 14).translate(0, 0, -0.095), web, lugs, bolts).rotateY(PI / 2);
};
export const shells = () =>
  lathe(
    [
      [0.172, -0.09],
      [0.185, -0.09],
      [0.185, 0.09],
      [0.172, 0.09],
      [0.172, -0.09],
    ],
    24,
  ).rotateZ(PI / 2);
export const piston = () => {
  const r = 0.425,
    p: Point[] = [
      [0, 0.21],
      [0.24, 0.21],
      [0.27, 0.225],
      [r - 0.012, 0.23],
      [r, 0.218],
    ];
  [0.165, 0.105, 0.045].forEach((y) => p.push([r, y + 0.018], [r - 0.035, y + 0.018], [r - 0.035, y - 0.018], [r, y - 0.018]));
  p.push([r, -0.02], [r - 0.004, -0.24], [r - 0.02, -0.25], [r - 0.05, -0.25], [r - 0.06, 0.02], [0.3, 0.12], [0, 0.13]);
  return merge(
    lathe(p.reverse(), 36),
    [-1, 1].map((k) => rodAlongX(0.14, 0.13, k * 0.24)),
  );
};
export const pin = () => rodAlongX(0.09, 0.74);
export const rings = () =>
  merge(
    [0.165, 0.105, 0.045].map((y) =>
      lathe(
        [
          [0.392, y - 0.015],
          [0.429, y - 0.015],
          [0.429, y + 0.015],
          [0.392, y + 0.015],
          [0.392, y - 0.015],
        ],
        36,
      ),
    ),
  );

export const gasket = () => {
  const s = new T.Shape(
    [
      [0.03 - HX, -0.2],
      [HX - 0.03, -0.2],
      [HX - 0.03, 0.72],
      [0.03 - HX, 0.72],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  cylX.forEach((x) => circle(s, x, 0, BORE - 0.235));
  return extrude(s, 0.035, 0, 30)
    .rotateX(-PI / 2)
    .translate(0, 2.103, 0);
};
const headFront = (y: number) => 0.2 + (y - SEAT) * Math.tan(TILT);
export const head = () => {
  const core = sweep(
    [
      [headFront(2.14), 2.14],
      [headFront(2.76), 2.76],
      [0.2, 2.76],
      [0.12, 2.66],
      [-0.12, 2.66],
      [-0.2, 2.76],
      [-0.72, 2.76],
      [-0.76, 2.7],
      [-0.76, 2.2],
      [-0.72, 2.14],
    ],
    HX * 2,
    0.012,
  );
  const caps = mains.flatMap((x) =>
    [1, -1].map((k) =>
      merge(box(0.15, 0.3, 0.34, 0.03, 0, -0.17, 0), box(0.13, 0.14, 0.3, 0.05, 0, 0.12, 0))
        .rotateX(k * TILT)
        .translate(x, camY, k * camZ),
    ),
  );
  const ports = cylX.map((x) =>
    lathe(
      [
        [0.17, 0],
        [0.27, 0],
        [0.27, 0.07],
        [0.17, 0.07],
      ],
      36,
    )
      .rotateX(-PI / 2)
      .rotateX(0.25)
      .translate(x, 2.45, -0.74),
  );
  return merge(core, caps, ports);
};
export const headCut = () => {
  const h = (2.74 - 2.16) / Math.cos(TILT);
  return new T.PlaneGeometry(HX * 2 - 0.03, h).rotateX(TILT).translate(0, 2.45, headFront(2.45) + 0.004);
};
export const capBolts = () =>
  merge(
    mains.flatMap((x) =>
      [1, -1].flatMap((k) =>
        [-1, 1].map((j) =>
          hex(0.035, 0.05)
            .translate(0, 0.185, j * 0.1)
            .rotateX(k * TILT)
            .translate(x, camY, k * camZ),
        ),
      ),
    ),
  );

const pair = (g: Geo) => merge(g.clone().translate(-0.19, 0, 0), g.translate(0.19, 0, 0));
export const valve = () =>
  pair(
    lathe(
      [
        [0, -0.012],
        [0.135, -0.012],
        [0.15, 0],
        [0.15, 0.018],
        [0.09, 0.05],
        [0.045, 0.1],
        [0.028, 0.18],
        [0.028, 0.74],
        [0, 0.74],
      ],
      16,
    ),
  );
export const retainer = () =>
  pair(
    lathe(
      [
        [0.03, 0.66],
        [0.11, 0.66],
        [0.125, 0.685],
        [0.132, 0.69],
        [0.132, 0.84],
        [0.12, 0.848],
        [0, 0.848],
      ],
      18,
    ),
  );
export const SPRING_FROM = 0.3,
  SPRING_TO = 0.665;
export const spring = () => {
  const turns = 5.5;
  class Coil extends T.Curve<T.Vector3> {
    override getPoint(t: number, v = new T.Vector3()) {
      return v.set(Math.cos(t * turns * 2 * PI) * 0.1, 0.02 + t * (SPRING_TO - SPRING_FROM - 0.04), Math.sin(t * turns * 2 * PI) * 0.1);
    }
  }
  return pair(new T.TubeGeometry(new Coil(), 60, 0.0175, 5));
};
/** `side` is 1 for exhaust and -1 for intake; each lobe is set to open its valves at the right moment. */
export const cam = (side: number, bank: number, fire: number[]) => {
  const down = side > 0 ? PI + TILT : PI - TILT,
    peak = side > 0 ? EX_PEAK : IN_PEAK,
    list: Geo[] = [rodAlongX(0.075, HX * 2 + 0.4, 0.18)];
  mains.forEach((x) => list.push(rodAlongX(0.1, 0.17, x)));
  cylX.forEach((x, i) => {
    const s = new T.Shape();
    for (let k = 0; k < 44; k++) {
      const a = (k / 44) * 2 * PI,
        r = CAM_BASE + lift(Math.atan2(Math.sin(a), Math.cos(a)));
      s[k ? 'lineTo' : 'moveTo'](-r * Math.sin(a), r * Math.cos(a));
    }
    s.closePath();
    [-0.19, 0.19].forEach((o) =>
      list.push(
        extrude(s, 0.13, 0.008, 1, 0.6)
          .rotateY(PI / 2)
          .translate(-0.065, 0, 0)
          .rotateX(down - (bank * (fire[i] + peak)) / 2)
          .translate(x + o, 0, 0),
      ),
    );
  });
  return merge(list);
};
export const CHAIN_X = HX + 0.3;
export const camSprocket = () =>
  merge(
    gear(0.42, 30, 0.05, 0.07, [...ringHoles(5, 0.24, 0.085), [0, 0, 0.05]], 0.42),
    hex(0.085, 0.08)
      .rotateZ(-PI / 2)
      .translate(0.03, 0, 0),
  ).translate(CHAIN_X, 0, 0);
export const crankSprocket = () => gear(0.21, 15, 0.05, 0.09, [], 0.42).translate(CHAIN_X, 0, 0);

export const chain = () => {
  // Convex path round the crank and both cam sprockets, in (z, y).
  const c = [
    { z: 0, y: 0, r: 0.2 },
    { z: -camZ, y: camY, r: 0.41 },
    { z: camZ, y: camY, r: 0.41 },
  ];
  const tan = c.map((a, i) => {
    const b = c[(i + 1) % 3],
      dz = b.z - a.z,
      dy = b.y - a.y,
      d = Math.hypot(dz, dy),
      base = Math.atan2(dy, dz),
      n = base + Math.acos((a.r - b.r) / d);
    return { n, d };
  });
  const pts: T.Vector2[] = [];
  c.forEach((a, i) => {
    const inN = tan[(i + 2) % 3].n;
    let outN = tan[i].n;
    while (outN > inN) outN -= 2 * PI;
    while (outN < inN - 2 * PI) outN += 2 * PI;
    const steps = 60;
    for (let k = 0; k <= steps; k++) {
      const n = inN + ((outN - inN) * k) / steps;
      pts.push(new T.Vector2(a.z + a.r * Math.cos(n), a.y + a.r * Math.sin(n)));
    }
  });
  pts.push(pts[0].clone());
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = len[len.length - 1],
    count = Math.round(total / 0.088);
  const sample = (s: number, out: T.Vector2) => {
    s = ((s % total) + total) % total;
    let i = 1;
    while (len[i] < s) i++;
    const f = (s - len[i - 1]) / (len[i] - len[i - 1] || 1);
    return out.lerpVectors(pts[i - 1], pts[i], f);
  };
  return { total, count, sample };
};
export const link = (outer: boolean) => {
  const s = new T.Shape();
  s.absarc(-0.044, 0, 0.034, PI / 2, -PI / 2, false);
  s.quadraticCurveTo(0, -0.018, 0.044, -0.034);
  s.absarc(0.044, 0, 0.034, -PI / 2, PI / 2, false);
  s.quadraticCurveTo(0, 0.018, -0.044, 0.034);
  const x = outer ? 0.062 : 0.045;
  return merge(
    [-x, x].map((o) => new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, o - 0.006)),
    new T.CylinderGeometry(0.022, 0.022, 0.14, 8).rotateX(PI / 2).translate(0.044, 0, 0),
  ).rotateY(PI / 2);
};

export const plug = () => ({
  metal: merge(
    lathe(
      [
        [0, 2.03],
        [0.02, 2.03],
        [0.02, 2.08],
        [0.055, 2.08],
        [0.055, 2.62],
        [0.09, 2.64],
        [0.09, 2.7],
      ],
      24,
    ),
    hex(0.1, 0.1).translate(0, 2.68, 0),
    lathe(
      [
        [0, 3.1],
        [0.03, 3.1],
        [0.035, 3.12],
        [0.035, 3.2],
        [0, 3.21],
      ],
      20,
    ),
  ),
  ceramic: lathe(
    [
      [0.075, 2.77],
      [0.068, 2.8],
      [0.055, 2.82],
      [0.052, 2.86],
      [0.058, 2.87],
      [0.05, 2.9],
      [0.056, 2.91],
      [0.048, 2.94],
      [0.054, 2.95],
      [0.044, 3.1],
      [0, 3.1],
    ],
    28,
  ),
});
export const cover = () => {
  const o: Point[] = [
    [-0.13, 2.8],
    [-0.16, 3.2],
    [-0.24, 3.3],
    [-0.4, 3.36],
    [-0.66, 3.36],
    [-0.8, 3.28],
    [-0.86, 3.1],
    [-0.86, 2.86],
    [-0.92, 2.84],
    [-0.92, 2.77],
  ];
  const i: Point[] = [
    [-0.8, 2.77],
    [-0.8, 3.08],
    [-0.76, 3.23],
    [-0.64, 3.3],
    [-0.42, 3.3],
    [-0.27, 3.25],
    [-0.21, 3.17],
    [-0.19, 2.8],
  ];
  const ends = [0.05 - HX, HX - 0.05].map((x) => sweep(o, 0.06, 0.01).translate(x, 0, 0));
  const ribs = [-0.42, -0.5, -0.58, -0.66].map((z) => [box(0.72, 0.035, 0.035, 0.012, 0.6 - HX, 3.368, z), box(0.72, 0.035, 0.035, 0.012, HX - 0.6, 3.368, z)]);
  return merge(
    sweep([...o, ...i], HX * 2 - 0.04, 0.02),
    ends,
    ribs,
    cylX.map((x) => box(0.16, 0.12, 0.1, 0.03, x + 0.5, 2.86, -0.16)),
  );
};
export const coverBolts = () =>
  merge(
    mains
      .map((x) => x * 0.98)
      .map((x) =>
        lathe(
          [
            [0, 0],
            [0.05, 0],
            [0.05, 0.06],
            [0.03, 0.06],
            [0.03, 0.03],
            [0, 0.03],
          ],
          20,
        ).translate(x, 2.85, -0.9),
      ),
  );
export const trumpets = () =>
  merge(
    cylX.map((x) => {
      const path = new T.CatmullRomCurve3(
        [
          [-0.76, 2.46],
          [-0.98, 2.54],
          [-1.2, 2.78],
          [-1.3, 3.1],
          [-1.33, 3.4],
        ].map(([z, y]) => new T.Vector3(0, y, z)),
      );
      const bell = lathe(
        [
          [0.19, 0],
          [0.2, 0.12],
          [0.24, 0.22],
          [0.31, 0.28],
          [0.335, 0.27],
          [0.33, 0.255],
          [0.3, 0.26],
          [0.225, 0.2],
        ],
        30,
      )
        .rotateX(-0.09)
        .translate(0, 3.38, -1.328);
      const inner: Geo = new T.TubeGeometry(path, 14, 0.165, 20);
      const collar = lathe(
        [
          [0.19, 0],
          [0.225, 0],
          [0.225, 0.1],
          [0.19, 0.1],
        ],
        40,
      )
        .rotateX(-0.35)
        .translate(0, 2.72, -1.17);
      return [new T.TubeGeometry(path, 14, 0.19, 20), inner, bell, collar].map((g) => g.translate(x, 0, 0));
    }),
  );
export const headBolt = () =>
  merge(
    hex(0.075, 0.09),
    lathe(
      [
        [0, -1.1],
        [0.035, -1.1],
        [0.04, -1.08],
        [0.04, -0.03],
        [0.1, -0.02],
        [0.1, 0],
        [0, 0],
      ],
      20,
    ),
  );
export const boltSpots = mains.map((x): [number, number, number] => [x + (x > 0 ? -0.02 : 0.02), 2.77, 0.02]);

// Cooling passages and exhaust ports, seen where the head has been sliced open.
export const passages = () => {
  const slot = (w: number, h: number, r: number) => {
    const s = new T.Shape(),
      x = w / 2,
      y = h / 2;
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.absarc(x - r, -y + r, r, -PI / 2, 0);
    s.absarc(x - r, y - r, r, 0, PI / 2);
    s.absarc(-x + r, y - r, r, PI / 2, PI);
    s.absarc(-x + r, -y + r, r, PI, PI * 1.5);
    return new T.ShapeGeometry(s, 8);
  };
  const list: Geo[] = [];
  mains.forEach((x, i) => {
    const w = i % 6 ? 0.2 : 0.1;
    list.push(slot(w, 0.2, 0.045).translate(x, 0.12, 0), slot(w * 0.8, 0.12, 0.04).translate(x, -0.13, 0));
  });
  cylX.forEach((x) => list.push(slot(0.15, 0.24, 0.06).translate(x, -0.08, 0)));
  return merge(list.map((g) => g.rotateX(TILT).translate(0, 2.45, headFront(2.45) + 0.008)));
};
