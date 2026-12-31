import type { Boxer } from "./engine.ts";
import { clamp } from "./footwork.ts";
const shoe = (side: number) => ({
  side,
  x: 0,
  y: 0,
  angle: 0,
  z: 0,
  fromX: 0,
  fromY: 0,
  tx: 0,
  ty: 0,
  turn: 0,
});
const ease = (v: number) => v * v * (3 - 2 * v);
const diff = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
// Only the swinging foot is interpolated. The other sole stays on its canvas mark.
export class Steps {
  feet = [shoe(-1), shoe(1)];
  swing = -1;
  phase = 0;
  duration = 0.12;
  last = -1;
  weight = 0;
  guard = 0;
  sway = 0;
  tempo = 0;
  lastX = 0;
  lastY = 0;
  vx = 0;
  vy = 0;
  ready = false;
  anchor(p: Boxer, i: number) {
    const side = this.feet[i].side,
      lead = side === p.lead;
    const x =
      (lead ? 1 : -1) * (p.style === 0 ? 15 : p.style === 1 ? 12 : 13.5);
    const y = side * (10 + p.look.build * 1.25);
    const ca = Math.cos(p.angle),
      sa = Math.sin(p.angle);
    return {
      x: p.x + ca * x - sa * y,
      y: p.y + sa * x + ca * y,
      angle: p.angle + side * (lead ? 0.13 : 0.59),
    };
  }
  reset(p: Boxer) {
    for (let i = 0; i < 2; i++)
      Object.assign(this.feet[i], this.anchor(p, i), { z: 0 });
    this.lastX = p.x;
    this.lastY = p.y;
    this.ready = true;
    this.vx = this.vy = this.weight = this.guard = this.tempo = this.sway = 0;
    this.swing = this.last = -1;
  }
  tick(p: Boxer, dt: number) {
    if (!this.ready || Math.hypot(p.x - this.lastX, p.y - this.lastY) > 25)
      this.reset(p);
    this.vx += ((p.x - this.lastX) / dt - this.vx) * Math.min(1, dt * 26);
    this.vy += ((p.y - this.lastY) / dt - this.vy) * Math.min(1, dt * 26);
    this.lastX = p.x;
    this.lastY = p.y;
    const speed = Math.hypot(this.vx, this.vy);
    const rate = 1 - Math.exp(-18 * dt);
    this.guard +=
      (Number(p.state === "guard") - this.guard) * (1 - Math.exp(-32 * dt));
    this.tempo += (Math.min(1, speed / 85) - this.tempo) * rate;
    if (this.swing < 0) {
      let best = 0,
        chosen = -1;
      for (let i = 0; i < 2; i++) {
        const f = this.feet[i],
          target = this.anchor(p, i);
        const error = Math.hypot(f.x - target.x, f.y - target.y);
        const angle = Math.abs(diff(target.angle - f.angle));
        if (error < (speed > 20 ? 2.3 : 4.2) && angle < 0.28) continue;
        // Forward and lateral shuffles open with the foot on the travel side.
        const bias =
          ((target.x - p.x) * this.vx + (target.y - p.y) * this.vy) /
          Math.max(1, speed);
        const score =
          error + angle * 9 + (this.last === i ? -6 : 0) + bias * 0.24;
        if (score > best) {
          best = score;
          chosen = i;
        }
      }
      if (chosen >= 0) {
        this.swing = chosen;
        this.phase = 0;
        this.duration = clamp(0.155 - speed * 0.00051, 0.087, 0.155);
        const f = this.feet[chosen],
          t = this.anchor(p, chosen);
        f.fromX = f.x;
        f.fromY = f.y;
        f.tx = t.x + this.vx * this.duration * 1.35;
        f.ty = t.y + this.vy * this.duration * 1.35;
        f.turn = diff(t.angle - f.angle);
      }
    }
    if (this.swing >= 0) {
      const f = this.feet[this.swing],
        other = this.feet[1 - this.swing];
      const t = this.anchor(p, this.swing);
      const old = ease(this.phase);
      this.phase = Math.min(1, this.phase + dt / this.duration);
      const v = ease(this.phase),
        lift = Math.sin(Math.PI * this.phase);
      // Retarget an interrupted step without dragging the supporting boot.
      f.tx +=
        (t.x + this.vx * this.duration * (1.42 - this.phase) - f.tx) * rate;
      f.ty +=
        (t.y + this.vy * this.duration * (1.42 - this.phase) - f.ty) * rate;
      f.x = f.fromX + (f.tx - f.fromX) * v;
      f.y = f.fromY + (f.ty - f.fromY) * v;
      const span = Math.hypot(f.x - other.x, f.y - other.y);
      if (span < 15) {
        const a =
          span > 0.01 ? Math.atan2(f.y - other.y, f.x - other.x) : t.angle;
        f.x = other.x + 15 * Math.cos(a);
        f.y = other.y + 15 * Math.sin(a);
      }
      f.z = lift * (2.6 + 3.6 * this.tempo);
      f.angle += f.turn * (v - old);
      if (this.phase >= 1) {
        f.z = 0;
        this.last = this.swing;
        this.swing = -1;
      }
    }
    const support = this.swing < 0 ? 0 : -this.feet[this.swing].side;
    this.weight += (support - this.weight) * rate;
    this.sway +=
      (clamp(
        (this.vx * Math.cos(p.angle) + this.vy * Math.sin(p.angle)) / 100,
        -1,
        1,
      ) -
        this.sway) *
      rate;
  }
}
