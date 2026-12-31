import { weights, adjusted } from "./roster.ts";
import type { Career } from "./career.ts";
import type { Fighter } from "./roster.ts";
export const limit = (x: number, l = 0, h = 100) => Math.max(l, Math.min(x, h));
export type Athlete = Fighter | Career;
export function changeDays(c: Career, d: number) {
  return (
    21 +
    Math.abs(d - c.div) * 11 +
    Math.abs(weights[d] - weights[c.div]) +
    Math.max(0, c.age - 29) * 2 +
    Math.ceil(c.adapt / 2)
  );
}
export const natural = (f: Athlete) => weights[f.homeDiv] + (f.build - 1) * 1.4;
export function modifiers(f: Athlete, d = f.div, adapt = f.adapt) {
  const delta = d - f.homeDiv,
    mass = weights[d] - natural(f);
  const load = limit(delta * 0.8 + mass * 0.075, -5, 5),
    size = f.build - 1;
  const fitness = (f.stats[5] + f.stats[2] - 90) / 150;
  const age = limit((f.age - 26) * 0.035, 0, 0.6);
  const drag = Math.abs(load) * (0.62 + age - fitness * 0.5);
  const stress = (adapt / 12) * (1 + age - fitness * 0.3);
  const years = Math.max(0, f.age - 29 - Math.floor((f.potential - 70) / 6));
  const wear =
    years *
    (0.64 +
      Math.min(0.72, (f.w + f.l + f.d) * 0.006) +
      f.l * 0.009 -
      f.stats[5] * 0.002);
  return [
    load * (2.85 + size * 0.3) - stress * 0.4 - wear * 0.65,
    -load * (2.2 - size * 0.25) - drag * 0.55 - stress - wear * 1.14,
    -drag * 1.9 - stress - wear,
    -drag * 0.56 + Math.min(0, load) - wear * 0.4,
    0,
    -drag - stress - wear,
  ].map(Math.round);
}
export function effective(
  f: Athlete,
  d = f.div,
  adapt = f.adapt,
  fatigue = "energy" in f
    ? limit(100 - f.energy + Math.round(f.strain))
    : 100 - f.condition,
) {
  const mods = modifiers(f, d, adapt);
  return adjusted(
    f.stats.map((v, i) => v + mods[i]),
    d,
    f.build,
    fatigue,
  );
}
export function adjustment(f: Athlete, d: number) {
  return Math.round(
    limit(
      14 +
        Math.abs(f.div - d) * 6 +
        (f.age - 22) * 0.7 -
        (f.stats[5] - 45) * 0.16 +
        f.adapt * 0.5,
      12,
      75,
    ),
  );
}
