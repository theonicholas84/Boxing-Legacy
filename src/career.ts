import { look, npc, divisions, titles, type Fighter } from "./roster.ts";
import { type Card } from "./match.ts";
import {
  world,
  held,
  assign,
  vacate,
  place,
  ranking,
  result,
  remember,
  week,
} from "./ranking.ts";
import { post, bills, fees, wages } from "./economy.ts";
export { rivals, stances } from "./roster.ts";
export type Deal = {
  foe: number;
  kind: string;
  purse: number;
  bonus: number;
  belts: number[];
  date: number;
  rounds: number;
  regional: boolean;
  mandatory: boolean;
};
export function fresh(
  name = "Rookie",
  glove = 0,
  shorts = 1,
  div = 0,
  seed = 7271,
) {
  return {
    version: 2,
    id: 0,
    ...look(div),
    build: 1,
    stance: "Orthodox",
    style: 3,
    name,
    glove,
    shorts,
    stats: [45, 45, 45, 45, 45, 45],
    energy: 100,
    day: 1,
    w: 0,
    l: 0,
    d: 0,
    ko: 0,
    xp: 0,
    cash: 200,
    opening: 200,
    income: 0,
    expenses: 0,
    pro: false,
    am: { w: 0, l: 0, d: 0, ko: 0 },
    tourney: 0,
    cups: 0,
    rep: 0,
    rating: 840,
    lastDay: 1,
    seed,
    world: world(),
    gear: 0,
    gym: 0,
    coach: 0,
    contract: null as Deal | null,
    regional: [] as number[],
    collection: [] as string[],
    history: [] as string[],
    ledger: [] as {
      day: number;
      amount: number;
      label: string;
      balance: number;
    }[],
    cycle: 0,
    note: "",
    sponsors: 0,
    amateurs: Array.from({ length: 6 }, (_, n) => {
      const f = npc(div, n + 6, 7);
      f.stats = f.stats.map((x, i) => 28 + n * 3 + ((i + n) % 6));
      f.age = 18 + n;
      f.rep = n;
      f.rating = 710 + 10 * n;
      return f;
    }),
  };
}
export type Career = ReturnType<typeof fresh>;
export const ready = (c: Career) => !c.pro && c.am.w >= 2 && c.xp >= 100;
export const matchDay = (c: Career) => !!c.contract && c.contract.date <= c.day;
export const stage = (c: Career) =>
  !c.pro
    ? "Amatir"
    : held(c).length === 4
      ? "Undisputed"
      : held(c).length > 1
        ? "Unified"
        : held(c).length
          ? "Juara dunia"
          : c.regional.includes(c.div)
            ? "Juara regional"
            : c.w + c.l + c.d
              ? "Contender"
              : "Debut pro";
export const rival = (c: Career, id: number) =>
  (c.pro ? c.world[c.div].pool : c.amateurs).find((p) => p.id === id)!;
export const due = (c: Career) =>
  held(c).filter((i) => c.world[c.div].belts[i].due <= c.day);
export function advance(c: Career, days: number, rest = true) {
  const to = Math.min(c.day + Math.max(0, days), c.contract?.date ?? Infinity);
  while (c.day < to) {
    c.day++;
    if (rest) c.energy = Math.min(100, c.energy + 10 + c.stats[5] * 0.13);
    if (c.day % 7 === 0) {
      bills(c);
      week(c);
    }
    for (const org of due(c)) {
      const belt = c.world[c.div].belts[org];
      if (c.day > belt.due + 28 && !c.contract?.belts.includes(org)) {
        assign(belt, -1, c.day);
        c.note = titles[org] + " dilepas • Lewat tenggat";
      }
    }
  }
  c.energy = Math.round(c.energy);
}
export function train(c: Career, i: number) {
  if (matchDay(c) || i < 0 || i > 5 || c.energy < 18 || c.stats[i] >= 95)
    return false;
  const specialty = (
    c.coach === 1 ? [1, 3, 4] : c.coach === 2 ? [0, 2, 5] : []
  ).includes(i);
  const delta =
    (c.stats[i] < 60 ? 3 : c.stats[i] < 80 ? 2 : 1) +
    (c.gym === 2 || (c.gym === 1 && c.stats[i] < 75) ? 1 : 0) +
    Number(specialty) +
    Number(c.gear > 0 && c.stats[i] < 80);
  c.stats[i] = Math.min(95, c.stats[i] + delta);
  c.energy -= 18;
  c.xp += 6;
  if (c.gear) c.gear--;
  advance(c, 1, false);
  return true;
}
export function rest(c: Career) {
  advance(c, 1);
}
export function hire(c: Career, k: "gym" | "coach", n: number) {
  if (
    matchDay(c) ||
    n < 0 ||
    n > 2 ||
    c[k] === n ||
    !post(
      c,
      k === "gym" ? "Daftar gym" : "Kontrak pelatih",
      -(k === "gym" ? fees : wages)[n],
    )
  )
    return false;
  c[k] = n;
  return true;
}
export function license(c: Career, coach: number) {
  if (
    !ready(c) ||
    c.contract ||
    coach < 0 ||
    coach > 2 ||
    !post(c, "Pelatih debut", -wages[coach])
  )
    return false;
  c.pro = true;
  c.coach = coach;
  c.lastDay = c.day;
  advance(c, 3);
  c.history.unshift("H" + c.day + " • Lisensi profesional");
  return true;
}
export function transfer(c: Career, d: number) {
  if (c.contract || !c.pro || d === c.div || d < 0 || d >= 9) return false;
  const old = c.div;
  vacate(c, old, 0);
  c.div = d;
  c.rating = Math.min(1020, 870 + c.rep * 2);
  c.span = Math.max(155, Math.min(211, c.span));
  advance(c, 14 + 7 * Math.abs(old - d));
  c.energy = 75;
  c.lastDay = c.day;
  c.history.unshift("H" + c.day + " • Pindah ke " + divisions[d]);
  return true;
}
function offer(
  c: Career,
  foe: Fighter,
  kind: string,
  belts: number[] = [],
  regional = false,
  mandatory = false,
): Deal {
  const purse = !c.pro
    ? 0
    : belts.length
      ? 1800 + 480 * belts.length
      : regional
        ? 980
        : 310 + c.rep * 6;
  return {
    foe: foe.id,
    kind,
    purse,
    bonus: Math.round(purse * 0.25),
    belts,
    regional,
    mandatory,
    date: c.day + (c.pro ? (belts.length ? 14 : 7) : 3),
    rounds: belts.length ? 6 : 3,
  };
}
export function offers(c: Career): Deal[] {
  if (c.contract) return [c.contract];
  if (!c.pro)
    return [
      offer(
        c,
        c.amateurs[(c.cycle % 3) + c.tourney * 3],
        c.tourney ? "Final Piala Kota" : "Semifinal Piala Kota",
      ),
    ];
  const d = c.div,
    { pool, belts } = c.world[d],
    mine = held(c),
    must = due(c);
  const available = pool.filter((p) => !held(c, d, p.id).length);
  const top = (org: number) =>
    ranking(c, d, org).find((x) => x.id > 0 && !held(c, d, x.id).length)!;
  if (must.length)
    return [
      offer(
        c,
        rival(c, top(must[0]).id),
        "Mandatory defense",
        mine,
        false,
        true,
      ),
    ];
  const list: Deal[] = [];
  if (mine.length)
    list.push(offer(c, rival(c, top(mine[0]).id), "Pertahankan gelar", mine));
  const ranked = Array.from({ length: 4 }, (_, i) => place(c, i) || 99);
  if (mine.length || c.regional.includes(d)) {
    const seen = new Set<number>();
    for (const [org, belt] of belts.entries()) {
      if (
        !belt.owner ||
        (seen.has(belt.owner) && belt.owner > 0) ||
        (!mine.length && ranked[org] > 5)
      )
        continue;
      seen.add(belt.owner);
      const foe = belt.owner < 0 ? rival(c, top(org).id) : rival(c, belt.owner);
      const stakes = belt.owner < 0 ? [org] : held(c, d, foe.id);
      list.push(
        offer(
          c,
          foe,
          mine.length
            ? "Unifikasi"
            : belt.owner < 0
              ? "Sabuk kosong"
              : "Gelar dunia",
          [...mine, ...stakes],
        ),
      );
    }
  }
  if (!mine.length) {
    if (!c.regional.includes(d) && c.w >= 3 && Math.min(...ranked) <= 15)
      list.push(
        offer(
          c,
          rival(c, top(ranked.indexOf(Math.min(...ranked))).id),
          "Gelar regional",
          [],
          true,
        ),
      );
    const sorted = available.sort((a, b) => a.rating - b.rating);
    const target = sorted.findIndex((p) => p.rating >= c.rating);
    const pos = target < 0 ? Math.max(0, sorted.length - 4) : target;
    for (const j of [0, 4]) {
      const f = sorted[Math.min(sorted.length - 1, pos + j + (c.cycle % 3))];
      if (!list.some((o) => o.foe === f.id))
        list.push(
          offer(
            c,
            f,
            !c.w && !c.l && !c.d
              ? "Debut profesional"
              : j
                ? "Eliminator"
                : "Laga pro",
          ),
        );
    }
  }
  return list;
}
export function sign(c: Career, i: number) {
  if (c.contract) return false;
  const deal = offers(c)[i];
  if (!deal) return false;
  c.contract = deal;
  advance(c, 1);
  return true;
}
export function decline(c: Career) {
  if (c.contract) return false;
  c.cycle++;
  advance(c, 3);
  return true;
}
export function card(c: Career, difficulty: number): Card {
  const t = c.contract!;
  return {
    left: c,
    right: rival(c, t.foe),
    arena: t.belts.length ? 2 : c.pro ? 1 : 0,
    rounds: t.rounds,
    difficulty,
    fatigue: 100 - c.energy,
    title:
      t.belts.map((i) => titles[i]).join(" + ") ||
      (t.regional ? "Regional" : ""),
  };
}
export function settle(c: Career, r: number, method: string) {
  const t = c.contract;
  if (!t || !matchDay(c)) return "";
  const f = rival(c, t.foe),
    ko = method.endsWith("KO"),
    old = c.cash;
  c.xp += r > 0 ? 55 : 25;
  c.history.unshift(
    "H" +
      c.day +
      " · " +
      ["L", "D", "W"][r + 1] +
      " " +
      method +
      " · " +
      f.name +
      " · " +
      t.kind +
      " " +
      t.belts.map((i) => titles[i]).join("/"),
  );
  if (!c.pro) {
    if (r > 0) {
      c.am.w++;
      if (ko) c.am.ko++;
      if (c.tourney) c.cups++;
      c.tourney = 1 - c.tourney;
    } else if (r < 0) {
      c.am.l++;
      c.tourney = 0;
    } else c.am.d++;
  } else {
    const base = c.rating;
    result(c, r, ko, f.rating, c.day);
    result(f, -r, ko, base, c.day);
    c.rating = Math.min(1650, c.rating + (r > 0 ? 44 : r < 0 ? -7 : 3));
    c.rep = Math.min(100, c.rep + (r > 0 ? 6 : 2));
    post(c, "Purse • " + f.name, t.purse);
    if (r > 0) {
      post(c, "Bonus kemenangan", t.bonus);
      if (t.regional) {
        if (!c.regional.includes(c.div)) c.regional.push(c.div);
        c.rating += 65;
        post(c, "Bonus regional", 250);
      }
      if (t.belts.length) post(c, "Bonus kejuaraan", 400 * t.belts.length);
    }
    if (c.rep >= 18) {
      post(c, "Sponsor laga", 50 + c.rep * 3);
      c.sponsors++;
    }
    for (const i of t.belts) {
      const b = c.world[c.div].belts[i];
      if (r !== 0) assign(b, r > 0 ? 0 : f.id, c.day);
      else if (b.owner >= 0) assign(b, b.owner, c.day);
      if (r > 0) {
        const label = divisions[c.div] + " · " + titles[i];
        if (!c.collection.includes(label)) c.collection.push(label);
      }
    }
  }
  remember(f, c.name, -r, method, c.day);
  if (!c.pro) {
    if (r < 0) {
      f.w++;
      if (ko) f.ko++;
    } else if (r > 0) f.l++;
    else f.d++;
  }
  const earned = c.cash - old;
  c.cycle++;
  c.contract = null;
  c.energy = Math.max(0, c.energy - (t.belts.length ? 54 : 38));
  advance(c, 1, false);
  return "+" + (r > 0 ? 55 : 25) + " XP" + (earned ? " · +$" + earned : "");
}
