import { posePunch } from "./poses";
import { Boxer, Bout } from "./engine";
import { clamp, gap } from "./footwork";
import { arenas } from "./roster";
type Point = [number, number];
const tipAngle = (toe:number, s:number, rear:number) => toe - s * rear * 0.11;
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
const stature = (p: Boxer) =>
  1.045 + p.y * 0.0009 + (p.look.height - 165) * 0.0024;
const screen = (p: Boxer): Point => [240 + p.x, 193 + 0.6 * p.y];
export class Ringside {
  ctx: CanvasRenderingContext2D;
  source: HTMLImageElement;
  grounds: HTMLCanvasElement[] = [];
  burst = 0;
  point: Point = [0, 0];
  clock = 0;
  reaction = 0;
  refX = 240;
  refPhase = 0;
  refDt = 1 / 60;
  refY = 123;
  arena = -1;
  sparks = Array.from({ length: 12 }, (_, n) => ({
    x: cos(n * 2.4),
    y: sin(n * 2.4),
    life: 0,
  }));

  constructor(ctx: CanvasRenderingContext2D, env: HTMLImageElement) {
    this.ctx = ctx;
    this.source = env;
    ctx.imageSmoothingEnabled = false;
    this.setArena(1);
  }
  setArena(n: number) {
    if (this.arena === n) return;
    const ctx = this.ctx;
    this.arena = n;
    for (let i = 0; i < 3; i++) {
      let layer = this.grounds[i] ?? document.createElement("canvas");
      layer.width = 480;
      layer.height = 270;
      this.ctx = layer.getContext("2d")!;
      this.ctx.imageSmoothingEnabled = false;
      this.background(i);
      this.grounds[i] = layer;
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
    if (this.arena === 0) {
      this.box("#281e32", 0, 0, 480, 77);
      for (let x = 0; x < 480; x += 48) {
        this.box("#753a3c", x, 33, 46, 39);
        this.box("#fa8955", x + 4, 36, 37, 32);
        for (let j = 0; j < 4; j++)
          this.box("#943d3d", x + 5 + j * 9, 55 + ((x + j * 5) % 9), 8, 14);
        this.box(ink, x + 21, 36, 3, 32);
      }
    } else if (this.arena === 2) {
      for (let j = 0; j < 8; j++) {
        let x = 55 + j * 54;
        for (let d = 0; d < 5; d++)
          this.box(d === i ? white : gold, x + d * 6, 47, 5, 6);
        this.box("#fff2c524", x, 53, 30, 20);
      }
    } else {
      for (let j = 0; j < 8; j++)
        this.line("#ff66ef", [10 + j * 66, 44], [28 + j * 66, 62], 3);
    }
    const poly = (k: string, ...ps: Point[]) => {
      c.fillStyle = k;
      c.beginPath();
      ps.forEach((p) => c.lineTo(...p));
      c.fill();
    };
    poly("#293458", [95, 116], [385, 116], [438, 270], [42, 270]);
    poly("#505f93", [100, 117], [380, 117], [431, 270], [49, 270]);
    poly("#798ec1", [107, 121], [373, 121], [421, 270], [59, 270]);
    poly(
      ["#c48d75", "#8799d2", "#70abae"][this.arena],
      [130, 128],
      [350, 128],
      [391, 258],
      [89, 258],
    );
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
    c.globalAlpha = 0.6;
    this.oval("#788fc2", 240, 190, 72, 36);
    this.oval("#9fafe0", 240, 190, 68, 33);
    this.oval("#8095c9", 240, 190, 65, 30);
    c.save();
    c.translate(240, 190);
    c.transform(1, 0, -0.25, 0.58, 0, 0);
    c.font = "bold 36px sans-serif";
    c.textAlign = "center";
    c.fillStyle = "#a6b9e7";
    c.fillText("B L", 0, 9);
    c.fillStyle = white;
    c.font = "bold 10px sans-serif";
    c.fillText(arenas[this.arena].toUpperCase(), 0, 26);

    c.restore();
    c.globalAlpha = 1;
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
    for (const s of this.sparks) s.life = 110;
    this.point = [
      240 + p.x + cos(p.angle) * 8,
      193 + p.y * 0.6 - (p.lowHit ? 58 : 87) * stature(p) + sin(p.angle) * 5,
    ];
  }
  referee(b: Bout) {
    let t =
      b.phase === "clinch"
        ? smooth(b.clock / 0.99) * (1 - smooth((b.clock - 1.36) / 0.34))
        : 0;
    const center = 240 + (b.a.x + b.b.x) / 2;
    const nearSide = this.refX < 240 ? -1 : 1;
    let goal = clamp(
      center + nearSide * 66 + sin(this.clock * 0.9) * 28,
      126,
      354,
    );
    if (b.phase === "down")
      goal = clamp(240 + b.fallen.x + (b.fallen.x > 0 ? -60 : 60), 130, 350);
    for (const q of [b.a, b.b]) {
      if (Math.abs(goal - (240 + q.x)) < 40 && q.y < 20)
        goal = clamp(240 + q.x + (q.x > 0 ? -62 : 62), 125, 355);
    }
    const dxRef = clamp(goal - this.refX, -86 * this.refDt, 86 * this.refDt);
    this.refX += dxRef;
    this.refPhase += Math.abs(dxRef) * 0.155;
    this.refY += clamp(
      148 + Math.min(b.a.y, b.b.y) * 0.16 - this.refY,
      -52 * this.refDt,
      52 * this.refDt,
    );
    const x = mix(this.refX, center, t),
      y = mix(this.refY, 193 + 0.3 * (b.a.y + b.b.y) - 10, t);
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.scale(
      1.34 + (y - 148) * 0.002 + t * 0.16,
      1.34 + (y - 148) * 0.002 + t * 0.16,
    );
    this.ctx.translate(-x, -y);
    this.oval("#354570", x, y, 15, 4);
    for (const s of [-1, 1]) {
      const foot =
        x + s * 8 + s * sin(this.refPhase) * Math.min(3, Math.abs(dxRef) * 2);
      this.line(ink, [x + s * 4, y - 21], [foot, y], 6);
      this.line("#37395d", [x + s * 4, y - 20], [foot, y - 3], 3);
      this.box(ink, foot - 4, y - 1, 9, 3);
      const count =
        b.phase === "down" &&
        (b.fallen.rd >= (b.amateur ? 2 : 3) ||
          (b.clock > 5.68 && b.standing < 0))
          ? 23 + sin(b.clock * 21) * 7
          : b.phase === "down" && s === 1
            ? 22 + sin((b.clock * PI) / 0.3) * 12
            : 0;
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
    this.box("#f5d6a7", x - 5, y - 48, 8, 2);
    this.box("#78a4d8", x - 1, y - 33, 2, 12);
    this.box(gold, x + 3, y - 31, 4, 4);
    this.box(white, x - 7, y - 38, 4, 3);
    this.box(white, x + 3, y - 38, 4, 3);
    this.ctx.restore();
  }
  doctor(b: Bout) {
    if (b.phase !== "doctor" || !b.patient) return;
    const [tx, ty] = screen(b.patient), t=smooth(b.clock/1.0);
    const x=mix(tx < 240 ? 113 : 367,tx+(tx<240?-27:27),t), y=mix(125,ty-4,t);
    const stride=sin(b.clock*17)*(1-t)*4;
    this.oval("#394461",x,y,13,4);
    for(const side of [-1,1]){
      const foot=x+side*(6+stride);
      this.line(ink,[x+side*5,y-22],[foot,y-3],7);
      this.box("#b7c4d8",foot-4,y-3,9,4);
      this.line("#d5ecff",[x+side*8,y-34],[x+side*12,y-24-t*8],6);
      this.oval("#d58d59",x+side*12,y-24-t*8,4,4);
    }
    this.box(ink,x-10,y-38,21,22);
    this.box("#e1e7ee",x-9,y-37,19,20);
    this.box("#cddbea",x-9,y-27,19,4);
    this.box("#b92e40",x+2,y-34,6,2);this.box("#b92e40",x+4,y-36,2,6);
    this.oval(ink,x,y-45,8,9);this.oval("#d58d59",x,y-43,6,6);
    this.box("#f6e8ce",x-6,y-42,12,3);
  }
  fighter(b: Bout, p: Boxer, id: number, ceremony = false) {
    const opponent = p === b.a ? b.b : b.a;
    const [X, Y] = ceremony ? (p === b.a ? [184, 219] : [296, 219]) : screen(p),
      a = ceremony ? PI / 2 : p.angle,
      dx = cos(a),
      dy = sin(a);
    const suit = p.look,
      size = (suit.build - 1) * 1.45 + (suit.div - 3) * 0.33;
    id = suit.hair;
    const [shade, dark, skin, light] = skins[suit.skin];
    const [gd, g, gl] = kits[suit.glove];
    const [td, tr, tl] = kits[suit.shorts];
    const live = b.phase === "fight" || b.freeze > 0;
    const win = b.phase === "end" && (p === b.a ? b.result > 0 : b.result < 0);
    const down =
      !ceremony &&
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
    const motion = strike ? posePunch(p.move,p.age,p.prep,p.end) :
      {extend:0,load:0,turn:0,level:0,transfer:0};
    const extend=motion.extend, wind=motion.load;
    const guard = live ? p.steps.guard : 0;
    const slip =
      live && (p.state === "left" || p.state === "right")
        ? sin(PI * Math.min(1, p.age / 0.42)) * (p.state === "left" ? -1 : 1)
        : 0;
    const fatigue = p.tired ? 1 : 0;
    const rig = p.steps,
      planted = rig.ready && !ceremony;
    const weight = planted ? rig.weight : 0;
    const lift = planted ? Math.max(rig.feet[0].z, rig.feet[1].z) : 0;
    const pivot = clamp(p.swivel, -0.6, 0.6);
    const bob =
      sin(this.clock * (p.tired ? 9 : 4.3 + p.style * 0.5) + id) *
        (1 + fatigue * 1.6) +
      lift * 0.32;
    const recoil = live ? sin((PI * p.recoil) / 0.175) : 0;
    const tilt =
      weight * 1.7 +
      motion.transfer * p.hand * 1.4 +
      slip * 13 +
      pivot * 5 +
      sin(this.clock * 3 + id) * (p.style === 2 ? 2 : 0.8) +
      recoil * p.direction * (p.lowHit ? 4 : 9);
    const sink =
      65 * fall +
      (p.style === 1 ? 3 : 0) +
      Math.abs(slip) * 10 +
      fatigue * 4 +
      bob +
      recoil * (p.lowHit ? 9 : -3) +
      motion.level * 8 + wind * 2 +
      extend * (p.body ? 6 : 0);
    const lean =
      2 +
      (planted ? rig.sway * 2.4 : 0) +
      motion.transfer * ([7, 11, 7, 6][p.move] + p.momentum * 2) +
      clinch * 7 -
      4 * wind -
      recoil * (p.lowHit ? -3 : 6) -
      fall * 14;
    const twist =
      motion.turn * p.hand * [4, 8, 11, 7][p.move] + pivot * 6;
    const pos = (f: number, s: number, z: number): Point => [
      X + dx * f - dy * s,
      Y + (dy * f + dx * s) * 0.6 - z * stature(p),
    ];
    const limb = (A: Point, B: Point, w: number, k = skin, d = dark) => {
      this.line(ink, A, B, w + 3);
      this.line(d, A, B, w + 1);
      this.line(k, [A[0] - 1, A[1] - 1], [B[0] - 1, B[1] - 1], w - 3);
    };
    const hip = pos(
      extend * 3 - wind * 2,
      weight * 2.5 + tilt * 0.32 + twist * 0.36,
      45 - sink * 0.63,
    );
    const neck = pos(lean, tilt, 72 - sink);
    const head = pos(
      lean + 4 - recoil * 3,
      tilt + recoil * p.direction * 4,
      87 - sink - 11 * fall,
    );
    // Ease the knees down before rolling the torso onto the canvas.
    if (fall > 0.08) {
      const roll = smooth((fall - 0.08) / 0.8);
      neck[0] = mix(neck[0], X + 15, roll);
      neck[1] = mix(neck[1], Y - 12, roll);
      head[0] = mix(head[0], X + 29, roll);
      head[1] = mix(head[1], Y - 9, roll);
      hip[0] = mix(hip[0], X - 11, roll);
      hip[1] = mix(hip[1], Y - 7, roll);
    }
    const sides = dx > 0 ? [-1, 1] : [1, -1];
    this.oval("#465888", X, Y, 28 + fall * 12, 7);
    this.oval("#283962", X, Y, 19, 4);
    if (fall > 0.88) {
      const fx = clamp(X, 121, 359);
      for (const s of [-1, 1]) {
        limb([fx - 12, Y - 6], [fx - 37, Y - 7 + s * 7], 8);
        this.oval(ink, fx - 40, Y - 7 + s * 7, 6, 5);
        this.box(white, fx - 42, Y - 9 + s * 7, 6, 2);
      }
      this.oval(dark, fx + 8, Y - 7, 22, 8);
      this.oval(skin, fx + 7, Y - 10, 14, 4);
      this.box(tr, fx - 22, Y - 14, 17, 14);
      this.box(white, fx - 8, Y - 14, 4, 13);
      this.oval(ink, fx + 29, Y - 8, 11, 10);
      if (id !== 3)
        this.oval(
          id === 4 ? "#84311b" : ink,
          fx + 36,
          Y - 10,
          5,
          id === 1 ? 10 : 8,
        );
      this.oval(gd, fx + 15, Y - 2, 9, 7);
      this.oval(g, fx + 14, Y - 4, 7, 4);
      this.oval(skin, fx + 30, Y - 7, 8, 6);
      this.box(ink, fx + 28, Y - 10, 5, 2);
      this.box(white, fx + 33, Y - 6, 3, 2);
      this.oval(g, fx + 3, Y - 17, 7, 6);
      this.box(gl, fx, Y - 21, 5, 2);
      return;
    }
    const legs = rig.feet
      .map((f, i) => {
        const s = f.side,
          lead = s === p.lead;
        const t = planted ? f : rig.anchor({ ...p, angle: a } as Boxer, i);
        const rear = lead ? 0 : extend * [0.5, 3.2, 2.1, 3.6][p.move];
        const toe = t.angle + s * rear * 0.11;
        const z = planted ? f.z : 0;
        const foot: Point = [
          round(X + t.x - p.x),
          round(Y + (t.y - p.y) * 0.6 - z),
        ];
        const knee: Point = [
          mix(hip[0] + s * 4 * -dy, foot[0], 0.52) +
            dx * (7 + z * 0.75 + sink * 0.12) -
            dy * s * 3,
          mix(hip[1], foot[1], 0.53) + dy * 3 - z * 0.6 - rear,
        ];
        if (fall > 0) {
          const roll = smooth(fall / 0.9);
          foot[0] = mix(foot[0], X - 40, roll);
          foot[1] = mix(foot[1], Y - 5 + s * 6, roll);
          knee[0] = mix(knee[0], X - 24, roll);
          knee[1] = mix(knee[1], Y - 8 + s * 6, roll);
        }
        return { knee, foot, toe, s, z, rear, depth: foot[1] + z };
      })
      .sort((a, b) => a.depth - b.depth);
    for (const { foot, z } of legs)
      this.oval("#303b638c", foot[0], foot[1] + z + 3, 9 - z * 0.42, 3);
    for (const { knee, foot, toe, s, rear } of legs) {
      const ankle: Point = [foot[0] - cos(toe) * rear, foot[1] - 5 - rear];
      const socket: Point = [hip[0] - dy * s * 6, hip[1] + dx * s * 2];
      const hem: Point = [
        mix(socket[0], knee[0], 0.69),
        mix(socket[1], knee[1], 0.69),
      ];
      limb(ankle, knee, 8 + size * 0.55);
      this.oval(dark, ...knee, 4 + size * 0.5, 5);
      this.oval(skin, knee[0] - 1, knee[1] - 1, 3 + size * 0.5, 3);
      this.box(light, knee[0] - 3, knee[1] - 3, 4, 2);
      limb(socket, hem, 12 + size, tr, td);
      this.line(
        tl,
        [socket[0] + s * 4, socket[1]],
        [hem[0] + s * 4, hem[1]],
        2,
      );
      this.line(
        white,
        ankle,
        [mix(ankle[0], knee[0], 0.38), mix(ankle[1], knee[1], 0.38)],
        8,
      );
      // Heel rolls about the toe during rear-hand torque. Draw a separate sole and tongue.
      const tip: Point = [foot[0] + cos(tipAngle(toe, s, rear)) * 7, foot[1] + sin(tipAngle(toe, s, rear)) * 3.4];
      const heel: Point = [ankle[0] - cos(toe) * 2, foot[1] - rear];
      this.line(ink, heel, tip, 10);
      this.line(white, [heel[0], heel[1] + 1], [tip[0], tip[1] + 1], 6);
      this.line(td, [heel[0], heel[1] - 2], [tip[0], tip[1] - 2], 7);
      this.oval(ink, ankle[0], ankle[1] - 1, 5, 4);
      this.box(td, ankle[0] - 4, ankle[1] - 3, 8, 6);
      this.box(tl, ankle[0] - 4, ankle[1] - 3, 7, 1);
      if (sin(toe) > -0.45) {
        const lace = ankle[0] + cos(toe) * 3;
        this.box(white, lace - 2, ankle[1] - 1, 4, 1);
        this.box(white, lace - 1 + cos(toe), ankle[1] + 1, 3, 1);
      }
      this.box(tl, tip[0] - 2, tip[1] - 4, 4, 1);
    }
    this.box(ink, hip[0] - 15 - size, hip[1] - 10, 31 + 2 * size, 17);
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
        tilt + s * (14 + size),
        69 - sink,
      );
      const reach = Math.min(p.reach, gap(b.a, b.b)) - 10;
      let forward = mix(
        lean +
          (lead ? 22 + (p.style === 0 ? 3 : 0) : 17) +
          guard * 3 -
          load * 5,
        reach,
        punch,
      );
      let offset = mix(tilt + s * (11 + size - guard * 3), s * 2, punch);
      let height = mix(
        79 +
          (lead ? (p.style === 0 ? -7 : -3) : 2) -
          sink +
          guard * 5 -
          (1 - p.integrity / 100) * (guard ? 2 : 6) -
          fatigue * (guard ? 4 : 10) -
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

      if (strike && p.move === 2 && p.hand === s)
        offset += s * 12 * sin(PI * punch);
      if (strike && p.move === 3 && p.hand === s)
        height -= 16 * sin(PI * punch);
      if (ceremony && win) {
        const inside = (p === b.a ? -1 : 1) === s;
        const up = inside ? smooth((b.clock - 0.25) / 0.84) : 0;
        height = 61 + 43 * up;
        forward = 9;
        offset = s * (21 + 8 * up);
      }
      const glove = pos(forward, offset, height);
      const elbow = pos(
        mix(lean + 7 + guard * 3, reach * 0.53, punch) + clinch * 10,
        tilt +
          s *
            (17 + size - guard * 4 + (p.move === 2 ? 12 : -7) * (load + punch)),
        mix(
          54 - sink + clinch * 11 + guard * 4,
          win ? 88 : p.body ? 55 : p.move === 3 ? 63 : 79,
          win ? 1 : punch,
        ),
      );
      if (ceremony && win) {
        elbow[1] = mix(shoulder[1], glove[1], 0.48) + 6;
        elbow[0] = mix(shoulder[0], glove[0], 0.62);
      }
      if (fall > 0) {
        const roll = smooth(fall / 0.87);
        shoulder[0] = mix(shoulder[0], X + 10, roll);
        shoulder[1] = mix(shoulder[1], Y - 10, roll);
        glove[0] = mix(glove[0], X + 10 + s * 6, roll);
        glove[1] = mix(glove[1], Y - 9 + 7 * s, roll);
        elbow[0] = mix(elbow[0], X - 4, roll);
        elbow[1] = mix(elbow[1], Y - 10 + s * 6, roll);
      }
      // Join the whole arm silhouette first, then model light and shadow inside.
      // A shared elbow contour removes the visible puppet-like seam.
      this.line(ink,shoulder,elbow,12+size);
      this.line(ink,elbow,glove,10+size*.6);
      this.line(dark,shoulder,elbow,10+size);
      this.line(dark,elbow,glove,8+size*.6);
      this.line(skin,[shoulder[0]-1,shoulder[1]-1],[elbow[0]-1,elbow[1]-1],7+size);
      this.line(skin,[elbow[0]-1,elbow[1]-1],[glove[0]-1,glove[1]-1],6+size*.6);
      this.oval(dark,...shoulder,5+size,5+size);
      this.oval(skin,shoulder[0]-1,shoulder[1]-1,4+size,4+size);
      this.box(light,shoulder[0]-3,shoulder[1]-4,4,2);
      this.line(
        white,
        glove,
        [mix(glove[0], elbow[0], 0.47), mix(glove[1], elbow[1], 0.47)],
        10,
      );
      this.oval(ink, ...glove, 9, 9);
      this.line(
        "#667aa1",
        [mix(glove[0], elbow[0], 0.36), mix(glove[1], elbow[1], 0.36)],
        [mix(glove[0], elbow[0], 0.41), mix(glove[1], elbow[1], 0.41)],
        8,
      );
      this.box(shade, elbow[0] - 2, elbow[1] + 2, 5, 2);
      this.oval(gd, ...glove, 8, 8);
      this.oval(g, glove[0] - 1, glove[1] - 2, 7, 6);
      this.box(gl, glove[0] - 5, glove[1] - 6, 7, 2);
      this.box(white, glove[0] - 5, glove[1] - 5, 3, 1);
      this.oval(gd, glove[0] - dx * 5, glove[1] + 4, 4, 4);
      this.box(gl, glove[0] - dx * 5 - 2, glove[1] + 2, 4, 2);
      this.box(gd, glove[0] - 3, glove[1] + 5, 7, 1);
    };
    // An arm pointing upstage must disappear behind the trunk and head.
    const far = (s: number) => dy * 1.12 + s * dx < 0;
    for (const s of sides) if (far(s)) arm(s);
    const waist: Point = [hip[0], hip[1] - 10];
    // Tapered trunk follows the hip and shoulder joints independently.
    const top = neck[1] - 5,
      base = hip[1] - 4;
    for (let row = 0; row < base - top; row++) {
      const v = row / (base - top),
        cx = mix(neck[0], hip[0], v);
      const w = round(
        12 +
          size +
          5 * sin(Math.PI * Math.min(1, v * 1.55)) -
          Math.max(0, v - 0.7) * 3,
      );
      this.box(ink, cx - w - 1, top + row, 2 * w + 3, 1);
      this.box(shade, cx - w, top + row, 2 * w + 1, 1);
      this.box(dark, cx - w + 1, top + row, 2 * w - 3, 1);
      this.box(skin, cx - w + 2, top + row, w * 1.37, 1);
      if (v < 0.2) this.box(light, cx - w + 4, top + row, w * 0.8, 1);
    }
    const mid = neck[0] + dx * 6;
    for (const s of sides) {
      this.line(
        dark,
        [mid + s * 2, neck[1] + 9],
        [neck[0] + s * (11 + size), neck[1] + (dy < 0 ? 2 : 7)],
        2,
      );
      this.line(
        light,
        [neck[0] + s * 4, neck[1] - 2],
        [neck[0] + s * (12 + size), neck[1]],
        2,
      );
      if (dy > -0.5)
        for (let j = 0; j < 2; j++)
          this.box(dark, mid + (s === 1 ? 1 : -6), neck[1] + 14 + 5 * j, 5, 2);
    }
    this.line(shade, [mid, neck[1] + 4], [hip[0] + dx * 4, waist[1]], 1);
    this.box(ink, hip[0] - 15 - size, hip[1] - 6, 31 + 2 * size, 12);
    this.box(tr, hip[0] - 14 - size, hip[1] - 4, 29 + 2 * size, 10);
    this.box(white, hip[0] - 14 - size, hip[1] - 5, 29 + 2 * size, 4);
    this.box(td, hip[0] - 5 + dx * 6, hip[1] - 5, 9, 4);
    this.box(tl, hip[0] - 13 - size, hip[1], 3, 6);
    this.box(td, hip[0] + 5, hip[1] + 1, 8, 2);
    const [hx, hy] = head;
    this.oval(ink, hx, hy, 12, 14);
    this.oval(dark, hx, hy, 10, 12);
    const hair = id === 4 ? "#84311b" : id === 5 ? "#503134" : ink;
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
    if (id === 1)
      for (let n = -9; n <= 9; n += 5)
        this.oval(ink, hx + n, hy - 12 + Math.abs(n) * 0.3, 4, 5);
    if (id === 2) this.oval(ink, hx - dx * 10, hy - 12, 5, 6);
    if (id === 5) this.box(gold, hx - 4, hy - 15, 9, 3);
    this.oval(dark, hx - dx * 8, hy + 2, 2, 3);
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
  ceremony(b: Bout) {
    const t = smooth((b.clock - 0.25) / 0.84);
    const win = b.result > 0 ? b.a : b.b;
    const hand = b.result > 0 ? 213 : 267;
    const y = 219 + 5 - (61 + 43 * t) * stature(win);
    this.oval("#394461", 240, 220, 27, 5);
    for (const s of [-1, 1]) {
      this.line(ink, [240 + s * 7, 167], [240 + s * 14, 216], 12);
      this.box(ink, 240 + s * 14 - 7, 214, 16, 6);
      const up = s === -b.result;
      const h: Point = up ? [hand, y + 9] : [240 + s * 23, 178];
      this.line("#86acd5", [240 + s * 13, 137], h, 10);
      this.oval("#d58d59", ...h, 5, 5);
    }
    this.box("#d5ecff", 225, 128, 31, 41);
    this.box("#86acd5", 239, 135, 3, 32);
    this.box(ink, 233, 130, 14, 5);
    this.oval(ink, 240, 115, 13, 16);
    this.box("#cd754c", 230, 109, 21, 17);
    this.box("#ffae69", 232, 110, 15, 14);
    for (const j of [-6, 3]) this.box(ink, 240 + j, 115, 4, 3);
    this.box(ink, 237, 122, 7, 2);
    this.fighter(b, b.a, 0, true);
    this.fighter(b, b.b, 1, true);
    if (b.title && b.result && b.clock > 1.2) {
      const x = b.result > 0 ? 184 : 296;
      this.box(ink, x - 23, 153, 47, 15);
      this.box(
        b.title.includes("WBA")
          ? "#872049"
          : b.title.includes("IBF")
            ? "#af3734"
            : b.title.includes("WBO")
              ? "#325ea7"
              : "#256560",
        x - 21,
        155,
        43,
        11,
      );
      for (const s of [-1, 1]) this.oval(gold, x + s * 16, 160, 4, 4);
      this.oval("#934624", x, 160, 12, 11);
      this.oval(gold, x, 159, 11, 10);
      this.oval("#4c2631", x, 159, 7, 6);
      this.box(white, x - 4, 157, 9, 3);
      this.box(gold, x - 1, 155, 3, 9);
    }
  }
  draw(b: Bout, dt: number) {
    this.refDt = b.freeze ? 0 : Math.min(0.05, dt * 0.001);
    const c = this.ctx;
    if (!b.freeze) this.clock += dt * 0.001 * (b.slow ? 0.62 : 1);
    this.reaction = Math.max(0, this.reaction - dt);
    c.drawImage(
      this.grounds[
        Math.floor(this.clock * (this.reaction ? 10 : 4 + b.crowd * 2)) % 3
      ],
      0,
      0,
    );
    if (b.phase === "intro" && b.crowd > 0.12) {
      for (const p of [b.a, b.b]) {
        const [x, y] = screen(p);
        c.fillStyle = "rgba(255,234,183," + (0.045 + b.crowd * 0.125) + ")";
        c.beginPath();
        c.moveTo(x + Math.sin(this.clock * 2) * 26, 6);
        c.lineTo(x + 43, y);
        c.lineTo(x - 43, y);
        c.fill();
        this.oval("#ffdf9444", x, y, 42, 9);
      }
    }
    if (this.reaction > 0 || b.phase === "end")
      for (let n = 0; n < 5 + Math.round(7 * b.crowd); n++) {
        let x = 85 + ((n * 53 + round(this.clock * 6) * 17) % 310),
          y = 50 + (n % 3) * 7;
        this.box(white, x - 3, y, 7, 1);
        this.box(white, x, y - 3, 1, 7);
      }
    if (b.phase === "end") {
      this.ceremony(b);
      return;
    }
    if (b.phase !== "clinch") this.referee(b);
    const order = b.a.y < b.b.y ? [b.a, b.b] : [b.b, b.a];
    for (const p of order) this.fighter(b, p, p === b.a ? 0 : b.index + 1);
    if (b.phase === "clinch") this.referee(b);
    this.doctor(b);
    if (this.burst > 0) {
      this.burst -= dt;
      for (let i = 0; i < this.sparks.length; i++) {
        const spark = this.sparks[i];
        spark.life -= dt;
        const r = 20 - spark.life * 0.1;
        this.box(
          i % 2 ? gold : white,
          this.point[0] + spark.x * r,
          this.point[1] + spark.y * r,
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
