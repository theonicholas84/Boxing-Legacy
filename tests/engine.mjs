import test from "node:test";
import assert from "node:assert/strict";
import { Bout } from "../src/engine.ts";
import { fresh, train, award, rest, load } from "../src/career.ts";
function sim(i = 0) {
  const b = new Bout(fresh().stats, i);
  b.reset();
  b.think = 999;
  return b;
}
function run(b, n) {
  for (let i = 0; i < n * 120; i++) b.tick(1 / 120);
}
test("startup, impact once, recovery, stamina lockout", () => {
  for (let i = 0; i < 4; i++) {
    let b = sim();
    b.input(i);
    run(b, 0.08);
    assert.equal(b.b.hp, 100);
    run(b, i < 2 ? 0.14 : 0.3);
    assert.equal(b.a.landed, 1);
    assert.ok(b.a.sp < 100);
    run(b, 2);
    assert.equal(b.a.sp, 100);
  }
  let b = sim();
  b.a.sp = 3;
  b.input(0);
  assert.equal(b.a.thrown, 0);
});
test("guard and range", () => {
  let b = sim();
  b.guard = true;
  b.b.act(1);
  run(b, 0.3);
  assert.ok(b.a.hp > 97 && b.a.hp < 100);
  assert.equal(b.a.blocks, 1);
  b = sim();
  b.plan = "out";
  b.b.x = b.a.x + 90;
  b.input(3);
  run(b, 0.5);
  assert.equal(b.b.hp, 100);
});
test("dodge both directions and counter", () => {
  for (let i of [4, 5]) {
    let b = sim();
    b.input(i);
    b.b.act(0);
    run(b, 0.45);
    assert.equal(b.a.hp, 100);
    b.input(1);
    run(b, 0.3);
    assert.equal(b.a.counters, 1);
    assert.ok(b.b.hp < 86);
  }
});
test("count, recovery, TKO and KO", () => {
  let b = sim();
  b.ai = () => {};
  for (let i = 0; i < 3; i++) {
    b.position();
    b.b.hp = 1;
    b.think = 999;
    b.input(0);
    run(b, 0.2);
    assert.equal(b.phase, "down");
    run(b, 6.9);
  }
  assert.equal(b.method, "TKO");
  b = sim();
  b.b.downs = 2;
  b.b.sp = 0;
  b.b.hp = 1;
  b.input(0);
  run(b, 6.4);
  assert.equal(b.method, "KO");
});
test("three rounds, breaks and judging", () => {
  let b = sim();
  b.ai = () => {};
  b.input(0);
  run(b, 60.1);
  assert.equal(b.phase, "break");
  run(b, 4.1);
  assert.equal(b.round, 2);
  run(b, 125);
  assert.equal(b.method, "Decision");
  assert.equal(b.result, 1);
});
test("each opponent attacks with finite stamina", () => {
  for (let i = 0; i < 6; i++) {
    let b = sim(i);
    b.think = 0;
    run(b, 22);
    assert.ok(b.b.thrown > 0);
    assert.ok(b.b.sp >= 0 && b.b.sp <= 100);
  }
});
test("career save, fatigue, cap, championship", () => {
  let c = fresh("Theo");
  for (let i = 0; i < 4; i++) assert.ok(train(c, i));
  assert.ok(!train(c, 0));
  for (let i = 0; i < 50; i++) {
    rest(c);
    train(c, 0);
  }
  assert.equal(c.stats[0], 95);
  for (let i = 0; i < 6; i++) award(c, i, 1, "TKO");
  assert.equal(c.level, 6);
  assert.equal(c.ko, 6);
  assert.deepEqual(load({ getItem: () => JSON.stringify(c) }), c);
});
test("instant dodge, edge of safe window and perfect slow motion", () => {
  for (const [age, evade, perfect] of [
    [0, true, true],
    [0.13, true, true],
    [0.18, true, false],
    [0.38, true, false],
    [0.39, false, false],
  ]) {
    const b = sim();
    b.a.act(4);
    b.a.age = age;
    b.b.act(0);
    b.impact(b.b, b.a);
    assert.equal(b.a.hp === 100, evade);
    assert.equal(b.slow > 0, perfect);
    if (perfect) {
      b.advance(0.01);
      assert.ok(b.clock < 0.008);
    }
  }
});
test("freeze holds exact impact and buffers a body follow-up", () => {
  const b = sim();
  b.input(0);
  while (!b.freeze) b.advance(1 / 120);
  assert.equal(b.a.frame, 3);
  const t = b.time;
  b.body = true;
  b.input(1);
  b.body = false;
  b.advance(0.01);
  assert.equal(b.time, t);
  for (let i = 0; i < 50; i++) b.advance(1 / 120);
  assert.equal(b.a.combo, 2);
  assert.equal(b.a.bodyHits, 1);
  assert.ok(b.b.sp < 100);
  b.input(2);
  run(b, 0.45);
  assert.equal(b.a.best, 3);
});
test("body hit trades health damage for stamina, guard break opens a punish", () => {
  const a = sim(),
    b = sim();
  a.input(2);
  b.body = true;
  b.input(2);
  run(a, 0.31);
  run(b, 0.31);
  assert.ok(a.b.hp < b.b.hp && a.b.sp > b.b.sp);
  const c = sim();
  c.b.act(6);
  c.b.integrity = 38;
  c.input(2);
  run(c, 0.31);
  assert.equal(c.b.state, "broken");
  assert.equal(c.a.breaks, 1);
  assert.equal(c.b.act(6), false);
  run(c, 0.9);
  assert.ok(c.b.integrity > 0);
});
test("one simulation at different display refresh rates", () => {
  const results = [30, 60, 120].map((rate) => {
    const b = sim();
    b.input(2);
    for (let frame = 0; frame < rate; frame++)
      for (let i = 0; i < 120 / rate; i++) b.advance(1 / 120);
    return [b.a.sp, b.b.hp, b.time];
  });
  assert.deepEqual(results[0], results[1]);
  assert.deepEqual(results[1], results[2]);
});

test("sustained combinations, affordable dodge and breath recovery", () => {
  const b = sim();
  b.input(0);
  run(b, 0.2);
  b.input(1);
  run(b, 0.24);
  b.input(2);
  run(b, 0.45);
  assert.equal(b.a.landed, 3);
  assert.ok(b.a.sp > 60 && b.a.sp < 100);
  b.input(4);
  for (let i = 0; i < 12 && b.a.state !== "left"; i++) b.advance(1 / 120);
  assert.equal(b.a.state, "left");
  run(b, 0.45);
  const spent = b.a.sp;
  run(b, 0.8);
  assert.ok(b.a.sp > spent + 15);
});
test("holding guard alone does not drain stamina, blocked punches still cost stamina", () => {
  const b = sim();
  b.a.sp = 50;
  b.guard = true;
  run(b, 2);
  assert.ok(b.a.sp >= 50);
  const before = b.a.sp;
  b.b.act(1);
  run(b, 0.2);
  assert.ok(b.a.sp < before);
});

test("dodge costs three, successful evasion refunds once", () => {
  const b = sim();
  b.a.sp = 40;
  b.a.act(4);
  assert.equal(b.a.sp, 37);
  b.b.act(0);
  b.impact(b.b, b.a);
  assert.equal(b.a.sp, 40);
  b.impact(b.b, b.a);
  assert.equal(b.a.sp, 40);
});
