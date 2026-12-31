import {
  fresh,
  advance,
  sign,
  settle,
  license,
  offers,
  transfer,
} from "../src/career.ts";
import { held } from "../src/ranking.ts";
import { natural, effective } from "../src/physical.ts";
import { load } from "../src/storage.ts";
import assert from "node:assert/strict";
const samples = [];
for (const seed of [7271, 99, 51, 248, 600]) {
  const c = fresh("Theo", 0, 1, 0, seed);
  advance(c, 364 * 20);
  let g = c.world.flatMap((w) => w.belts);
  let pros = c.world
    .flatMap((w) => w.pool)
    .concat(c.archive.filter((f) => f.id < 2000000));
  assert.equal(
    pros.reduce((s, f) => s + f.w - f.l, 0),
    0,
  );
  assert.equal(
    c.historyBook.filter((r) => !r.to).length,
    g.filter((b) => b.owner !== -1).length,
  );
  assert.deepEqual(load({ getItem: () => JSON.stringify(c) }), c);
  console.log(
    seed,
    c.npcFights,
    c.amFights,
    c.historyBook.length,
    c.archive.length,
    c.debuts,
    c.archive.filter((r) => r.hall).length,
    g.filter((b) => b.owner === -1).length,
  );
}
for (let d = 0; d < 9; d++)
  for (const seed of [7271, 99, 248]) {
    const c = fresh("Theo", 0, 1, d, seed);
    let days = [],
      first = 0;
    for (let i = 0; i < 60 && held(c).length < 4; i++) {
      const o = offers(c),
        k = o.findIndex((t) => t.belts.length > held(c).length || t.regional);
      if (!sign(c, k >= 0 ? k : o.length - 1)) {
        advance(c, 7);
        continue;
      }
      const t = c.contract;
      advance(c, 2000);
      settle(c, 1, "Decision");
      if (i === 1) license(c, 0);
      if (t.belts.length && !first) first = t.date;
    }
    assert.equal(held(c).length, 4);
    samples.push([first, c.day - 1, c.w]);
  }
for (let i = 0; i < 3; i++) {
  const row = samples.map((r) => r[i]).sort((a, b) => a - b);
  console.log(["first", "undisputed", "pro-W"][i], row[0], row[13], row[26]);
}
const t = fresh("Theo", 0, 1, 4);
t.pro = true;
console.log(natural(t), effective(t));
for (const d of [5, 3, 4]) {
  transfer(t, d);
  advance(t, 100);
  console.log(d, natural(t), effective(t));
}
