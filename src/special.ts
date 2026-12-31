import type { Career } from "./career.ts";
import { post } from "./economy.ts";
export const disciplines = [
  "Jab Mastery",
  "Straight Mastery",
  "Hook Mastery",
  "Uppercut Mastery",
  "Counter Punching",
  "Punch Resistance",
  "Guard Mastery",
  "Evasion",
  "Footwork",
  "Knockdown Recovery",
  "Public Speaking",
  "Charisma",
  "Negotiation",
  "Composure",
];
export const effects = [
  "Damage jab",
  "Damage straight",
  "Damage hook",
  "Damage uppercut",
  "Damage counter",
  "Reduksi damage",
  "Ketahanan guard",
  "Jendela slip",
  "Kecepatan gerak",
  "Progres GET UP!",
  "Jawaban pers",
  "Fans dari media",
  "Komisi lebih rendah",
  "Tekanan & wawancara",
];
export const capacity = 680;
export const used = (s: number[]) => s.reduce((n, v) => n + v, 0);
export function learn(s: number[], i: number, gain: number) {
  if (i < 0 || i >= 14) return 0;
  const get = Math.max(
    0,
    Math.min(
      100 - s[i],
      capacity - used(s),
      Math.max(1, Math.round(gain * (1 - 0.008 * s[i]))),
    ),
  );
  s[i] += get;
  return get;
}
export const focusCost = (c: Career, i: number) => ({
  price: 12 + Math.floor(c.skills[i] * 0.72),
  days: c.skills[i] >= 55 ? 5 : 3,
});
export function focus(
  c: Career,
  i: number,
  advance: (c: Career, n: number, r: boolean) => void,
) {
  if (
    c.retired ||
    c.injury > c.day ||
    i < 0 ||
    i >= 14 ||
    c.energy < 22 ||
    used(c.skills) >= capacity ||
    c.skills[i] >= 100
  )
    return false;
  const { price, days } = focusCost(c, i);
  if (
    (c.contract && c.day + days > c.contract.date) ||
    !post(c, "Fokus • " + disciplines[i], -price)
  )
    return false;
  const coach =
    c.coach === 1
      ? [0, 1, 4, 7, 8, 10, 12]
      : c.coach === 2
        ? [2, 3, 5, 6, 9, 11, 13]
        : [];
  const n = learn(c.skills, i, 6 + Number(coach.includes(i)) * 2);
  c.energy -= 22;
  advance(c, days, false);
  c.note = disciplines[i] + " +" + n;
  return true;
}
export const npcSkills = (style: number, seed: number) =>
  Array.from(
    { length: 14 },
    (_, i) =>
      8 +
      ((i * 17 + seed * 3) % 18) +
      Number(
        [
          [0, 7, 8],
          [2, 3, 5],
          [4, 6, 7],
          [1, 8, 9],
        ][style].includes(i),
      ) *
        21,
  );
