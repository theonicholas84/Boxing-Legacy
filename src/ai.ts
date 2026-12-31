import type { Bout } from "./engine.ts";
// Estimate the fight from visible accumulated statistics, not private scorecards.
export function scorePressure(bout: Bout) {
  const {a, b} = bout;
  const estimate = (p: typeof a) => p.damage + p.landed * 1.4 + p.counters * 0.65 - p.downs * 16;
  const deficit = estimate(a) - estimate(b);
  const progress = ((bout.round - 1) + 1 - bout.time / bout.seconds) / Math.max(1, bout.rounds);
  return Math.max(-0.35, Math.min(0.35, deficit / 115)) * (0.25 + 0.75 * progress);
}
export function adapt(this: Bout, dt: number) {
  let { a, b } = this;
  this.think -= dt;
  // Sample attacks once their contact frame has been visible. No raw input access.
  if (a.state === "attack" && a.age >= a.prep && a.thrown !== this.seen) {
    this.seen = a.thrown;
    this.repeat =
      this.last === a.move
        ? Math.min(5, this.repeat + 1)
        : Math.max(0, this.repeat - 2);
    this.last = a.move;
    this.readBody = this.readBody * 0.74 + (a.body ? 0.26 : 0);
  }
  const trained = this.repeat >= 2 || this.readBody > 0.62;
  const skill = Math.min(5, Math.max(0, (b.stats[4] ?? b.stats[0]) - 35) / 10);

  // Career decisions depend on technique/experience (via effective stats), and
  // visible fight context. The player's Quick Fight setting cannot affect this.
  const difficulty = this.careerRules ? 1 : this.difficulty;
  const tactical = this.careerRules ? scorePressure(this) : 0;
  const urgency = Math.max(0, Math.min(1, this.pressure + tactical));
  // React only to visible wind-up. Never inspect the input buffer.
  if (b.busy) return;
  const threat =
    a.state === "attack" &&
    a.age < a.prep &&
    a.age >= [0.19, 0.137, 0.11][difficulty] - (trained ? 0.016 : 0);
  if (
    this.think > 0 &&
    (!threat ||
      b.state === "guard" ||
      difficulty === 0 ||
      (skill < 1.6 && !trained))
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
  let style = this.style,
    r = Math.random(),
    error =
      Math.random() <
      0.38 -
        skill * 0.047 -
        (trained ? 0.09 : 0) +
        (1 - difficulty) * 0.13;
  let exposed = a.state === "attack" && a.age > a.prep;
  this.think = 0.3 + (1 - difficulty) * 0.075 - 0.019 * skill + r * 0.14;
  if (b.state === "guard") b.set("idle");
  if (this.careerRules && tactical < -0.19 && b.sp < 48 && r < 0.58) {
    this.plan = "out";
    return;
  }
  if (b.sp < 15 || (b.sp < 28 && style === "Out-boxer")) {
    this.plan = "out";
    return;
  }
  // Time a reply after the slip has had time to register, using the same counter window.
  if (b.window > 0 && this.distance <= 1.16 && !error && b.sp >= 10) {
    if (
      b.act(1, true, this.readBody > 0.63, 0.12 + (2 - difficulty) * 0.046)
    ) {
      this.think = b.end + 0.14;
      this.plan = "press";
      this.step++;
      return;
    }
  }
  if (!error && trained && exposed && r < 0.45 && a.age > a.prep + 0.065) {
    this.plan = "out";
    b.act(r < 0.22 ? 6 : 4 + (this.step % 2));
    this.think = 0.33;
    return;
  }
  if (
    !error &&
    a.state === "attack" &&
    threat &&
    r <
      (style === "Out-boxer"
        ? 0.96
        : style === "Counterpuncher"
          ? 0.84
          : trained
            ? 0.75
            : 0.49)
  ) {
    this.plan = "cover";
    b.act(r < (difficulty === 2 ? 0.44 : 0.24) ? 4 + (this.step % 2) : 6);
    this.think = 0.42;
    return;
  }
  if (
    (style === "Counterpuncher" && !exposed && r < 0.46 - tactical * 0.6) ||
    (style === "Out-boxer" && !exposed && r < 0.58 - tactical * 0.6)
  ) {
    this.plan = "out";
    if (r > 0.18) b.act(6);
    return;
  }
  this.plan = "press";
  let pattern =
    style === "Boxer-puncher"
      ? a.sp < 30
        ? [2, 1, 3, 0]
        : [0, 1, 2, 0]
      : style === "Brawler"
        ? [2, 1, 3, 2]
        : style === "Out-boxer"
          ? [0, 0, 1, 0]
          : [1, 2, 0, 3];
  let move = pattern[this.step % 4];
  if (this.distance > 1 && move >= 2) move = 1;
  if (trained && exposed) move = 0;
  if (b.window > 0) move = 1;
  else if (difficulty === 2 && skill >= 2 && exposed && !error) move = 1;
  if (!b.window && error && r < 0.5) return;
  if (a.sp < 15 && this.distance < 1) move = 2;
  if (
    b.act(
      move,
      true,
      this.step % 4 === 2 ||
        (urgency > 0.75 && this.step % 3 === 0) ||
        a.state === "guard",
      [0.34, 0.22, 0.17][difficulty] - (b.window > 0 ? 0.07 : 0),
    )
  ) {
    this.step++;
    this.think =
      b.end +
      (style === "Boxer-puncher" ? 0.055 : 0.145) +
      r * 0.27 -
      skill * 0.029 +
      (0.5 - urgency) * 0.14 +
      (1 - difficulty) * 0.22;
  }
}
