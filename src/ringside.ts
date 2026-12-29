import { Boxer, Bout } from "./engine";
import { clamp, gap } from "./footwork";
import type { Career } from "./career";
type Point = [number, number];
const PI = Math.PI,
  round = Math.round,
  cos = Math.cos,
  sin = Math.sin;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
const ink = "#100e21",
  white = "#fff3d9",
  gold = "#ffbe39";
const kits = [
  "#7e1434 #ed2e43 #ff8960",
  "#192e86 #2164e9 #66d6ff",
  "#075065 #08a996 #98ffc8",
  "#ab4119 #ff9d15 #fff485",
  "#39215b #8553bb #c7a2ff",
  "#777995 #eee6d6 #ffffff",
].map((x) => x.split(" "));
const skins = [
  "#6f2a38 #ba5338 #e98a50 #ffc683",
  "#8d3640 #d56442 #fa9c64 #ffdb99",
  "#572031 #963833 #c4613f #f59c57",
  "#39162b #682830 #ac4938 #da7642",
].map((x) => x.split(" "));
const stature = (p: Boxer) => 1.12 + p.y * 0.0012;
const screen = (p: Boxer): Point => [240 + p.x, 193 + 0.6 * p.y];
export class Ringside {
  ctx: CanvasRenderingContext2D;
  source: HTMLImageElement;
  grounds: HTMLCanvasElement[] = [];
  burst = 0;
  point: Point = [0, 0];
  clock = 0;
  constructor(ctx: CanvasRenderingContext2D, env: HTMLImageElement) {
    this.ctx = ctx;
    this.source = env;
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < 3; i++) {
      let layer = document.createElement("canvas");
      layer.width = 480;
      layer.height = 270;
      this.ctx = layer.getContext("2d")!;
      this.ctx.imageSmoothingEnabled = false;
      this.background(i);
      this.grounds.push(layer);
    }
    this.ctx = ctx;
  }
  box(k: string, x: number, y: number, w: number, h: number) {
    this.ctx.fillStyle = k;
    this.ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  oval(k: string, x: number, y: number, w: number, h: number) {
    this.ctx.fillStyle = k;
    x = round(x);
    y = round(y);
    h = Math.max(1, round(h));
    for (let i = -h; i <= h; i++) {
      let n = round(w * Math.sqrt(1 - (i / (h + 0.35)) ** 2));
      this.ctx.fillRect(x - n, y + i, n * 2 + 1, 1);
    }
  }
  line(k: string, a: Point, b: Point, w: number) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(round(a[0]), round(a[1]));
    c.lineTo(round(b[0]), round(b[1]));
    c.strokeStyle = k;
    c.lineWidth = w;
    c.lineCap = "round";
    c.stroke();
  }
  background(i: number) {
    const c = this.ctx;
    this.box(ink, 0, 0, 480, 270);
    c.drawImage(this.source, i * 480, 0, 480, 142, 0, 0, 480, 120);
    c.drawImage(this.source, i * 480 + 245, 88, 65, 54, 324, 74, 65, 46);
    const poly = (k: string, ...ps: Point[]) => {
      c.fillStyle = k;
      c.beginPath();
      ps.forEach((p) => c.lineTo(...p));
      c.fill();
    };
    poly("#293458", [95, 116], [385, 116], [438, 270], [42, 270]);
    poly("#505f93", [100, 117], [380, 117], [431, 270], [49, 270]);
    poly("#798ec1", [107, 121], [373, 121], [421, 270], [59, 270]);
    poly("#8da2d2", [130, 128], [350, 128], [391, 258], [89, 258]);
    for (const side of [-1, 1]) {
      const x = 240 + side * 143;
      for (const [j, k] of ["#fb3750", "#f6ecd8", "#3375fa"].entries()) {
        let y = 75 + j * 17;
        this.box(ink, 96, y, 288, 5);
        this.box(k, 96, y, 288, 3);
        this.line(ink, [x, y], [240 + side * 202, 248 + j * 18], 5);
        this.line(k, [x, y], [240 + side * 202, 248 + j * 18], 3);
      }
      this.box(ink, x - 7, 65, 15, 58);
      this.box(side < 0 ? "#c72e41" : "#2b59cf", x - 5, 67, 11, 54);
      this.box(white, x - 4, 68, 2, 50);
      this.line("#d0e3f7", [240 + side * 124, 124], [240 + side * 165, 264], 2);
      this.box("#aebfe3", 120, 124, 240, 2);
    }
    this.oval("#788fc2", 240, 190, 72, 36);
    this.oval("#9fafe0", 240, 190, 68, 33);
    this.oval("#8095c9", 240, 190, 65, 30);
    c.save();
    c.translate(240, 190);
    c.transform(1, 0, -0.25, 0.58, 0, 0);
    c.font = "bold 36px sans-serif";
    c.textAlign = "center";
    c.fillStyle = "#a6b9e7";
    c.fillText("B L", 0, 12);
    c.restore();
    for (let j = 0; j < 2; j++) {
      let grad = c.createLinearGradient(j ? 480 : 0, 0, j ? 370 : 110, 0);
      grad.addColorStop(0, "#100e22ef");
      grad.addColorStop(1, "#100e2200");
      c.fillStyle = grad;
      c.fillRect(j ? 370 : 0, 0, 110, 270);
    }
  }
  impact(p: Boxer) {
    this.burst = 110;
    this.point = [
      240 + p.x + cos(p.angle) * 8,
      193 + p.y * 0.6 - (p.lowHit ? 58 : 87) * stature(p) + sin(p.angle) * 5,
    ];
  }
  referee(b: Bout) {
    let t = b.phase === "clinch" ? smooth(b.clock / 0.99) : 0;
    const x = mix(
        241 + sin(this.clock * 0.76) * 54,
        240 + (b.a.x + b.b.x) / 2,
        t,
      ),
      y = mix(126, 193 + 0.28 * (b.a.y + b.b.y) - 10, t);
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.scale(1.18 + t * 0.36, 1.18 + t * 0.36);
    this.ctx.translate(-x, -y);
    this.oval("#354570", x, y, 15, 4);
    for (const s of [-1, 1]) {
      this.line(ink, [x + s * 4, y - 21], [x + s * 9, y], 6);
      const count =
        b.phase === "down" && s === 1 ? 22 + sin((b.clock * PI) / 0.3) * 12 : 0;
      this.line(
        "#a5c8ec",
        [x + s * 6, y - 35],
        [x + s * (13 + 13 * t), y - 19 - 18 * t - count],
        6,
      );
      this.oval(
        "#97503a",
        x + s * (13 + 13 * t),
        y - 17 - 18 * t - count,
        3,
        4,
      );
    }
    this.box("#d6edff", x - 9, y - 38, 18, 20);
    this.box("#7498cc", x - 8, y - 25, 16, 6);
    this.box(ink, x - 3, y - 36, 6, 3);
    this.oval(ink, x, y - 45, 8, 9);
    this.box("#d37c51", x - 6, y - 48, 12, 10);
    this.box(ink, x - 4, y - 45, 2, 2);
    this.box(ink, x + 2, y - 45, 2, 2);
    this.box(ink, x - 3, y - 41, 6, 1);
    this.ctx.restore();
  }
  fighter(b: Bout, p: Boxer, id: number, h: Career) {
    const opponent = p === b.a ? b.b : b.a;
    const [X, Y] = screen(p),
      a = p.angle,
      dx = cos(a),
      dy = sin(a);
    const [shade, dark, skin, light] = skins[[0, 1, 2, 3, 1, 2, 3][id]];
    const [gd, g, gl] = kits[id ? [0, 1, 2, 3, 4, 5, 0][id] : h.glove];
    const [td, tr, tl] = kits[id ? [0, 0, 4, 2, 5, 3, 3][id] : h.shorts];
    const live = b.phase === "fight" || b.freeze > 0;
    const win = b.phase === "end" && (p === b.a ? b.result > 0 : b.result < 0);
    const down =
      p === b.fallen &&
      (b.phase === "down" || (b.phase === "end" && b.method !== "Decision"));
    const fall = down
      ? b.standing < 0
        ? smooth(b.clock / 0.57)
        : 1 - smooth((b.clock - b.standing) / 0.7)
      : 0;
    const clinch =
      b.phase === "clinch"
        ? smooth(b.clock / 0.3) * (1 - smooth((b.clock - 1) / 0.55))
        : 0;
    const strike = live && p.state === "attack";
    const progress = strike ? p.age / p.prep : 0;
    const extend = strike
      ? p.age < p.prep
        ? smooth((progress - 0.23) / 0.77)
        : 1 - smooth((p.age - p.prep - 0.025) / 0.19)
      : 0;
    const wind = strike ? sin(PI * Math.min(1, progress * 1.55)) : 0;
    const guard = live && p.state === "guard" ? smooth(p.age / 0.07) : 0;
    const slip =
      live && (p.state === "left" || p.state === "right")
        ? sin(PI * Math.min(1, p.age / 0.42)) * (p.state === "left" ? -1 : 1)
        : 0;
    const fatigue = p.tired ? 1 : 0;
    const steps = live ? Math.min(1, Math.hypot(p.vx, p.vy) / 96) : 0;
    const bob =
      sin(this.clock * (p.tired ? 9 : 5) + id) * (1 + fatigue * 1.6) +
      steps * Math.abs(sin(p.gait)) * 3;
    const recoil = live ? sin((PI * p.recoil) / 0.175) : 0;
    const tilt = slip * 13 + recoil * p.direction * (p.lowHit ? 4 : 9);
    const sink =
      65 * fall +
      Math.abs(slip) * 10 +
      fatigue * 4 +
      bob +
      recoil * (p.lowHit ? 9 : -3) +
      wind * 4 +
      extend * (p.body ? 6 : 0);
    const lean =
      2 +
      extend * 9 +
      clinch * 7 -
      4 * wind -
      recoil * (p.lowHit ? -3 : 6) -
      fall * 14;
    const twist = extend * p.hand * 7 - wind * p.hand * 3;
    const pos = (f: number, s: number, z: number): Point => [
      X + dx * f - dy * s,
      Y + (dy * f + dx * s) * 0.6 - z * stature(p),
    ];
    const limb = (A: Point, B: Point, w: number, k = skin, d = dark) => {
      this.line(ink, A, B, w + 3);
      this.line(d, A, B, w + 1);
      this.line(k, [A[0] - 1, A[1] - 1], [B[0] - 1, B[1] - 1], w - 3);
    };
    const hip = pos(0, tilt * 0.25, 44 - sink * 0.56);
    const neck = pos(lean, tilt, 72 - sink);
    const head = pos(
      lean + 4 - recoil * 3,
      tilt + recoil * p.direction * 4,
      87 - sink - 11 * fall,
    );
    const sides = dx > 0 ? [-1, 1] : [1, -1];
    this.oval("#465888", X, Y, 28 + fall * 12, 7);
    this.oval("#283962", X, Y, 19, 4);
    if (fall > 0.88) {
      const fx = clamp(X, 121, 359);
      this.oval(ink, fx, Y - 5, 44, 10);
      this.oval(dark, fx, Y - 7, 32, 8);
      this.oval(skin, fx + 7, Y - 10, 14, 4);
      this.box(tr, fx - 22, Y - 14, 17, 14);
      this.box(white, fx - 8, Y - 14, 4, 13);
      this.oval(ink, fx + 29, Y - 8, 11, 10);
      this.oval(gd, fx + 15, Y - 2, 9, 7);
      this.oval(g, fx + 14, Y - 4, 7, 4);
      return;
    }
    for (const s of sides) {
      const lead = s === p.lead,
        phase = sin(p.gait) * s;
      const foot = pos(
        (lead ? 13 : -13) + extend * (lead ? 5 : 3),
        s * 12,
        Math.max(0, phase) * 5 * steps,
      );
      foot[0] += p.vx * 0.063 * phase;
      foot[1] += p.vy * 0.042 * phase;
      const knee = pos(
        (lead ? 15 : -6) + 4 + extend * 4,
        s * 11,
        22 - sink * 0.23 + Math.max(0, phase) * 3,
      );
      limb(foot, knee, 10);
      limb(knee, hip, 15, tr, td);
      this.line(
        tl,
        [hip[0] + s * 6, hip[1]],
        [knee[0] + s * 5, knee[1] - 2],
        2,
      );
      this.line(white, [foot[0], foot[1] - 2], [foot[0], foot[1] - 10], 9);
      this.line(ink, foot, [foot[0] + dx * 9, foot[1] + dy * 5], 11);
      this.line(
        td,
        [foot[0], foot[1] - 2],
        [foot[0] + dx * 9, foot[1] + dy * 5 - 2],
        7,
      );
      this.box(tl, foot[0] - 3, foot[1] - 5, 6, 2);
    }
    this.box(ink, hip[0] - 16, hip[1] - 10, 33, 18);
    this.box(td, hip[0] - 15, hip[1] - 8, 31, 14);
    this.box(tr, hip[0] - 14, hip[1] - 6, 23, 12);
    this.box(white, hip[0] - 15, hip[1] - 8, 31, 5);
    this.box(td, hip[0] - 5, hip[1] - 8, 11, 4);
    const arm = (s: number) => {
      const lead = s === p.lead,
        punch = s === p.hand ? extend : 0,
        load = s === p.hand ? wind : 0;
      const shoulder = pos(
        lean + (lead ? 5 : -4) + twist * s,
        tilt + s * 14,
        69 - sink,
      );
      const reach = Math.min(p.reach, gap(b.a, b.b)) - 10;
      let forward = mix(
        lean + (lead ? 20 : 13) + guard * 4 - load * 5,
        reach,
        punch,
      );
      let offset = mix(tilt + s * (15 - guard * 4), s * 2, punch);
      let height = mix(
        76 +
          (lead ? -2 : 1) -
          sink +
          guard * 8 -
          fatigue * 9 -
          load * (p.move === 3 ? 18 : 5),
        ((p.body ? 57 : 86) * stature(opponent)) / stature(p),
        punch,
      );
      if (p.state === "broken" || (b.phase === "end" && !win)) {
        forward = 8;
        offset = s * 22;
        height = 43 - sink * 0.5;
      }
      if (fall > 0) {
        offset += s * fall * 16;
        height -= fall * 10;
      }
      if (win) {
        height = 103 + sin(this.clock * 8 + s) * 5;
        offset = s * 24;
        forward = 6;
      }
      if (clinch) {
        forward = mix(forward, 34, clinch);
        offset = mix(offset, s * 16, clinch);
        height = mix(height, 72, clinch);
      }
      const glove = pos(forward, offset, height);
      if (strike && p.move === 2 && p.hand === s)
        offset += s * 12 * sin(PI * punch);
      if (strike && p.move === 3 && p.hand === s)
        height -= 16 * sin(PI * punch);
      const elbow = pos(
        mix(lean + 8, reach * 0.55, punch),
        tilt + s * (19 + (p.move === 2 ? 12 : 0) * (load + punch)),
        mix(
          53 - sink,
          win ? 88 : p.body ? 55 : p.move === 3 ? 63 : 76,
          win ? 1 : punch,
        ),
      );
      limb(shoulder, elbow, 13);
      this.oval(skin, ...shoulder, 7, 7);
      this.box(light, shoulder[0] - 4, shoulder[1] - 5, 6, 2);
      limb(elbow, glove, 10);
      this.line(
        white,
        glove,
        [mix(glove[0], elbow[0], 0.47), mix(glove[1], elbow[1], 0.47)],
        10,
      );
      this.oval(ink, ...glove, 10, 10);
      this.oval(gd, ...glove, 9, 9);
      this.oval(g, glove[0] - 1, glove[1] - 2, 8, 6);
      this.box(gl, glove[0] - 5, glove[1] - 6, 7, 2);
      this.box(white, glove[0] - 5, glove[1] - 5, 3, 1);
      this.oval(gd, glove[0] - s * 6, glove[1] + 4, 4, 4);
    };
    // An arm pointing upstage must disappear behind the trunk and head.
    const far = (s: number) => dy * 1.12 + s * dx < 0;
    for (const s of sides) if (far(s)) arm(s);
    const waist: Point = [hip[0], hip[1] - 10];
    limb(waist, neck, 23);
    this.oval(ink, ...neck, 17, 11);
    this.oval(dark, ...neck, 16, 10);
    this.oval(skin, neck[0] - 2, neck[1] - 2, 13, 8);
    this.box(td, hip[0] - 15, hip[1] - 2, 31, 10);
    this.box(tr, hip[0] - 14, hip[1] - 2, 23, 8);
    this.box(white, hip[0] - 14, hip[1] - 5, 29, 4);
    this.box(td, hip[0] - 4, hip[1] - 5, 8, 4);
    this.box(tl, hip[0] - 13, hip[1], 3, 6);
    this.line(shade, [neck[0], neck[1] + 2], [waist[0], waist[1] - 2], 2);
    for (const s of sides) {
      this.line(
        light,
        [neck[0] + s * 4, neck[1] - 5],
        [neck[0] + s * 12, neck[1] - 3],
        2,
      );
      this.line(
        dark,
        [neck[0] + s * 2, neck[1] + 8],
        [neck[0] + s * 10, neck[1] + (dy < 0 ? 2 : 6)],
        2,
      );
    }
    const [hx, hy] = head;
    this.oval(ink, hx, hy, 12, 14);
    this.oval(dark, hx, hy, 10, 12);
    const hair = id === 4 ? "#833221" : ink;
    if (dy > -0.68) {
      this.oval(skin, hx + dx * 3, hy + 1, 8, 10);
      for (const side of [-1, 1]) {
        if (side * dx < -0.55) continue;
        const eye = hx + dx * 6 + side * 4;

        if (p.hp < 62) this.box("#92304a", eye - 3, hy + 3, 5, 2);
      }
      this.box(light, hx + dx * 9 - 1, hy + 3, 3, 2);
      if (id === 2 || id === 6) this.oval(ink, hx + dx * 4, hy + 8, 7, 4);
      this.box(shade, hx + dx * 6 - 3, hy + 7, 7, fatigue ? 4 : 2);
      this.box(white, hx + dx * 6 - 2, hy + 7, 5, 1);
    }
    if (id !== 3 || dy < -0.68) {
      this.oval(id === 3 ? dark : hair, hx - dx * 2, hy - 9, 11, 6);
      this.oval(
        id === 3 ? skin : hair,
        hx - dx * 7,
        hy - 3,
        dy < -0.68 ? 11 : 5,
        dy < -0.68 ? 11 : 6,
      );
      if (id !== 3) {
        this.box(id === 4 ? gold : "#433951", hx - 7, hy - 11, 9, 2);
        this.box("#594b63", hx - 9, hy - 9, 5, 2);
      }
      if (id >= 5) this.box(id === 5 ? gl : gold, hx - 11, hy - 5, 22, 3);
    }
    if (dy > -0.68) {
      for (const side of [-1, 1]) {
        if (side * dx < -0.55) continue;
        const ex = hx + dx * 6 + side * 3.5;
        this.box(ink, ex - 3, hy - 2, 6, 2);
        this.box(white, ex - 2, hy, 4, 2);
        this.box(ink, ex - 1 + dx, hy, 2, 2);
        this.box(ink, ex - 3 + side * 2, hy - 3, 4, 1);
      }
      this.box(light, hx + dx * 10 - 1, hy + 2, 3, 2);
    }
    if (p.tired)
      for (let n = 0; n < 3; n++)
        this.box(
          "#acfaff",
          hx + (n % 2 ? 13 : -13),
          hy + ((this.clock * 24 + n * 6) % 18),
          2,
          3,
        );
    for (const s of sides) if (!far(s)) arm(s);
  }
  draw(b: Bout, h: Career, dt: number) {
    const c = this.ctx;
    if (!b.freeze) this.clock += dt * 0.001 * (b.slow ? 0.62 : 1);
    c.drawImage(this.grounds[Math.floor(this.clock * 5) % 3], 0, 0);
    if (b.phase !== "clinch") this.referee(b);
    const order = b.a.y < b.b.y ? [b.a, b.b] : [b.b, b.a];
    for (const p of order) this.fighter(b, p, p === b.a ? 0 : b.index + 1, h);
    if (b.phase === "clinch") this.referee(b);
    if (this.burst > 0) {
      this.burst -= dt;
      for (let i = 0; i < 10; i++) {
        let angle = i * 2.4,
          r = 22 - this.burst * 0.12;
        this.box(
          i % 2 ? gold : white,
          this.point[0] + cos(angle) * r,
          this.point[1] + sin(angle) * r,
          3,
          2,
        );
      }
    }
    if (b.slow) {
      c.strokeStyle = "#64efff";
      c.lineWidth = 4;
      c.strokeRect(0, 0, 480, 270);
    }
  }
}
