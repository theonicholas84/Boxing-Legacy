import { stride, separate, gap } from "./footwork.ts";
import { rivals, stances } from "./career.ts";
export const moves = ["Jab", "Straight", "Hook", "Uppercut"];
// prepare, recovery, damage, cost, reach, impact frame
export const attacks = [
  [0.105, 0.145, 5, 6, 1.125, 3],
  [0.165, 0.2, 9, 10, 1.18, 4],
  [0.255, 0.27, 14, 15, 1.04, 6],
  [0.325, 0.35, 19, 22, 1, 8],
];
export class Boxer {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  angle = 0;
  gait = 0;
  lead = -1;
  uses = 0;
  clinches = 0;
  dodgeLock = 0;
  get hand() {
    return this.move % 2 === 0 ? this.lead : -this.lead;
  }
  get reach() {
    return attacks[this.move][4] * 62 + (this.counter ? 4 : 0);
  }
  stats: number[];
  hp = 100;
  sp = 100;
  staminaDelay = 0;
  dodgeRefund = false;
  get breathRate() {
    return 21 + this.stats[2] * 0.2;
  }
  state = "idle";
  age = 0;
  prep = 0;
  end = 0;
  move = 0;
  power = 0;
  window = 0;
  counter = false;
  body = false;
  integrity = 100;
  guardDelay = 0;
  perfect = 0;
  combo = 0;
  chainTime = 0;
  best = 0;
  lastPunch = -1;
  lowHit = false;
  direction = 1;
  recoil = 0;
  breaks = 0;
  perfects = 0;
  bodyHits = 0;
  get slipping() {
    return (
      (this.state === "left" || this.state === "right") && this.age < 0.385
    );
  }
  get tired() {
    return this.sp < 29 || this.hp < 26;
  }
  get extension() {
    if (this.state !== "attack") return 0;
    let t = this.age - this.prep;
    return Math.max(0, Math.min(1, (t + 0.115) / 0.115, (0.2 - t) / 0.115));
  }
  clearChain() {
    this.combo = 0;
    this.chainTime = 0;
    this.lastPunch = -1;
  }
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
        if (this.age < this.prep - 0.063) return [2, 34, 5, 7][this.move];
        if (this.age < this.prep) return 22 + this.move;
        if (this.age < this.prep + 0.09)
          return this.body ? 18 + this.move : attacks[this.move][5];
        return this.age < this.prep + 0.155 ? 22 + this.move : 9;
      case "left":
      case "right":
        return this.age < 0.045 || this.age > 0.32
          ? this.state === "left"
            ? 26
            : 27
          : this.state === "left"
            ? 11
            : 12;
      case "guard":
        return this.age >= 0.025 ? 10 : 9;
      case "broken":
        return 35;
      case "hit":
        return this.lowHit
          ? this.direction > 0
            ? 29
            : 30
          : this.direction > 0
            ? 13
            : 28;
    }
    return (
      (this.tired ? 31 : 0) + (Math.floor(this.age * (this.tired ? 5 : 3)) % 2)
    );
  }
  act(i: number, ai = false, body = false, delay = 0.24) {
    const follow =
      i < 4 && this.combo > 0 && this.combo < 4 && i !== this.lastPunch;
    const cancel =
      this.state === "attack" &&
      this.age >= this.prep + (this.move < 2 ? 0.085 : 0.14) &&
      (i >= 4 || follow);
    const reply = this.slipping && this.window > 0 && i < 4 && this.age >= 0.1;
    if (this.busy && !cancel && !reply) return false;
    if (i === 6) {
      if (this.sp < 2) return false;
      if (this.state !== "guard") this.set("guard");
      return true;
    }
    if (i >= 4) {
      if (this.sp < 3 || this.dodgeLock > 0) return false;
      this.dodgeLock = 0.56;
      this.sp -= 3;
      this.dodgeRefund = true;
      this.staminaDelay = 0.18;
      this.set(i === 4 ? "left" : "right", 0.42);
      return true;
    }
    let [wind, rec, dmg, cost] = attacks[i];
    if (this.sp < cost) return false;
    this.body = body;
    this.move = i;
    this.counter = this.window > 0;
    this.window = 0;
    this.thrown++;
    this.power =
      dmg *
      (0.74 + this.stats[0] * 0.006) *
      (0.65 + 0.35 * Math.min(1, this.sp / 40)) *
      (this.counter ? (this.perfect > 0 ? 1.75 : 1.45) : 1) *
      (body ? 0.79 : 1) *
      (follow ? 1 + this.combo * 0.07 : 1);
    this.perfect = 0;
    this.sp -= cost;
    this.staminaDelay = 0.26;
    this.prep =
      wind * (1.15 - this.stats[1] * 0.003) +
      (ai ? delay : 0) +
      (body ? 0.022 : 0);
    if (follow && !ai) this.prep *= 0.87;
    this.set("attack", this.prep + 0.09 + rec * (1.2 - this.stats[1] * 0.004));
    return true;
  }
  tick(dt: number) {
    this.age += dt;
    this.dodgeLock -= dt;
    this.staminaDelay = Math.max(0, this.staminaDelay - dt);
    this.recoil = Math.max(0, this.recoil - dt);
    this.perfect = Math.max(0, this.perfect - dt);
    this.chainTime -= dt;
    if (this.chainTime <= 0 && this.combo) this.clearChain();
    this.guardDelay -= dt;
    if (this.guardDelay <= 0 && this.state !== "guard")
      this.integrity = Math.min(100, this.integrity + dt * 31);
    if (this.state === "broken" && this.age >= this.end) this.integrity = 47;
    this.window = Math.max(0, this.window - dt);
    if (this.age >= this.end) this.set("idle");
    // Breath regeneration also works during late recovery, but not during
    // wind-up/impact or repeated actions. Holding guard is safe at rest;
    // blocked punches still consume stamina and guard integrity.
    if (!this.staminaDelay) {
      const recover =
        this.state === "idle"
          ? 1
          : this.state === "guard"
            ? 0.22
            : this.state === "attack" && this.age > this.prep + 0.11
              ? 0.32
              : this.slipping && this.age > 0.22
                ? 0.22
                : 0;
      this.sp = Math.min(
        100,
        Math.max(0, this.sp + dt * this.breathRate * recover),
      );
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
  mx = 0;
  my = 0;
  cooldown = 0;
  recovery = 0;
  nextTap = 0;
  standing = -1;
  vigor = 0;
  get distance() {
    return gap(this.a, this.b) / 62;
  }
  position(wide = false) {
    const { a, b } = this;
    a.x = wide ? -48 : -28;
    a.y = wide ? 22 : 9;
    b.x = -a.x;
    b.y = -a.y;
    a.vx = a.vy = b.vx = b.vy = 0;
    separate(a, b);
  }
  clinch(x = this.a) {
    if (
      this.phase !== "fight" ||
      this.freeze > 0 ||
      this.cooldown > 0 ||
      x.uses >= 2 ||
      x.busy ||
      gap(this.a, this.b) > 57
    )
      return false;
    this.phase = "clinch";
    this.clock = 0;
    this.cooldown = 11;
    x.uses++;
    x.clinches++;
    this.queue = -1;
    for (const p of [this.a, this.b]) {
      p.set("idle");
      p.clearChain();
      p.window = 0;
      p.vx = p.vy = 0;
    }
    this.event("Clinch");
    return true;
  }
  getUp(x = this.a) {
    if (
      this.phase !== "down" ||
      this.fallen !== x ||
      x.rd >= 3 ||
      this.clock < this.nextTap ||
      this.standing >= 0 ||
      this.clock >= 6
    )
      return false;
    this.nextTap = this.clock + 0.14;
    this.recovery = Math.min(
      100,
      this.recovery +
        Math.max(
          2.2,
          5 +
            x.stats[2] * 0.038 +
            x.sp * 0.018 +
            this.vigor * 0.04 -
            1.25 * (x.downs - 1) -
            0.6 * (x.rd - 1),
        ),
    );
    if (this.recovery >= 100) this.standing = this.clock;
    return true;
  }
  walk(dt: number) {
    const { a, b } = this,
      d = gap(a, b);
    const style = rivals[this.index][1];
    const retreat = this.plan === "out" || b.sp < 16;
    const preferred = retreat
      ? 96
      : style === "Defensive"
        ? 61
        : style === "Brawler"
          ? 46
          : 53;
    const forward = Math.max(-0.74, Math.min(1, (d - preferred) / 15));
    const side =
      Math.sin(this.clock * 1.65 + this.index) * (retreat ? 0.56 : 0.34);
    const dx = Math.cos(b.angle),
      dy = Math.sin(b.angle);
    stride(a, this.mx, this.my, dt);
    stride(b, dx * forward - dy * side, dy * forward + dx * side, dt);
    separate(a, b, 49 + Math.abs(Math.sin(a.angle)) * 5);
  }
  think = 0.6;
  plan = "press";
  readAttack = -1;
  step = 0;
  fallen!: Boxer;

  method = "";
  result = 0;
  guard = false;
  body = false;
  queuedBody = false;
  difficulty = 1;
  freeze = 0;
  slow = 0;
  advance(dt: number) {
    if (this.freeze > 0) {
      this.freeze = Math.max(0, this.freeze - dt);
      return;
    }
    const rate = this.slow > 0 ? 0.62 : 1;
    this.slow = Math.max(0, this.slow - dt);
    this.tick(dt * rate);
  }
  queue = -1;
  ttl = 0;
  event: (s: string, target?: Boxer) => void = () => {};
  constructor(stats: number[], i: number, difficulty = 1, stance = "Orthodox") {
    this.difficulty = difficulty;
    this.index = i;
    this.a = new Boxer(stats);
    this.b = new Boxer(rivals[i].slice(2) as number[]);
    this.a.lead = stance === "Southpaw" ? 1 : -1;
    this.b.lead = stances[i] === "Southpaw" ? 1 : -1;
    this.position();
  }
  input(i: number) {
    if (this.phase !== "fight") return;
    if (this.freeze > 0 || !this.a.act(i, false, this.body)) {
      if (this.queue >= 4 && i < 4 && !this.a.window) return;
      this.queue = i;
      this.queuedBody = this.body;
      this.ttl = i >= 4 ? 0.4 : 0.35;
    } else this.queue = -1;
  }
  impact(x: Boxer, y: Boxer) {
    const dx = y.x - x.x,
      dy = y.y - x.y;
    const forward = dx * Math.cos(x.angle) + dy * Math.sin(x.angle);
    const across = dy * Math.cos(x.angle) - dx * Math.sin(x.angle);
    if (
      gap(x, y) > x.reach ||
      forward < 0 ||
      Math.abs(across - x.hand * 2) > [17, 17, 26, 20][x.move]
    ) {
      x.clearChain();
      this.event("Miss", x);
      return;
    }
    if (y.slipping) {
      x.clearChain();
      if (y.dodgeRefund) {
        y.sp = Math.min(100, y.sp + 3);
        y.dodgeRefund = false;
      }
      const perfect = y.age <= 0.16;
      y.window = perfect ? 0.85 : 0.64;
      y.dodged++;
      if (perfect) {
        y.perfect = 0.85;
        y.perfects++;
        if (y === this.a) this.slow = 0.18;
      }
      this.event(perfect ? "Perfect" : "Dodge", y);
      return;
    }
    const guard = y.frame === 10;
    let dmg = x.power * (1.19 - y.stats[3] * 0.004) * (guard ? 0.16 : 1);
    y.lowHit = x.body;
    y.direction = -x.hand;
    y.recoil = 0.175;
    if (guard) {
      x.clearChain();
      y.blocks++;
      y.sp = Math.max(0, y.sp - [3, 5, 7, 10][x.move]);
      y.staminaDelay = Math.max(y.staminaDelay, 0.28);
      y.integrity = Math.max(
        0,
        y.integrity - ([19, 28, 40, 52][x.move] + (x.body ? 10 : 0)),
      );
      y.guardDelay = 0.75;
      if (!y.integrity || !y.sp) {
        y.integrity = 0;
        y.set("broken", 0.86);
        x.breaks++;
      }
    } else {
      y.clearChain();
      x.landed++;
      x.combo = x.lastPunch === x.move || x.combo === 4 ? 1 : x.combo + 1;
      x.lastPunch = x.move;
      x.chainTime = 0.91;
      x.best = Math.max(x.best, x.combo);
      if (x.body) {
        y.sp = Math.max(0, y.sp - [5, 8, 12, 16][x.move]);
        y.staminaDelay = Math.max(y.staminaDelay, 0.3);
        x.bodyHits++;
      }
      if (x.counter) x.counters++;
      if (
        y.state !== "broken" &&
        (y.state !== "attack" ||
          x.counter ||
          y.age > y.prep + 0.115 ||
          x.move >= 2)
      )
        y.set("hit", x.body ? 0.19 : 0.155);
    }
    this.freeze = guard ? 0.015 : x.move >= 2 || x.counter ? 0.045 : 0.025;
    x.points += dmg + (guard ? 0 : 2);
    x.damage += Math.min(y.hp, dmg);
    this.vigor = y.hp;
    y.hp = Math.max(0, y.hp - dmg);
    this.event(
      guard
        ? y.state === "broken"
          ? "Break"
          : "Block"
        : x.counter
          ? "Counter"
          : "Hit",
      y,
    );
    if (!y.hp) {
      y.downs++;
      y.rd++;
      this.phase = "down";
      this.fallen = y;
      this.clock = 0;
      this.recovery = 0;
      this.nextTap = 0.45;
      this.standing = -1;
      this.slow = 0;
      this.event("Down", y);
    }
  }
  ai(dt: number) {
    let { a, b, index: i } = this;
    this.think -= dt;
    // React only to visible wind-up. Never inspect the input buffer.
    if (b.busy) return;
    const threat =
      a.state === "attack" &&
      a.age < a.prep &&
      a.age >= [0.19, 0.145, 0.105][this.difficulty];
    if (
      this.think > 0 &&
      (!threat || b.state === "guard" || this.difficulty === 0 || i < 2)
    )
      return;
    if (threat && this.readAttack === a.thrown && this.think > 0) return;
    if (threat) this.readAttack = a.thrown;
    if ((b.sp < 20 || b.hp < 22) && Math.random() < 0.65 && this.clinch(b))
      return;
    if (this.distance > 1.17) {
      if (b.state === "guard") b.set("idle");
      this.think = 0.08;
      this.plan = b.sp < 24 ? "out" : "press";
      return;
    }
    let style = rivals[i][1],
      r = Math.random(),
      error = Math.random() < 0.39 - i * 0.04 + (1 - this.difficulty) * 0.13;
    let exposed = a.state === "attack" && a.age > a.prep;
    this.think = 0.3 + (1 - this.difficulty) * 0.075 - 0.019 * i + r * 0.14;
    if (b.state === "guard") b.set("idle");
    if (b.sp < 15 || (b.sp < 28 && style === "Defensive")) {
      this.plan = "out";
      return;
    }
    if (
      !error &&
      a.state === "attack" &&
      threat &&
      r <
        (style === "Defensive"
          ? 0.96
          : style === "Counterpuncher"
            ? 0.84
            : 0.42)
    ) {
      this.plan = "cover";
      b.act(
        r < (this.difficulty === 2 ? 0.44 : 0.24) ? 4 + (this.step % 2) : 6,
      );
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
    if (this.distance > 1 && move >= 2) move = 1;
    if (b.window > 0) move = 1;
    else if (this.difficulty === 2 && i >= 2 && exposed && !error) move = 1;
    if (!b.window && error && r < 0.5) return;
    if (a.sp < 15 && this.distance < 1) move = 2;
    if (
      b.act(
        move,
        true,
        this.step % 4 === 2 || a.state === "guard",
        [0.34, 0.25, 0.165][this.difficulty] - (b.window > 0 ? 0.07 : 0),
      )
    ) {
      this.step++;
      this.think =
        b.end +
        (style === "Aggressive" ? 0.07 : 0.19) +
        r * 0.27 -
        i * 0.036 +
        (1 - this.difficulty) * 0.22;
    }
  }
  finish(method: string, result: number) {
    this.method = method;
    this.result = result;
    this.phase = "end";
    this.clock = 0;
    this.event("End");
  }
  reset(wide = false) {
    this.position(wide);
    for (let x of [this.a, this.b]) {
      x.set("idle");
      x.window = 0;
      x.clearChain();
      x.perfect = 0;
      x.integrity = 100;
      x.recoil = 0;
      x.dodgeLock = 0;
      x.staminaDelay = 0;
    }
    this.queue = -1;
    this.slow = this.freeze = 0;
    this.think = 0.55;
    this.phase = "fight";
    this.clock = 0;
    this.event("Bell");
  }
  tick(dt: number) {
    this.clock += dt;
    let { a, b } = this;
    if (this.phase === "intro") {
      if (this.clock >= 1.25) this.reset(true);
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
          x.uses = 0;
          this.cooldown = 0;
          x.points = 0;
        }
        this.reset(true);
      }
      return;
    }
    if (this.phase === "clinch") {
      const d = gap(a, b);
      if (this.clock < 0.35 && d > 36) {
        const u = Math.min((d - 36) / 2, dt * 35);
        a.x += Math.cos(a.angle) * u;
        a.y += Math.sin(a.angle) * u;
        b.x += Math.cos(b.angle) * u;
        b.y += Math.sin(b.angle) * u;
      }
      separate(
        a,
        b,
        this.clock < 1 ? 36 : 36 + Math.min(1, (this.clock - 1) / 0.65) * 51,
      );
      if (this.clock >= 1.7) {
        for (const x of [a, b]) x.sp = Math.min(100, x.sp + 14);
        this.phase = "fight";
        this.clock = 0.4;
        this.think = 0.38;
      }
      return;
    }
    if (this.phase === "down") {
      const x = this.fallen,
        win = x === a ? -1 : 1;
      if (x.rd >= 3) {
        if (this.clock >= 1.15) this.finish("TKO", win);
        return;
      }
      if (x === b && this.getUp(b))
        this.nextTap =
          this.clock + 0.255 - 0.0007 * x.stats[2] + 0.015 * (x.downs - 1);
      if (this.standing >= 0) {
        if (this.clock - this.standing >= 0.72) {
          x.hp = Math.max(23, 49 - 5 * x.downs);
          x.sp = Math.min(62, 34 + x.stats[2] * 0.24);
          this.reset(true);
        }
      } else if (this.clock >= 6) this.finish("KO", win);
      return;
    }
    this.cooldown = Math.max(0, this.cooldown - dt);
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
    if (!this.guard && a.state === "guard") a.set("idle");
    if (
      this.queue >= 0 &&
      ((this.ttl -= dt) <= 0 || a.act(this.queue, false, this.queuedBody))
    )
      this.queue = -1;
    if (this.guard && this.queue === -1) a.act(6);
    this.ai(dt);
    if (this.phase !== "fight") return;
    this.walk(dt);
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
