import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  advance,
  fresh,
  hire,
  license,
  settle,
  sign,
  offers,
  acceptMail,
  card,
  transfer,
} from "../src/career.ts";
import { held } from "../src/ranking.ts";
import { judge, decision } from "../src/judging.ts";
import { makeBout, Quick } from "../src/match.ts";
import { Bout } from "../src/engine.ts";
import { load, persist } from "../src/storage.ts";
import { bills, month, post } from "../src/economy.ts";
import {
  appealBrand,
  pitch,
  promotion,
  sponsorDay,
  npcMonth,
} from "../src/business.ts";
import { solicit, terms, hirePromoter } from "../src/management.ts";
import { invite, talk, fans, relation } from "../src/social.ts";
import { learn, used, focus } from "../src/special.ts";
import { setPlan, weigh, excess, target } from "../src/camp.ts";
import { weights } from "../src/roster.ts";
const stats = {
  thrown: 10,
  landed: 5,
  damage: 14,
  blocks: 0,
  dodged: 0,
  counters: 0,
  pressure: 0,
  control: 0,
  downs: 0,
};
function accounts(c) {
  assert.equal(c.cash, c.opening + c.income - c.expenses);
  assert.equal(c.fixed + c.variable + c.priorExpenses, c.expenses);
  for (const b of [...c.brands, ...c.offices]) {
    assert.equal(b.cash, b.initial + b.income - b.expense);
    assert.ok(Number.isSafeInteger(b.cash) && b.cash >= 0);
  }
}
function pro() {
  const c = fresh();
  for (let i = 0; i < 2; i++) {
    assert.ok(sign(c, 0));
    assert.equal(c.contract.rounds, 3);
    advance(c, 200);
    assert.ok(settle(c, 1, "Decision"));
  }
  assert.ok(license(c, 0));
  return c;
}
function star() {
  const c = pro();
  c.rep = c.pop = 72;
  c.fans = 30000;
  pitch(c);
  const m = c.mail.find((m) => m.type === "Sponsor" && m.state === "Aktif");
  assert.ok(m);
  const price = m.quote.pay;
  c.fans = 36000;
  assert.ok(acceptMail(c, m));
  assert.equal(c.sponsor.pay, price);
  assert.equal(acceptMail(c, m), false);
  return c;
}
test("three independent cards use actual defense, pressure, control and knockdowns", () => {
  const red = { ...stats, dodged: 4 },
    blue = { ...stats, pressure: 5 };
  const cards = judge(red, blue);
  assert.deepEqual(cards, [
    [10, 9],
    [10, 9],
    [9, 10],
  ]);
  assert.deepEqual(
    judge(stats, { ...stats, downs: 1 }),
    Array(3).fill([10, 8]),
  );
  assert.deepEqual(
    judge(stats, { ...stats, control: 12 }),
    Array(3).fill([9, 10]),
  );
  assert.deepEqual(
    judge(stats, { ...stats, damage: 21 }),
    Array(3).fill([9, 10]),
  );
  assert.deepEqual(judge(red, blue), cards);
});
test("vote including a tied card or a tied majority", () => {
  const a = [20, 18],
    b = [18, 20],
    d = [19, 19];
  for (const [cards, label, result] of [
    [[a, a, a], "Unanimous decision", 1],
    [[a, b, b], "Split decision", -1],
    [[a, d, a], "Majority decision", 1],
    [[b, d, a], "Draw", 0],
    [[b, d, d], "Draw", 0],
  ])
    assert.deepEqual(decision(cards), { label, result });
});
test("extended twelve-round clock, scoring deltas and read-only Quick Fight", () => {
  const card = { ...new Quick().card, seconds: 120, rounds: 12 },
    before = JSON.stringify(card);
  const b = makeBout(card);
  b.reset();
  for (let n = 1; n <= 12; n++) {
    assert.equal(b.round, n);
    assert.equal(b.time, 120);
    b.a.thrown += 8;
    b.a.landed += 4;
    b.time = 0.001;
    b.tick(0.02);
    assert.equal(b.judges.rows.at(-1).red.landed, 4);
    assert.deepEqual(b.judges.totals, Array(3).fill([10 * n, 9 * n]));
    if (n < 12) b.tick(4.01);
  }
  assert.equal(b.phase, "end");
  assert.equal(b.judges.label, "Unanimous decision");
  assert.equal(JSON.stringify(card), before);
});
test("KO and TKO leave unfinished round unscored, retaining contact statistics", () => {
  for (const k of ["KO", "TKO"]) {
    const b = new Bout(fresh().stats, 0);
    b.reset();
    b.time = 0.001;
    b.tick(0.02);
    b.tick(4.01);
    b.b.landed += 5;
    b.a.downs++;
    b.a.rd = k === "KO" ? 1 : 3;
    b.phase = "down";
    b.fallen = b.a;
    b.clock = 0;
    for (let n = 0; n < 750; n++) b.tick(1 / 120);
    assert.equal(b.method, k);
    assert.equal(b.judges.rows.length, 2);
    assert.equal(b.judges.rows[1].blue.landed, 5);
    assert.deepEqual(b.judges.rows[1].cards, []);
    assert.equal(b.judges.rows[1].red.downs, 1);
  }
});
test("full booked career progression, with 3 amateur, 4/6/8/10 pro and 12 world rounds", () => {
  const c = pro(),
    counts = new Set();
  for (let j = 0; j < 60 && held(c).length < 4; j++) {
    const all = offers(c),
      idx = all.findIndex((t) => t.belts.length > held(c).length || t.regional);
    if (!sign(c, idx < 0 ? all.length - 1 : idx)) {
      advance(c, 7);
      continue;
    }
    counts.add(c.contract.rounds);
    if (c.contract.belts.length) assert.equal(c.contract.rounds, 12);
    advance(c, 500);
    assert.ok(settle(c, 1, "Unanimous decision"));
    accounts(c);
  }
  assert.equal(held(c).length, 4);
  assert.deepEqual(
    [...counts].sort((a, b) => a - b),
    [4, 6, 8, 10, 12],
  );
});
test("monthly living costs, fixed and variable totals, weekly services and no duplicates", () => {
  const c = fresh();
  post(c, "Grant", 8000);
  hire(c, "gym", 1);
  hire(c, "coach", 1);
  assert.equal(c.expenses, 43);
  advance(c, 6);
  assert.equal(c.expenses, 43);
  advance(c, 1);
  bills(c);
  assert.equal(c.expenses, 86);
  advance(c, 364 - 7);
  assert.equal(month(c.day), 12);
  assert.equal(c.fixed, 90 * 12 + 43 * 52);
  accounts(c);
  const total = c.expenses;
  bills(c);
  assert.equal(c.expenses, total);
});
test("insufficient funds warning precedes club aid", () => {
  const c = fresh();
  post(c, "Fixture", -192);
  advance(c, 25);
  assert.ok(c.mail.some((m) => m.type === "Saldo"));
  assert.equal(c.cash, 8);
  advance(c, 6);
  assert.equal(c.cash, 0);
  assert.equal(c.ledger[1].amount, 82);
  accounts(c);
});
test("sponsor quotes, six calendar payments, appraisal and failed obligations", () => {
  const c = star(),
    a = c.sponsor;
  advance(c, 182);
  assert.equal(c.sponsor, null);
  assert.equal(c.blockedBrand, a.id);
  assert.equal(c.ledger.filter((e) => e.label.startsWith("Bulanan")).length, 6);
  assert.ok(c.mail.some((m) => m.type === "Evaluasi"));
  accounts(c);
});
test("promotion costs time and energy, sponsor pays a win bonus and offers renewal", () => {
  const c = star(),
    a = c.sponsor;
  for (let i = 0; i < a.goal; i++) assert.ok(promotion(c, advance));
  assert.equal(promotion(c, advance), false);
  assert.ok(sign(c, 0));
  advance(c, 140);
  assert.ok(settle(c, 1, "TKO"));
  assert.equal(a.wins, 1);
  assert.ok(
    c.ledger.some((t) => t.label.includes("Sponsor •") && t.amount === a.bonus),
  );
  advance(c, a.until - c.day);
  sponsorDay(c);
  assert.ok(
    c.mail.some(
      (m) => m.type === "Sponsor" && m.subject.includes("Perpanjangan"),
    ),
  );
  accounts(c);
});
test("promoter competition, bilateral negotiation, limited funds and amateur scouting", () => {
  const c = fresh();
  c.pro = true;
  c.rep = 79;
  c.pop = 90;
  c.w = 14;
  c.fans = 50000;
  solicit(c);
  assert.ok(c.mail.filter((m) => m.type === "Promotor").length >= 4);
  c.skills[12] = 92;
  assert.ok(terms(c, 3, true).split < terms(c, 3).split - 3);
  const before = c.offices[3].cash;
  assert.ok(hirePromoter(c, 3, true));
  assert.equal(before - c.offices[3].cash, c.management.paid);
  const f = c.amateurs[0];
  f.w = 5;
  f.potential = 94;
  npcMonth(c);
  assert.ok(f.scout > 0);
  assert.ok(f.wallet >= 75);
  accounts(c);
  const z = fresh();
  z.rep = z.pop = 100;
  z.offices[2].cash = 0;
  assert.equal(hirePromoter(z, 2), false);
});
test("situational choices affect relations, loyalty, appeal and rivalry exactly once", () => {
  const c = fresh(),
    base = c.fans,
    p = appealBrand(c, c, 1);
  invite(c, "Rival", "foe19", "Milo", "Q", 19, -1);
  const t = c.dialogs[0];
  assert.ok(talk(c, t, 1));
  assert.ok(!talk(c, t, 1));
  assert.ok(
    relation(c, "foe19") < 0 && c.rivalry[19].heat > 0 && c.fans > base,
  );
  c.skills[10] = 90;
  c.skills[11] = 90;
  assert.ok(appealBrand(c, c, 1) > p);
  invite(c, "Rival", "foe20", "Perry", "Q", 20, 1);
  talk(c, c.dialogs[0], 1);
  assert.ok(relation(c, "foe20") > 0 && c.chat.length === 2);
  for (let i = 0; i < 400; i++) {
    c.day++;
    fans(c, 1000000, "Fan test");
  }
  assert.ok(c.fans <= 2000000 && c.fanLine.length <= 36);
});
test("preparation programs trade energy for weight and preserve base attributes", () => {
  const s = pro();
  s.scale = weights[s.div] + 3.3;
  sign(s, 0);
  const a = structuredClone(s),
    b = structuredClone(s);
  setPlan(a, 1);
  setPlan(b, 2);
  advance(a, 12);
  advance(b, 12);
  assert.ok(excess(a) < excess(b) && a.strain > b.strain);
  assert.deepEqual(a.stats, b.stats);
  assert.ok(card(a, 1).fatigue > card(b, 1).fatigue);
  advance(a, 80);
  assert.ok(weigh(a));
  assert.equal(weigh(a), false);
});
test("weigh-in retry, forfeiture, purse deduction and cancellation", () => {
  const c = pro();
  sign(c, 0);
  advance(c, 100);
  const a = structuredClone(c),
    z = structuredClone(c);
  a.scale = weights[a.div] + 0.9;
  assert.ok(weigh(a, "retry"));
  assert.equal(a.scale, target(a));
  assert.ok(a.strain > 0);
  c.scale = weights[c.div] + 1.8;
  c.contract.belts = [0];
  c.world[c.div].belts[0].owner = 0;
  assert.ok(!weigh(c, "retry"));
  assert.ok(weigh(c, "catch"));
  assert.deepEqual(c.contract.belts, []);
  assert.equal(c.world[c.div].belts[0].owner, -1);
  const n = c.penalty;
  assert.ok(n > 0);
  assert.ok(settle(c, -1, "TKO"));
  assert.equal(
    c.ledger.filter((t) => t.amount === -n && t.label.includes("Penalti"))
      .length,
    1,
  );
  assert.equal(settle(c, -1, "TKO"), "");
  accounts(c);
  z.scale = weights[z.div] + 3;
  assert.ok(!weigh(z, "catch"));
  assert.ok(weigh(z, "cancel"));
  assert.ok(!z.contract && z.w === 0 && z.readyDay > z.day);
});
test("specialties respect shared capacity, diminishing returns and contact mechanics", () => {
  const c = fresh();
  assert.ok(focus(c, 0, advance));
  assert.equal(c.day, 4);
  assert.equal(c.energy, 78);
  const a = learn(c.skills, 0, 10);
  c.skills[0] = 90;
  assert.ok(learn(c.skills, 0, 10) < a);
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 110; j++) learn(c.skills, i, 8);
  assert.equal(used(c.skills), 680);
  assert.ok(!focus(c, 11, advance));
  function jab(skill, resist) {
    const b = new Bout(fresh().stats, 0);
    b.reset();
    b.a.skills[0] = skill;
    b.b.skills[5] = resist;
    b.input(0);
    for (let j = 0; j < 36; j++) b.tick(1 / 120);
    return b.a.damage;
  }
  assert.ok(
    jab(100, 0) > jab(0, 0) && jab(0, 0) > jab(0, 100) && jab(0, 100) > 0,
  );
});
test("real V0.5 save migrates active deal, career, funds and roster; V0.6 reload is stable", () => {
  const old = JSON.parse(
    gunzipSync(readFileSync("tests/fixtures/v05-pro.json.gz")).toString(),
  );
  const c = load({ getItem: () => JSON.stringify(old) });
  assert.equal(c.version, 4);
  for (const k of [
    "name",
    "w",
    "l",
    "day",
    "stats",
    "historyBook",
    "cash",
    "ledger",
    "contract",
    "management",
  ])
    assert.deepEqual(c[k], old[k]);
  assert.ok(
    c.world.every((g) =>
      g.pool.every((p) => p.skills.length === 14 && p.fans >= 0),
    ),
  );
  assert.equal(c.lastMonth, month(c.day));
  accounts(c);
  advance(c, 200);
  assert.ok(settle(c, 1, "Decision"));
  accounts(c);
  let text;
  const s = { setItem: (_, v) => (text = v), getItem: () => text };
  persist(s, c);
  assert.deepEqual(load(s), c);
});
test("20-year NPC and financial audit over 240 billing periods", () => {
  const c = fresh(),
    before = used(c.world[0].pool[0].skills);
  advance(c, 365);
  assert.ok(c.world.some((g) => g.pool.some((p) => used(p.skills) > before)));
  advance(c, 364 * 20 - 365);
  accounts(c);
  assert.equal(c.lastMonth, 240);
  assert.equal(c.fixed, 240 * 90);
  const pool = c.world.flatMap((g) => g.pool);
  assert.ok(
    pool.every(
      (p) =>
        p.wallet >= 0 &&
        p.fans >= 0 &&
        p.fans <= 2000000 &&
        used(p.skills) <= 680,
    ),
  );
  for (let i = 0; i < 4; i++) assert.ok(pool.some((f) => f.endorser === i));
  assert.ok(c.archive.length > 190 && c.debuts > 190 && c.npcFights > 9500);
  assert.ok(JSON.stringify(c).length < 2300000);
});

import { Tape } from "../src/tape.ts";
test("KO replay starts at the first available frame, wraps, skips and resets", (t) => {
  const tape = new Tape();
  let next,
    done = 0,
    running = true;
  const out = [];
  const target = {
    getContext: () => ({
      drawImage: (frame) => {
        assert.ok(frame);
        out.push(frame.id);
      },
    }),
  };
  const previous = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (fn) => {
    next = fn;
  };
  t.after(() => {
    if (previous) globalThis.requestAnimationFrame = previous;
    else delete globalThis.requestAnimationFrame;
  });
  tape.frames = Array.from({ length: 30 }, (_, id) => ({ id }));
  tape.length = 30;
  tape.show(
    target,
    () => running,
    () => done++,
  );
  next(-100);
  next(8);
  next(-1);
  next(29 * 108 - 100);
  next(30 * 108 - 100);
  assert.deepEqual(out, [0, 1, 0, 29]);
  assert.equal(done, 1);
  tape.index = 9;
  tape.show(
    target,
    () => running,
    () => done++,
  );
  next(91);
  next(91 + 21 * 108);
  assert.deepEqual(out.slice(-2), [9, 0]);
  running = false;
  next(8000);
  assert.equal(done, 1);
  tape.reset();
  assert.equal(tape.length, 0);
  tape.index = tape.length = 2;
  running = true;
  tape.show(
    target,
    () => running,
    () => done++,
  );
  next(0);
  next(108);
  next(216);
  assert.deepEqual(out.slice(-2), [0, 1]);
  assert.equal(done, 2);
});
