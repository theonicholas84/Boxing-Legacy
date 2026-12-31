import type { Boxer } from "./engine.ts";
export const boundX = 115,
  boundY = 87;
export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v));
export const gap = (a: Boxer, b: Boxer) => Math.hypot(b.x - a.x, b.y - a.y);
export function face(x: Boxer, y: Boxer) {
  if (x.state !== "attack" || x.age > x.prep + 0.09) {
    const angle = Math.atan2(y.y - x.y, y.x - x.x);
    x.swivel += Math.atan2(
      Math.sin(angle - x.angle),
      Math.cos(angle - x.angle),
    );
    x.angle = angle;
  }
}
export function separate(a: Boxer, b: Boxer, min = 42) {
  // Resolve penetration along the line of centers. Reassign displacement blocked by ropes.
  for (let i = 0; i < 15; i++) {
    for (const p of [a, b]) {
      p.x = clamp(p.x, -boundX, boundX);
      p.y = clamp(p.y, -boundY, boundY);
    }
    const d = gap(a, b);
    if (d >= min - 0.001) break;
    const nx = d ? (b.x - a.x) / d : 1,
      ny = d ? (b.y - a.y) / d : 0;
    const push = (min - d) / 2;
    a.x -= nx * push;
    a.y -= ny * push;
    b.x += nx * push;
    b.y += ny * push;
  }
  face(a, b);
  face(b, a);
}
export function stride(p: Boxer, mx: number, my: number, dt: number) {
  const speed =
    (106 + p.stats[1] * 0.24 + (p.style === 0 ? 6 : 0)) *
    (1 + p.skill(8) * 0.095) *
    (p.state === "guard" ? 0.65 : p.busy ? 0 : 1);
  const scale = speed / Math.max(1, Math.hypot(mx, my));
  const dx = Math.cos(p.angle),
    dy = Math.sin(p.angle);
  const side = mx * -dy + my * dx;
  const rate = Math.min(1, dt * (p.busy ? 38 : 21));
  const bias = 1 + 0.035 * Math.sign(side) * p.lead;
  p.vx += (mx * scale * bias - p.vx) * rate;
  p.vy += (my * scale * bias - p.vy) * rate;
  let slip = p.slipping
    ? (p.state === "left" ? -1 : 1) * Math.sin((p.age / 0.385) * Math.PI) * 56
    : 0;
  p.x += (p.vx - dy * slip) * dt;
  p.y += (p.vy + dx * slip) * dt;
  p.swivel *= Math.exp(-dt * 14);
  p.gait += dt * Math.hypot(p.vx, p.vy) * 0.15;
}
