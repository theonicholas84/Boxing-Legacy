// Career load test. Synthetic match results let us test the ledger, not measure player skill.
import assert from "node:assert/strict";
import {extra,recruit,buyAsset} from "../src/careerplus.ts";
import {advanceWeek,autoPlan} from "../src/weekly.ts";
import {
  fresh,
  offers,
  sign,
  settle,
  acceptMail,
  advance,
  ready,
  license,
  train,
} from "../src/career.ts";
import { terms, eligible, hirePromoter } from "../src/management.ts";
import { promotion } from "../src/business.ts";
import { excess, weigh } from "../src/camp.ts";
import { talk } from "../src/social.ts";
import { focus } from "../src/special.ts";
import { load, persist } from "../src/storage.ts";
let c = fresh("Bayu", 1, 2, 3, 1551, "ID", 19);
extra(c);
const end = c.day + 364 * 20;
let count = 0,
  sponsors = 0,
  offices = 0,
  press = 0,
  sessions = 0,
  roundTrips = 0;
let raw = "";
const store = {
  setItem: (k, s) => {
    raw = s;
  },
  getItem: () => raw,
};
function audit() {
  assert.equal(c.cash, c.opening + c.income - c.expenses);
  assert.equal(c.fixed + c.variable + c.priorExpenses, c.expenses);
  assert.equal(c.w + c.l + c.d, count);
  assert.ok(c.cash >= 0 && c.ko <= c.w);
  assert.ok(c.plus.sentiment>=0 && c.plus.sentiment<=100);
  assert.ok(new Set(c.plus.contracts.map(x=>x.id)).size===c.plus.contracts.length);
  assert.ok(c.fans >= 0 && c.fans <= 2000000);
  for (const a of c.brands.concat(c.offices)) {
    assert.equal(a.cash, a.initial + a.income - a.expense);
    assert.ok(a.cash >= 0);
  }
  for (const [i, e] of c.ledger.entries()) {
    const prev = c.ledger[i + 1];
    if (prev) assert.equal(e.balance, prev.balance + e.amount);
  }
}
for (let i = 0; c.day < end && i < 500; i++) {
  audit();
  if (end - c.day < 160) {
    advance(c, end - c.day);
    continue;
  }
  if (ready(c)) {
    assert.ok(license(c, 1));
    offices++;
  }
  if (c.pro && !c.management) {
    const idx = [0, 1, 2, 3, 4]
      .filter((k) => eligible(c, k))
      .sort((x, y) => terms(c, y).paid - terms(c, x).paid)[0];
    if (hirePromoter(c, idx, true)) offices++;
  }
  if (!c.sponsor) {
    const m = c.mail.find((m) => m.type === "Sponsor" && m.state === "Aktif");
    if (m && acceptMail(c, m)) sponsors++;
  }
  if (c.dialogs.length && talk(c, c.dialogs[0], i % 3)) press++;
  const all = offers(c);
  let idx = all.findIndex((d) => d.mandatory || d.regional || d.belts.length);
  if (!all.length || !sign(c, idx < 0 ? all.length - 1 : idx)) {
    advance(c, 7);
    continue;
  }
  if (c.sponsor) for (let p = 0; p < 3; p++) if (!promotion(c, advance)) break;
  if (c.pro && focus(c, i % 14, advance)) sessions++;
  if(c.pro && !c.plus.cutman && c.cash>500)recruit(c,0);
  if(c.pro && c.cash>1800 && !c.plus.assets.includes(5))buyAsset(c,5);
  if(c.pro){autoPlan(c,i%5);advanceWeek(c);}
  advance(c, 250);
  assert.ok(weigh(c, excess(c) ? "retry" : "pass"));
  const r = !c.pro ? 1 : count % 11 === 8 ? -1 : count % 17 === 9 ? 0 : 1;
  const method = !r
    ? "Draw"
    : i % 3
      ? "Unanimous decision"
      : r < 0
        ? "TKO"
        : "KO";
  if (c.pro) count++;
  assert.ok(
    settle(c, r, method, {
      landed: 25,
      thrown: 60,
      damage: r > 0 ? 140 : 80,
      taken: r > 0 ? 70 : 130,
      downs: r < 0 ? 2 : 0,
      punches: [8, 7, 4, 6],
      rounds: 3,
    }),
  );
  if (i % 5 === 0) {
    persist(store, c);
    const restored = load(store);
    assert.ok(restored);
    assert.equal(JSON.stringify(restored), raw);
    c = restored;
    roundTrips++;
  }
}
audit();
assert.equal(c.day, end);
assert.equal(c.lastMonth, 240);
assert.ok(
  c.w > 30 && c.l && c.d && offices > 5 && sponsors > 5 && sessions > 5,
);
console.log({
  age: c.age,
  day: c.day,
  amateur: c.am,
  pro: [c.w, c.l, c.d],
  ko: c.ko,
  fans: c.fans,
  sponsors,
  offices,
  press,
  sessions,
  roundTrips,
  income: c.income,
  expenses: c.expenses,
  cash: c.cash,
  size: JSON.stringify(c).length,
});
