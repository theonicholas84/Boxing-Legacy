import { npcSkills } from "./special.ts";
import { baseFans } from "./accounts.ts";
export const divisions = [
  "Lightweight",
  "Super Lightweight",
  "Welterweight",
  "Super Welterweight",
  "Middleweight",
  "Super Middleweight",
  "Light Heavyweight",
  "Cruiserweight",
  "Heavyweight",
];
export const weights = [61, 63, 66, 69, 72, 76, 79, 90, 103];
export const styles = [
  "Out-boxer",
  "Brawler",
  "Counterpuncher",
  "Boxer-puncher",
];
export const arenas = ["Dockside Gym", "Neon Hall", "Crown Stadium"];
export const rivals = [
  ["Raka Bara", "Boxer-puncher", 35, 42, 35, 30],
  ["Jiro Kaze", "Counterpuncher", 44, 53, 43, 41],
  ["Bruno Cruz", "Brawler", 68, 35, 51, 48],
  ["Luca Vale", "Out-boxer", 54, 60, 71, 75],
  ["Ari Storm", "Boxer-puncher", 72, 78, 72, 60],
  ["Dante King", "Counterpuncher", 83, 81, 80, 82],
] as const;
export const stances = [
  "Orthodox",
  "Southpaw",
  "Orthodox",
  "Southpaw",
  "Orthodox",
  "Southpaw",
];
const first =
  "Raka Jiro Bruno Luca Ari Dante Ezra Mateo Idris Kai Teo Silas Davi Pavel Ryota Joel Amir Rio Finn Ivan Miguel Leon Emil Nico Omar Aki Tyson Kenzo Rafael Enzo Musa Ben Kian Rafi Noah Yuta Ash Zane".split(
    " ",
  );
const last =
  "Bara Kaze Cruz Vale Storm King Arden Reyes Lane Voss Park Malik Tan Ito Ramos Holt Vega Adi Vega Hart Silva Finch Sato Yeo West Karim Musa Grant Moss Rios Yusuf Vidal Roy Patel Blanc Alves Ward Cho".split(
    " ",
  );
const nations =
  "ID JP BR IT ID US GB MX NG KR PH MA TH JP ES GB AR ID PT AU BR CA JP SG US EG GH NZ GB MX ID CL IN IN FR PT US KR".split(
    " ",
  );
export const titles = ["WBA", "WBC", "IBF", "WBO"];
export const personalities=["Ambisius","Loyal","Profesional","Percaya diri","Temperamental","Pragmatis"] as const;
export const personality=(p:{id:number;trait?:number})=>personalities[p.trait??Math.abs(p.id*17)%personalities.length];
export function npcNickname(f:{name:string;ko:number;w:number;style:number;stats:number[];rep:number}) {
  if(f.w<4&&f.rep<65)return "";
  const surname=f.name.split(" ").at(-1)??f.name;
  return f.ko>=4&&f.ko>=f.w*.65?surname+" the Hammer":f.style===0?surname+" the Ghost":f.stats[4]>=80?surname+" the Technician":f.rep>=75?surname+" the Ace":"";
}
export const names = [
  "Strength",
  "Speed",
  "Stamina",
  "Defense",
  "Technique",
  "Recovery",
];
export function look(d = 0, seed = 0) {
  return {
    skin: (seed + Math.floor(seed / 5)) % 4,
    hair: seed % 6,
    glove: (seed * 5 + Math.floor(seed / 4)) % 6,
    shorts: (seed + 1 + Math.floor(seed / 6)) % 6,
    build: (seed + Math.floor(seed / 7)) % 3,
    height: 165 + 3 * d + ((seed * 5) % 14),
    span: 166 + 3 * d + ((seed * 5) % 14) + (seed % 7) - 2,
    div: d,
  };
}
export type Look = ReturnType<typeof look>;
export function npc(div: number, slot: number, generation = 0) {
  const id = 1 + div * 100000 + generation * 100 + slot;
  const seed = slot + div * 23 + generation * 41;
  const num = (slot + generation * 5 + div * 3) % first.length;
  const signature = slot < 6 && !generation;
  const style = signature
    ? styles.indexOf(rivals[slot][1])
    : (slot + div + generation) % 4;
  const rank = signature ? [0, 5, 9, 12, 16, 20][slot] : slot === 20 ? 6 : slot;
  const base = 35 + rank * 2.35 + (seed % 4);
  const stats = Array.from({ length: 6 }, (_, i) =>
    Math.min(
      94,
      Math.round(
        base +
          ((seed * 13 + i * 7) % 11) -
          5 +
          ([1, 0, 3, 4][style] === i ? 6 : 0),
      ),
    ),
  );
  if (signature) stats.splice(0, 4, ...(rivals[slot].slice(2) as number[]));
  const name =
    signature && !div
      ? rivals[slot][0]
      : first[num] + " " + last[(num + div * 5 + generation * 3) % last.length];
  return {
    ...look(div, seed),
    skills: npcSkills(style, seed),
    wallet: 280 + rank * 40,
    endorser: -1,
    renew: 1 + (seed % 13),
    scout: -1,
    fans: baseFans(nations[num]) + rank * rank * 55,
    loyalty: 35 + (seed % 36),
    homeDiv: div,
    adapt: 0,
    condition: 100,
    potential: 70 + ((seed * 17) % 27),
    agency: seed % 5,
    pop: Math.floor(base * 0.6),
    points: 880 + rank * 25,
    blocked: 0,
    winRun: 0,
    bestRun: 0,
    quality: 0,
    readyDay: 0,
    experience: 0,
    careerStatus: "Pro",
    id,
    trait: (seed*17)%personalities.length,
    name,
    stats,
    style,
    stance: signature ? stances[slot] : seed % 3 ? "Orthodox" : "Southpaw",
    age: 20 + ((seed * 7) % 18),
    nation: nations[num],
    tendency: ((seed * 31) % 97) / 97,
    rep: Math.round(base * 0.8),
    w: 0,
    l: 0,
    d: 0,
    ko: 0,
    rating: 880 + rank * 25,
    lastDay: 0,
    history: [] as string[],
    slot,
    generation,
  };
}
export type Fighter = ReturnType<typeof npc>;
export const roster = (d: number) =>
  Array.from({ length: 22 }, (_, s) => npc(d, s));
export function adjusted(
  stats: number[],
  div: number,
  build: number,
  fatigue = 0,
) {
  const offset = (div - 4) * 1.15 + (build - 1) * 2;
  return stats.map((n, i) =>
    Math.min(
      98,
      Math.max(
        18,
        Math.round(
          n +
            [offset, -offset, -offset * 0.38, 0, 0, 0][i] -
            Math.max(0, fatigue - 28) * 0.34,
        ),
      ),
    ),
  );
}
