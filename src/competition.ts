import { learn } from "./special.ts";
import { codes, continent, country, federation } from "./nations.ts";
import { npc, type Fighter } from "./roster.ts";
import { limit } from "./physical.ts";
import {
  YEAR,
  random,
  report,
  send,
  archive,
  type Bracket,
} from "./universe.ts";
import type { Career } from "./career.ts";
import { remember, result } from "./ranking.ts";
export const medals = ["Emas", "Perak", "Perunggu"];
export function competitions(c: Career) {
  return [
    "Piala Kota",
    "Nasional " + country(c.nation),
    "Kejuaraan " + continent(c.nation),
    "World Boxing Cup",
    "World Boxing Championships",
    "Kualifikasi Olimpiade",
    "Olimpiade",
  ];
}
export function amateur(div: number, n: number, gen = 0) {
  const p = npc(div, n % 22, 10 + gen * 2 + Math.floor(n / 22));
  p.id = 2000000 + gen * 100 + n;
  p.slot = n;
  p.generation = gen;
  p.age = 18 + (n % 5);
  p.careerStatus = "Amatir";
  p.rep = 0;
  p.pop = 0;
  p.rating = 700 + n * 11;
  p.points = p.rating;
  p.agency = -1;
  p.fans = 60 + n * 26;
  p.wallet = 45;
  p.stats = p.stats.map((_, i) => Math.round(29 + n * 1.45 + ((n + i) % 6)));
  return p;
}
export function amRanking(c: Career) {
  return [
    ...c.amateurs.map((p) => ({
      name: p.name,
      nation: p.nation,
      points: p.points,
      w: p.w,
      l: p.l,
      id: p.id,
    })),
    {
      name: c.name,
      nation: c.nation,
      points: 700 + c.amPoints,
      w: c.am.w,
      l: c.am.l,
      id: 0,
    },
  ].sort((a, b) => b.points - a.points || a.id - b.id);
}
export function eventDay(c: Career, i: number) {
  const period = [28, 91, 182, 182, 364, YEAR * 4, YEAR * 4][i],
    start = [4, 35, 86, 127, 240, YEAR * 3 + 44, YEAR * 3 + 139][i];
  return (
    start +
    Math.max(
      0,
      Math.ceil((Math.max(c.day + 1, c.events[i] + 1) - start) / period),
    ) *
      period
  );
}
export const tournamentOpen = (c: Career) => !!c.bracket && !c.bracket.finished;
export function requirement(c: Career, i: number) {
  if (c.retired || c.pro) return "Khusus amatir";
  if (i === 1 && !c.cups && c.am.w < 3) return "Juara lokal atau 3 menang";
  if (i >= 2 && !c.team) return "Raih medali nasional";
  if (i === 3 && c.amPoints < 130) return "130 poin amatir";
  if (i === 4 && c.amPoints < 200) return "200 poin amatir";
  if (i === 5 && c.amPoints < 180) return "180 poin amatir";
  if (i === 6 && c.qualified !== eventDay(c, 6))
    return "Lolos kualifikasi siklus ini";
  return "";
}
export function enter(c: Career, i: number) {
  if (c.contract || tournamentOpen(c) || requirement(c, i) || i < 0 || i >= 7)
    return false;
  const start = eventDay(c, i);
  const count = i < 1 ? 3 : 7;
  const entrants = [0];
  const offset = [0, 3, 10, 17, 21, 18, 23][i];
  for (let n = 0; n < count; n++) {
    const p = c.amateurs[offset + ((n + c.cycle) % count)];
    if (!p) return false;
    // Each entry represents a new seeded draw, identities retain nationality.
    entrants.push(p.id);
  }
  c.bracket = {
    level: i,
    entrants,
    lines: [],
    start,
    round: 0,
    finished: false,
    medal: "",
  };
  c.events[i] = start;
  c.tourney = 0;
  for (const m of c.mail)
    if (m.type === "Turnamen" && m.state === "Aktif")
      m.state = m.ref === i ? "Diterima" : "Ditutup";
  return true;
}
export function setTeams(c: Career) {
  for (const [i, p] of c.amateurs.entries()) {
    const pool = codes.filter(
      (x) =>
        x !== c.nation && (i >= 17 || continent(x) === continent(c.nation)),
    );
    p.nation = i < 10 ? c.nation : (pool[i % pool.length] ?? c.nation);
  }
}
export function roundName(b: Bracket) {
  return b.entrants.length === 8
    ? "Perempat final"
    : b.entrants.length === 4
      ? "Semifinal"
      : "Final";
}
function duel(c: Career, a: Fighter, b: Fighter) {
  const diff =
    (a.stats[1] + a.stats[4] - b.stats[1] - b.stats[4]) * 0.008 +
    (a.rating - b.rating) / 1000 +
    (a.condition - b.condition) * 0.003;
  const r = random(c) < limit(0.5 + diff, 0.12, 0.88) ? 1 : -1;
  const base = a.rating;
  result(a, r, false, b.rating, c.day);
  result(b, -r, false, base, c.day);
  for (const [p, f, s] of [
    [a, b, r],
    [b, a, -r],
  ] as const) {
    p.points = limit(p.points + (s > 0 ? 10 : -6), 630, 1220);
    remember(p, f.name, s, "PTS", c.day);
    p.experience++;
    p.fans = Math.max(20, p.fans + (s > 0 ? 50 : -15));
    learn(p.skills, [0, 2, 4, 1][p.style], 1);
    p.condition -= 8;
    p.readyDay = c.day + 3;
  }
  c.amFights++;
  return r > 0 ? a : b;
}
export function resolveRound(c: Career, r: number) {
  const b = c.bracket;
  if (!b || b.finished) return;
  const i = b.level,
    level = competitions(c)[i],
    by = (id: number) => c.amateurs.find((f) => f.id === id)!;
  const n = b.entrants.length;
  let medal = "";
  while (b.entrants.length > 1) {
    const next: number[] = [];
    for (let k = 0; k < b.entrants.length; k += 2) {
      const a = b.entrants[k],
        other = by(b.entrants[k + 1]),
        winner = a === 0 ? (r > 0 ? c : other) : duel(c, by(a), other);
      b.lines.unshift(
        (a ? by(a).name : c.name) + " vs " + other.name + " • " + winner.name,
      );
      next.push(winner.id);
    }
    b.entrants = next;
    b.round++;
    if (next.length > 1 && next[0] === 0) break;
  }
  c.amPoints = limit(c.amPoints + (r > 0 ? 20 + 5 * i : 3), 0, 1500);
  if (r > 0 && n === 2) medal = medals[0];
  else if (r <= 0 && n === 2) medal = medals[1];
  else if (r <= 0 && n === 4 && i > 0) medal = medals[2];
  if (b.entrants.length === 1) {
    b.finished = true;
    b.medal = medal || "Gugur";
    b.winner = b.entrants[0] ? by(b.entrants[0]).name : c.name;
    c.tourney = 0;
    const winner = b.entrants[0] ? by(b.entrants[0]).name : c.name;
    report(c, winner + " juara " + level);
    if (medal) {
      c.medals.unshift({ level: i, kind: medal, day: c.day, event: level });
      c.history.unshift("H" + c.day + " · " + medal + " · " + level);
      c.amPoints += 12 + 5 * i;
      c.rep = limit(c.rep + 1 + i);
      c.pop = limit(c.pop + 2 + i);
      if (!i && r > 0) c.cups++;
      if (i === 1) {
        c.team = true;
        send(
          c,
          "Seleksi",
          federation(c.nation),
          "Lolos tim nasional",
          "Medali nasional membuka kompetisi internasional.",
          c.day + 28,
        );
      }
      if (i === 5 && medal !== "Perunggu") c.qualified = eventDay(c, 6);
    }
  } else c.tourney = 1;
}
export function amWeek(c: Career) {
  const active = tournamentOpen(c) ? c.bracket!.entrants : [];
  const pool = c.amateurs.filter(
    (p) => p.id !== c.contract?.foe && !active.includes(p.id),
  );
  for (const f of c.amateurs) {
    if ((c.day / 7) % 52 === (f.id * 17) % 52) {
      f.age++;
      f.stats = f.stats.map((x) => Math.min(f.potential, x + 2));
    }
    if (f.age >= 26 && pool.includes(f)) {
      archive(c, f, true);
      const a = amateur(f.homeDiv, f.slot, f.generation + 1);
      a.nation = f.nation;
      c.amateurs[f.slot] = a;
    }
  }
  for (const p of c.amateurs) p.condition = Math.min(100, p.condition + 9);
  if (c.day % 14 === 0) {
    const ready = pool.filter(
      (p) => p.age < 26 && c.amateurs.includes(p) && p.readyDay <= c.day,
    );
    if (ready.length > 1) {
      const a = ready.splice(Math.floor(random(c) * ready.length), 1)[0],
        b = ready[Math.floor(random(c) * ready.length)];
      const f = duel(c, a, b);
      if (c.day % 56 === 0) {
        c.amNews.unshift(
          "H" +
            c.day +
            " · " +
            f.name +
            " menang angka • " +
            a.name +
            " vs " +
            b.name,
        );
        c.amNews.length = Math.min(c.amNews.length, 12);
      }
    }
  }
  if (!c.pro && !c.contract && !tournamentOpen(c))
    for (let i = 6; i >= 0; i--) {
      const day = eventDay(c, i);
      if (!requirement(c, i) && day - c.day <= 21 && day - c.day > 14) {
        send(
          c,
          "Turnamen",
          federation(c.nation),
          competitions(c)[i],
          "Mulai H" + day + " • Gugur langsung. Tanpa purse.",
          day - 1,
          i,
        );
        break;
      }
    }
}
