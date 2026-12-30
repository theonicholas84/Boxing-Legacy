import { makeBout } from "../src/match.ts";
import { npc } from "../src/roster.ts";
import assert from "node:assert/strict";

let seed = 35791;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let d = 0; d < 3; d++) {
  let totals = [];
  for (let i = 0; i < 6; i++) {
    let wins = 0,
      landed = 0,
      elapsed = 0;
    for (let j = 0; j < 12; j++) {
      let b = makeBout({
          left: { ...npc(0, 9), style: 3, stats: [45, 45, 45, 45, 45, 45] },
          right: npc(0, i),
          rounds: 3,
          arena: 1,
          fatigue: 0,
          difficulty: d,
          title: "",
        }),
        next = 0;
      for (let frame = 0; frame < 36000 && b.phase !== "end"; frame++) {
        if (frame >= next && b.phase === "fight") {
          if (
            b.b.state === "attack" &&
            b.b.age > 0.2 &&
            b.b.age < b.b.prep &&
            Math.random() < 0.62
          )
            b.input(4);
          else if (b.a.sp > 33 || b.a.window)
            b.input(Math.random() < 0.65 ? 1 : 2);
          next = frame + 26 + Math.floor(Math.random() * 28);
        }
        if (b.phase === "down" && frame % 27 === 0) b.getUp();
        if (b.phase === "fight") {
          b.mx = b.distance > 1.11 ? Math.cos(b.a.angle) : 0;
          b.my = b.distance > 1.11 ? Math.sin(b.a.angle) : 0;
        }
        b.advance(1 / 120);
        elapsed++;
      }
      assert.equal(b.phase, "end");
      if (b.result === 1) wins++;
      landed += b.b.landed;
    }
    totals.push([wins, landed, Math.round(elapsed / 1440)]);
  }
  console.log(d, "[wins of 12, enemy hits, mean seconds]", totals);
}
