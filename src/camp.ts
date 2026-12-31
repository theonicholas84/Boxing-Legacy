import type { Career, Deal } from "./career.ts";
import { natural, limit } from "./physical.ts";
import { weights } from "./roster.ts";
import { transferBelt, report } from "./universe.ts";
export const programs = ["Seimbang", "Fokus bobot", "Utamakan energi"];
export const target = (c: Career) => weights[c.div] - 0.2;
export const distance = (c: Career) =>
  Math.round((c.scale - weights[c.div]) * 10) / 10;
export const excess = (c: Career) => Math.max(0, distance(c), -distance(c) - 2);
export function weighDay(c: Career) {
  const t = c.contract;
  if (c.checked) return;
  const active = t && c.day <= t.date;
  const goal =
    active || !c.pro
      ? target(c)
      : limit(natural(c) + 0.9, weights[c.div] - 4.5, weights[c.div] + 3.5);
  const v = active
    ? [0.109, 0.2, 0.03][c.plan] *
      (0.7 + c.stats[2] / 145) *
      (c.energy < 40 ? 0.7 : 1)
    : 0.045;
  const delta = limit(goal - c.scale, -v, v);
  c.scale = Math.round((c.scale + delta) * 1000) / 1000;
  if (active && Math.abs(delta) > 0.07)
    c.strain = limit(c.strain + (c.plan === 1 ? 1.8 : 0.32), 0, 46);
  else c.strain = Math.max(0, c.strain - 0.7);
}
export function setPlan(c: Career, i: number) {
  if (!c.contract || c.retired || c.day >= c.contract.date || i < 0 || i > 2)
    return false;
  c.plan = i;
  return true;
}
export const fatigue = (c: Career) =>
  limit(100 - c.energy + Math.round(c.strain));
export function weigh(c: Career, choice = "pass") {
  const t = c.contract;
  if (!t || t.date > c.day || c.checked) return false;
  const over = excess(c);
  if (over > 0) {
    if (choice === "retry" && over <= 1) {
      c.strain += Math.round(over * 15) + 6;
      c.scale = target(c);
    } else if (choice === "catch" && over <= 2.5) {
      c.penalty = Math.round(t.purse * 0.23);
      for (const i of t.belts)
        if (c.world[c.div].belts[i].owner === 0)
          transferBelt(c, c.div, i, -1, "Gagal timbang");
      t.belts = [];
      t.regional = false;
      t.kind = "Non-gelar";
      t.mandatory = false;
      c.rep = limit(c.rep - 3);
      c.strain += 15;
    } else if (choice === "cancel") {
      if (!c.pro && c.bracket) {
        c.bracket.finished = true;
        c.bracket.medal = "Mundur";
        c.tourney = 0;
      }
      if(c.plus){const archive=c.plus.contracts.find(x=>x.status==="Aktif");if(archive)archive.status="Dibatalkan";}
      c.contract = null;
      c.rep = limit(c.rep - 5);
      c.readyDay = c.day + 21;
      c.pop = limit(c.pop - 3);
      c.energy = Math.max(0, c.energy - 12);
      c.history.unshift("H" + c.day + " • Laga dibatalkan • bobot meleset");
      report(c, c.name + " batal naik ring • gagal timbang");
      c.dialogs = c.dialogs.filter((x) => x.kind !== "Face-off");
      c.note = "Kontrak batal • REP −5";
      return true;
    } else return false;
  }
  c.checked = true;
  return true;
}
export const travel = (c: Career, t: Deal) =>
  c.pro
    ? (t.belts.length ? 220 : t.regional ? 118 : 42) +
      Math.floor(t.purse * 0.034)
    : 0;
