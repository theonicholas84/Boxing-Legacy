import { Bout } from "./engine.ts";
import { adjusted, type Fighter, type Look, roster, personality } from "./roster.ts";
export type Entrant = Look & {
  skills?: number[];
  nation?: string;
  w?: number;
  l?: number;
  d?: number;
  rep?: number;
  fans?: number;
  name: string;
  nickname?:string;
  stance: string;
  stats: number[];
  style: number;
};
export type Card = {
  seconds?: number;
  careerRules?: boolean;
  cutman?:number;
  left: Entrant;
  right: Fighter & {nickname?:string};
  arena: number;
  rounds: number;
  difficulty: number;
  fatigue: number;
  opponentFatigue?:number;
  amateur?: boolean;
  effective?: number[][];
  title: string;
};
export function makeBout(card: Card) {
  const { left, right, arena, rounds, difficulty, fatigue, title } = card;
  const skill = Math.min(
    5,
    Math.max(0, Math.floor((right.stats[4] - 35) / 10)),
  );
  const b = new Bout(
    card.effective?.[0] ?? adjusted(left.stats, left.div, left.build, fatigue),
    skill,
    card.careerRules ? 1 : difficulty,
    left.stance,
  );
  b.careerRules = !!card.careerRules;
  b.medicalChecks = true;
  b.a.cornerCare = (card.cutman??0)/100;
  b.a.fairTiming = b.b.fairTiming = b.careerRules;
  // Longer cards reward sustained pressure and winning on points.
  b.seconds = b.time = card.seconds ?? 60;
  b.amateur = !!card.amateur;
  b.damageScale =
    (b.amateur
      ? 0.6
      : rounds === 1
        ? 1
        : rounds <= 3
          ? 0.78
          : rounds <= 6
            ? 0.43
            : rounds <= 8
              ? 0.31
              : rounds <= 10
                ? 0.26
                : 0.21) *
    (60 / b.seconds) ** 0.64;
  b.a.skills = left.skills ?? b.a.skills;
  b.b.skills = right.skills ?? b.b.skills;
  const fame = Math.max(left.rep ?? 0, right.rep ?? 0) / 100;
  b.crowd = Math.min(
    1,
    fame * 0.25 +
      ((left.fans ?? 0) + (right.fans ?? 0)) / 150000 +
      (title.length ? 0.4 : 0),
  );
  b.entrance = title ? 4.8 : 2.65 + fame * 1.3;
  b.rounds = rounds;
  b.arena = arena;
  b.title = title;
  b.style = ["Out-boxer", "Brawler", "Counterpuncher", "Boxer-puncher"][
    right.style
  ];
  b.pressure = Math.min(1,Math.max(0,right.tendency+(card.careerRules?({Ambisius:0.12,Loyal:0,Profesional:-0.04,"Percaya diri":0.09,Temperamental:0.18,Pragmatis:-0.1}[personality(right)]):0)));
  b.b.lead = right.stance === "Southpaw" ? 1 : -1;
  b.b.stats =
    card.effective?.[1] ?? adjusted(right.stats, right.div, right.build);
  b.a.style = left.style;
  b.b.style = right.style;
  b.a.look = left;
  b.b.look = right;
  b.a.steps.reset(b.a);
  b.b.steps.reset(b.b);
  b.a.sp = Math.max(55, 100 - fatigue * 0.52);
  b.a.hp = Math.max(78, 100 - Math.max(0, fatigue - 50) * 0.4);
  const otherFatigue=card.opponentFatigue??0;
  if(card.careerRules){b.b.sp=Math.max(55,100-otherFatigue*0.52);b.b.hp=Math.max(78,100-Math.max(0,otherFatigue-50)*0.4);}
  return b;
}
export class Quick {
  div = 0;
  left = 0;
  right = 1;
  arena = 1;
  rounds = 3;
  difficulty = 1;
  stance = "";
  get card(): Card {
    const list = roster(this.div),
      left = list[this.left];
    return {
      left: { ...left, stance: this.stance || left.stance },
      right: list[this.right],
      arena: this.arena,
      rounds: this.rounds,
      difficulty: this.difficulty,
      fatigue: 0,
      title: "",
    };
  }
  change(k: string, n: number) {
    switch (k) {
      case "div":
        this.div = n;
        this.stance = "";
        break;
      case "left":
        this.left = n;
        this.stance = "";
        if (this.right === n) this.right = (n + 1) % 22;
        break;
      case "right":
        this.right = n;
        if (this.left === n) {
          this.left = (n + 1) % 22;
          this.stance = "";
        }
        break;
      case "arena":
        this.arena = n;
        break;
      case "rounds":
        this.rounds = n;
        break;
      case "difficulty":
        this.difficulty = n;
        break;
    }
  }
}
