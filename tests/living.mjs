import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  fresh,
  train,
  advance,
  settle,
  sign,
  ready,
  license,
  card,
  offers,
  transfer,
  acceptMail,
  rival,
} from "../src/career.ts";
import { effective, modifiers, changeDays, natural } from "../src/physical.ts";
import {
  YEAR,
  retire,
  ownership,
  honours,
  p4p,
  send,
} from "../src/universe.ts";
import {
  eligible,
  terms,
  hirePromoter,
  declineMail,
} from "../src/management.ts";
import { load, persist } from "../src/storage.ts";
import { makeBout, Quick } from "../src/match.ts";
import { ranking, place, held, challengePool } from "../src/ranking.ts";
import {
  tournamentOpen,
  enter,
  amRanking,
  eventDay,
  requirement,
} from "../src/competition.ts";
const restore = (c) => load({ getItem: () => JSON.stringify(c) });
function fight(c, i = 0, r = 1, method = "Decision", perf) {
  assert.ok(sign(c, i));
  const t = c.contract;
  advance(c, 2000);
  assert.equal(c.day, t.date);
  assert.ok(settle(c, r, method, perf));
  assert.ok(!c.contract);
  return t;
}
function finish(c, n) {
  assert.ok(enter(c, n), requirement(c, n));
  while (tournamentOpen(c)) fight(c);
}
function rookie() {
  const c = fresh();
  finish(c, 0);
  assert.ok(ready(c));
  assert.ok(license(c, 0));
  return c;
}
function belt() {
  const c = rookie();
  for (let i = 0; i < 34 && !held(c).length; i++) {
    const list = offers(c),
      index = list.findIndex((t) => t.regional || t.belts.length);
    if (list[index]?.belts.length) {
      assert.ok(c.regionalNow && c.rankWins >= 2 && c.day >= c.turned + 364);
      assert.ok(!c.blocked);
    }
    fight(c, index < 0 ? list.length - 1 : index);
  }
  assert.ok(held(c).length);
  return c;
}
test("fixed-step foot plant, turning, direction, impact and no extra input delay", () => {
  for (const stance of ["Orthodox", "Southpaw"]) {
    const q = new Quick();
    q.stance = stance;
    const b = makeBout(q.card);
    b.reset(true);
    b.ai = () => {};
    const f = b.a;
    b.input(0);
    assert.equal(f.state, "attack");
    b.input(4);
    let moving = 0,
      holds = 0,
      changes = 0,
      last = -1;
    for (let j = 0; j < 1200; j++) {
      const k = j % 480;
      b.mx = k < 150 ? 1 : k < 280 ? -1 : 0;
      b.my = k > 290 ? 1 : -0.45;
      const before = f.steps.feet.map((v) => [v.x, v.y]);
      b.advance(1 / 120);
      const { feet, swing } = f.steps;
      if (swing >= 0) {
        moving++;
        const i = 1 - swing;
        if (feet[i].x === before[i][0] && feet[i].y === before[i][1]) holds++;
        if (last !== swing) changes++;
        last = swing;
      }
      assert.ok(
        Math.hypot(feet[0].x - feet[1].x, feet[0].y - feet[1].y) >= 14.99,
      );
      assert.ok(
        feet.every((x) => Number.isFinite(x.angle) && x.z >= 0 && x.z < 7),
      );
    }
    assert.ok(moving > 300 && changes > 16);
    assert.equal(moving, holds);
  }
});
test("move up/down, natural weight, ability modifiers, no base farming or rank carryover", () => {
  const c = rookie();
  c.div = c.homeDiv = 4;
  const stats = [...c.stats],
    kg = natural(c),
    base = effective(c);
  const days = changeDays(c, 5),
    when = c.day;
  assert.ok(transfer(c, 5));
  assert.equal(c.day - when, days);
  const adap = c.adapt;
  train(c, 2);
  assert.ok(c.adapt < adap - 1);
  c.stats = [...stats];
  advance(c, 75);
  const up = effective(c);
  assert.ok(up[0] > base[0] && up[1] < base[1] && up[2] < base[2]);
  assert.equal(natural(c), kg);
  transfer(c, 3);
  advance(c, 90);
  const down = effective(c);
  assert.ok(down[0] < base[0] && down[1] > base[1]);
  for (let i = 0; i < 3; i++) {
    transfer(c, 5);
    transfer(c, 4);
  }
  advance(c, 120);
  assert.deepEqual(c.stats, stats);
  assert.deepEqual(effective(c), base);
  assert.equal(place(c, 0), 0);
  c.age = 39;
  assert.ok(effective(c)[1] < base[1] && effective(c)[4] === base[4]);
});
test("all seven amateur brackets, tournament eligibility, representing nation, no purse, Olympic cycle", () => {
  const c = fresh("Theo", 0, 1, 3, 3455, "ID", 18);
  assert.equal(enter(c, 6), false);
  assert.ok(!c.team);
  for (let i = 0; i <= 6; i++) {
    if (i === 5) assert.ok(requirement(c, 6));
    assert.ok(enter(c, i));
    if (i <= 1)
      assert.ok(
        c.bracket.entrants.slice(1).every((id) => rival(c, id).nation === "ID"),
      );
    const n = i === 0 ? 2 : 3;
    for (let j = 0; j < n; j++) {
      assert.ok(sign(c, 0));
      assert.equal(c.contract.purse, 0);
      advance(c, 3000);
      const m = makeBout(card(c, 1));
      assert.ok(m.amateur);
      settle(c, 1, "Decision");
    }
    assert.ok(!tournamentOpen(c));
    assert.equal(c.bracket.medal, "Emas");
    if (i === 1) assert.ok(c.team);
  }
  assert.equal(c.medals.length, 7);
  assert.equal(c.am.w, 20);
  assert.equal(c.w, 0);
  assert.ok(c.age >= 21 && amRanking(c).some((x) => x.id === 0));
  assert.equal(c.ledger.filter((t) => t.label.includes("Purse")).length, 0);
  assert.ok(eligible(c, 2));
  assert.ok(license(c, 1, 2, true));
  assert.equal(c.agency, 2);
  assert.equal(c.w, 0);
});
test("bronze and silver follow actual semifinal and final results", () => {
  const c = fresh();
  finish(c, 0);
  enter(c, 1);
  fight(c);
  fight(c, 0, -1);
  assert.equal(c.medals[0].kind, "Perunggu");
  enter(c, 1);
  fight(c);
  fight(c);
  fight(c, 0, -1);
  assert.equal(c.medals[0].kind, "Perak");
});
test("promoter fallback, renegotiated share and purse accounting after expiry", () => {
  const c = rookie();
  assert.equal(c.management.id, 0);
  assert.equal(hirePromoter(c, 1), false);
  const before = c.cash;
  const t = fight(c);
  assert.ok(
    c.ledger.some(
      (x) =>
        x.label === "Komisi promotor" &&
        x.amount === -Math.round(t.purse * 0.06),
    ),
  );
  assert.ok(c.cash > before);
  advance(c, 385);
  assert.equal(c.management, null);
  const a = terms(c, 0),
    b = terms(c, 0, true);
  assert.ok(b.split < a.split && b.paid < a.paid && b.target > a.target);
  assert.ok(hirePromoter(c, 0, true));
  assert.equal(c.cash, c.opening + c.income - c.expenses);
});
test("lost title fight forces rebuilding, rotating challenger, no instant repeat", () => {
  const c = belt(),
    i = held(c)[0],
    f = offers(c)[0].foe;
  fight(c);
  const loser = rival(c, f);
  assert.equal(loser.blocked, 2);
  assert.ok(!challengePool(c, c.div, i).some((p) => p.id === f));
  assert.ok(
    !ranking(c, c.div, i)
      .slice(0, 5)
      .some((x) => x.id === f),
  );
  assert.notEqual(offers(c)[0].foe, f);
  fight(c, 0, -1);
  assert.equal(c.blocked, 2);
  for (let j = 0; j < 2; j++) {
    assert.ok(!offers(c).some((o) => o.belts.length));
    fight(c);
  }
  assert.equal(c.blocked, 0);
});
test("mail, sponsor, response and time-driven inactivity exemptions", () => {
  const c = rookie();
  c.rep = c.pop = 50;
  advance(c, 9);
  const m = c.mail.find((x) => x.type === "Sponsor");
  assert.ok(m && acceptMail(c, m));
  const f = c.world[c.div].pool[0];
  assert.ok(c.sponsorEnd > c.day);
  const before = c.rep;
  for (let j = 0; j < 2; j++) {
    send(c, "Tantangan", f.name, "Duel", "Fair", c.day, f.id, true);
    f.readyDay = c.day;
    advance(c, 1);
  }
  assert.equal(c.rep, before - 2);
  send(c, "Tantangan", f.name, "Duel", "Fair", c.day + 4, f.id, false);
  declineMail(c, c.mail[0]);
  assert.equal(c.rep, before - 2);
  c.injury = c.day + 210;
  advance(c, 210);
  assert.equal(c.rep, before - 2);
  assert.deepEqual(restore(c), c);
  advance(c, 180);
  assert.ok(c.rep < before - 2);
  const p = c.world[c.div].pool.find(
    (x) => !ownership(c, c.div, x.id) && !x.blocked && x.readyDay <= c.day + 56,
  );
  send(c, "Tantangan", p.name, "Duel", "Fair", c.day + 28, p.id);
  const msg = c.mail.find(
    (x) => x.type === "Tantangan" && x.ref === p.id && x.state === "Aktif",
  );
  assert.ok(acceptMail(c, msg));
  assert.equal(c.contract.foe, p.id);
  assert.deepEqual(restore(c).contract, c.contract);
});
test("decisions, repeated weak opponents, KOs and losses have distinct effects", () => {
  const c = rookie();
  const weak = restore(c),
    ko = restore(c);
  weak.faced = [offers(c)[0].foe];
  fight(c);
  fight(weak);
  fight(ko, 0, 1, "KO");
  assert.ok(c.rep > weak.rep && ko.pop > c.pop);
  const before = c.rep;
  fight(c, 0, -1, "KO", {
    taken: 170,
    damage: 20,
    downs: 3,
    landed: 4,
    thrown: 30,
  });
  assert.ok(c.injury > c.day && c.rep < before);
});
test("V0.4 original champion fixture, signed contract, wallet, save and retired Hall of Fame", () => {
  const old = JSON.parse(
    gunzipSync(
      readFileSync(new URL("fixtures/v04-champion.json.gz", import.meta.url)),
    ),
  );
  const c = restore(old);
  assert.equal(c.version, 4);
  assert.equal(c.cash, old.cash);
  assert.equal(c.stance, "Southpaw");
  assert.deepEqual(c.contract, old.contract);
  assert.equal(held(c).length, 4);
  assert.equal(c.w, old.w);
  assert.equal(retire(c), false);
  advance(c, 150);
  settle(c, 1, "Decision");
  assert.equal(honours(c, 0).peak, 4);
  assert.ok(retire(c));
  assert.equal(held(c).length, 0);
  assert.ok(c.archive.some((x) => x.id === 0 && x.hall));
  const day = c.day;
  advance(c, 500);
  assert.equal(c.day, day);
  assert.equal(sign(c, 0), false);
  assert.deepEqual(restore(c), c);
});
test("20 seasons: stable replay, lifetime record totals, unique ids, 36 complete title chains", () => {
  const c = fresh(),
    initial = c.world.map((g) => g.belts.map((b) => b.owner));
  advance(c, 10 * YEAR);
  const replay = restore(c);
  advance(c, 10 * YEAR);
  advance(replay, 10 * YEAR);
  assert.deepEqual(replay, c);
  const pros = c.world
    .flatMap((g) => g.pool)
    .concat(c.archive.filter((p) => p.id < 2000000));
  const all = [
    ...pros,
    ...c.amateurs,
    ...c.archive.filter((x) => x.id >= 2000000),
  ];
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  const sum = (a, k) => a.reduce((s, x) => s + x[k], 0);
  assert.equal(sum(pros, "w"), sum(pros, "l"));
  assert.equal(sum(all, "w"), sum(all, "l"));
  assert.equal(
    sum(pros, "w") + sum(pros, "l") + sum(pros, "d"),
    198 * 10 + c.npcFights * 2,
  );
  assert.equal(
    sum(all, "w") + sum(all, "l") + sum(all, "d"),
    198 * 10 + 2 * (c.npcFights + c.amFights),
  );
  assert.equal(c.age, 39);
  assert.ok(c.debuts > 100 && c.archive.some((a) => a.hall));
  assert.ok(
    p4p(c).length === 20 && c.cash === c.opening + c.income - c.expenses,
  );
  for (const [d, g] of c.world.entries())
    for (const [i, b] of g.belts.entries()) {
      const book = c.historyBook.filter((r) => r.div === d && r.org === i);
      assert.ok(book.length > 1 && book[0].id === initial[d][i]);
      assert.equal(book.filter((r) => !r.to).length, b.owner === -1 ? 0 : 1);
      if (b.owner !== -1) assert.equal(book.at(-1).id, b.owner);
      for (let j = 1; j < book.length; j++)
        assert.ok(book[j - 1].to <= book[j].from && book[j - 1].to > 0);
      const list = ranking(c, d, i).map((r) => r.id);
      assert.equal(new Set(list).size, 15);
      assert.ok(!list.includes(b.owner));
    }
  assert.ok(JSON.stringify(c).length < 1500000);
  console.log(
    "20 seasons",
    JSON.stringify({
      day: c.day,
      pro: c.npcFights,
      am: c.amFights,
      debuts: c.debuts,
      retired: c.archive.length,
      legends: c.archive.filter((x) => x.hall).length,
      reigns: c.historyBook.length,
      bytes: Buffer.byteLength(JSON.stringify(c)),
    }),
  );
});
test("a unified champion cannot shortcut the first world title path", async () => {
  const { transferBelt } = await import("../src/universe.ts");
  const c = rookie();
  const leader = c.world[c.div].belts[0].owner;
  for (let i = 1; i < 4; i++) transferBelt(c, c.div, i, leader, "Unifikasi");
  Object.assign(c, {
    regionalNow: true,
    rep: 80,
    rankWins: 5,
    points: 1720,
    classWins: 12,
    day: c.turned + 364,
  });
  assert.ok(place(c, 0) <= 5 && place(c, 0) > 0);
  assert.ok(!offers(c).some((x) => x.belts.length));
  c.day += 3 * 182;
  assert.ok(offers(c).some((x) => x.belts.length === 4));
  c.rankWins = 4;
  assert.ok(!offers(c).some((x) => x.belts.length));
});
test("rotation uses a different sanctioning body when deadlines coincide", async () => {
  const { transferBelt } = await import("../src/universe.ts");
  const c = rookie();
  for (let i = 0; i < 4; i++) transferBelt(c, c.div, i, 0, "Unifikasi");
  for (const b of c.world[0].belts) b.due = c.day;
  for (let i = 0; i < 4; i++) {
    c.defended = i;
    const selected = offers(c)[0];
    assert.ok(selected.mandatory);
    assert.equal(selected.foe, challengePool(c, c.div, i)[0].id);
  }
});
