import type { Career, Deal } from "./career.ts";
import type { Fighter } from "./roster.ts";
import { move } from "./accounts.ts";
import { limit } from "./physical.ts";
import { post, month } from "./economy.ts";
import { send, ownership, report } from "./universe.ts";
import { relation, bond, invite, fans, type Athlete } from "./social.ts";
import { learn } from "./special.ts";
export const brands = [
  {
    name: "Atlas Sport",
    sector: "Peralatan",
    market: "ID JP PH IN TH",
    pop: 52,
    base: 62,
    priority: "Prospek",
  },
  {
    name: "Pulse Audio",
    sector: "Audio",
    market: "GB AU NZ IT FR",
    pop: 67,
    base: 110,
    priority: "Media",
  },
  {
    name: "Vanta Motors",
    sector: "Otomotif",
    market: "US MX BR AR CA",
    pop: 81,
    base: 168,
    priority: "KO",
  },
  {
    name: "Meridian",
    sector: "Jam tangan",
    market: "JP GB FR US ES",
    pop: 94,
    base: 230,
    priority: "Juara",
  },
];
export const markets = [
  "Lokal",
  "US MX PH",
  "GB US AU JP",
  "US MX BR AR",
  "GB IE NZ AU",
];
export function appealBrand(c: Career, p: Athlete, i: number) {
  const b = brands[i],
    local = b.market.split(" ").includes(p.nation);
  const profile = [
    Math.max(0, 29 - p.age) + p.potential * 0.055,
    p.skills[10] * 0.19 + p.skills[11] * 0.17,
    (p.ko / Math.max(1, p.w)) * 18,
    ownership(c, p.div, p.id) * 13,
  ][i];
  return Math.round(
    p.pop * 0.31 +
      p.rep * 0.29 +
      Math.sqrt(p.fans) * 0.041 +
      Math.min(16, p.quality * 0.36) +
      (p.w / Math.max(1, p.w + p.l)) * 7 +
      profile +
      (local ? 7 : 0) +
      p.skills[10] * 0.06 +
      p.skills[13] * 0.05 -
      Math.max(0, c.day - p.lastDay - 125) * 0.09 +
      (!p.id ? relation(c, "brand" + i) * 0.22 : 0),
  );
}
export function quote(c: Career, i: number) {
  const b = brands[i],
    score = appealBrand(c, c, i);
  const pay = Math.round(b.base * (1 + Math.min(135, score) / 170));
  return { pay, bonus: Math.round(pay * 0.75), score, goal: i < 2 ? 2 : 3 };
}
export function pitch(c: Career) {
  if (
    c.sponsor ||
    c.sponsorEnd >= c.day ||
    !c.pro ||
    c.retired ||
    c.rep + c.pop < 38 ||
    c.day < c.sponsorTrial
  )
    return;
  const candidates = brands
    .map((b, i) => ({ i, ...quote(c, i) }))
    .filter(
      (t) =>
        t.score >= 22 + t.i * 14 &&
        c.brands[t.i].cash > 12 * t.pay &&
        c.blockedBrand !== t.i,
    );
  const q = candidates.sort((a, b) => b.score + b.i * 8 - a.score - a.i * 8)[0];
  if (!q || c.mail.some((m) => m.type === "Sponsor" && m.state === "Aktif"))
    return;
  const b = brands[q.i];
  send(
    c,
    "Sponsor",
    b.name,
    "Kemitraan 6 bulan",
    "$" +
      q.pay +
      "/bln + $" +
      q.bonus +
      "/menang • " +
      q.goal +
      " promosi. Evaluasi performa & aktivitas.",
    c.day + 35,
    q.i,
  );
  c.mail[0].quote = quote(c, q.i);
  c.sponsorTrial = c.day + 70;
  invite(
    c,
    "Sponsor",
    "brand" + q.i,
    b.name,
    "Bagaimana Anda akan mewakili merek kami?",
    q.i,
    q.i === 2 ? 1 : -1,
  );
}
export function endorse(c: Career, i: number) {
  if (!c.pro || !brands[i] || c.sponsorEnd >= c.day || c.sponsor || c.retired)
    return false;
  const t =
    c.mail.find(
      (m) =>
        m.type === "Sponsor" &&
        m.ref === i &&
        m.state === "Aktif" &&
        m.deadline >= c.day,
    )?.quote ?? quote(c, i);
  if (!move(c.brands[i], -t.pay)) return false;
  post(c, "Kontrak • " + brands[i].name, t.pay);
  c.sponsorEnd = c.day + 182;
  c.sponsor = {
    ...t,
    id: i,
    until: c.sponsorEnd,
    due: month(c.day) + 1,
    wins: 0,
    done: 0,
    appeal: t.score,
  };
  c.blockedBrand = -1;
  for (const m of c.mail)
    if (m.type === "Sponsor" && m.state === "Aktif")
      m.state = m.ref === i ? "Diterima" : "Ditutup";
  return true;
}
export function promotion(
  c: Career,
  advance: (c: Career, n: number, r: boolean) => void,
) {
  const a = c.sponsor;
  if (
    !a ||
    c.retired ||
    c.energy < 12 ||
    a.done >= a.goal ||
    (c.contract && c.contract.date <= c.day)
  )
    return false;
  a.done++;
  c.energy -= 12;
  learn(c.skills, 11, 2);
  fans(c, 60 + brands[a.id].pop, "Promosi");
  bond(c, "brand" + a.id, 3);
  advance(c, 1, false);
  return true;
}
export function sponsorDay(c: Career) {
  const t = c.sponsor;
  if (!t) return;
  const b = brands[t.id],
    budget = c.brands[t.id];
  if (c.day === t.until - 28 && t.done < t.goal)
    send(
      c,
      "Promosi",
      b.name,
      "Evaluasi dalam 28 hari",
      "Lengkapi " + (t.goal - t.done) + " promosi di Finance → Sponsor.",
      t.until,
    );
  if (month(c.day) >= t.due && c.day <= t.until) {
    if (move(budget, -t.pay)) post(c, "Bulanan • " + b.name, t.pay);
    else t.until = c.day;
    t.due++;
  }
  if (c.day >= t.until) {
    const pass =
      budget.cash > 12 * t.pay &&
      t.done >= t.goal &&
      t.wins > 0 &&
      appealBrand(c, c, t.id) >= t.appeal - 6;
    bond(c, "brand" + t.id, pass ? 9 : -9);
    c.sponsor = null;
    c.sponsorEnd = 0;
    c.sponsorTrial = c.day;
    c.blockedBrand = pass ? -1 : t.id;
    if (pass) {
      send(
        c,
        "Sponsor",
        b.name,
        "Perpanjangan tersedia",
        "Target tercapai • 6 bulan • $" +
          quote(c, t.id).pay +
          "/bln. Pilih sebelum tenggat.",
        c.day + 28,
        t.id,
      );
      c.mail[0].quote = quote(c, t.id);
    } else
      send(
        c,
        "Evaluasi",
        b.name,
        "Kontrak berakhir",
        "Evaluasi • " +
          t.done +
          "/" +
          t.goal +
          " promosi, " +
          t.wins +
          " menang. Merek mencari atlet lain.",
        c.day + 21,
        t.id,
      );
    c.history.unshift(
      "H" +
        c.day +
        " • " +
        b.name +
        (pass ? " menawarkan perpanjangan" : " melepas kontrak"),
    );
  }
}
export function agencyScore(c: Career, f: Athlete, i: number) {
  const local = markets[i].split(" ").includes(f.nation);
  return (
    (local ? 10 : 0) +
    [
      0,
      (f.potential - 70) * 0.34 + Math.max(0, 27 - f.age),
      f.pop * 0.15 + ownership(c, f.div, f.id) * 7,
      (f.ko / Math.max(1, f.w)) * 14 + f.skills[11] * 0.1,
      Math.min(18, f.quality * 0.4) + f.rep * 0.07,
    ][i]
  );
}
export function npcMonth(c: Career) {
  const roster = c.world.flatMap((g) => g.pool);
  const m = month(c.day);
  for (const [i, b] of c.brands.entries()) move(b, brands[i].pop * 58);
  for (const f of [...roster, ...c.amateurs]) {
    f.wallet = Math.max(
      0,
      f.wallet - (f.agency < 0 ? 30 : 88 + Math.floor(f.rep * 0.8)),
    );
    if (c.day - f.lastDay > 115) fans(f, -f.fans * 0.028, "Idle");
    if (f.agency < 0) {
      if (f.scout < 0 && f.w >= 3 && f.potential > 78) {
        const agency = markets
          .map((_, i) => i)
          .filter((i) => i && c.offices[i].cash > 9000)
          .sort((a, b) => agencyScore(c, f, b) - agencyScore(c, f, a))[0];
        if (agency && move(c.offices[agency], -75)) {
          f.wallet += 75;
          f.scout = agency;
        }
      }
      continue;
    }
    if (m >= f.renew) {
      const bids = c.offices
        .map((b, i) => ({
          i,
          score:
            (i === 0
              ? 16
              : agencyScore(c, f, i) +
                f.rep * 0.19 +
                f.pop * 0.09 +
                Math.sqrt(f.fans) * 0.018 +
                (f.agency === i ? 2 : 0)) + (b.cash < 18000 ? -40 : 0),
        }))
        .sort((a, b) => b.score - a.score);
      const price = 80 + f.rep * 3;
      const use = bids.find((q) => c.offices[q.i].cash >= price + 5000);
      if (use && move(c.offices[use.i], -price)) {
        f.wallet += price;
        f.agency = use.i;
      }
      learn(f.skills, 12, 1);
      f.renew = m + 12 + (f.id % 10);
    }
  }
  // Allocate limited brand slots each month. A fighter may represent one sponsor.
  for (const p of roster) p.endorser = -1;
  for (const [i, b] of c.brands.entries()) {
    const ranked = roster
      .filter((p) => p.endorser < 0)
      .map((p) => ({ p, v: appealBrand(c, p, i) }))
      .sort((x, y) => y.v - x.v);
    for (const { p, v } of ranked.slice(
      0,
      6 + i * 2 - Number(c.sponsor?.id === i),
    )) {
      if (v < 25 + i * 10 || b.cash < 12000 || !move(b, -brands[i].base)) break;
      p.wallet += brands[i].base;
      p.endorser = i;
      if (m % 6 === 0) learn(p.skills, 10 + (i % 2), 1);
    }
  }
  if (
    c.day - c.lastDay > 110 &&
    !c.contract &&
    c.injury < c.day &&
    c.readyDay < c.day
  )
    fans(c, -c.fans * 0.047, "Tidak aktif");
  if (c.blockedBrand >= 0 && c.sponsorTrial + 100 < c.day) c.blockedBrand = -1;
}
export function npcEvent(
  c: Career,
  p: Fighter,
  other: Athlete,
  win: number,
  ko: boolean,
  title: boolean,
) {
  const pay = Math.round(210 + p.rep * 5 + p.fans * 0.006 + (title ? 540 : 0));
  const office = c.offices[p.agency];
  if (office) {
    const gross = Math.round(
      pay * (0.96 + p.pop * 0.0035 + Math.min(0.25, other.fans / 500000)),
    );
    move(office, gross);
    const actual = Math.min(office.cash, pay);
    move(office, -actual);
    p.wallet += actual;
  }
  if (win > 0 && p.endorser >= 0 && move(c.brands[p.endorser], -60))
    p.wallet += 60;
  learn(p.skills, win < 0 ? 5 + (p.id % 5) : [0, 2, 4, 1][p.style], 2);
}
export function payoff(
  c: Career,
  t: Deal,
  f: Fighter,
  r: number,
  fee: number,
  bonuses: number,
) {
  const i = t.partner ?? 0,
    a = c.offices[i];
  const gross = Math.round(
    t.purse *
      (1.09 + c.pop * 0.004 + Math.min(0.24, (c.fans + f.fans) / 420000)) +
      bonuses * 0.54,
  );
  move(a, gross + fee);
  // A shortfall is settled by the broadcast partner, never a negative account.
  const guarantee = Math.max(0, t.purse + bonuses - a.cash);
  if (guarantee) {
    move(a, guarantee);
    c.history.unshift("H" + c.day + " • Jaminan siar $" + guarantee);
  }
  move(a, -(t.purse + bonuses));
  if (f.agency !== i && f.agency >= 0)
    c.alliances[i][f.agency] = c.alliances[f.agency][i] = limit(
      c.alliances[i][f.agency] + (gross > t.purse + bonuses ? 3 : -1),
      -100,
      100,
    );
  bond(c, "agency" + i, r > 0 ? 4 : r < 0 ? -3 : 1);
  if (c.sponsor && r > 0) {
    const s = c.sponsor;
    s.wins++;
    const bonus = s.bonus * (1 + Number(t.belts.length > 0));
    if (move(c.brands[s.id], -bonus)) post(c, "Sponsor • kemenangan", bonus);
  }
}
