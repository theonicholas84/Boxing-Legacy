import { load } from "../src/storage.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, stances } from "../src/career.ts";
import { Bout } from "../src/engine.ts";
import { gap, separate, boundX, boundY } from "../src/footwork.ts";
function fight(i = 0, stance = "Orthodox") {
  const m = new Bout(fresh().stats, i, 1, stance);
  m.reset();
  m.ai = () => {};
  return m;
}
function step(m, seconds) {
  for (let n = 0; n < seconds * 120; n++) m.advance(1 / 120);
}
test("separation survives overlapping corners and diagonal walking", () => {
  const m = fight();
  for (const k of [-1, 1]) {
    m.a.x = m.b.x = k * boundX;
    m.a.y = m.b.y = boundY * k;
    separate(m.a, m.b, 54);
    assert.ok(gap(m.a, m.b) > 53.99);
  }
  for (let n = 0; n < 4000; n++) {
    m.mx = Math.cos(n * 0.008);
    m.my = Math.sin(n * 0.008);
    m.advance(1 / 120);
    for (const x of [m.a, m.b]) {
      assert.ok(
        Math.abs(x.x) <= boundX + 0.002 && Math.abs(x.y) <= boundY + 0.002,
      );
    }
    assert.ok(gap(m.a, m.b) > 48.99);
  }
});
test("guard footwork and locked strike heading", () => {
  const m = fight();
  m.guard = true;
  m.mx = -1;
  m.my = 1;
  step(m, 0.35);
  assert.ok(m.a.x < -35 && m.a.y > 20 && m.a.state === "guard");
  m.guard = false;
  m.position();
  m.a.act(1);
  m.b.x = m.a.x;
  m.b.y = m.a.y - 56;
  m.impact(m.a, m.b);
  assert.equal(m.b.hp, 100);
});
test("orthodox / southpaw mirror lead and rear without changing stats", () => {
  for (let i = 0; i < 6; i++) {
    const u = fight(i),
      v = fight(i, "Southpaw");
    assert.equal(u.b.lead, v.b.lead);
    assert.equal(u.b.lead, stances[i] === "Southpaw" ? 1 : -1);
    for (let j = 0; j < 4; j++) {
      for (const p of [u.a, v.a]) {
        p.set("idle");
        p.act(j);
      }
      assert.equal(u.a.hand, -v.a.hand);
      assert.equal(u.a.power, v.a.power);
    }
  }
  let legacy = fresh("Raka");
  delete legacy.stance;
  legacy.version = 1;
  legacy.level = 0;
  legacy.stats.length = 4;
  const updated = load({ getItem: () => JSON.stringify(legacy) });
  assert.equal(updated.stance, "Orthodox");
  assert.equal(updated.name, "Raka");
});
test("clinch only in pocket; arrests punches, restores both, separates, counts and limits", () => {
  const m = fight();
  assert.equal(m.clinch(), false);
  m.b.x = 20;
  m.a.sp = m.b.sp = 55;
  m.b.act(1);
  assert.ok(m.clinch());
  step(m, 0.6);
  assert.equal(m.phase, "clinch");
  assert.equal(m.a.hp, 100);
  step(m, 1.2);
  assert.ok(gap(m.a, m.b) > 75 && m.a.sp >= 69 && m.b.sp >= 59);
  m.position();
  m.b.x = 20;
  assert.equal(m.clinch(), false);
  step(m, 12);
  m.position();
  m.b.x = 20;
  assert.ok(m.clinch());
  step(m, 14);
  m.position();
  m.b.x = 20;
  assert.equal(m.clinch(), false);
  assert.equal(m.a.clinches, 2);
});
function fall() {
  const m = fight();
  m.a.hp = 1;
  m.b.act(0);
  step(m, 0.8);
  assert.equal(m.phase, "down");
  return m;
}
test("get up cooldown, missed count KO, successful recovery", () => {
  const m = fall();
  assert.ok(m.getUp());
  let old = m.recovery;
  for (let i = 0; i < 80; i++) assert.equal(m.getUp(), false);
  assert.equal(m.recovery, old);
  step(m, 6);
  assert.equal(m.method, "KO");
  const n = fall();
  for (let i = 0; i < 30 && n.phase === "down"; i++) {
    n.getUp();
    step(n, 0.17);
  }
  assert.equal(n.phase, "fight");
  assert.ok(n.a.hp > 0 && n.a.hp < 50 && n.a.sp < 65);
});
test("both corners share the recovery formula, fatigue and accumulated knockdowns matter", () => {
  const m = fall();
  m.getUp();
  const strong = m.recovery;
  m.recovery = 0;
  m.nextTap = 0;
  m.a.downs = 2;
  m.a.sp = 2;
  m.getUp();
  assert.ok(m.recovery < strong);
  m.b.downs = 2;
  m.b.sp = 2;
  m.b.stats[2] = m.a.stats[2];
  m.b.rd = 1;
  const weak = m.recovery;
  m.recovery = 0;
  m.fallen = m.b;
  m.nextTap = 0;
  m.getUp(m.b);
  assert.equal(weak, m.recovery);
});
