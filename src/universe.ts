import { titles, divisions, type Fighter } from "./roster.ts";
import type { Career } from "./career.ts";
import type { Athlete } from "./physical.ts";
export const YEAR = 364;
export const date = (d: number) =>
  "T" +
  (Math.floor((d - 1) / YEAR) + 1) +
  " • M" +
  (Math.floor(((d - 1) % YEAR) / 7) + 1) +
  " • H" +
  d;
export type Reign = {
  id: number;
  name: string;
  div: number;
  org: number;
  from: number;
  to: number;
  peak: number;
  before: number;
  reason: string;
  def: [number, string, string][];
};
export type Retired = {
  id: number;
  name: string;
  nation: string;
  day: number;
  age: number;
  w: number;
  l: number;
  d: number;
  ko: number;
  peak: number;
  belts: number;
  def: number;
  quality: number;
  run: number;
  hall: boolean;
  am: number;
};
export type Mail = {
  id: number;
  type: string;
  sender: string;
  subject: string;
  detail: string;
  deadline: number;
  ref: number;
  state: string;
  fair: boolean;
  quote?: { pay: number; bonus: number; score: number; goal: number };
  signing?: number;
  legacyAtlas?: boolean;
};
export type Dealership = {
  id: number;
  expires: number;
  split: number;
  paid: number;
  target: number;
  done: number;
  months: number;
};
export type Bracket = {
  winner?: string;
  level: number;
  entrants: number[];
  lines: string[];
  start: number;
  round: number;
  finished: boolean;
  medal: string;
};
export type Rivalry = {
  name: string;
  w: number;
  l: number;
  d: number;
  heat: number;
  last: number;
};
export function life(div: number, nation = "ID", age = 19) {
  return {
    age,
    nation,
    homeDiv: div,
    adapt: 0,
    potential: 88,
    condition: 100,
    agency: 0,
    points: 815,
    blocked: 0,
    winRun: 0,
    bestRun: 0,
    quality: 0,
    experience: 0,
    readyDay: 1,
    injury: 0,
    restedUntil: 0,
    lastIdle: 1,
    declines: 0,
    ignored: 0,
    pop: 0,
    poor: 0,
    retired: false,
    turned: 0,
    classWins: 0,
    rankWins: 0,
    defended: 0,
    champSince: 0,
    lastRival: 0,
    regionalNow: false,
    amPoints: 0,
    medals: [] as { level: number; kind: string; day: number; event: string }[],
    qualified: 0,
    team: false,
    bracket: null as Bracket | null,
    events: Array(7).fill(0) as number[],
    historyBook: [] as Reign[],
    archive: [] as Retired[],
    news: [] as string[],
    mail: [] as Mail[],
    serial: 0,
    management: null as Dealership | null,
    negotiate: false,
    sponsorEnd: 0,
    rivalry: {} as Record<number, Rivalry>,
    faced: [] as number[],
    amFights: 0,
    npcFights: 0,
    debuts: 0,
    amNews: [] as string[],
    lastNotice: 0,
  };
}
export function random(c: Career) {
  c.seed = (c.seed * 16807) % 2147483647;
  return c.seed / 2147483647;
}
export function report(c: Career, msg: string) {
  c.news.unshift("H" + c.day + " · " + msg);
  if (c.news.length > 96) c.news.pop();
}
export function send(
  c: Career,
  type: string,
  sender: string,
  subject: string,
  detail: string,
  deadline: number,
  ref = 0,
  fair = false,
) {
  if (
    c.retired ||
    c.mail.some((m) => m.type === type && m.ref === ref && m.state === "Aktif")
  )
    return;
  c.mail.unshift({
    type,
    sender,
    subject,
    detail,
    deadline,
    ref,
    id: ++c.serial,
    state: "Aktif",
    fair,
  });
  if (c.mail.length > 40) c.mail.pop();
}
export function ownership(c: Career, d: number, id: number) {
  return c.world[d].belts.filter((b) => b.owner === id).length;
}
export function startBook(c: Career) {
  for (const [d, g] of c.world.entries())
    for (const [org, b] of g.belts.entries()) {
      if (b.owner < 0) continue;
      const name =
        b.owner === 0 ? c.name : g.pool.find((p) => p.id === b.owner)!.name;
      c.historyBook.push({
        id: b.owner,
        name,
        org,
        div: d,
        from: c.day,
        to: 0,
        def: [],
        peak: ownership(c, d, b.owner),
        before: b.defenses,
        reason: "Awal arsip",
      });
    }
}
export function transferBelt(
  c: Career,
  d: number,
  org: number,
  id: number,
  reason: string,
  other?: string,
  outcome = "W",
) {
  const b = c.world[d].belts[org],
    prev = b.owner;
  const line = c.historyBook.findLast(
    (x) => x.div === d && x.org === org && !x.to,
  );
  if (prev === id && id >= 0) {
    if (other) {
      line?.def.push([c.day, other, outcome]);
      b.defenses++;
    }
  } else {
    if (line) {
      line.to = c.day;
      line.reason = reason;
      if (other) line.def.push([c.day, other, "L"]);
    }
    b.owner = id;
    b.defenses = 0;
    const label = titles[org] + " " + divisions[d];
    if (id >= 0) {
      const name = id ? c.world[d].pool.find((x) => x.id === id)!.name : c.name;
      const peak = ownership(c, d, id);
      c.historyBook.push({
        id,
        name,
        div: d,
        org,
        from: c.day,
        to: 0,
        def: [],
        peak,
        before: 0,
        reason: "",
      });
      for (const x of c.historyBook)
        if (!x.to && x.id === id && x.div === d)
          x.peak = Math.max(x.peak, peak);
      report(
        c,
        name +
          " merebut " +
          label +
          (peak === 4 ? " • Undisputed" : peak > 1 ? " • Unified" : "") +
          (line ? " dari " + line.name : ""),
      );
    } else report(c, label + " lowong • " + reason);
  }
  b.due = c.day + (id < 0 ? 35 : 182);
  if (other) b.recent = other;
}
export function vacate(
  c: Career,
  d: number,
  id: number,
  reason = "Pindah kelas",
) {
  c.world[d].belts.forEach((b, i) => {
    if (b.owner === id) transferBelt(c, d, i, -1, reason);
  });
}
export function honours(c: Career, id: number) {
  const entries = c.historyBook.filter((r) => r.id === id);
  return {
    peak: Math.max(0, ...entries.map((r) => r.peak)),
    belts: new Set(entries.map((r) => r.org + 4 * r.div)).size,
    divs: new Set(entries.map((r) => r.div)).size,
    def: entries.reduce(
      (s, r) => s + r.before + r.def.filter((z) => z[2] !== "L").length,
      0,
    ),
  };
}
export function archive(c: Career, p: Athlete, am = false) {
  const h = honours(c, p.id),
    hall =
      h.peak === 4 ||
      h.divs > 1 ||
      h.def >= 6 ||
      (h.belts > 0 && p.w >= 32) ||
      (p.id === 0 && c.medals.some((m) => m.level === 6 && m.kind === "Emas"));
  c.archive.push({
    id: p.id,
    name: p.name,
    nation: p.nation,
    age: p.age,
    day: c.day,
    w: p.w,
    l: p.l,
    d: p.d,
    ko: p.ko,
    ...h,
    run: p.bestRun,
    quality: p.quality,
    hall,
    am: am ? p.w : p.id === 0 ? c.am.w : 0,
  });
  if (!am)
    report(
      c,
      p.name +
        " pensiun • " +
        p.w +
        "-" +
        p.l +
        "-" +
        p.d +
        (hall ? " • Hall of Fame" : ""),
    );
}
export function retire(c: Career) {
  if (c.retired || c.contract) return false;
  vacate(c, c.div, 0, "Pensiun");
  archive(c, c);
  c.retired = true;
  c.sponsor = null;
  c.sponsorEnd = 0;
  c.dialogs = [];
  c.management = null;
  c.history.unshift("H" + c.day + " · Pensiun pada usia " + c.age);
  for (const m of c.mail) if (m.state === "Aktif") m.state = "Ditutup";
  return true;
}
export function p4p(c: Career) {
  const pool: Athlete[] = c.world.flatMap((g) => g.pool);
  if (c.pro && !c.retired && c.w + c.l + c.d > 0) pool.push(c);
  const score = (p: Athlete) =>
    p.rating * 0.53 +
    p.quality * 2 +
    p.winRun * 5 +
    ownership(c, p.div, p.id) * 100 +
    p.rep +
    (p.ko / Math.max(1, p.w)) * 18 -
    Math.min(220, Math.max(0, c.day - p.lastDay - 90) * 0.52);
  return pool.sort((a, b) => score(b) - score(a)).slice(0, 20);
}
export function form(
  p: Athlete,
  r: number,
  opp: number,
  ko: boolean,
  title: boolean,
) {
  p.winRun = r > 0 ? p.winRun + 1 : 0;
  p.bestRun = Math.max(p.bestRun, p.winRun);
  if (r > 0) {
    p.quality += Math.max(1, Math.round((opp - 780) / 120));
    p.blocked = Math.max(0, p.blocked - 1);
  }
  if (r < 0 && title) p.blocked = 2;
  p.experience++;
  p.points = Math.round(
    Math.min(
      1750,
      Math.max(
        690,
        p.points +
          (r > 0
            ? Math.min(72, Math.max(6, 34 + (opp - p.points) * 0.088)) +
              (title ? 18 : 0) +
              (ko ? 3 : 0)
            : r < 0
              ? title
                ? -115
                : -36
              : 3),
      ),
    ),
  );
}
