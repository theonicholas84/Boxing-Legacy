import { cardReserved } from "./careerplus.ts";
import { npcEvent } from "./business.ts";
import { audience } from "./social.ts";
import {
  ownership,
  transferBelt,
  form,
  archive,
  report,
  random,
  YEAR,
  vacate,
} from "./universe.ts";
import { effective, limit } from "./physical.ts";
export { vacate };
import { npc, roster, type Fighter, divisions, titles } from "./roster.ts";
import type { Career } from "./career.ts";
// A title has a single owner. Player = 0, vacant = -1, NPCs use positive stable ids.
export type Belt = {
  owner: number;
  due: number;
  defenses: number;
  recent?: string;
};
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
export function ranking(c: Career, div: number, org: number): Ranked[] {
  const group = c.world[div],
    pool: (Fighter | Career)[] = [...group.pool];
  if (c.pro && !c.retired && c.div === div && c.classWins > 0) pool.push(c);
  const score = (f: Fighter | Career) =>
    f.points +
    f.rep * 0.35 +
    Math.sin((f.id + 13) * 17 + org * 11) * 31 +
    f.stats[org] * 0.18 -
    Math.min(115, Math.max(0, c.day - f.lastDay - 135) * 0.52) +
    ownership(c, div, f.id) * 16 -
    f.blocked * 55;
  const out = pool
    .filter((f) => f.id !== group.belts[org].owner)
    .map((f) => ({ f, v: score(f) }))
    .sort((a, b) => b.v - a.v || a.f.id - b.f.id);
  // A beaten challenger must win two rebuilding fights even when highly rated.
  for (const x of [...out])
    if (x.f.blocked && out.indexOf(x) < 5) {
      out.splice(out.indexOf(x), 1);
      out.splice(5 + x.f.blocked, 0, x);
    }
  return out.slice(0, 15).map((x) => x.f);
}
export const place = (c: Career, org: number) =>
  ranking(c, c.div, org).findIndex((x) => x.id === 0) + 1;
export function replacement(c: Career, d: number, p: Fighter) {
  vacate(c, d, p.id, "Pensiun");
  archive(c, p);
  const n = npc(Math.floor(p.id / 100000), p.slot, p.generation + 1);
  n.div = n.homeDiv = d;
  n.height = 168 + 3 * d + (n.slot % 12);
  n.span = n.height + (n.slot % 7) - 2;
  n.age = 19 + (p.slot % 4);
  n.rating = n.points = 855 + n.potential;
  n.rep = 5;
  n.fans = 200 + n.potential * 2;
  n.renew = 1 + Math.floor((c.day * 12) / 364);
  n.pop = 6;
  n.stats = n.stats.map((x, i) =>
    Math.min(58, Math.round(34 + n.potential * 0.13 + ((x + i) % 11))),
  );
  n.lastDay = c.day;
  n.readyDay = c.day + 14;
  c.world[d].pool[p.slot] = n;
  c.debuts++;
  if (n.potential >= 91)
    report(c, "Prospek baru • " + n.name + " debut di " + divisions[d]);
}
export function changeClass(c: Career, d: number, slot: number) {
  const a = c.world[d].pool[slot],
    b = c.world[d + 1].pool[slot];
  if (
    [a.id, b.id].includes(c.contract?.foe ?? -1) ||
    a.age >= 38 ||
    b.age >= 38 ||
    a.readyDay > c.day ||
    b.readyDay > c.day
  )
    return false;
  for (const p of [a, b]) {
    vacate(c, p.div, p.id);
    p.div = p === a ? d + 1 : d;
    p.points = 930;
    p.adapt = 28;
    p.readyDay = c.day + 42;
    c.world[p.div].pool[slot] = p;
  }
  return true;
}
export function challengePool(c: Career, d: number, org: number) {
  const g = c.world[d],
    belt = g.belts[org];
  const list = ranking(c, d, org)
    .map((x) => g.pool.find((p) => p.id === x.id))
    .filter(
      (p): p is Fighter =>
        !!p &&
        !p.blocked &&
        !ownership(c, d, p.id) &&
        p.readyDay <= c.day &&
        p.condition >= 65,
    );
  if (list.length > 1 && list[0].name === belt.recent) list.push(list.shift()!);
  return list;
}
export function proFight(c: Career, a: Fighter, b: Fighter, org = -1) {
  const score = (f: Fighter, v: Fighter) =>
    f.rating * 0.42 +
    effective(f).reduce((s, x) => s + x, 0) * 1.05 +
    f.condition * 0.8 +
    f.skills.slice(0, 10).reduce((s, v) => s + v, 0) * 0.055 +
    (f.style === (v.style + 1) % 4 ? 22 : 0);
  const gap = score(a, b) - score(b, a);
  const win =
    random(c) < 0.036 ? 0 : random(c) < 1 / (1 + 10 ** (-gap / 380)) ? 1 : -1;
  const ko = win !== 0 && random(c) < 0.21 + (win > 0 ? a : b).stats[0] * 0.003;
  const base = a.rating,
    ap = a.points,
    bp = b.points;
  result(a, win, ko, b.rating, c.day);
  result(b, -win, ko, base, c.day);
  for (const [p, v, r, points] of [
    [a, b, win, bp],
    [b, a, -win, ap],
  ] as const) {
    remember(p, v.name, r, ko ? "KO" : "PTS", c.day);
    form(p, r, points, ko, org >= 0);
    audience(p, v, r, ko, org >= 0);
    npcEvent(c, p, v, r, ko, org >= 0);
    p.condition = r < 0 && ko ? 40 : 64;
    p.readyDay = c.day + (r < 0 && ko ? 84 : 49);
    p.pop = limit(p.pop + (r > 0 ? (ko ? 5 : 3) : r < 0 ? -2 : 0));
    if (p.age < 31 && p.experience % 2 === 0)
      p.stats = p.stats.map((x) => Math.min(Math.max(p.potential, x), x + 1));
  }
  c.npcFights++;
  if (org >= 0) {
    const group = c.world[a.div],
      stake = group.belts.flatMap((t, i) =>
        t.owner === a.id || t.owner === b.id || org === i ? [i] : [],
      );
    for (const i of stake) {
      const belt = group.belts[i],
        id = win > 0 ? a.id : win < 0 ? b.id : belt.owner;
      if (id >= 0)
        transferBelt(
          c,
          a.div,
          i,
          id,
          ko ? "KO" : "Poin",
          belt.owner === b.id ? a.name : b.name,
          win === 0 ? "D" : "W",
        );
    }
    if (win >= 0 && group.belts[org].owner === a.id)
      report(
        c,
        a.name +
          " vs " +
          b.name +
          " • " +
          titles[org] +
          " " +
          (win ? "dipertahankan" : "seri"),
      );
  } else if (gap * win < -150)
    report(
      c,
      "Kejutan • " +
        (win > 0 ? a.name : b.name) +
        " mengalahkan " +
        (win > 0 ? b.name : a.name),
    );
  return {win,ko};
}
export function week(c: Career) {
  const locked = c.contract?.foe;
  if (c.day % YEAR === 0) {
    c.age++;
    for (let i = 0; i < 10; i++)
      if (changeClass(c, Math.floor(random(c) * 8), Math.floor(random(c) * 22)))
        break;
  }
  for (const [d, g] of c.world.entries()) {
    for (const f of g.pool) {
      // Stagger birthdays, retirements and debuts across the 52 weeks.
      if ((c.day / 7) % 52 === (f.id * 17) % 52) {
        f.age++;
        if (f.age >= 37 + (f.potential % 6) && f.id !== locked) {
          replacement(c, d, f);
          continue;
        }
        if (f.age < 30 || (f.age < 36 && f.experience > 10))
          f.stats[4] = Math.min(96, f.stats[4] + 1);
        if (f.age < 26 && f.potential > 80)
          f.stats = f.stats.map((v) =>
            Math.min(Math.max(v, f.potential), v + 1),
          );
      }
      f.adapt = Math.max(0, f.adapt - 7);
      f.condition = limit(f.condition + 6);
      f.careerStatus =
        f.readyDay > c.day
          ? "Pemulihan"
          : ownership(c, d, f.id)
            ? "Juara"
            : "Aktif";
    }
    const free = (p: Fighter) =>
      p.id !== locked && !cardReserved(c,p.id) && p.readyDay <= c.day && p.condition >= 65;
    for (const [i, belt] of g.belts.entries()) {
      if (
        belt.due > c.day ||
        belt.owner === 0 ||
        belt.owner === locked ||
        (d === c.div && c.contract?.belts.includes(i))
      )
        continue;
      if (belt.owner > 0) {
        const due = g.belts.flatMap((b, j) =>
          b.owner === belt.owner && b.due <= c.day ? [j] : [],
        );
        if (
          due.length > 1 &&
          i !==
            due[Math.min(...due.map((j) => g.belts[j].defenses)) % due.length]
        )
          continue;
      }
      const pool = challengePool(c, d, i).filter(free);
      const a =
        belt.owner < 0 ? pool.shift() : g.pool.find((p) => p.id === belt.owner);
      if (!a || !free(a)) continue;
      const rivalChamp = g.pool.find(
        (p) => free(p) && p.id !== a.id && !p.blocked && ownership(c, d, p.id),
      );
      const opponent =
        belt.owner > 0 && rivalChamp && random(c) < 0.09 ? rivalChamp : pool[0];
      if (opponent) proFight(c, a, opponent, i);
    }
    const other = g.pool
      .filter((p) => free(p) && !ownership(c, d, p.id))
      .sort((a, b) => a.lastDay - b.lastDay);
    if (other.length >= 2) {
      const a = other.shift()!;
      const fit = (v: Fighter) =>
        Math.abs(v.points - a.points) * (a.agency === 1 ? 1.2 : 0.9) -
        Math.sqrt(v.fans) * 0.09 -
        c.alliances[a.agency][v.agency] * 0.36;
      const b = other.sort((v, w) => fit(v) - fit(w))[
        Math.floor(random(c) * Math.min(other.length, 4))
      ];
      proFight(c, a, b);
    }
  }
}
