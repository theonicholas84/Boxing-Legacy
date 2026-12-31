import type { Boxer, Bout } from "./engine.ts";
export type Pair = [number, number];
export type Stats = {
  thrown: number;
  landed: number;
  damage: number;
  blocks: number;
  dodged: number;
  counters: number;
  pressure: number;
  control: number;
  downs: number;
};
export type Frame = {
  red: Stats;
  blue: Stats;
  cards: Pair[];
  complete: boolean;
};
const sample = (f: Boxer): Stats => ({
  thrown: f.thrown,
  landed: f.landed,
  damage: f.damage,
  blocks: f.blocks,
  dodged: f.dodged,
  counters: f.counters,
  pressure: f.pressure,
  control: f.control,
  downs: f.downs,
});
const diff = (end: Stats, start: Stats) => {
  const out = { ...end };
  for (const k of Object.keys(out) as (keyof Stats)[]) out[k] -= start[k];
  return out;
};
// Clean scoring, defense, effective aggression, territorial control. No randomness.
const weights = [
  [1, 0.38, 0.29, 0.15],
  [0.88, 0.72, 0.18, 0.31],
  [0.85, 0.27, 0.76, 0.23],
];
export function judge(a: Stats, b: Stats, am = false): Pair[] {
  const scores = (p: Stats) => [
    p.landed + p.damage * 0.18 + p.counters * 0.34,
    p.dodged + p.blocks * 0.58,
    p.pressure,
    Math.min(p.control * 0.22, p.landed * 0.65),
  ];
  const x = scores(a),
    y = scores(b);
  return (am ? [weights[0]] : weights).map((w) => {
    const margin = am
      ? a.landed - b.landed
      : w.reduce((v, k, i) => v + k * (x[i] - y[i]), 0);
    const kd = b.downs - a.downs;
    const winner = Math.sign(kd || margin);
    const deduction = Math.min(
      4,
      1 +
        Math.abs(kd) +
        Number(
          !am &&
            !kd &&
            Math.abs(margin) > 25 &&
            Math.abs(a.landed - b.landed) > 9,
        ),
    );
    return [
      10 - (winner < 0 ? deduction : 0),
      10 - (winner > 0 ? deduction : 0),
    ];
  });
}
export function decision(totals: Pair[]) {
  const votes = totals.map(([x, y]) => Math.sign(x - y)),
    w = votes.filter((x) => x === 1).length,
    l = votes.filter((x) => x === -1).length;
  const result = w >= 2 ? 1 : l >= 2 ? -1 : 0;
  const label = !result
    ? "Draw"
    : Math.max(w, l) === 3
      ? "Unanimous decision"
      : w + l === 2
        ? "Majority decision"
        : "Split decision";
  return { label, result };
}
export class Judges {
  rows: Frame[] = [];
  totals: Pair[] = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  label = "";
  base = sample({
    thrown: 0,
    landed: 0,
    damage: 0,
    blocks: 0,
    dodged: 0,
    counters: 0,
    pressure: 0,
    control: 0,
    downs: 0,
  } as Boxer);
  left = this.base;
  right = this.base;
  record(b: Bout, complete = true) {
    if (this.rows.length >= b.round) return;
    const end = sample(b.a),
      other = sample(b.b),
      red = diff(end, this.left),
      blue = diff(other, this.right);
    this.left = end;
    this.right = other;
    const cards = complete ? judge(red, blue, b.amateur) : [];
    this.rows.push({ red, blue, cards, complete });
    cards.forEach(([a, z], i) => {
      this.totals[i][0] += a;
      this.totals[i][1] += z;
    });
    b.a.score = this.totals[0][0];
    b.b.score = this.totals[0][1];
  }
  verdict(b: Bout) {
    if (b.amateur) {
      this.label = "Poin amatir";
      return (
        Math.sign(b.a.score - b.b.score) ||
        Math.sign(b.a.landed - b.b.landed) ||
        Math.sign(b.a.damage - b.b.damage) ||
        Math.sign(b.a.hp - b.b.hp) ||
        1
      );
    }
    const d = decision(this.totals);
    this.label = d.label;
    return d.result;
  }
}
