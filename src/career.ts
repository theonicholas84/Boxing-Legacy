export const rivals = [
  ["Raka Bara", "Aggressive", 35, 42, 35, 30],
  ["Jiro Kaze", "Counterpuncher", 44, 53, 43, 41],
  ["Bruno Cruz", "Brawler", 68, 35, 51, 48],
  ["Luca Vale", "Defensive", 54, 60, 71, 75],
  ["Ari Storm", "Aggressive", 72, 78, 72, 60],
  ["Dante King", "Counterpuncher", 83, 81, 80, 82],
] as const;
export function fresh(name = "Rookie", glove = 0, shorts = 1) {
  return {
    version: 1,
    stance: "Orthodox",
    name,
    glove,
    shorts,
    stats: [45, 45, 45, 45],
    energy: 100,
    day: 1,
    hour: 8,
    w: 0,
    l: 0,
    d: 0,
    ko: 0,
    xp: 0,
    cash: 0,
    level: 0,
  };
}
export type Career = ReturnType<typeof fresh>;
export function train(c: Career, i: number) {
  if (c.energy < 25 || c.stats[i] >= 95 || c.hour >= 20) return false;
  c.stats[i] = Math.min(
    95,
    c.stats[i] + (c.stats[i] < 60 ? 4 : c.stats[i] < 80 ? 2 : 1),
  );
  c.energy -= 25;
  c.hour += 3;
  return true;
}
export function rest(c: Career) {
  c.day++;
  c.energy = 100;
  c.hour = 8;
}
export function award(c: Career, i: number, result: number, method: string) {
  if (result === 1) {
    c.w++;
    if (method.endsWith("KO")) c.ko++;
    if (c.level === i) c.level++;
  } else if (result === -1) c.l++;
  else c.d++;
  c.xp += (result === 1 ? 100 : 35) + i * 10;
  c.cash += (result === 1 ? 200 : 60) * (i + 1);
  rest(c);
}
export const key = "legacy.career";
export function load(s: Storage): Career | null {
  try {
    let v = JSON.parse(s.getItem(key) || "null");
    return v?.version === 1 && v.stats?.length === 4
      ? { ...v, stance: v.stance === "Southpaw" ? "Southpaw" : "Orthodox" }
      : null;
  } catch {
    return null;
  }
}

export const stances = [
  "Orthodox",
  "Southpaw",
  "Orthodox",
  "Southpaw",
  "Orthodox",
  "Southpaw",
];
