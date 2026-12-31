import { fresh, type Career } from "./career.ts";
import { setTeams } from "./competition.ts";
import { npc } from "./roster.ts";
import { startBook } from "./universe.ts";
export const key = "legacy.career";
export function load(s: Storage): Career | null {
  try {
    const v = JSON.parse(s.getItem(key) || "null", (_, v) =>
      typeof v === "string" ? v.replace(/[<>]/g, "") : v,
    );
    if (v?.version === 3 && v.world?.length === 9 && v.stats?.length === 6)
      return v;
    if (![1, 2].includes(v?.version)) return null;
    if (v.version === 2 && (v.world?.length !== 9 || v.stats?.length !== 6))
      return null;
    const c = fresh(v.name, v.glove, v.shorts, v.div ?? 0);
    if (v.version === 1) {
      if (v.stats?.length !== 4) return null;
      c.stance = v.stance === "Southpaw" ? "Southpaw" : "Orthodox";
      c.stats = [...v.stats, 45, 45];
      c.cash = c.opening = v.cash;
      c.day = v.day;
      c.energy = v.energy;
      c.xp = v.xp;
      c.w = v.w;
      c.l = v.l;
      c.d = v.d;
      c.ko = v.ko;
      c.pro = !!(c.w + c.l + c.d || v.level);
      c.rating = 870 + v.level * 80;
      c.rep = Math.min(100, v.level * 12);
      if (v.level >= 5) c.regional.push(0);
      if (v.level === 6) {
        Object.assign(c.world[0].belts[0], { owner: 0, due: c.day + 182 });
        c.collection.push("Lightweight · WBA");
      }
    } else {
      const extra = c.amateurs.slice(v.amateurs.length);
      Object.assign(c, v);
      c.amateurs = c.amateurs
        .map((f, i) => ({
          ...npc(c.div, i, 7),
          ...f,
          slot: i,
          generation: 0,
          points: f.rating,
          agency: -1,
          careerStatus: "Amatir",
        }))
        .concat(extra);
      setTeams(c);
      for (const [d, g] of c.world.entries())
        g.pool = g.pool.map((p) => ({
          ...npc(d, p.slot, p.generation),
          ...p,
          points: p.rating,
          homeDiv: d,
        }));
      if (!c.pro && (c.contract || c.tourney)) {
        const foe = c.contract?.foe ?? c.amateurs[3 + (c.cycle % 3)].id;
        c.bracket = {
          level: 0,
          start: (c.contract?.date ?? c.day + 3) - 5 * c.tourney,
          round: c.tourney,
          entrants: c.tourney
            ? [0, foe]
            : [
                0,
                foe,
                ...c.amateurs
                  .filter((p) => p.id !== foe)
                  .slice(0, 2)
                  .map((f) => f.id),
              ],
          lines: [],
          finished: false,
          medal: "",
        };
      }
    }
    c.version = 3;
    c.mail = [];
    c.historyBook = [];
    startBook(c);
    c.turned = c.pro ? Math.max(1, c.day - c.w * 56) : 0;
    c.lastIdle = c.day;
    c.lastDay = v.lastDay ?? c.day;
    c.homeDiv = c.div;
    c.classWins = c.w;
    c.regionalNow = c.regional.includes(c.div);
    c.amPoints = c.am.w * 22;
    c.rankWins = Math.min(2, Math.floor(c.w / 3));
    c.points = c.rating;
    c.pop = c.rep;
    c.champSince = c.day;
    c.history.unshift(
      "H" +
        c.day +
        " · Migrasi V0." +
        (v.version === 1 ? "3" : "4") +
        " • " +
        c.w +
        "-" +
        c.l +
        "-" +
        c.d,
    );
    return c;
  } catch {
    return null;
  }
}
export function persist(s: Storage, c: Career) {
  s.setItem(key, JSON.stringify(c));
}
