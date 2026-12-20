import { useEffect, useRef } from 'react';

type Vec = [number, number, number];

// Icosahedron: 12 vertices from three golden rectangles.
const phi = (1 + Math.sqrt(5)) / 2;
const rawVerts: Vec[] = [
  [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
  [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
  [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
];
const norm = Math.hypot(1, phi);
const verts: Vec[] = rawVerts.map(([x, y, z]) => [x / norm, y / norm, z / norm]);

// Edges join every pair of vertices at the minimum distance.
const edges: [number, number][] = [];
for (let i = 0; i < verts.length; i++) {
  for (let j = i + 1; j < verts.length; j++) {
    const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2]);
    if (d < 1.1) edges.push([i, j]);
  }
}

const rotate = ([x, y, z]: Vec, ax: number, ay: number, az = 0): Vec => {
  const cy = Math.cos(ay), sy = Math.sin(ay);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
  const cx = Math.cos(ax), sx = Math.sin(ax);
  const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
  const cz = Math.cos(az), sz = Math.sin(az);
  return [x1 * cz - y2 * sz, x1 * sz + y2 * cz, z2];
};

const LIME = '216,243,106';
const PAPER = '241,240,235';

export const Sculpture = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !wrap || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let size = 0;
    let frame = 0;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = wrap.clientWidth;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (v: Vec, radius: number) => {
      const persp = 3.2 / (3.2 - v[2]);
      return { x: size / 2 + v[0] * radius * persp, y: size / 2 + v[1] * radius * persp, z: v[2] };
    };

    const drawSolid = (t: number, radius: number, spin: number, tilt: number, alpha: number, accent: boolean) => {
      const pts = verts.map((v) => project(rotate(v, tilt + pointer.y * 0.5, spin + pointer.x * 0.7, 0.35), radius));
      const sorted = [...edges].sort((a, b) => pts[a[0]].z + pts[a[1]].z - (pts[b[0]].z + pts[b[1]].z));
      for (const [a, b] of sorted) {
        const depth = (pts[a].z + pts[b].z) / 2;
        const front = (depth + 1) / 2;
        ctx.strokeStyle = `rgba(${accent && front > 0.72 ? LIME : PAPER},${(0.08 + front * 0.62) * alpha})`;
        ctx.lineWidth = 0.6 + front * 1.1;
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.stroke();
      }
      pts.forEach((p, i) => {
        const front = (p.z + 1) / 2;
        const pulse = accent && i === 1 ? 1 + Math.sin(t * 2.2) * 0.35 : 1;
        ctx.fillStyle = `rgba(${accent && front > 0.6 ? LIME : PAPER},${(0.15 + front * 0.85) * alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (1.2 + front * 2.2) * pulse, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const drawOrbit = (t: number, rx: number, ry: number, rot: number, speed: number, offset: number) => {
      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.rotate(rot + pointer.x * 0.08);
      ctx.strokeStyle = `rgba(${PAPER},0.12)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const a = t * speed + offset;
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      const behind = Math.sin(a) < 0;
      ctx.fillStyle = behind ? `rgba(${PAPER},0.35)` : `rgba(${LIME},1)`;
      ctx.beginPath();
      ctx.arc(x, y, behind ? 2.5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (now: number) => {
      const t = reduced ? 1.4 : (now - start) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      ctx.clearRect(0, 0, size, size);

      const r = size * 0.27;
      const glow = ctx.createRadialGradient(size / 2, size / 2, r * 0.2, size / 2, size / 2, r * 1.6);
      glow.addColorStop(0, `rgba(${LIME},0.07)`);
      glow.addColorStop(1, `rgba(${LIME},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      drawOrbit(t, size * 0.46, size * 0.13, -0.32, 0.35, 0);
      drawOrbit(t, size * 0.4, size * 0.2, 0.5, -0.22, 2);
      drawSolid(t, r * 0.5, -t * 0.32, 0.9 + t * 0.12, 0.55, false);
      drawSolid(t, r, t * 0.18, 0.3 + Math.sin(t * 0.3) * 0.15, 1, true);

      if (!reduced && visible) frame = requestAnimationFrame(draw);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const sculptureResize = new ResizeObserver(() => {
      resize();
      if (reduced) draw(performance.now());
    });
    sculptureResize.observe(wrap);

    const sculptureVisibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && !reduced) frame = requestAnimationFrame(draw);
    });
    sculptureVisibility.observe(wrap);

    resize();
    frame = requestAnimationFrame(draw);
    if (!reduced) window.addEventListener('pointermove', onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      sculptureResize.disconnect();
      sculptureVisibility.disconnect();
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <div className="sculpture" ref={wrapRef} aria-hidden="true">
      <canvas ref={canvasRef} />
      <span className="annot a1"><b>fig. 01</b> Icosahedron, nested</span>
      <span className="annot a2">20 faces · 30 edges · 12 vertices</span>
      <span className="annot a3">Rendered live · Canvas 2D</span>
      <span className="annot a4">Follows your cursor</span>
    </div>
  );
};
