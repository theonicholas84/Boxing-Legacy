import { rivals } from "./career.ts";
export const moves = ["Jab", "Straight", "Hook", "Uppercut"];
// prepare, recovery, damage, cost, reach, impact frame
const attacks = [
  [0.115, 0.19, 5, 10, 1.2, 3],
  [0.185, 0.27, 9, 16, 1.19, 4],
  [0.285, 0.34, 14, 22, 1.04, 6],
  [0.365, 0.43, 19, 29, 1, 8],
];
export class Boxer {
  stats: number[];
  hp = 100;
  sp = 100;
  state = "idle";
  age = 0;
  prep = 0;
  end = 0;
  move = 0;
  power = 0;
  window = 0;
  counter = false;
  thrown = 0;
  landed = 0;
  blocks = 0;
  dodged = 0;
  counters = 0;
  downs = 0;
  rd = 0;
  points = 0;
  score = 0;
  damage = 0;
  constructor(stats: number[]) {
    this.stats = stats;
  }
  set(state: string, end = Infinity) {
    this.state = state;
    this.age = 0;
    this.end = end;
  }
  get busy() {
    return this.state !== "idle" && this.state !== "guard";
  }
  get frame() {
    switch (this.state) {
      case "attack":
        return this.age < this.prep
          ? [2, 2, 5, 7][this.move]
          : this.age < this.prep + 0.12
            ? attacks[this.move][5]
            : 9;
      case "left":
      case "right":
        return this.age > 0.035 && this.age < 0.32
          ? this.state === "left"
            ? 11
            : 12
          : 1;
      case "guard":
        return this.age >= 0.045 ? 10 : 1;
      case "hit":
        return 13;
    }
    return Math.floor(this.age * 4) % 2;
  }
  act(i: number, ai = false) {
    if (this.busy) return false;
    if (i === 6) {
      if (this.sp < 4) return false;
      if (this.state !== "guard") this.set("guard");
      return true;
    }
    if (i >= 4) {
      if (this.sp < 13) return false;
      this.sp -= 13;
      this.set(i === 4 ? "left" : "right", 0.415);
      return true;
    }
    let [wind, rec, dmg, cost] = attacks[i];
    if (this.sp < cost) return false;
    this.move = i;
    this.counter = this.window > 0;
    this.window = 0;
    this.thrown++;
    this.power =
      dmg *
      (0.74 + this.stats[0] * 0.006) *
      (this.sp < 32 ? 0.62 : 1) *
      (this.counter ? 1.65 : 1);
    this.sp -= cost;
    this.prep = wind * (1.15 - this.stats[1] * 0.003) + (ai ? 0.19 : 0);
    this.set("attack", this.prep + 0.09 + rec * (1.2 - this.stats[1] * 0.004));
    return true;
  }
  tick(dt: number) {
    this.age += dt;
    this.window = Math.max(0, this.window - dt);
    if (this.age >= this.end) this.set("idle");
    if (this.state === "idle")
      this.sp = Math.min(100, this.sp + dt * (19 + this.stats[2] * 0.19));
    if (this.state === "guard") {
      this.sp -= dt * 6;
      if (this.sp <= 0) {
        this.sp = 0;
        this.set("hit", 0.45);
      }
    }
  }
}
export class Bout {
  a: Boxer;
  b: Boxer;
  index: number;
  phase = "intro";
  round = 1;
  time = 60;
  clock = 0;
  distance = 0.94;
  think = 0.6;
  plan = "press";
  step = 0;
  fallen!: Boxer;
  rise = 0;
  method = "";
  result = 0;
  guard = false;
  queue = -1;
  ttl = 0;
  event: (s: string, target?: Boxer) => void = () => {};
  constructor(stats: number[], i: number) {
    this.index = i;
    this.a = new Boxer(stats);
    this.b = new Boxer(rivals[i].slice(2) as number[]);
  }
  input(i: number) {
    if (this.phase !== "fight") return;
    if (!this.a.act(i)) {
      this.queue = i;
      this.ttl = 0.135;
    } else this.queue = -1;
  }
  impact(x: Boxer, y: Boxer) {
    if (y.frame === 11 || y.frame === 12) {
      y.window = 0.65;
      y.dodged++;
      this.event("Dodge", y);
      return;
    }
    if (this.distance > attacks[x.move][4] && !x.counter) {
      this.event("Miss", x);
      return;
    }
    let guard = y.frame === 10;
    let dmg = x.power * (1.19 - y.stats[3] * 0.004) * (guard ? 0.16 : 1);
    if (guard) {
      y.blocks++;
      y.sp = Math.max(0, y.sp - 9);
      if (!y.sp) y.set("hit", 0.45);
    } else {
      x.landed++;
      if (x.counter) x.counters++;
      if (
        y.state !== "attack" ||
        x.counter ||
        y.age > y.prep + 0.115 ||
        x.move >= 2
      )
        y.set("hit", 0.155);
    }
    x.points += dmg + (guard ? 0 : 2);
    x.damage += Math.min(y.hp, dmg);
    y.hp = Math.max(0, y.hp - dmg);
    this.event(guard ? "Block" : x.counter ? "Counter" : "Hit", y);
    if (!y.hp) {
      y.downs++;
      y.rd++;
      this.phase = "down";
      this.fallen = y;
      this.clock = 0;
      this.rise = 3 + y.downs * 2 + (y.sp < 24 ? 2 : 0) + (x.counter ? 1 : 0);
      this.event("Down", y);
    }
  }
  ai(dt: number) {
    let { a, b, index: i } = this;
    this.think -= dt;
    if (this.think > 0 || b.busy) return;
    let style = rivals[i][1],
      r = Math.random(),
      error = Math.random() < 0.34 - i * 0.043;
    let exposed = a.state === "attack" && a.age > a.prep;
    this.think = 0.31 - 0.024 * i + r * 0.18;
    if (b.state === "guard") b.set("idle");
    if (b.sp < 20 || (b.sp < 37 && style === "Defensive")) {
      this.plan = "out";
      return;
    }
    if (
      !error &&
      a.state === "attack" &&
      a.age < a.prep &&
      r <
        (style === "Defensive"
          ? 0.96
          : style === "Counterpuncher"
            ? 0.84
            : 0.42)
    ) {
      this.plan = "cover";
      b.act(r < 0.24 ? 4 + (this.step % 2) : 6);
      this.think = 0.42;
      return;
    }
    if (
      (style === "Counterpuncher" && !exposed && r < 0.46) ||
      (style === "Defensive" && !exposed && r < 0.58)
    ) {
      this.plan = "out";
      if (r > 0.18) b.act(6);
      return;
    }
    this.plan = "press";
    let pattern =
      style === "Aggressive"
        ? [0, 0, 1, 2]
        : style === "Brawler"
          ? [2, 1, 3, 2]
          : style === "Defensive"
            ? [0, 1, 0, 2]
            : [1, 2, 0, 3];
    let move = pattern[this.step % 4];
    if (this.distance > 1 && move >= 2) return;
    if (error && r < 0.5) return;
    if (a.sp < 15 && this.distance < 1) move = 2;
    if (b.act(move, true)) {
      this.step++;
      this.think =
        b.end + (style === "Aggressive" ? 0.11 : 0.28) + r * 0.42 - i * 0.04;
    }
  }
  finish(method: string, result: number) {
    this.method = method;
    this.result = result;
    this.phase = "end";
    this.clock = 0;
    this.event("End");
  }
  reset() {
    for (let x of [this.a, this.b]) {
      x.set("idle");
      x.window = 0;
    }
    this.queue = -1;
    this.think = 0.55;
    this.phase = "fight";
    this.clock = 0;
    this.event("Bell");
  }
  tick(dt: number) {
    this.clock += dt;
    let { a, b } = this;
    if (this.phase === "intro") {
      if (this.clock >= 1.25) this.reset();
      return;
    }
    if (this.phase === "break") {
      if (this.clock >= 4) {
        this.round++;
        this.time = 60;
        for (let x of [a, b]) {
          x.sp = Math.min(100, x.sp + 38);
          x.hp = Math.min(100, x.hp + 12);
          x.rd = 0;
          x.points = 0;
        }
        this.reset();
      }
      return;
    }
    if (this.phase === "down") {
      let y = this.fallen,
        win = y === a ? -1 : 1;
      if (y.rd >= 3 && this.clock > 1.1) this.finish("TKO", win);
      else if (this.clock >= 6) this.finish("KO", win);
      else if (this.clock >= this.rise * 0.6) {
        y.hp = 48 - y.downs * 5;
        y.sp = 52;
        this.reset();
      }
      return;
    }
    if (this.phase !== "fight") return;
    this.time = Math.max(0, this.time - dt);
    if (!this.time) {
      for (let [x, y] of [
        [a, b],
        [b, a],
      ])
        x.score += Math.max(6, 10 - Number(x.points < y.points) - x.rd);
      if (this.round === 3)
        this.finish("Decision", Math.sign(a.score - b.score));
      else {
        this.phase = "break";
        this.clock = 0;
        this.event("Bell");
      }
      return;
    }
    if (this.guard) a.act(6);
    else if (a.state === "guard") a.set("idle");
    if (this.queue >= 0 && ((this.ttl -= dt) <= 0 || a.act(this.queue)))
      this.queue = -1;
    this.ai(dt);
    this.distance = Math.max(
      0.91,
      Math.min(1.14, this.distance + dt * (this.plan === "out" ? 0.44 : -0.56)),
    );
    for (let [x, y] of [
      [a, b],
      [b, a],
    ]) {
      let old = x.age;
      x.tick(dt);
      if (x.state === "attack" && old < x.prep && x.age >= x.prep)
        this.impact(x, y);
      if (this.phase !== "fight") return;
    }
  }
}
