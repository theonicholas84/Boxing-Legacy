import Phaser from "phaser";
import "./style.css";
import { fresh, award, key, load, rest, train, rivals } from "./career.ts";
import { Bout, Boxer, moves } from "./engine.ts";
import { settings, sound, unlock } from "./audio.ts";

const ui = document.querySelector("section")!;
function size() {
  document.documentElement.style.setProperty(
    "--s",
    String(Math.min(innerWidth / 960, innerHeight / 540)),
  );
}
size();
window.addEventListener("resize", size);
let c = load(localStorage),
  mode = "",
  career = false,
  index = 0,
  b: Bout,
  paused = false,
  settled = false;
let hero = fresh(),
  notice = "",
  until = 0;
let scene: Ring;
const keys = ["j", "k", "l", "i", "a", "d", "s"];
const holds = new Set<string>();
const labels = ["Power", "Speed", "Stamina", "Defense"];
const safe = (s: string) =>
  s
    .replace(/[^a-zA-Z0-9 ._-]/g, "")
    .trim()
    .slice(0, 13);
const btn = (id: string, t: string, h = false, disabled = false) =>
  `<button data-action="${id}" class="${h ? "hot" : ""}" ${disabled ? "disabled" : ""}>${t}</button>`;
const pic = (i: number) =>
  `<span class="pic" style="background-position:-115px -${i * 720 + 74}px"></span>`;
const row = (a: string, b: string | number) =>
  `<div class="row">${a}<b>${b}</b></div>`;
const panel = (html: string) =>
  `<div class="shade"><div class="panel">${html}</div></div>`;
const actions = (...items: string[]) =>
  '<div class="actions">' + items.join("") + "</div>";
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(c));
  } catch {
    alert("Penyimpanan lokal gagal. Progres hanya tersedia selama sesi ini.");
  }
}
function page(id: string, html: string) {
  mode = id;
  holds.clear();
  ui.innerHTML = html;
  ui.getAnimations().forEach((a) => a.cancel());
  ui.animate([{ opacity: 0.5 }, { opacity: 1 }], 130);
}
function home() {
  paused = false;
  page(
    "home",
    `<div class="home"><i>★ &nbsp; RINGSIDE ARCADE &nbsp; ★</i><h1>BOXING<br><b>LEGACY</b></h1><nav>${c ? btn("gym", "Continue Career", true) : ""}${btn("new", "Career Mode", !c)}${btn("quick", "Quick Fight")}${btn("settings", "Settings")}</nav><footer><small>V0.2 • Combat Evolution</small></footer></div>`,
  );
}
function create() {
  const options = (n: number) =>
    ["Merah", "Biru", "Toska", "Emas", "Ungu", "Putih"]
      .map(
        (s, i) =>
          `<option value="${i}" ${i === n ? "selected" : ""}>${s}</option>`,
      )
      .join("");
  page(
    "new",
    panel(
      "<i>Career Mode</i><h2>Petinju baru</h2>" +
        row("Nama", '<input type=text maxlength=13 value="Rookie">') +
        row("Sarung tinju", "<select>" + options(0) + "</select>") +
        row("Celana", "<select>" + options(1) + "</select>") +
        (c ? "<small>Karier lama akan diganti.</small>" : "") +
        actions(btn("home", "Kembali"), btn("start", "Masuk gym", true)),
    ),
  );
}
function gym(msg = "Latihan • 25 energi / 3 jam") {
  if (!c) return home();
  page(
    "gym",
    `<div class="bar">${btn("home", "‹ Menu")} <div>${safe(c.name)} &nbsp; <b>${c.level === 6 ? "★ JUARA" : "#" + (7 - c.level)}</b><br><small>Hari ${c.day} • ${c.hour}.00</small></div><em>Energi ${c.energy}%</em><b>$${c.cash} • ${c.xp} XP</b>${btn("profile", "Profil")}</div>
 <div class="stations">${["Heavy Bag", "Speed Bag", "Jump Rope", "Sparring"].map((s, i) => btn("t" + i, s + "<br><i>" + labels[i] + " " + c!.stats[i] + "</i>")).join("")}</div>
 <div class="bottom"><small>${msg}</small>${btn("rest", "Istirahat")}${btn("career", "Pilih lawan »", true)}</div>`,
  );
}
function select() {
  let r = rivals[index],
    locked = career && c!.level < index;
  page(
    "select",
    `<div class="shade" style="background:linear-gradient(90deg,#110e22,transparent);justify-items:start;padding-left:50px"><div class="panel"><i>${index === 5 ? "★ Perebutan sabuk" : career ? "Karier" : "Quick fight"} • 0${index + 1}/06</i>
 <div class="row">${btn("prev", "‹")}<div style="font-size:40px">${r[0]}</div>${btn("next", "›")}</div><em>${r[1]}</em>${labels.map((s, i) => row(s, r[i + 2])).join("")}
 <small>3 ronde × 60 detik</small>${actions(btn(career ? "gym" : "home", "Kembali"), btn("fight", locked ? "Terkunci" : "Fight!", true, locked))}</div></div>`,
  );
}
function options() {
  page(
    "settings",
    panel(
      "<h2>Settings</h2>" +
        ["effects", "crowd"]
          .map((s, i) =>
            row(
              i ? "Penonton" : "Efek suara",
              `<input type=range data-opt="${s}" value="${settings[s]}">`,
            ),
          )
          .join("") +
        row(
          "Kesulitan AI",
          '<select data-opt="difficulty">' +
            ["Santai", "Normal", "Pro"]
              .map(
                (n, i) =>
                  `<option value="${i}" ${settings.difficulty === i ? "selected" : ""}>${n}</option>`,
              )
              .join("") +
            "</select>",
        ) +
        row(
          "Getaran layar",
          `<input type=checkbox data-opt="shake" ${settings.shake ? "checked" : ""}>`,
        ) +
        "<small>J K L I • Jab / Straight / Hook / Uppercut<br>A D • Dodge &nbsp; W S • Block &nbsp; Esc • Pause<br>Spasi • Ganti target kepala / badan</small>" +
        actions(
          btn("home", "Kembali", true),
          c ? btn("delete", "Reset career") : "",
        ),
    ),
  );
}
ui.oninput = (e) => {
  let t = e.target as HTMLInputElement,
    k = t.dataset.opt;
  if (k) {
    settings[k] = k === "shake" ? t.checked : +t.value;
    localStorage.setItem("bl.options", JSON.stringify(settings));
  }
};
ui.onclick = (e) => {
  let id = (e.target as Element).closest("button")?.dataset.action;
  if (!id) return;
  unlock();
  sound("Menu");
  switch (id) {
    case "home":
      home();
      break;
    case "new":
      create();
      break;
    case "start": {
      let [g, s] = ui.querySelectorAll("select");
      if (c && !confirm("Ganti progres karier lama?")) return;
      c = fresh(
        safe(ui.querySelector("input")!.value) || "Rookie",
        +g.value,
        +s.value,
      );
      save();
      gym();
      break;
    }
    case "gym":
      gym();
      break;
    case "profile":
      page(
        "profile",
        panel(
          (c!.level === 6 ? "<div class=belt>★</div>" : "") +
            "<i>Corner Gym • " +
            (c!.level === 6 ? "Juara" : "Rank " + (7 - c!.level)) +
            "</i><h2>" +
            safe(c!.name) +
            "</h2><em>" +
            c!.w +
            " W / " +
            c!.l +
            " L / " +
            c!.d +
            " D • " +
            c!.ko +
            " KO</em>" +
            labels.map((s, i) => row(s, c!.stats[i])).join("") +
            btn("gym", "Kembali"),
        ),
      );
      break;
    case "rest":
      rest(c!);
      save();
      gym("Hari baru • Energi penuh");
      break;
    case "quick":
    case "career":
      career = id === "career";
      index = career ? Math.min(5, c!.level) : 0;
      select();
      break;
    case "selectAgain":
      select();
      break;
    case "prev":
    case "next":
      index = (index + (id === "next" ? 1 : 5)) % 6;
      select();
      break;
    case "settings":
      options();
      break;
    case "delete":
      if (confirm("Hapus permanen karier ini?")) {
        localStorage.removeItem(key);
        c = null;
        home();
      }
      break;
    case "fight":
      start();
      break;
    case "pause":
      pause();
      break;
    case "resume":
      paused = false;
      hud();
      break;
    default:
      if (/^t[0-3]$/.test(id)) {
        let i = +id[1],
          before = c!.stats[i];
        train(c!, i);
        save();
        gym(
          before === 95
            ? "Atribut maksimal"
            : before === c!.stats[i]
              ? "Istirahat dulu"
              : labels[i] + " +" + (c!.stats[i] - before) + " • 3 jam",
        );
      }
  }
};
function start() {
  hero = career ? c! : fresh("Rookie");
  scene.paint();
  b = new Bout(hero.stats, index, settings.difficulty);
  scene.acc = 0;
  scene.spark.clear();
  scene.timer = 0;
  until = 0;
  settled = false;
  paused = false;
  notice = "";
  b.event = (s, target) => {
    if (s === "End") {
      sound(b.result > 0 ? "Win" : "Bell");
      sound("Crowd");
      if (career && !settled) {
        award(c!, index, b.result, b.method);
        save();
        settled = true;
      }
      return;
    }
    sound(s === "Hit" && target?.lowHit ? "Body" : s);
    if (s === "Bell" || s === "Down") sound("Crowd");
    if (target) {
      notice =
        s === "Perfect" && target === b.a
          ? "Counter!"
          : s === "Break"
            ? "Guard break!"
            : s === "Dodge" && target === b.a
              ? "COUNTER!"
              : s === "Hit"
                ? ""
                : s;
      until = performance.now() + 410;
      if (["Hit", "Block", "Counter", "Break"].includes(s)) {
        scene.flash(target === b.a, target.lowHit);
        if (settings.shake) scene.cameras.main.shake(70, 0.005);
      }
    }
  };
  hud();
}
function hud() {
  const bar = (i: number, name: string, x: number) =>
    `<div class="hud" style="left:${x}px">${pic(i)}${name}<span class="guardLabel">GUARD</span><div class="track"><div></div></div><div class="track"><div></div></div><div class="track"><div></div></div></div>`;
  const control = (i: number, t: string) =>
    `<button data-key="${i}"><span>${keys[i]}</span>${t}</button>`;
  page(
    "fight",
    bar(7, safe(hero.name), 12) +
      bar(index + 1, rivals[index][0], 552) +
      '<div class="combo"></div><button class="target" data-key="7"></button><div class="timer"></div><div class="notice"></div><div class="signal"></div><div class="pausebox">' +
      btn("pause", "Ⅱ") +
      '</div><div class="pad" style="left:12px">' +
      control(6, "Block") +
      control(5, "Right ›") +
      control(4, "‹ Left") +
      '</div><div class="pad" style="right:12px">' +
      moves.map((s, i) => control(i, s)).join("") +
      "</div>",
  );
  ui.querySelector(".pausebox")!.className = "pause";
  meters = Array.from(ui.querySelectorAll<HTMLElement>(".track div"));
  lastTime = "";
  updateHUD();
}
let meters: HTMLElement[] = [],
  lastTime = "";
function updateHUD() {
  const { a, b: y, phase, clock } = b;
  [a.hp, a.sp, a.integrity, y.hp, y.sp, y.integrity].forEach((v, i) => {
    {
      let w = Math.ceil(v) + "%";
      if (meters[i].style.width !== w) meters[i].style.width = w;
    }
  });
  for (let i = 0; i < 2; i++) {
    const hp = i === 0 ? a.hp : y.hp;
    const hud = meters[i * 3].parentElement!.parentElement!;
    const wear = hp < 38 ? "2" : hp < 72 ? "1" : "0";
    if (hud.dataset.wear !== wear) hud.dataset.wear = wear;
  }
  const target = ui.querySelector<HTMLElement>(".target")!;
  const label = b.body ? "↓ Badan" : "↑ Kepala";
  if (target.textContent !== label) {
    target.textContent = label;
    target.classList.toggle("body", b.body);
  }
  const combo = ui.querySelector<HTMLElement>(".combo")!;
  const streak =
    b.slow > 0
      ? "PERFECT!"
      : a.state === "broken"
        ? "Guard break"
        : a.combo > 1 && phase === "fight"
          ? a.combo + "× COMBO"
          : "";
  if (combo.textContent !== streak) combo.textContent = streak;
  let t = Math.ceil(b.time),
    str =
      "<i>RD " +
      b.round +
      "/3</i><br>" +
      Math.floor(t / 60) +
      ":" +
      String(t % 60).padStart(2, "0");
  if (lastTime !== str) {
    ui.querySelector(".timer")!.innerHTML = str;
    lastTime = str;
  }
  let status =
    phase === "intro"
      ? "Round 1"
      : phase === "break"
        ? "Jeda • " + Math.ceil(4 - clock)
        : phase === "down"
          ? "Down • " + Math.min(10, 1 + Math.floor(clock / 0.6))
          : phase === "end"
            ? b.method
            : clock < 0.38
              ? "Fight!"
              : "";
  let cue =
    phase !== "fight"
      ? ""
      : y.state === "attack" && y.age < y.prep
        ? "! " + moves[y.move] + (y.body ? " ↓" : " ↑")
        : performance.now() < until
          ? notice
          : a.window
            ? "Counter!"
            : a.sp < 10
              ? "Lelah"
              : b.distance > 1
                ? "Jarak jauh"
                : "";
  const sig = ui.querySelector<HTMLElement>(".signal")!;
  let pct = cue.startsWith("!") ? Math.floor((100 * y.age) / y.prep) : 0;
  if (sig.dataset.fill !== String(pct)) {
    sig.dataset.fill = String(pct);
    sig.style.setProperty("--progress", pct + "%");
  }
  for (let [k, v] of [
    [".notice", status],
    [".signal", cue],
  ]) {
    let el = ui.querySelector(k)!;
    if (el.textContent !== v) el.textContent = v;
  }
}
function pause() {
  if (mode !== "fight" || b.phase === "end") return;
  paused = true;
  page(
    "pause",
    panel(
      "<h2>Pause</h2><small>Dodge saat bar ! hampir penuh.<br>Spasi atau tombol target • Kepala / Badan<br>Badan menguras stamina dan guard kuning.<br>Combo • Jab → Straight → Hook</small>" +
        actions(
          btn(career ? "gym" : "home", "Keluar"),
          btn("resume", "Lanjut", true),
        ),
    ),
  );
}
function result() {
  let { a, b: y, result: r } = b;
  let tr = (k: string, x: number, z: number) =>
    "<tr><td>" +
    Math.round(x) +
    "</td><td>" +
    k +
    "</td><td>" +
    Math.round(z) +
    "</td></tr>";
  page(
    "result",
    panel(`<i>${b.method} • Ronde ${b.round}</i><h2>${r > 0 ? (career && index === 5 ? "★ JUARA ★" : "Victory") : r < 0 ? "Defeat" : "Draw"}</h2>
 <table><tr><th>${safe(hero.name)}</th><th>VS</th><th>${rivals[index][0]}</th></tr>
 ${tr("Combo terbaik", a.best, y.best) + tr("Perfect dodge", a.perfects, y.perfects) + tr("Pukulan", a.thrown, y.thrown) + tr("Masuk", a.landed, y.landed) + tr("Guard break", a.breaks, y.breaks) + tr("Damage", a.damage, y.damage) + tr("Counter", a.counters, y.counters) + tr("Knockdown", y.downs, a.downs) + tr("Skor ronde selesai", a.score, y.score)}</table>
 ${career ? "<i>+$" + (r > 0 ? 200 : 60) * (index + 1) + " • +" + ((r > 0 ? 100 : 35) + index * 10) + " XP</i>" : ""}
 ${actions(btn(career ? "gym" : "home", career ? "Gym" : "Menu"), btn("selectAgain", "Ganti lawan"), btn("fight", "Rematch", true))}`),
  );
}
const heldKeys = new Map<string, number>();
function press(i: number, id: string) {
  if (mode !== "fight") return;
  if (i === 7) {
    b.body = !b.body;
    updateHUD();
    return;
  }
  heldKeys.set(id, i);
  if (i === 6) holds.add(id);
  else b.input(i);
  ui.querySelector(`[data-key="${i}"]`)?.classList.add("held");
}
function release(id: string) {
  holds.delete(id);
  const i = heldKeys.get(id);
  heldKeys.delete(id);
  if (i !== undefined && ![...heldKeys.values()].includes(i))
    ui.querySelector(`[data-key="${i}"]`)?.classList.remove("held");
}
ui.onpointerdown = (e) => {
  let el = (e.target as Element).closest<HTMLElement>("[data-key]");
  if (el) {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    press(+el.dataset.key!, String(e.pointerId));
  }
};
window.onpointerup = window.onpointercancel = (e) =>
  release(String(e.pointerId));
const aliases: Record<string, string> = {
  arrowleft: "a",
  arrowright: "d",
  arrowup: "s",
  arrowdown: "s",
  w: "s",
};
window.onkeydown = (e) => {
  if (mode === "fight" && e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) press(7, e.code);
    return;
  }
  if (e.repeat) return;
  if (e.key === "Escape") {
    if (paused) {
      paused = false;
      hud();
    } else pause();
    return;
  }
  let k = e.key.toLowerCase(),
    i = keys.indexOf(aliases[k] || k);
  if (mode === "fight" && i >= 0) {
    e.preventDefault();
    press(i, e.code);
  }
};
window.onkeyup = (e) => release(e.code);
window.onblur = () => {
  holds.clear();
  pause();
};
class Ring extends Phaser.Scene {
  bg!: Phaser.GameObjects.Image;
  player!: Phaser.GameObjects.Image;
  enemy!: Phaser.GameObjects.Image;
  spark!: Phaser.GameObjects.Graphics;
  detail!: Phaser.GameObjects.Graphics;
  timer = 0;
  acc = 0;
  preload() {
    this.load.spritesheet("env", "/env.png", {
      frameWidth: 480,
      frameHeight: 270,
    });
    this.load.spritesheet("people", "/people.png", {
      frameWidth: 144,
      frameHeight: 180,
    });
  }
  create() {
    scene = this;
    this.bg = this.add.image(0, 0, "env").setOrigin(0);
    this.enemy = this.add.image(0, 0, "people").setOrigin(0.5, 0.2);
    this.player = this.add.image(0, 0, "people").setOrigin(0.5, 0.2);
    this.detail = this.add.graphics();
    this.spark = this.add.graphics();
    home();
  }
  paint() {
    const src = this.textures
      .get("people")
      .getSourceImage() as HTMLImageElement;
    this.player.setTexture("people");
    if (this.textures.exists("kit")) this.textures.remove("kit");
    let tex = this.textures.createCanvas("kit", 2592, 360)!,
      ctx = tex.context;
    ctx.drawImage(src, 0, 0);
    let img = ctx.getImageData(0, 0, 2592, 360),
      d = img.data;
    const palette = [
      [0x82172c, 0xec2934, 0xff7951],
      [0x233593, 0x2669e8, 0x69dbff],
      [0x086064, 0x04ae97, 0x95ffcc],
      [0x992f14, 0xff9820, 0xffec72],
      [0x332641, 0x604779, 0xc59fff],
      [0x74789b, 0xeee7d4, 0xffffff],
    ];
    for (let i = 0; i < d.length; i += 4) {
      let rgb = d[i] * 65536 + d[i + 1] * 256 + d[i + 2];
      for (let j = 0; j < 2; j++) {
        let ix = palette[j].indexOf(rgb);
        if (ix < 0) continue;
        let n = palette[j ? hero.shorts : hero.glove][ix];
        d[i] = n >> 16;
        d[i + 1] = (n >> 8) & 255;
        d[i + 2] = n & 255;
        break;
      }
    }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
    for (let j = 0; j < 36; j++)
      tex.add(j, 0, (j % 18) * 144, Math.floor(j / 18) * 180, 144, 180);
    this.player.setTexture("kit", 0);
  }
  flash(self: boolean, body: boolean) {
    let x = self ? 219 : 248,
      y = (self ? 157 : 81) + (body ? 48 : 0);
    this.spark.clear();
    for (let i = 0; i < 11; i++) {
      let a = i * 2.4,
        r = 14 + i * 2;
      this.spark
        .fillStyle(i % 2 ? 0xffcb32 : 0xffffff)
        .fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, 3);
    }
    this.timer = 110;
  }
  pose(x: Boxer) {
    if (b.phase === "end")
      return !b.result
        ? 0
        : (x === b.a) === b.result > 0
          ? Math.floor(b.clock * 3) % 2
            ? 33
            : 16
          : b.method === "Decision"
            ? 17
            : 15;
    if (b.phase === "down" && b.freeze > 0 && x !== b.fallen) return x.frame;
    if (b.phase === "down" && x === b.fallen) {
      const t =
        b.rise < 10 && x.rd < 3
          ? Math.min(b.clock, b.rise * 0.6 - b.clock)
          : b.clock;
      return t < 0.13 ? 13 : t < 0.28 ? 17 : t < 0.53 ? 14 : 15;
    }
    if (b.phase === "down") return 0;
    return b.phase === "fight" ? x.frame : 0;
  }
  update(time: number, delta: number) {
    if (!mode || paused) return;
    this.detail.clear();
    let fight = mode === "fight" || mode === "pause" || mode === "result";
    this.bg.setFrame(
      mode === "gym" || mode === "profile" ? 3 : Math.floor(time / 220) % 3,
    );
    this.enemy.setVisible(fight || mode === "home" || mode === "select");
    this.player.setVisible(fight);
    if (this.timer > 0) {
      this.timer -= delta;
      if (this.timer <= 0 || !fight) this.spark.clear();
    }
    if (!fight) {
      this.enemy
        .setFrame(
          (mode === "select" ? index + 1 : 7) * 36 +
            (Math.floor(time / 340) % 2),
        )
        .setScale(mode === "select" ? 1.97 : 2.75)
        .setPosition(353, mode === "select" ? 13 : 24);
      return;
    }
    if (mode === "fight" && !paused) {
      this.acc += Math.min(90, delta);
      while (this.acc >= 1000 / 120) {
        this.acc -= 1000 / 120;
        b.guard = !!holds.size;
        b.advance(1 / 120);
      }
      updateHUD();
      if (b.phase === "end" && b.clock > 1.7) result();
    }
    const f = this.pose(b.a),
      e = this.pose(b.b);
    const live = b.phase === "fight" || (b.phase === "down" && b.freeze > 0);
    const motion = (x: Boxer) => (live ? x.extension : 0);
    const l = motion(b.a),
      r = motion(b.b);
    const down = (n: number) =>
      n === 15 ? 1 : n === 14 ? 0.55 : n === 17 ? 0.18 : 0;
    const breath = (x: Boxer) =>
      live && x.state === "idle"
        ? Math.sin(x.age * (x.tired ? 10 : 6)) * (x.tired ? 3 : 1)
        : 0;
    const kick = (x: Boxer) => (live ? x.direction * x.recoil * 36 : 0);
    const slip = (x: Boxer) =>
      live && (x.state === "left" || x.state === "right")
        ? (x.state === "left" ? -1 : 1) *
          Math.sin(Math.PI * Math.min(1, x.age / 0.48)) *
          13
        : 0;
    let depth = 1.32 - (b.distance - 0.91) * 0.8;
    this.enemy
      .setFrame((index + 1) * 36 + e)
      .setScale(depth + (1.49 - depth) * r)
      .setPosition(
        251 +
          down(e) * 49 -
          25 * r +
          kick(b.b) +
          slip(b.b) +
          Math.sin(b.clock * 2) * 3,
        49 + 45 * r + breath(b.b),
      );
    this.player
      .setFrame(f)
      .setScale(1.53)
      .setPosition(
        208 + 38 * l - down(e) * 38 + kick(b.a) + slip(b.a),
        137 - 94 * down(f) - 33 * l + breath(b.a),
      );
    if (live) {
      this.wear(b.b, this.enemy, e);
      this.wear(b.a, this.player, f);
      if (b.slow > 0)
        this.detail.lineStyle(3, 0x62ebff, 0.75).strokeRect(2, 2, 476, 266);
    }
  }
  wear(x: Boxer, s: Phaser.GameObjects.Image, f: number) {
    if (x.state !== "idle" && x.state !== "guard") return;
    const k = s.scaleX;
    const px =
      s.x +
      (f === 31 || f === 32
        ? -3
        : x === b.a || f === 10
          ? 0
          : [-3, 4, 0, 2, -4, 3][index]) *
        k;
    const py = s.y + (f === 31 ? 6 : f === 32 ? 10 : f === 1 ? 2 : 0) * k;
    if (x.hp < 72 && x === b.b) {
      this.detail.fillStyle(0x772844, 0.85).fillRect(px - 12, py + 29, 8, 4);
      if (x.hp < 40) this.detail.fillRect(px + 5, py + 30, 7, 3);
    }
    if (x.tired || x.sp < 58)
      for (let j = 0; j < (x.tired ? 4 : 2); j++) {
        let t = (b.clock * 1.45 + j * 0.27) % 1;
        this.detail
          .fillStyle(0xb1eeff, 1 - t * 0.7)
          .fillRect(
            px + (j % 2 ? 1 : -1) * (15 + j) * k,
            py + (12 + t * 29) * k,
            2,
            4,
          );
      }
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 480,
  height: 270,
  parent: "game",
  scene: Ring,
  pixelArt: true,
  roundPixels: true,
  audio: { noAudio: true },
  banner: false,
  scale: { mode: Phaser.Scale.NONE, zoom: 2 },
});
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js");
