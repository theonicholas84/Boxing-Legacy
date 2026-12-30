import { npc, roster, type Fighter, divisions, titles } from "./roster.ts";
import type { Career } from "./career.ts";
// A title has a single owner. Player = 0, vacant = -1, NPCs use positive stable ids.
export type Belt = { owner: number; due: number; defenses: number };
export type Division = { pool: Fighter[]; belts: Belt[] };
export type Ranked = Pick<
  Fighter,
  | "id"
  | "rating"
  | "lastDay"
  | "name"
  | "rep"
  | "w"
  | "l"
  | "d"
  | "ko"
  | "stats"
>;
export const rec = (p: Pick<Fighter, "w" | "l" | "d">) =>
  [p.w, p.l, p.d].join("-");
export function result(
  p: Ranked,
  r: number,
  ko: boolean,
  quality: number,
  day: number,
) {
  if (r > 0) {
    p.w++;
    if (ko) p.ko++;
  } else if (r < 0) p.l++;
  else p.d++;
  p.rating += Math.round(
    42 * ((r + 1) / 2 - 1 / (1 + 10 ** ((quality - p.rating) / 420))),
  );
  p.rep = Math.max(0, Math.min(100, p.rep + (r > 0 ? 3 : r < 0 ? -2 : 1)));
  p.lastDay = day;
}
function simulate(a: Fighter, b: Fighter, day: number, seed: number) {
  const odds = 1 / (1 + 10 ** ((b.rating - a.rating) / 280));
  const win = seed < 0.045 ? 0 : seed < 0.045 + 0.955 * odds ? 1 : -1;
  const ko = win !== 0 && Math.abs(Math.sin(seed * 561)) < 0.6;
  const base = a.rating;
  result(a, win, ko, b.rating, day);
  result(b, -win, ko, base, day);
  remember(a, b.name, win, ko ? "KO" : "PTS", day);
  remember(b, a.name, -win, ko ? "KO" : "PTS", day);
  return win;
}
export function remember(
  p: Fighter,
  name: string,
  r: number,
  method: string,
  day: number,
) {
  p.history.unshift(
    (day < 1 ? "Pra" : "H" + day) +
      " · " +
      ["L", "D", "W"][r + 1] +
      " " +
      method +
      " · " +
      name,
  );
  p.history.length = Math.min(12, p.history.length);
}
export function world(): Division[] {
  return divisions.map((_, div) => {
    const pool = roster(div);
    for (let n = 0; n < 10; n++) {
      const ordered = [...pool].sort(
        (a, b) => ((a.slot * 7 + n * 5) % 23) - ((b.slot * 7 + n * 5) % 23),
      );
      for (let i = 0; i < 22; i += 2)
        simulate(
          ordered[i],
          ordered[i + 1],
          -210 + n * 21,
          (Math.sin((div * 121 + n * 23 + i) * 237) + 1) / 2,
        );
    }
    const top = [...pool].sort((a, b) => b.rating - a.rating);
    return {
      pool,
      belts: titles.map((_, i) => ({
        owner: top[i].id,
        due: 90 + i * 21,
        defenses: 0,
      })),
    };
  });
}
export const held = (c: Career, div = c.div, id = 0) =>
  c.world[div].belts.flatMap((b, i) => (b.owner === id ? [i] : []));
export function assign(b: Belt, id: number, day: number) {
  b.defenses = id === b.owner && id >= 0 ? b.defenses + 1 : 0;
  b.owner = id;
  b.due = day + (id < 0 ? 21 : 90);
}
export function vacate(c: Career, div: number, id: number) {
  for (const org of held(c, div, id))
    assign(c.world[div].belts[org], -1, c.day);
}
export function ranking(c: Career, div: number, org: number): Ranked[] {
  const group = c.world[div],
    pool: Ranked[] = [...group.pool];
  if (c.pro && c.div === div) pool.push(c);
  const score = (f: Ranked) =>
    f.rating +
    f.rep * 0.45 +
    Math.sin((f.id + 13) * 17 + org * 11) * 24 +
    f.stats[org] * 0.18 -
    Math.min(140, Math.max(0, c.day - f.lastDay - 45) * 0.7) +
    held(c, div, f.id).length * 18;
  return pool
    .filter((f) => f.id !== group.belts[org].owner)
    .sort((a, b) => score(b) - score(a) || a.id - b.id)
    .slice(0, 15);
}
export const place = (c: Career, org: number) =>
  ranking(c, c.div, org).findIndex((x) => x.id === 0) + 1;
export function replacement(c: Career, d: number, p: Fighter) {
  vacate(c, d, p.id);
  // A transferred boxer retains the id namespace of their original roster slot.
  const n = npc(Math.floor(p.id / 100000), p.slot, p.generation + 1);
  n.div = d;
  n.height = 168 + 3 * d + (n.slot % 12);
  n.span = n.height + (n.slot % 7) - 2;
  n.age = 20;
  n.rating = 885;
  n.rep = 5;
  n.stats = n.stats.map((x) => Math.min(x, 52));
  c.world[d].pool[p.slot] = n;
}
// Pair the same roster slots in adjacent classes at the season boundary.
// This preserves stable ids, records and array indexes across weight changes.
export function changeClass(c: Career, d: number, slot: number) {
  const a = c.world[d].pool[slot],
    b = c.world[d + 1].pool[slot];
  if (
    [a.id, b.id].includes(c.contract?.foe ?? -1) ||
    a.age >= 38 ||
    b.age >= 38
  )
    return false;
  for (const p of [a, b]) {
    vacate(c, p.div, p.id);
    p.div = p === a ? d + 1 : d;
    p.rating = Math.round(950 + (p.rating - 950) * 0.8);
    c.world[p.div].pool[slot] = p;
  }
  return true;
}
export function week(c: Career) {
  const rand = () => {
    c.seed = (c.seed * 16807) % 2147483647;
    return c.seed / 2147483647;
  };
  const locked = c.contract?.foe;
  if (c.day % 364 === 0) {
    const d = Math.floor(rand() * 8);
    changeClass(c, d, Math.floor(rand() * 22));
  }
  for (const [d, group] of c.world.entries()) {
    const pool = group.pool;
    if (c.day % 364 === 0)
      for (const p of pool) {
        p.age++;
        // Prospects gain experience over active seasons. Aging mostly affects speed.
        if (p.w + p.l + p.d >= 6 && p.age < 30)
          p.stats = p.stats.map((v) => Math.min(94, v + 2));
        if (p.age > 34) p.stats[1] = Math.max(24, p.stats[1] - 2);
        if (p.age >= 39 && p.id !== locked) replacement(c, d, p);
      }
    const busy = new Set<number>([0, locked ?? -1]);
    // Reserve player challenges and all belts at stake through the signed date.
    for (const [org, belt] of group.belts.entries()) {
      if (
        c.day < belt.due ||
        belt.owner === 0 ||
        belt.owner === locked ||
        (d === c.div && c.contract?.belts.includes(org))
      )
        continue;
      const candidates = ranking(c, d, org)
        .filter(
          (x) =>
            x.id > 0 &&
            !busy.has(x.id) &&
            c.day - x.lastDay >= 14 &&
            !held(c, d, x.id).length,
        )
        .map((x) => pool.find((p) => p.id === x.id)!);
      const incumbent = pool.find((x) => x.id === belt.owner);
      if (incumbent && busy.has(incumbent.id)) continue;
      const a = incumbent ?? candidates.shift(),
        b = candidates.shift();
      if (!a || !b) continue;
      const r = simulate(a, b, c.day, rand());
      if (r || incumbent) assign(belt, r < 0 ? b.id : a.id, c.day);
      busy.add(a.id);
      busy.add(b.id);
    }
    const free = pool.filter(
      (p) =>
        !busy.has(p.id) && !held(c, d, p.id).length && c.day - p.lastDay >= 14,
    );
    if (free.length >= 2) {
      const a = free.splice(Math.floor(rand() * free.length), 1)[0];
      const b = free.sort(
        (x, y) => Math.abs(x.rating - a.rating) - Math.abs(y.rating - a.rating),
      )[Math.floor(rand() * Math.min(4, free.length))];
      simulate(a, b, c.day, rand());
    }
  }
}
