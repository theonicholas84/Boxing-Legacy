import { transferBelt } from "../src/universe.ts";
import { changeDays } from "../src/physical.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  hire,
  ready,
  train,
  stage,
  license,
  sign,
  settle,
  advance,
  transfer,
  decline,
  offers,
  card,
  due,
  rival,
} from "../src/career.ts";
import { post, bills } from "../src/economy.ts";
import { ranking, held, changeClass, replacement } from "../src/ranking.ts";
import { Quick, makeBout } from "../src/match.ts";
import { load, persist } from "../src/storage.ts";
function reload(c) {
  let saved = "";
  const storage = { setItem: (k, v) => (saved = v), getItem: () => saved };
  persist(storage, c);
  return load(storage);
}
function verify(c) {
  const ids = new Set();
  assert.equal(c.opening + c.income - c.expenses, c.cash);
  assert.ok(c.cash >= 0);
  for (const [i, t] of c.ledger.entries()) {
    if (!i) assert.equal(t.balance, c.cash);
    if (i)
      assert.equal(c.ledger[i - 1].balance - c.ledger[i - 1].amount, t.balance);
  }
  for (const [d, g] of c.world.entries()) {
    assert.equal(g.pool.length, 22);
    assert.equal(g.belts.length, 4);
    for (const [s, p] of g.pool.entries()) {
      assert.ok(!ids.has(p.id));
      ids.add(p.id);
      assert.equal(p.div, d);
      assert.equal(p.slot, s);
      assert.ok(p.ko <= p.w && p.history.length <= p.w + p.l + p.d);
    }
    for (const [i, b] of g.belts.entries()) {
      assert.ok(
        b.owner === -1 ||
          (b.owner === 0 && c.div === d) ||
          g.pool.some((p) => p.id === b.owner),
      );
      const ranks = ranking(c, d, i).map((p) => p.id);
      assert.equal(new Set(ranks).size, 15);
      assert.ok(!ranks.includes(b.owner));
    }
  }
  assert.equal(ids.size, 198);
}
function bout(c, index = 0, result = 1) {
  assert.ok(sign(c, index));
  const { date, foe } = c.contract;
  assert.ok(!sign(c, 0) && !decline(c) && !transfer(c, 5));
  assert.equal(settle(c, 1, "KO"), "");
  const f = structuredClone(rival(c, foe));
  advance(c, 200);
  assert.equal(f.id, rival(c, foe).id);
  assert.equal(
    f.w + f.l + f.d,
    rival(c, foe).w + rival(c, foe).l + rival(c, foe).d,
  );
  assert.equal(c.day, date);
  assert.ok(!train(c, 0));
  assert.ok(settle(c, result, result ? "TKO" : "Decision"));
  assert.equal(settle(c, result, "KO"), "");
}
function start(div = 0) {
  let c = fresh("Theo", 0, 1, div);
  assert.equal(license(c, 0), false);
  bout(c);
  bout(c);
  assert.equal(c.cups, 1);
  assert.equal(c.income, 0);
  assert.equal(c.am.ko, 2);
  assert.equal(c.w + c.l + c.d, 0);
  assert.ok(ready(c));
  assert.ok(license(c, 1));
  assert.equal(c.coach, 1);
  return c;
}
function climb(c, n) {
  for (let j = 0; j < 42 && held(c).length < n; j++) {
    const index = offers(c).findIndex(
      (o) => o.belts.length > held(c).length || o.regional,
    );
    if (!offers(c).length) {
      advance(c, 7);
      continue;
    }
    bout(c, index < 0 ? offers(c).length - 1 : index);
  }
  assert.ok(held(c).length >= n);
  verify(c);
}
test("all 9 classes, 36 rankings, 15 contenders and evolving NPC records", () => {
  const c = fresh();
  verify(c);
  const sum = () =>
    c.world
      .flatMap((g) => g.pool)
      .concat(c.archive.filter((p) => p.id < 2000000))
      .reduce((n, p) => n + p.w + p.l + p.d, 0);
  const n = sum(),
    initial = ranking(c, 0, 1).map((p) => p.id);
  advance(c, 56);
  assert.equal(sum() - n, 8 * 9 * 2);
  assert.notDeepEqual(
    ranking(c, 0, 1).map((x) => x.id),
    initial,
  );
  let copy = reload(c);
  advance(c, 365 * 4);
  advance(copy, 365 * 4);
  verify(c);
  assert.deepEqual(c, copy);
});
test("amateur tournament and license, pro cash, regional, all four titles, mandatory, draw, loss", () => {
  const c = start();
  climb(c, 4);
  assert.equal(stage(c), "Undisputed");
  assert.ok(c.regional.includes(c.div));
  assert.ok(c.sponsors > 0 && c.expenses > 0);
  assert.equal(c.am.w, 2);
  assert.equal(c.w, c.ko);
  assert.deepEqual(c, reload(c));
  advance(c, 182);
  assert.equal(due(c).length, 4);
  assert.ok(offers(c)[0].mandatory);
  bout(c);
  assert.equal(due(c).length, 0);
  const n = c.world[0].belts[2].defenses;
  assert.ok(n > 0);
  bout(c, 0, 0);
  assert.equal(c.d, 1);
  assert.equal(held(c).length, 4);
  const challenger = offers(c)[0].foe;
  bout(c, 0, -1);
  assert.equal(held(c).length, 0);
  assert.equal(c.collection.length, 4);
  assert.equal(held(c, 0, challenger).length, 4);
  assert.equal(c.l, 1);
  verify(reload(c));
});
test("mandatory expires, retired and transferring champions vacate only their own titles", () => {
  let c = start(2);
  climb(c, 1);
  let org = held(c)[0];
  advance(c, 182);
  advance(c, 43);
  assert.equal(held(c).length, 0);
  assert.equal(c.world[2].belts[org].owner, -1);
  const g = c.world[0],
    p = g.pool[2];
  p.age = 26;
  c.world[1].pool[2].age = 28;
  p.readyDay = 0;
  c.world[1].pool[2].readyDay = 0;
  transferBelt(c, 0, 0, p.id, "Test");
  assert.ok(changeClass(c, 0, 2));
  assert.equal(g.belts[0].owner, -1);
  assert.equal(c.world[1].pool[2].id, p.id);
  transferBelt(c, 1, 1, p.id, "Test");
  replacement(c, 1, p);
  assert.equal(c.world[1].belts[1].owner, -1);
  const vacantOn = c.day;
  advance(c, 56);
  verify(c);
  // A new champion may already have retired again by the time we inspect the belt.
  const successor = c.historyBook.find(
    (r) => r.div === 0 && r.org === 0 && r.from > vacantOn,
  );
  assert.ok(successor && successor.id > 0 && successor.from <= vacantOn + 56);
  if (g.belts[0].owner < 0) {
    assert.ok(successor.to > 0 && successor.reason === "Pensiun");
    advance(c, 56);
    assert.ok(g.belts[0].owner > 0);
    verify(c);
  }
});
test("two-division champion keeps collection, signed card and challenger survive save and skip", () => {
  let c = start();
  climb(c, 4);
  const day = c.day,
    days = changeDays(c, 1);
  assert.ok(transfer(c, 1));
  assert.equal(c.day, day + days);
  assert.equal(held(c, 0).length, 0);
  assert.equal(c.collection.length, 4);
  climb(c, 1);
  assert.ok(c.collection.length > 4);
  assert.ok(sign(c, 0));
  let next = reload(c);
  assert.deepEqual(card(c, 2), card(next, 2));
  advance(next, 250);
  assert.equal(next.day, next.contract.date);
  assert.ok(settle(next, 1, "KO"));
  verify(next);
});
test("every division has a playable path to a unified reign", () => {
  for (let d = 0; d < 9; d++) {
    const c = start(d);
    climb(c, 4);
    assert.equal(c.collection.length, 4);
  }
});
test("gym fees, gear, training, fatigue, credit limits, subsidies and recovery", () => {
  const c = fresh();
  assert.ok(hire(c, "gym", 2));
  assert.ok(post(c, "Gear", -85));
  c.gear = 6;
  assert.ok(train(c, 1));
  assert.equal(c.stats[1], 50);
  assert.equal(c.gear, 5);
  assert.ok(!post(c, "overdraft", -300));
  advance(c, 28);
  assert.equal(c.gym, 0);
  assert.equal(c.energy, 100);
  bills(c);
  assert.equal(c.cash, 0);
  assert.ok(c.ledger.some((t) => t.label === "Bantuan klub"));
  post(c, "Bantu gym", 110);
  verify(reload(c));
});
test("legacy champion migrates stance, title and separate pro totals", () => {
  const old = {
    version: 1,
    name: "Luna",
    stance: "Southpaw",
    stats: [60, 62, 56, 78],
    w: 6,
    l: 3,
    d: 1,
    ko: 5,
    day: 45,
    level: 6,
    cash: 1500,
    xp: 874,
    energy: 77,
  };
  const c = load({ getItem: () => JSON.stringify(old) });
  assert.equal(c.stance, "Southpaw");
  assert.equal(c.w, 6);
  assert.equal(c.ko, 5);
  assert.equal(c.am.w, 0);
  assert.deepEqual(held(c), [0]);
  assert.equal(c.cash, 1500);
  verify(reload(c));
});
test("independent exhibition, selections and 12-round decision", () => {
  const c = start();
  const saved = JSON.stringify(c),
    q = new Quick();
  for (const [k, v] of Object.entries({
    div: 8,
    left: 3,
    right: 3,
    arena: 2,
    difficulty: 2,
    rounds: 12,
  }))
    q.change(k, v);
  assert.notEqual(q.left, q.right);
  const m = makeBout(q.card);
  assert.equal(m.arena, 2);
  assert.equal(m.rounds, 12);
  assert.equal(m.difficulty, 2);
  m.ai = () => {};
  m.walk = () => {};
  for (let i = 0; i < 780 * 120; i++) m.advance(1 / 120);
  assert.equal(m.round, 12);
  assert.equal(m.method, "Decision");
  assert.equal(JSON.stringify(c), saved);
});
test("AI learns exposed attacks only, no input-buffer knowledge", () => {
  const m = makeBout(new Quick().card);
  m.reset();
  m.b.set("hit", 2);
  m.input(0);
  m.input(1);
  m.ai(0.001);
  assert.equal(m.seen, 0);
  for (let i = 1; i < 6; i++) {
    m.a.age = m.a.prep;
    m.ai(0.001);
    assert.equal(m.seen, i);
    m.a.set("idle");
    m.a.act(0);
  }
  assert.equal(m.repeat, 4);
  assert.equal(m.last, 0);
});
test("close clinch is reachable at every facing after body collision", () => {
  for (let i = 0; i < 32; i++) {
    let m = makeBout(new Quick().card);
    m.reset();
    m.a.x = 0;
    m.a.y = 0;
    m.b.x = 20 * Math.cos(i * 0.2);
    m.b.y = 20 * Math.sin(i * 0.2);
    m.walk(0.001);
    assert.ok(m.distance * 62 >= m.clearance - 0.01);
    assert.ok(m.clinch());
  }
});
