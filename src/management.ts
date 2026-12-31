import { move } from "./accounts.ts";
import { pitch, agencyScore } from "./business.ts";
import { relation, invite, bond } from "./social.ts";
import type { Career } from "./career.ts";
import { post } from "./economy.ts";
import { limit } from "./physical.ts";
import {
  send,
  report,
  random,
  type Dealership,
  type Mail,
} from "./universe.ts";
export const agencies = [
  {
    name: "Promotor Lokal",
    prestige: 12,
    market: 1,
    split: 6,
    months: 12,
    target: 2,
    bonus: 120,
    plan: "Debut • lawan lokal",
  },
  {
    name: "Top Rank",
    prestige: 84,
    market: 3,
    split: 17,
    months: 24,
    target: 6,
    bonus: 920,
    plan: "Prospek • jalur regional",
  },
  {
    name: "Matchroom Boxing",
    prestige: 94,
    market: 5,
    split: 21,
    months: 24,
    target: 5,
    bonus: 1500,
    plan: "Ekspansi • unifikasi",
  },
  {
    name: "Golden Boy Promotions",
    prestige: 78,
    market: 4,
    split: 19,
    months: 18,
    target: 4,
    bonus: 850,
    plan: "Eksposur • bonus KO",
  },
  {
    name: "Queensberry Promotions",
    prestige: 89,
    market: 4,
    split: 16,
    months: 24,
    target: 5,
    bonus: 1220,
    plan: "Peringkat • eliminator",
  },
];
export function appeal(c: Career) {
  return Math.round(
    c.rep * 0.65 +
      Math.min(20, Math.sqrt(c.fans) * 0.05) +
      c.skills[11] * 0.055 +
      c.pop * 0.32 +
      Math.min(23, c.amPoints * 0.06) +
      Math.min(15, c.quality * 0.37) +
      Math.min(10, c.w * 0.75) -
      c.l * 0.9 +
      (c.potential - 75) * 0.24 +
      Math.max(-10, 23 - c.age) +
      c.medals.reduce((s, m) => Math.max(s, m.level * 3), 0),
  );
}
export const eligible = (c: Career, i: number) =>
  !!agencies[i] &&
  (i === 0 ||
    (c.offices[i].cash > 8000 &&
      !(i === c.noBid && c.noBidUntil > c.day) &&
      appeal(c) +
        agencyScore(c, c, i) * 0.46 +
        relation(c, "agency" + i) * 0.3 >=
        [0, 33, 57, 28, 41][i]));
export function terms(c: Career, i: number, counter = false): Dealership {
  const a = agencies[i];
  const bid = c.mail.find(
    (m) =>
      m.type === "Promotor" &&
      m.ref === i &&
      m.state === "Aktif" &&
      m.deadline >= c.day,
  )?.signing;
  const months = a.months + (counter ? 6 : 0);
  return {
    id: i,
    months,
    split:
      a.split -
      (counter
        ? 3 +
          Math.min(
            2,
            Math.floor(
              (c.skills[12] + Math.max(0, relation(c, "agency" + i))) / 45,
            ) + Number(c.negotiate && c.negotiationWith === i),
          )
        : 0),
    paid: Math.round(
      (bid ??
        a.bonus *
          (1 +
            c.pop / 140 +
            Math.min(0.8, Math.sqrt(c.fans) * 0.001) * Number(i > 0))) *
        (counter ? 0.7 : 1),
    ),
    expires: c.day + Math.round((months * 364) / 12),
    done: 0,
    target: a.target + Number(counter),
  };
}
export function hirePromoter(c: Career, i: number, counter = false) {
  if (c.retired || c.management || !eligible(c, i) || c.contract) return false;
  const deal = terms(c, i, counter);
  if (!move(c.offices[i], -deal.paid)) return false;
  c.management = deal;
  bond(c, "agency" + i, 3);
  invite(
    c,
    "Promotor",
    "agency" + i,
    agencies[i].name,
    "Apa tujuan utama kerja sama kita?",
    i,
    i === 3 ? 1 : 0,
    49,
  );
  c.agency = i;
  post(c, "Kontrak • " + agencies[i].name, deal.paid);
  c.history.unshift(
    "H" +
      c.day +
      " · Tanda tangan " +
      agencies[i].name +
      " · " +
      deal.months +
      " bln",
  );
  for (const m of c.mail)
    if (m.type === "Promotor" && m.state === "Aktif")
      m.state = m.ref === i ? "Diterima" : "Ditutup";
  c.negotiate = false;
  return true;
}
export function solicit(c: Career) {
  if (
    c.management ||
    c.retired ||
    c.contract ||
    (!c.pro && (c.am.w < 2 || c.xp < 100))
  )
    return;
  for (let n = 1; n < 5; n++) {
    if (
      !eligible(c, n) ||
      c.mail.some(
        (m) => m.type === "Promotor" && m.ref === n && m.deadline > c.day - 100,
      )
    )
      continue;
    const a = agencies[n],
      t = terms(c, n);
    invite(
      c,
      "Promotor",
      "agency" + n,
      a.name,
      "Apa yang Anda harapkan dari kontrak ini?",
      n,
      n === 3 ? 1 : -1,
      49,
    );
    send(
      c,
      "Promotor",
      a.name,
      "Nilai rekrutmen " + appeal(c),
      "$" +
        t.paid +
        " • " +
        t.months +
        " bln • " +
        t.split +
        "% • " +
        t.target +
        " laga. " +
        a.plan,
      c.day + 49,
      n,
    );
    c.mail[0].signing = t.paid;
  }
  if (
    !c.management &&
    !c.mail.some(
      (m) => m.type === "Promotor" && m.ref === 0 && m.deadline > c.day - 90,
    )
  ) {
    send(
      c,
      "Promotor",
      agencies[0].name,
      "Kontrak lokal",
      "Jalur terbuka • $" + terms(c, 0).paid + " untuk 12 bulan, 6%, dua laga.",
      c.day + 42,
      0,
    );
    c.mail[0].signing = terms(c, 0).paid;
  }
}
export const exempt = (c: Career) =>
  !!c.contract ||
  c.injury >= c.day ||
  c.restedUntil >= c.day ||
  c.readyDay >= c.day ||
  c.energy < 55;
export function declineMail(c: Career, m: Mail, expired = false) {
  if (m.state !== "Aktif") return;
  m.state = expired ? "Kedaluwarsa" : "Ditolak";
  if (
    !m.fair ||
    c.world[c.div].belts.some((b) => b.owner === m.ref) ||
    !c.pro ||
    exempt(c) ||
    !c.world[c.div].pool.some(
      (f) => f.id === m.ref && f.readyDay <= c.day && !f.blocked,
    )
  )
    return;
  if (
    (expired && ++c.ignored % 2 === 0) ||
    (!expired && ++c.declines % 4 === 0)
  ) {
    c.rep = limit(c.rep - 2);
    c.pop = limit(c.pop - 1);
    c.note = "Tantangan layak terlewat • REP −2";
  }
}
export function expire(c: Career) {
  for (const m of c.mail)
    if (m.state === "Aktif" && c.day > m.deadline) declineMail(c, m, true);
  const p = c.management;
  if (p) {
    if (c.day === p.expires - 28)
      send(
        c,
        "Kontrak",
        agencies[p.id].name,
        "Sisa 28 hari",
        p.done + "/" + p.target + " laga • penuhi target untuk bonus.",
        p.expires,
      );
    if (c.day >= p.expires) {
      const ok = p.done >= p.target;
      if (ok && move(c.offices[p.id], -Math.round(p.paid * 0.4)))
        post(c, "Komitmen kontrak", Math.round(p.paid * 0.4));
      else if (!exempt(c)) c.rep = limit(c.rep - 3);
      c.history.unshift(
        "H" +
          c.day +
          " · " +
          agencies[p.id].name +
          " selesai · " +
          p.done +
          "/" +
          p.target,
      );
      bond(c, "agency" + p.id, ok ? 8 : -6);
      if (!ok && p.id && !exempt(c)) {
        c.noBid = p.id;
        c.noBidUntil = c.day + 112;
      }
      if (ok && eligible(c, p.id))
        send(
          c,
          "Promotor",
          agencies[p.id].name,
          "Tawaran perpanjangan",
          "Target terpenuhi • tinjau syarat baru di Promotor.",
          c.day + 42,
          p.id,
        );
      c.management = null;
      c.agency = 0;
      solicit(c);
    }
  }
  if (!c.pro) return;
  if (
    c.injury >= c.day ||
    c.restedUntil >= c.day ||
    c.readyDay >= c.day ||
    c.contract
  ) {
    c.lastIdle = c.day;
    return;
  }
  if (c.day - c.lastIdle > 140 && (c.day - c.lastIdle - 141) % 28 === 0) {
    c.rep = limit(c.rep - 2);
    c.pop = limit(c.pop - 3);
    c.points = Math.max(690, c.points - 12);
    c.note = "Lama tidak bertanding • REP −2";
  }
}
export function commercial(c: Career) {
  if (c.day % 28 === 0) solicit(c);
  pitch(c);
  if (!c.pro || c.contract) return;
  if (
    c.day < c.injury ||
    c.day - c.lastNotice < Math.max(42, 98 - Math.floor((c.pop + c.rep) * 0.28))
  )
    return;
  if (c.world[c.div].belts.some((b) => b.owner === 0)) return;
  const pool = c.world[c.div].pool.filter(
    (f) =>
      Math.abs(f.points - c.points) < 190 &&
      f.readyDay <= c.day &&
      !f.blocked &&
      !c.world[c.div].belts.some((b) => b.owner === f.id),
  );
  const f = pool[(c.day + c.rep * 7 + c.pop) % Math.max(1, pool.length)];
  if (f) {
    const fair =
      f.points >= c.points - 60 && f.points <= c.points + 115 && c.energy >= 55;
    send(
      c,
      "Tantangan",
      f.name,
      "Tantangan pro",
      "Peringkat " +
        f.points +
        " poin. " +
        (fair
          ? "Sering mengabaikan bisa mengurangi REP."
          : "Boleh dilewatkan tanpa penalti."),
      Math.max(c.day, c.readyDay) + 28,
      f.id,
      fair,
    );
    invite(
      c,
      "Rival",
      "foe" + f.id,
      f.name,
      "Ayo hadapi saya. Berani terima tantangan ini?",
      f.id,
      f.style === 1 ? 1 : -1,
      Math.max(0, c.readyDay - c.day) + 28,
    );
    c.lastNotice = c.day;
  }
}
export function rivalry(
  c: Career,
  id: number,
  name: string,
  r: number,
  tight: boolean,
  title: boolean,
) {
  const t = c.rivalry[id] ?? { name, w: 0, l: 0, d: 0, heat: 0, last: 0 };
  t.heat += 1 + Number(tight) * 2 + Number(title) * 2 + Number(r < 0) * 2;
  t.last = c.day;
  if (r > 0) t.w++;
  else if (r < 0) t.l++;
  else t.d++;
  c.rivalry[id] = t;
  if (t.heat >= 3)
    report(
      c,
      "Rivalitas " +
        c.name +
        " vs " +
        name +
        " • " +
        t.w +
        "-" +
        t.l +
        "-" +
        t.d,
    );
  if (!title && (tight || r < 0))
    send(
      c,
      "Rematch",
      name,
      "Laga ulang",
      "Pertemuan " +
        t.w +
        "-" +
        t.l +
        "-" +
        t.d +
        " • laga non-gelar, tergantung ketersediaan.",
      c.day + 70,
      id,
    );
}
