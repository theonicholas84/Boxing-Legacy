import { Judges } from "./judging.ts";
import { Steps } from "./steps.ts";
import { stride, separate, gap } from "./footwork.ts";
import { rivals, stances } from "./roster.ts";
import { adapt } from "./ai.ts";
import { type Look, look } from "./roster.ts";
export const moves = ["Jab", "Straight", "Hook", "Uppercut"];
// prepare, recovery, damage, cost, reach, impact frame
export const attacks = [
  [0.105, 0.145, 5, 6, 1.125, 3],
  [0.165, 0.2, 9, 10, 1.18, 4],
  [0.255, 0.27, 14, 15, 1.04, 6],
  [0.325, 0.35, 19, 22, 1, 8],
];
export class Boxer {
  steps = new Steps();
  fairTiming = false;
  cornerCare = 0;
  skills: number[] = Array(14).fill(0);
  punches = [0, 0, 0, 0];
  pressure = 0;
  control = 0;
  skill(i: number) {
    return (this.skills[i] || 0) / 100;
  }
  momentum = 0;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  angle = 0;
  gait = 0;
  lead = -1;
  look: Look = look(0, 0);
  style = 3;
  swivel = 0;
  get tech() {
    return this.stats[4] ?? 45;
  }
  get recovery() {
    return this.stats[5] ?? 45;
  }
  uses = 0;
  clinches = 0;
  dodgeLock = 0;
  get hand() {
    return this.move % 2 === 0 ? this.lead : -this.lead;
  }
  get reach() {
    return (
      attacks[this.move][4] * 62 +
      (this.look.span - 166) * 0.16 +
      (this.counter ? 4 : 0)
    );
  }
  stats: number[];
  hp = 100;
  sp = 100;
  staminaDelay = 0;
  dodgeRefund = false;
  get breathRate() {
    return 21 + this.stats[2] * 0.2 + (this.recovery - 45) * 0.09;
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
  headDamage = 0;
  bodyDamage = 0;
  medicalRound = 0;
  get slipping() {
    return (
      (this.state === "left" || this.state === "right") &&
      this.age < 0.385 + this.skill(7) * 0.028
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
    this.momentum = Math.max(
      -1,
      Math.min(
        1,
        (this.vx * Math.cos(this.angle) + this.vy * Math.sin(this.angle)) / 115,
      ),
    );
    this.power =
      (1 + 0.048 * this.momentum) *
      dmg *
      (1 + 0.126 * this.skill(i)) *
      (this.counter ? 1 + 0.093 * this.skill(4) : 1) *
      (this.style === 1 && i >= 2
        ? 1.065
        : this.style === 2 && this.counter
          ? 1.065
          : this.style === 3 && follow
            ? 1.045
            : 1) *
      (0.74 + this.stats[0] * 0.006) *
      (0.65 + 0.35 * Math.min(1, this.sp / 40)) *
      (this.counter ? (this.perfect > 0 ? 1.75 : 1.45) : 1) *
      (body ? 0.79 : 1) *
      (follow ? 1 + this.combo * (0.05 + this.tech * 0.00045) : 1);
    this.perfect = 0;
    this.sp -= cost;
    this.staminaDelay = 0.26;
    this.prep =
      wind * (1.15 - this.stats[1] * 0.003) +
      (ai && !this.fairTiming ? delay : 0) +
      (body ? 0.022 : 0);
    if (follow && (!ai || this.fairTiming)) this.prep *= 0.87;
    this.set(
      "attack",
      this.prep +
        0.09 +
        rec * (1.2 - this.stats[1] * 0.004 - (this.tech - 45) * 0.001),
    );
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
  judges = new Judges();
  seconds = 60;
  entrance = 1.25;
  crowd = 0;
  arena = 0;
  amateur = false;
  rounds = 3;
  style: string;
  pressure = 0.5;
  title = "";
  damageScale = 1;
  readBody = 0;
  seen = 0;
  last = -1;
  repeat = 0;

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
    a.steps.reset(a);
    b.steps.reset(b);
  }
  get clearance() {
    const d = gap(this.a, this.b);
    return (
      53 +
      (6 * Math.abs(this.a.y - this.b.y)) / Math.max(d, 0.01) +
      (this.a.look.build + this.b.look.build) * 0.5
    );
  }
  get inPocket() {
    return gap(this.a, this.b) <= Math.max(57, this.clearance + 3);
  }
  clinch(x = this.a) {
    if (
      this.phase !== "fight" ||
      this.freeze > 0 ||
      this.cooldown > 0 ||
      x.uses >= 2 ||
      x.busy ||
      !this.inPocket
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
      x.rd >= (this.amateur ? 2 : 3) ||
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
            x.stats[2] * 0.028 +
            x.recovery * 0.01 +
            x.skill(9) * 1.14 +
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
    const style = this.style;
    const retreat = this.plan === "out" || b.sp < 16;
    const preferred = retreat
      ? 96
      : style === "Out-boxer"
        ? 65
        : style === "Brawler"
          ? 46
          : style === "Counterpuncher"
            ? 60
            : 55;
    const forward = Math.max(-0.74, Math.min(1, (d - preferred) / 15));
    const side =
      Math.sin(this.clock * 1.65 + this.index) *
      (retreat ? 0.56 : style === "Out-boxer" ? 0.49 : 0.29);
    const dx = Math.cos(b.angle),
      dy = Math.sin(b.angle);
    stride(a, this.mx, this.my, dt);
    stride(b, dx * forward - dy * side, dy * forward + dx * side, dt);
    separate(a, b, this.clearance);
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
  careerRules = false;
  medicalChecks = false;
  patient?: Boxer;
  doctorResult = "";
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
    if (this.phase !== "end")
      for (const f of [this.a, this.b]) f.steps.tick(f, dt * rate);
  }
  queue = -1;
  ttl = 0;
  event: (s: string, target?: Boxer) => void = () => {};
  constructor(stats: number[], i: number, difficulty = 1, stance = "Orthodox") {
    this.difficulty = difficulty;
    this.index = i;
    this.style = rivals[i][1];
    this.a = new Boxer(stats);
    this.b = new Boxer(rivals[i].slice(2) as number[]);
    this.b.style = [
      "Out-boxer",
      "Brawler",
      "Counterpuncher",
      "Boxer-puncher",
    ].indexOf(this.style);
    this.b.look = look(0, i + 1);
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
      Math.abs(across - x.hand * 2) > [16, 16, 25, 19][x.move] + y.look.build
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
      const perfect = y.age <= 0.16 + y.skill(7) * 0.028;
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
    let dmg =
      this.damageScale *
      x.power *
      (1 - y.skill(5) * 0.115) *
      (1.19 - y.stats[3] * 0.004) *
      (guard ? 0.16 : 1);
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
        y.integrity -
          (1 - 0.16 * y.skill(6)) *
            ([19, 28, 40, 52][x.move] + (x.body ? 10 : 0)),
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
      x.punches[x.move]++;
      if (
        x.momentum > 0.1 ||
        x.combo > 0 ||
        Math.hypot(x.x, x.y) < Math.hypot(y.x, y.y) - 16
      )
        x.pressure++;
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
    this.freeze = guard ? 0.018 : x.move >= 2 || x.counter ? 0.053 : 0.028;
    x.points += this.amateur ? (guard ? 0 : 1) : dmg + (guard ? 0 : 2);
    x.damage += Math.min(y.hp, dmg);
    if(!guard) {
      if(x.body)y.bodyDamage+=dmg;
      else y.headDamage+=dmg;
    }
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
    } else if(this.medicalChecks && y.medicalRound!==this.round &&
      !x.body && !guard && y.hp<31 && y.headDamage >= 74 && y.downs>0) {
      y.medicalRound=this.round;
      this.patient=y; this.phase="doctor"; this.clock=0; this.freeze=0;
      for(const p of [this.a,this.b]) {p.set("idle");p.vx=0;p.vy=0;}
      this.queue=-1;
      this.event("Doctor",y);
    }
  }
  ai(dt: number) {
    adapt.call(this, dt);
  }
  finish(method: string, result: number) {
    if (method !== "Decision") this.judges.record(this, false);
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
      const t = Math.min(1, this.clock / (this.entrance * 0.8));
      for (const [p, k] of [
        [a, -1],
        [b, 1],
      ] as const) {
        p.x = k * (48 + 61 * (1 - t) ** 1.6);
        p.y = -k * (22 + 12 * (1 - t));
        p.angle = Math.atan2(-p.y, -p.x);
      }
      if (this.clock >= this.entrance) this.reset(true);
      return;
    }
    if (this.phase === "break") {
      if (this.clock >= 4) {
        this.round++;
        this.time = this.seconds;
        for (let x of [a, b]) {
          x.sp = Math.min(100, x.sp + 31 + x.recovery * 0.15);
          x.hp = Math.min(100, x.hp + 8 + x.recovery * 0.09 + x.cornerCare*3);
          x.rd = 0;
          x.uses = 0;
          this.cooldown = 0;
          x.points = 0;
        }
        this.reset(true);
      }
      return;
    }
    if(this.phase==="doctor") {
      const p=this.patient!;
      if(this.clock>=2.7) {
        if(p.headDamage>=100 && (p.hp<24 || p.downs>=2)){
          this.doctorResult="Doctor stoppage";this.finish("Doctor TKO",p===a?-1:1);
        } else {
          this.doctorResult="Cleared";p.vx=p.vy=0;this.patient=undefined;
          this.phase="fight";this.clock=0;this.think=.45;this.event("Bell");
        }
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
      // Clear space for the count while the downed boxer stays on the canvas.
      if (this.clock < 0.85) {
        const upright = this.fallen === a ? b : a;
        const target = upright.x < this.fallen.x ? -103 : 103;
        upright.x += Math.max(
          -130 * dt,
          Math.min(130 * dt, target - upright.x),
        );
        upright.y += Math.max(
          -82 * dt,
          Math.min(82 * dt, (upright.y < this.fallen.y ? -65 : 65) - upright.y),
        );
        upright.angle = Math.atan2(
          this.fallen.y - upright.y,
          this.fallen.x - upright.x,
        );
        upright.gait += dt * 9;
      }
      const x = this.fallen,
        win = x === a ? -1 : 1;
      if (x.rd >= (this.amateur ? 2 : 3)) {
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
      this.judges.record(this);
      if (this.round === this.rounds)
        this.finish("Decision", this.judges.verdict(this));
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
    const territory = Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y);
    if (Math.abs(territory) > 12 && this.distance < 1.55)
      (territory < 0 ? a : b).control += dt;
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
