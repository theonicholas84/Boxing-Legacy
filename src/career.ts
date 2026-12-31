import { tickPlus, recordSigning, finishStory, type CareerPlus, staffQuality, negotiatedPurse } from "./careerplus.ts";
import { beyond } from "./accounts.ts";
import { sponsorDay, npcMonth, endorse, npcEvent, payoff } from "./business.ts";
import { invite, calendarTalk, audience, fans } from "./social.ts";
import { learn } from "./special.ts";
import { weighDay, fatigue, weigh, travel } from "./camp.ts";
import { month } from "./economy.ts";
import { weights } from "./roster.ts";
import { effective, limit, changeDays, adjustment } from "./physical.ts";
import {
  life,
  send,
  report,
  startBook,
  transferBelt,
  form,
  ownership,
  YEAR,
  type Mail,
} from "./universe.ts";
import {
  amateur,
  competitions,
  tournamentOpen,
  enter,
  eventDay,
  roundName,
  resolveRound,
  amWeek,
  setTeams,
} from "./competition.ts";
import {
  agencies,
  commercial,
  expire,
  hirePromoter,
  rivalry,
  solicit,
  terms,
} from "./management.ts";
import { look, npc, divisions, titles, personality, npcNickname, type Fighter } from "./roster.ts";
import { type Card } from "./match.ts";
import {
  world,
  held,
  challengePool,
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
  share?: number;
  partner?: number;
};
export function fresh(
  name = "Rookie",
  glove = 0,
  shorts = 1,
  div = 0,
  seed = 7271,
  nation = "ID",
  age = 19,
) {
  const c = {
    ...life(div, nation, age),
    ...beyond(div, nation),
    version: 4,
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
    amateurs: Array.from({ length: 30 }, (_, n) => amateur(div, n)),
  };
  initialize(c);
  return c;
}
export type Career = ReturnType<typeof fresh> & {plus?:CareerPlus; weeklyPlan?: {preset?:number; slots:number[]; intensity:number; focus:number; progress:number[]; last:string; lastDay:number}};
function initialize(c: Career) {
  setTeams(c);
  startBook(c);
  send(
    c,
    "Turnamen",
    "Gym lokal",
    "Piala Kota",
    "Semifinal dan final • tanpa purse. Mulai H4.",
    3,
    0,
  );
}
export const ready = (c: Career) =>
  !c.retired && !c.pro && !tournamentOpen(c) && c.am.w >= 2 && c.xp >= 100;
export const matchDay = (c: Career) => !!c.contract && c.contract.date <= c.day;
export const stage = (c: Career) =>
  c.retired
    ? "Pensiun"
    : !c.pro
      ? "Amatir"
      : held(c).length === 4
        ? "Undisputed"
        : held(c).length > 1
          ? "Unified"
          : held(c).length
            ? "Juara dunia"
            : c.regionalNow && [0, 1, 2, 3].some((i) => place(c, i))
              ? "World ranked"
              : c.regionalNow
                ? "Juara regional"
                : c.classWins >= 3
                  ? "Regional contender"
                  : "Prospek pro";
export const rival = (c: Career, id: number) =>
  (c.pro ? c.world[c.div].pool : c.amateurs).find((p) => p.id === id)!;
export const due = (c: Career) =>
  held(c).filter((i) => c.world[c.div].belts[i].due <= c.day);
export function advance(c: Career, days: number, rest = true) {
  if (c.retired) return;
  const to = Math.min(c.day + Math.max(0, days), c.contract?.date ?? Infinity);
  while (c.day < to) {
    c.day++;
    if (
      !c.contract &&
      tournamentOpen(c) &&
      c.day > c.bracket!.start + c.bracket!.round * 5 + 7
    ) {
      c.bracket!.finished = true;
      c.bracket!.medal = "Lewat jadwal";
      c.tourney = 0;
      c.note = "Jadwal turnamen terlewat";
    }
    c.adapt = Math.max(0, c.adapt - 1);
    if (rest)
      c.energy = Math.min(
        100,
        c.energy + 8 + effective(c, c.div, 0, 0)[5] * 0.13,
      );
    weighDay(c);
    calendarTalk(c);
    sponsorDay(c);
    if (month(c.day) > c.lastMonth) npcMonth(c);
    bills(c);
    tickPlus(c);
    if (c.day % 7 === 0) {
      week(c);
      amWeek(c);
      commercial(c);
    }
    expire(c);
    for (const i of held(c)) {
      const belt = c.world[c.div].belts[i];
      if (c.contract?.belts.includes(i)) continue;
      if (c.day === belt.due)
        send(
          c,
          "Mandatory",
          titles[i],
          "Pertahanan wajib",
          "Tanda tangan maksimal H" +
            (belt.due + 42) +
            " atau sabuk dilepas dan REP turun.",
          belt.due + 42,
          i,
        );
      if (c.day > belt.due + 42) {
        transferBelt(c, c.div, i, -1, "Tenggat terlewat");
        c.rep = limit(c.rep - 7);
        c.pop = limit(c.pop - 6);
        c.note = titles[i] + " dilepas • REP −7";
      }
    }
    if (!c.contract && c.pro && c.day % 14 === 0 && c.day >= c.readyDay)
      notifyShot(c);
    if (
      !c.contract &&
      days >= 28 &&
      held(c).some((i) => c.world[c.div].belts[i].due === c.day)
    )
      break;
  }
  c.energy = Math.round(c.energy);
}
export function train(c: Career, i: number) {
  if (
    c.retired ||
    c.injury > c.day ||
    matchDay(c) ||
    i < 0 ||
    i > 5 ||
    c.energy < 18 ||
    c.stats[i] >= 95
  )
    return false;
  const specialty = (
    c.coach === 1 ? [1, 3, 4] : c.coach === 2 ? [0, 2, 5] : []
  ).includes(i);
  const delta =
    (c.stats[i] < 60 ? 3 : c.stats[i] < 80 ? 2 : 1) +
    (c.gym === 2 || (c.gym === 1 && c.stats[i] < 75) ? 1 : 0) +
    Number(specialty) +
    Number(c.gear > 0 && c.stats[i] < 80);
  c.stats[i] = Math.min(
    95,
    c.stats[i] +
      Math.max(
        1,
        delta -
          Number(c.age >= 30 && i !== 4) -
          Number(c.stats[i] >= c.potential && i !== 4),
      ),
  );
  c.adapt = Math.max(0, c.adapt - (i === 2 || i === 5 ? 3 : 1));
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
    c.retired ||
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
  c[k === "gym" ? "gymPaid" : "coachPaid"] = c.day + 7;
  return true;
}
export function license(c: Career, coach: number, agency = 0, counter = false) {
  if (
    !ready(c) ||
    c.contract ||
    coach < 0 ||
    coach > 2 ||
    !agencies[agency] ||
    c.cash + terms(c, agency, counter).paid < wages[coach]
  )
    return false;
  if (!hirePromoter(c, agency, counter)) return false;
  post(c, "Pelatih debut", -wages[coach]);
  c.pro = true;
  c.coach = coach;
  c.coachPaid = c.day + 7;
  c.lastDay = c.turned = c.lastIdle = c.day;
  for (const m of c.mail)
    if (m.type === "Turnamen" && m.state === "Aktif") m.state = "Ditutup";
  advance(c, 3);
  c.history.unshift("H" + c.day + " • Lisensi profesional");
  report(c, c.name + " naik ke pro • " + agencies[c.agency].name);
  return true;
}
export function transfer(c: Career, d: number) {
  if (
    c.contract ||
    !c.pro ||
    c.retired ||
    d === c.div ||
    d < 0 ||
    d >= 9 ||
    c.injury > c.day
  )
    return false;
  const days = changeDays(c, d),
    cost = adjustment(c, d);
  vacate(c, c.div, 0);
  c.div = d;
  c.regionalNow = false;
  c.rankWins = c.classWins = c.defended = c.champSince = 0;
  c.points = 840;
  c.winRun = 0;
  c.blocked = 0;
  c.faced = [];
  c.lastRival = 0;
  for (const m of c.mail)
    if (
      ["Tantangan", "Gelar", "Mandatory", "Rematch"].includes(m.type) &&
      m.state === "Aktif"
    )
      m.state = "Pindah kelas";
  c.restedUntil = c.readyDay = c.day + days;
  advance(c, days);
  c.adapt = cost;
  c.scale = limit(c.scale, weights[d] - 3.5, weights[d] + 3.5);
  c.strain = 0;
  c.checked = false;
  c.energy = 72;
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
  const agency = agencies[c.management?.id ?? 0];
  const pay = Math.round(
    purse *
      (1 +
        c.pop * 0.006 +
        Math.min(0.62, (c.fans + foe.fans) * 0.000003) +
        agency.market * 0.059 +
        Number(c.agency === 1 && regional) * 0.22),
  );
  return {
    foe: foe.id,
    share: c.management?.split ?? 0,
    partner: c.agency,
    kind,
    purse: pay,
    bonus: Math.round(pay * 0.25),
    belts,
    regional,
    mandatory,
    date: c.pro
      ? Math.max(
          c.day + (belts.length ? 56 : regional ? 42 : 28),
          c.readyDay + 14,
          c.injury + 14,
          foe.readyDay + 7,
          c.day + Math.ceil((100 - c.energy) / 3),
        )
      : Math.max(
          c.day + 3,
          c.bracket ? c.bracket.start + c.bracket.round * 5 : eventDay(c, 0),
        ),
    rounds: !c.pro
      ? 3
      : belts.length
        ? 12
        : regional || c.regionalNow
          ? 10
          : c.classWins >= 3
            ? 8
            : c.w + c.l + c.d === 0
              ? 4
              : 6,
  };
}
export const worldReady = (c: Career) =>
  c.regionalNow &&
  c.rep >= 30 &&
  c.rankWins >= 2 &&
  !c.blocked &&
  c.day - c.turned >= 364;
export const unifyReady = (c: Career) =>
  c.defended > 0 && c.day - c.champSince >= 112 && c.rep >= 42;
// Facing an established unified champion requires a stronger résumé than one vacant title.
export function bid(c: Career, n: number) {
  const extra = Math.max(0, n - 1);
  const day = c.turned + YEAR + extra * 182,
    rep = 30 + extra * 10,
    wins = 2 + extra;
  return {
    day,
    rep,
    wins,
    ok: c.day >= day && c.rep >= rep && c.rankWins >= wins,
  };
}
export function gate(c: Career) {
  if (!worldReady(c) || held(c).length) return "";
  const stakes = c.world[c.div].belts.flatMap((b, i) => {
    const rank = place(c, i);
    return rank && rank <= 5
      ? [b.owner < 0 ? 1 : ownership(c, c.div, b.owner)]
      : [];
  });
  if (!stakes.length) return "";
  const n = Math.min(...stakes),
    req = bid(c, n);
  return req.ok
    ? ""
    : n +
        " sabuk • H" +
        req.day +
        " • REP " +
        req.rep +
        " • " +
        req.wins +
        " W Top 15";
}
export function offers(c: Career): Deal[] {
  if (c.retired) return [];
  if (c.contract) return [c.contract];
  if (!c.pro) {
    if (tournamentOpen(c)) {
      const b = c.bracket!;
      return [
        offer(
          c,
          rival(c, b.entrants[1]),
          roundName(b) + " • " + competitions(c)[b.level],
        ),
      ];
    }
    return [offer(c, c.amateurs[c.cycle % 3], "Semifinal • Piala Kota")];
  }
  const d = c.div,
    { pool, belts } = c.world[d],
    mine = held(c),
    must = due(c),
    list: Deal[] = [];
  const free = pool.filter((p) => !ownership(c, d, p.id));
  const top = (i: number) =>
    challengePool(c, d, i)[0] ??
    ranking(c, d, i)
      .map((x) => pool.find((p) => p.id === x.id))
      .find(
        (p) =>
          p &&
          !p.blocked &&
          !ownership(c, d, p.id) &&
          p.readyDay <= c.day + 56 &&
          p.name !== belts[i].recent,
      );
  const ordered = (must.length ? must : mine)
    .slice()
    .sort((a, b) => belts[a].due - belts[b].due);
  const tied = ordered.filter((i) => belts[i].due === belts[ordered[0]].due);
  const lead = tied.length ? tied[c.defended % tied.length] : -1;
  if (mine.length) {
    const f = top(lead);
    if (f)
      list.push(
        offer(
          c,
          f,
          must.length ? "Mandatory defense" : "Pertahankan gelar",
          mine,
          false,
          !!must.length,
        ),
      );
    if (must.length) return list;
  }
  const ranks = titles.map((_, i) => place(c, i) || 99);
  const best = Math.min(...ranks);
  if (mine.length ? unifyReady(c) : worldReady(c)) {
    const seen = new Set<number>();
    for (const [org, b] of belts.entries()) {
      if (
        !b.owner ||
        (b.owner > 0 && seen.has(b.owner)) ||
        (!mine.length && ranks[org] > 5)
      )
        continue;
      const f = b.owner < 0 ? top(org) : rival(c, b.owner);
      if (!f || f.blocked || f.readyDay > c.day + 49) continue;
      if (!mine.length && b.owner > 0 && !bid(c, ownership(c, d, b.owner)).ok)
        continue;
      if (b.owner > 0) seen.add(b.owner);
      list.push(
        offer(
          c,
          f,
          mine.length
            ? "Unifikasi"
            : b.owner < 0
              ? "Sabuk kosong"
              : "Gelar dunia",
          [...mine, ...(b.owner < 0 ? [org] : held(c, d, b.owner))],
        ),
      );
    }
  }
  if (!mine.length) {
    const sorted = free.sort((a, b) => a.points - b.points);
    if (!c.regionalNow && c.classWins >= 3 && best <= 15 && c.rep >= 12) {
      const f =
        sorted.filter(
          (p) => p.points > c.points - 60 && p.id !== c.lastRival,
        )[0] ?? sorted.at(-1)!;
      list.push(offer(c, f, "Gelar regional", [], true));
    }
    const order = sorted.filter(
      (p) => p.id !== c.lastRival && p.readyDay <= c.day + 35,
    );
    const schedule = order.length > 2 ? order : sorted;
    const goal = c.points + [20, -10, 45, 12, 100][c.agency];
    const dealFit = (p: Fighter) =>
      Math.abs(p.points - goal) +
      Math.max(0, p.points - goal) * (c.agency === 1 ? 0.55 : 0.13) -
      Math.sqrt(p.fans) * 0.12 -
      c.alliances[c.agency][p.agency] * 0.45;
    const preferred = [...schedule].sort((a, b) => dealFit(a) - dealFit(b))[
      c.cycle % Math.min(2, schedule.length)
    ];
    const pos = schedule.findIndex((p) => p.points >= goal);
    const index = pos < 0 ? schedule.length - 2 : pos;
    for (const offset of [
      0,
      4,
      ...(c.agency === 2 || c.pop >= 45 ? [-3] : []),
    ]) {
      const f =
        offset === 0
          ? preferred
          : schedule[
              limit(index + offset + (c.cycle % 2), 0, schedule.length - 1)
            ];
      if (!list.some((o) => o.foe === f.id))
        list.push(
          offer(
            c,
            f,
            !c.w && !c.l && !c.d
              ? "Debut profesional"
              : offset > 0
                ? "Eliminator"
                : "Laga pro",
          ),
        );
    }
  }
  return list;
}
function notifyShot(c: Career) {
  if (
    held(c).length ||
    !worldReady(c) ||
    c.mail.some((m) => m.type === "Gelar" && m.deadline > c.day - 42)
  )
    return;
  const t = offers(c).find((o) => o.belts.length);
  if (t)
    send(
      c,
      "Gelar",
      titles[t.belts[0]],
      "Perebutan gelar",
      rival(c, t.foe).name +
        " • $" +
        t.purse +
        ". Bergantung peringkat dan juara saat diterima.",
      c.day + 28,
      t.belts[0],
    );
}
function book(c: Career, t: Deal) {
  c.contract = t;
  c.checked = false;
  c.penalty = 0;
  c.plan = 0;
  c.strain = 0;
  const v = rival(c, t.foe);
  if(c.plus) recordSigning(c,t,v.name);
  if (c.pro)
    invite(
      c,
      "Face-off",
      "foe" + v.id,
      v.name,
      "Apa yang akan terjadi saat bel berbunyi?",
      v.id,
      ["Ambisius","Percaya diri","Temperamental"].includes(personality(v)) ? 1 : personality(v)==="Pragmatis"?-1:0,
      t.date - c.day,
    );

  for (const m of c.mail)
    if (
      m.state === "Aktif" &&
      ["Mandatory", "Gelar", "Tantangan", "Rematch"].includes(m.type)
    ) {
      m.state = (
        ["Mandatory", "Gelar"].includes(m.type)
          ? t.belts.includes(m.ref)
          : m.ref === t.foe
      )
        ? "Diterima"
        : "Jadwal bentrok";
    }
  advance(c, 1);
  return true;
}
export function sign(c: Career, i: number, bargain=false) {
  if (c.retired || c.contract) return false;
  if (!c.pro && !tournamentOpen(c) && !enter(c, 0)) return false;
  const t = offers(c)[i];
  if (!t) return false;
  if(bargain) t.purse=negotiatedPurse(c,t,true);
  return book(c, t);
}
export function decline(c: Career) {
  if (c.retired || c.contract) return false;
  if (tournamentOpen(c)) {
    c.bracket!.finished = true;
    c.bracket!.medal = "Mundur";
    c.tourney = 0;
  }
  c.cycle++;
  advance(c, 3);
  return true;
}
export function acceptMail(c: Career, m: Mail, counter = false) {
  if (c.retired || m.state !== "Aktif" || m.deadline < c.day) return false;
  let ok = false;
  switch (m.type) {
    case "Promotor":
      ok = c.pro
        ? hirePromoter(c, m.ref, counter)
        : license(c, 0, m.ref, counter);
      break;
    case "Sponsor":
      if (m.legacyAtlas && !c.sponsor && c.sponsorEnd < c.day) {
        c.sponsorEnd = c.day + 182;
        ok = post(c, "Atlas Sport", 100 + c.pop * 3);
      } else ok = !m.legacyAtlas && endorse(c, m.ref);
      break;
    case "Turnamen":
      ok = enter(c, m.ref);
      break;
    case "Mandatory":
    case "Gelar": {
      const i = offers(c).findIndex((t) => t.belts.includes(m.ref));
      ok = i >= 0 && sign(c, i);
      break;
    }
    case "Tantangan":
    case "Rematch": {
      const f = c.world[c.div].pool.find((p) => p.id === m.ref);
      if (
        f &&
        c.pro &&
        !c.contract &&
        !held(c).length &&
        !ownership(c, c.div, f.id) &&
        !f.blocked &&
        f.readyDay <= c.day + 56
      )
        ok = book(c, offer(c, f, m.type));
      break;
    }
    default:
      ok = true;
  }
  if (ok) m.state = "Diterima";
  return ok;
}
export function card(c: Career, _difficulty = 1): Card {
  const t = c.contract!,
    right = rival(c, t.foe);
  return {
    left: {...c,nickname:c.plus?.nickname},
    right: {...right,nickname:npcNickname(right)},
    arena:
      t.belts.length || c.fans + right.fans >= 72000
        ? 2
        : c.pro || c.amPoints >= 170
          ? 1
          : 0,
    rounds: t.rounds,
    difficulty: 1,
    careerRules: true,
    cutman: staffQuality(c,"cutman"),
    fatigue: fatigue(c),
    opponentFatigue: 100-right.condition,
    effective: [effective(c, c.div, c.adapt, fatigue(c)), effective(right)],
    amateur: !c.pro,
    title:
      t.belts.map((i) => titles[i]).join(" + ") ||
      (t.regional ? "Regional" : ""),
  };
}
type Performance = {
  control?: number;
  punches?: number[];
  counters?: number;
  blocks?: number;
  dodged?: number;
  rounds?: number;
  landed: number;
  thrown: number;
  damage: number;
  taken: number;
  downs: number;
};
export function settle(
  c: Career,
  r: number,
  method: string,
  log?: Performance,
) {
  const t = c.contract;
  if (!t || !matchDay(c)) return "";
  if (!c.checked && !weigh(c)) return "";
  const f = rival(c, t.foe),
    ko = method.endsWith("KO"),
    old = c.cash,
    champ = held(c).length;
  const flag = !!t.belts.length;
  const tight = !!log && Math.abs(log.damage - log.taken) < 22;
  // A tied amateur bout uses clean punches, then damage, then the seeded qualifier.
  if (!c.pro && !r)
    r =
      log && log.damage !== log.taken
        ? Math.sign(log.damage - log.taken)
        : c.amPoints + 700 >= f.points
          ? 1
          : -1;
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
    } else c.am.l++;
    result(f, -r, ko, 700 + c.amPoints, c.day);
    f.points += r > 0 ? -4 : 12;
    c.rep = limit(c.rep + (r > 0 ? 1 : -1));
    c.pop = limit(c.pop + (r > 0 ? (ko ? 3 : 2) : 0));
    resolveRound(c, r);
  } else {
    const base = c.rating,
      before = c.rep,
      points = c.points,
      foreign = f.points;
    const ranked = titles.some((_, i) =>
      ranking(c, c.div, i).some((p) => p.id === f.id),
    );
    const weak =
      foreign < points - 135 || (c.faced.slice(-4).includes(f.id) && !flag);
    const upset = foreign > points + 95;
    result(c, r, ko, f.rating, c.day);
    result(f, -r, ko, base, c.day);
    form(c, r, foreign, ko, flag);
    form(f, -r, points, ko, flag);
    if (weak && r > 0 && !flag) c.points = Math.min(c.points, points + 7);
    const good =
      !!log &&
      log.landed / Math.max(1, log.thrown) > 0.38 &&
      log.damage > log.taken;
    c.poor = log && log.taken > log.damage * 1.5 ? c.poor + 1 : 0;
    const gain =
      r > 0
        ? weak && !flag
          ? 1
          : 4 +
            Number(!!good) +
            Number(ko) +
            Number(upset) * 3 +
            Number(c.winRun >= 3) +
            Number(flag) * 5 +
            Number(t.regional) * 3
        : r < 0
          ? weak
            ? -8
            : tight
              ? -1
              : -4
          : tight
            ? 1
            : 0;
    c.rep = limit(before + gain - Number(c.poor >= 2) * 2);
    c.pop = limit(
      c.pop +
        (r > 0
          ? (weak && !flag ? 1 : ko ? 8 : 5) + (flag ? 6 : 0)
          : r < 0
            ? -2
            : 1) +
        (tight ? 2 : 0) +
        Number(c.agency === 3 && ko && r > 0) * 3,
    );
    c.faced.push(f.id);
    if (c.faced.length > 8) c.faced.shift();
    c.lastRival = f.id;
    if (r > 0) {
      c.classWins++;
      if (ranked && !weak) c.rankWins++;
    }
    post(c, "Purse • " + f.name, t.purse);
    post(c, "Perjalanan • " + f.nation, -travel(c, t));
    if (c.penalty) post(c, "Penalti timbang", -c.penalty);
    post(c, "Perlengkapan laga", -(c.gear ? 12 : 30));
    if (log?.downs)
      post(c, "Pemulihan laga", -Math.min(c.cash, log.downs * 18));

    const fee = Math.round((t.purse * (t.share ?? 0)) / 100);
    if (fee) post(c, "Komisi promotor", -fee);
    if (c.management) c.management.done++;
    if (r > 0) {
      post(c, "Bonus kemenangan", t.bonus);
      if (t.regional) {
        c.regionalNow = true;
        if (!c.regional.includes(c.div)) c.regional.push(c.div);
        c.points += 55;
        post(c, "Bonus regional", 250);
      }
      if (flag) post(c, "Bonus kejuaraan", 400 * t.belts.length);
      if (ko && t.partner === 3) post(c, "Bonus KO", 175);
    }
    if (c.rep >= 18 || c.sponsorEnd >= c.day) {
      post(
        c,
        "Sponsor acara",
        50 +
          c.rep * 3 +
          c.pop +
          (c.sponsorEnd >= c.day && !c.sponsor ? 100 : 0),
      );
      c.sponsors++;
    }
    npcEvent(c, f, c, -r, ko, flag);
    payoff(
      c,
      t,
      f,
      r,
      fee,
      r > 0
        ? t.bonus +
            Number(t.regional) * 250 +
            400 * t.belts.length +
            Number(ko && t.partner === 3) * 175
        : 0,
    );
    for (const i of t.belts) {
      const b = c.world[c.div].belts[i],
        owner = r > 0 ? 0 : r < 0 ? f.id : b.owner;
      if (owner >= 0)
        transferBelt(
          c,
          c.div,
          i,
          owner,
          method,
          b.owner === 0 ? f.name : c.name,
          r === 0 ? "D" : "W",
        );
      if (r > 0) {
        const label = divisions[c.div] + " · " + titles[i];
        if (!c.collection.includes(label)) c.collection.push(label);
      }
    }
    if (flag) {
      if (r < 0) {
        c.defended = 0;
        c.champSince = 0;
      } else if (r > 0 && held(c).length > champ) {
        c.defended = 0;
        c.champSince = c.day;
      } else if (r > 0) c.defended++;
    }
    rivalry(c, f.id, f.name, r, tight, flag);
    if (flag || (upset && r > 0) || c.w + c.l + c.d === 1)
      report(
        c,
        c.name +
          " " +
          (r > 0 ? "menang" : r < 0 ? "kalah" : "seri") +
          " • " +
          f.name +
          " • " +
          method,
      );
    c.readyDay = c.day + (flag ? 77 : 42) + (log?.downs ?? 0) * 7;
    if ((r < 0 && ko) || (log && log.downs >= 2)) c.injury = c.day + 70;
    c.restedUntil = Math.max(c.injury, c.readyDay);
    c.lastIdle = c.day;
  }
  audience(c, f, r, ko, flag, !c.pro);
  audience(f, c, -r, ko, flag, !c.pro);
  c.dialogs = c.dialogs.filter(
    (x) => x.kind !== "Face-off" && !(x.kind === "Rival" && x.ref === f.id),
  );
  invite(
    c,
    "Pascatanding",
    "press",
    "Ringside TV",
    r > 0
      ? "Apa kunci kemenangan Anda?"
      : r < 0
        ? "Apa yang akan Anda ubah setelah kalah?"
        : "Bagaimana Anda menilai hasil seri ini?",
    0,
    ko ? 1 : -1,
    20,
  );
  if (log) {
    const counts = log.punches ?? [];
    if (Math.max(0, ...counts) > 0)
      learn(c.skills, counts.indexOf(Math.max(...counts)), 2);
    if (log.counters) learn(c.skills, 4, 1);
    if (log.dodged) learn(c.skills, 7, 1);
    if (log.control && log.control >= 10) learn(c.skills, 8, 1);
    if (log.blocks) learn(c.skills, 6, 1);
    if (log.downs && r >= 0) learn(c.skills, 9, 1);
    if (log.taken > 75) learn(c.skills, 5, 1);
    c.fightLog.unshift(
      "H" +
        c.day +
        " • " +
        f.name +
        " • " +
        method +
        " R" +
        (log.rounds ?? 1) +
        " • " +
        log.landed +
        "/" +
        log.thrown +
        " masuk",
    );
  }
  c.checked = false;
  c.penalty = 0;
  c.strain = 0;
  remember(f, c.name, -r, method, c.day);
  f.readyDay = c.day + (c.pro ? (ko && r > 0 ? 84 : 49) : 4);
  f.condition = c.pro ? 45 : 85;
  const earned = c.cash - old;
  if(c.plus) finishStory(c,r,method,f.name,t);
  c.cycle++;
  c.contract = null;
  c.energy = Math.max(
    0,
    c.energy - (flag ? 54 : c.pro ? 38 : 22) - (log?.downs ?? 0) * 5,
  );
  advance(c, 1, false);
  solicit(c);
  commercial(c);
  if (c.pro) notifyShot(c);
  return "+" + (r > 0 ? 55 : 25) + " XP" + (earned ? " · +$" + earned : "");
}
