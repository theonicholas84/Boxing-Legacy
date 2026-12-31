import {
  fresh,
  offers,
  sign,
  settle,
  license,
  advance,
  stage,
} from "../src/career.ts";
import { place, held } from "../src/ranking.ts";
let c = fresh();
for (let i = 0; i < 37; i++) {
  let n = offers(c).findIndex(
    (o) => o.belts.length > held(c).length || o.regional,
  );
  if (n < 0) n = offers(c).length - 1;
  if (!sign(c, n)) {
    console.log("blocked", offers(c), held(c));
    advance(c, 7);
    continue;
  }
  const t = c.contract;
  advance(c, 999);
  settle(c, 1, "Decision");
  if (i === 1) console.log("license", license(c, 0));
  console.log(
    t.date,
    t.kind,
    c.points,
    [0, 1, 2, 3].map((j) => place(c, j)).join(","),
    c.rep,
    c.rankWins,
    stage(c),
  );
  if (held(c).length === 4) break;
}
c = fresh();
advance(c, 364 * 20);
console.log(
  c.npcFights,
  c.amFights,
  c.archive.length,
  c.historyBook.length,
  c.world
    .flatMap((g) => g.belts)
    .map((b) => (b.owner < 0 ? "!" : "o"))
    .join(""),
  JSON.stringify(c).length,
);
