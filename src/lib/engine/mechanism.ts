const { PI, abs, asin, atan2, cos, exp, min, sin, sqrt } = Math;

// A V12 with its banks 65 degrees apart, like the Valkyrie's.
export const VEE = ((65 / 2) * PI) / 180;
export const THROW = 0.42;
export const ROD = 1.35;
export const LIFT = 0.11;
export const TURN = 2 * PI;
export const CYCLE = 2 * TURN;

// Each bank fires 1-5-3-6-2-4, a third of a turn apart.
const ORDER = [0, 4, 2, 5, 1, 3];
export const FIRE = [0, 1, 2, 3, 4, 5].map(
  (cylinder) => (ORDER.indexOf(cylinder) * TURN) / 3,
);

// The second bank fills the gaps, 65 then 55 degrees apart.
export const fireAngle = (bank: number, cylinder: number) =>
  bank * VEE + FIRE[cylinder] + (bank < 0 ? TURN : 0);

// Where a crank pin and its piston are, with the crank at `a`.
export const pistonAt = (bank: number, cylinder: number, a: number) => {
  const pin = bank * (a - FIRE[cylinder]) - VEE;
  const y = THROW * cos(pin);
  const z = THROW * sin(pin);
  const wrist = y + sqrt(ROD * ROD - z * z);
  return { y, z, wrist, lean: -asin(z / ROD) };
};

// How far a cam opens its valve, `d` away from the cam's peak.
export const lift = (d: number) => {
  const a = (abs(d) * 90) / 62;
  return a < PI / 2 ? LIFT * cos(a) ** 2 : 0;
};
export const valveLift = (fire: number, peak: number, a: number) => {
  const half = (a - fire - peak) / 2;
  return lift(atan2(sin(half), cos(half)));
};

// A piston lights up as its cylinder fires, then fades.
export const glow = (fire: number, a: number) => {
  const since = (((a - fire) % CYCLE) + CYCLE) % CYCLE;
  return since < 2.4 ? exp(-1.5 * since) * min(1, 9 * since) : 0;
};
