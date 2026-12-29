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
    b.input(i);
    run(b, 0.08);
    assert.equal(b.b.hp, 100);
    run(b, 0.5);
    assert.equal(b.a.landed, 1);
    assert.ok(b.a.sp < 100);
    run(b, 2);
    assert.equal(b.a.sp, 100);
  }
  let b = sim();
  b.a.sp = 5;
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
  b.distance = 1.14;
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
    b.b.hp = 1;
    b.think = 999;
    b.input(0);
    run(b, 0.2);
    assert.equal(b.phase, "down");
    run(b, 5);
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
