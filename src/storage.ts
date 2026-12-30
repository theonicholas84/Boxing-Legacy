import { fresh, type Career } from "./career.ts";
import { assign } from "./ranking.ts";
export const key = "legacy.career";
export function load(s: Storage): Career | null {
  try {
    const v = JSON.parse(s.getItem(key) || "null", (_, v) =>
      typeof v === "string" ? v.replace(/[<>]/g, "") : v,
    );
    if (v?.version === 2 && v.world?.length === 9 && v.stats?.length === 6)
      return v;
    if (v?.version !== 1 || v.stats?.length !== 4) return null;
    const c = fresh(v.name, v.glove, v.shorts);
    c.stance = v.stance === "Southpaw" ? "Southpaw" : "Orthodox";
    c.stats = [...v.stats, 45, 45];
    c.cash = c.opening = v.cash;
    c.day = c.lastDay = v.day;
    c.energy = v.energy;
    c.xp = v.xp;
    c.w = v.w;
    c.d = v.d;
    c.l = v.l;
    c.ko = v.ko;
    c.pro = !!(c.w + c.d + c.l || v.level);
    c.rating = 870 + v.level * 80;
    c.rep = Math.min(100, v.level * 12);
    if (v.level >= 5) c.regional.push(0);
    if (v.level === 6) {
      assign(c.world[0].belts[0], 0, c.day);
      c.collection.push("Lightweight · WBA");
    }
    c.history.push("Migrasi V0.3 · " + c.w + "-" + c.l + "-" + c.d);
    return c;
  } catch {
    return null;
  }
}
export function persist(s: Storage, c: Career) {
  s.setItem(key, JSON.stringify(c));
}
