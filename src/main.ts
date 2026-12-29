import { Ringside } from "./ringside";
import { stances } from "./career";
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
const keys = ["j", "k", "l", "i", "q", "e", "shift", " ", "c", "enter"];
const directions = new Set<string>();
let stick = -1,
  sx = 0,
  sy = 0,
  quick = "Orthodox";
const controls =
  "<small>WASD / panah • Gerak &nbsp; Q / E • Dodge<br>Shift • Block &nbsp; C • Clinch &nbsp; Esc • Pause<br>J / K / L / I • Jab / Straight / Hook / Uppercut<br>Spasi • Kepala / badan &nbsp; Enter • Get up!<br>HP • Geser stik kiri dan ketuk tombol aksi</small>";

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
  directions.clear();
  stick = -1;
  sx = sy = 0;
  heldKeys.clear();
  holds.clear();
  ui.innerHTML = html;
  ui.getAnimations().forEach((a) => a.cancel());
  ui.animate([{ opacity: 0.5 }, { opacity: 1 }], 130);
}
function home() {
  paused = false;
  page(
    "home",
    `<div class="home"><i>★ &nbsp; RINGSIDE ARCADE &nbsp; ★</i><h1>BOXING<br><b>LEGACY</b></h1><nav>${c ? btn("gym", "Continue Career", true) : ""}${btn("new", "Career Mode", !c)}${btn("quick", "Quick Fight")}${btn("settings", "Settings")}</nav><footer><small>V0.3 • Fluid Boxing</small></footer></div>`,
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
        row(
          "Stance",
          "<select><option>Orthodox</option><option>Southpaw</option></select>",
        ) +
        (c ? "<small>Karier lama akan diganti.</small>" : "") +
        actions(btn("home", "Kembali"), btn("start", "Masuk gym", true)),
    ),
  );
}
function gym(msg = "Latihan • 25 energi / 3 jam") {
  if (!c) return home();
  page(
    "gym",
    `<div class="bar">${btn("home", "‹ Menu")} <div>${safe(c.name)} &nbsp; <b>${c.level === 6 ? "★ JUARA" : "#" + (7 - c.level)}</b><br><small>Hari ${c.day} • ${c.hour}.00</small></div><em>Energi ${c.energy}%</em><b>$${c.cash} • ${c.xp} XP</b>${btn("stance", c.stance + " ↔")}${btn("profile", "Profil")}</div>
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
 <div class="row">${btn("prev", "‹")}<div style="font-size:40px">${r[0]}</div>${btn("next", "›")}</div><em>${r[1]} • ${stances[index]}</em>${labels.map((s, i) => row(s, r[i + 2])).join("")}
 ${career ? "<small>" + c!.stance + " • 3 × 60s</small>" : btn("quickstance", "P1 • " + quick + " ↔")}${actions(btn(career ? "gym" : "home", "Kembali"), btn("fight", locked ? "Terkunci" : "Fight!", true, locked))}</div></div>`,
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
        controls +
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
      let [g, s, stance] = ui.querySelectorAll("select");
      if (c && !confirm("Ganti progres karier lama?")) return;
      c = fresh(
        safe(ui.querySelector("input")!.value) || "Rookie",
        +g.value,
        +s.value,
      );
      c.stance = stance.value;
      save();
      gym();
      break;
    }
    case "gym":
      gym();
      break;
    case "stance":
      if (c) {
        c.stance = c.stance === "Orthodox" ? "Southpaw" : "Orthodox";
        save();
        gym("Stance • " + c.stance);
      }
      break;
    case "quickstance":
      quick = quick === "Orthodox" ? "Southpaw" : "Orthodox";
      select();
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
  scene.view.burst = 0;
  b = new Bout(
    hero.stats,
    index,
    settings.difficulty,
    career ? hero.stance : quick,
  );
  scene.acc = 0;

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
    if (s === "Clinch") sound("Tie");
    else sound(s === "Hit" && target?.lowHit ? "Body" : s);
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
        scene.view.impact(target);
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
      '</div><div class="stick"><div></div></div><div class="defend">' +
      control(4, "‹ Slip") +
      control(5, "Slip ›") +
      control(6, "Block") +
      '</div><div class="punches">' +
      control(8, "Clinch") +
      moves.map((s, i) => control(i, s)).join("") +
      '</div><div class="rise" hidden><div><div></div></div><button data-key="9">GET UP!</button></div>',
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
  const rise = ui.querySelector<HTMLElement>(".rise")!;
  rise.hidden = !(
    phase === "down" &&
    b.fallen === a &&
    b.standing < 0 &&
    a.rd < 3
  );
  if (!rise.hidden)
    (rise.firstElementChild!.firstElementChild as HTMLElement).style.width =
      b.recovery + "%";
  const clinch = ui.querySelector<HTMLElement>('[data-key="8"]')!;
  const ct =
    a.uses >= 2
      ? "Limit"
      : b.cooldown > 0
        ? Math.ceil(b.cooldown) + " s"
        : "Clinch " + (2 - a.uses);
  if (clinch.dataset.ct !== ct) {
    clinch.dataset.ct = ct;
    clinch.innerHTML = "<span>C</span>" + ct;
  }
  clinch.classList.toggle(
    "ready",
    b.distance <= 57 / 62 && !b.cooldown && a.uses < 2,
  );
  let status =
    phase === "clinch"
      ? clock < 1
        ? "Clinch"
        : "Break!"
      : phase === "intro"
        ? "Round 1"
        : phase === "break"
          ? "Jeda • " + Math.ceil(4 - clock)
          : phase === "down"
            ? b.standing >= 0
              ? "Bangkit!"
              : clock < 0.6
                ? "Down!"
                : "Down • " + Math.min(10, Math.floor(clock / 0.6))
            : phase === "end"
              ? b.method === "KO"
                ? "10 • KO"
                : b.method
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
            : a.sp < 25
              ? "Atur napas"
              : b.distance > 1.18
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
      "<h2>Pause</h2>" +
        controls +
        "<br><small>Clinch dari dekat • 2× per ronde<br>Tekan Enter berulang untuk bangkit</small>" +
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
 ${tr("Combo terbaik", a.best, y.best) + tr("Perfect dodge", a.perfects, y.perfects) + tr("Clinch", a.clinches, y.clinches) + tr("Pukulan", a.thrown, y.thrown) + tr("Masuk", a.landed, y.landed) + tr("Guard break", a.breaks, y.breaks) + tr("Damage", a.damage, y.damage) + tr("Counter", a.counters, y.counters) + tr("Knockdown", y.downs, a.downs) + tr("Skor ronde selesai", a.score, y.score)}</table>
 ${career ? "<i>+$" + (r > 0 ? 200 : 60) * (index + 1) + " • +" + ((r > 0 ? 100 : 35) + index * 10) + " XP</i>" : ""}
 ${actions(btn(career ? "gym" : "home", career ? "Gym" : "Menu"), btn("selectAgain", "Ganti lawan"), btn("fight", "Rematch", true))}`),
  );
}
const heldKeys = new Map<string, number>();
function press(i: number, id: string) {
  if (mode !== "fight") return;
  if (i === 9) {
    if (b.getUp()) sound("Rise");
    return;
  }
  if (i === 8) {
    if (!b.clinch() && b.phase === "fight") {
      notice =
        b.a.uses >= 2
          ? "Limit"
          : b.cooldown
            ? "Cooldown"
            : b.distance > 57 / 62
              ? "Dekati lawan"
              : "Tunggu";
      until = performance.now() + 490;
    }
    return;
  }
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
  directions.delete(id);
  if (stick === +id) {
    stick = -1;
    sx = sy = 0;
    const dot = ui.querySelector<HTMLElement>(".stick div");
    if (dot) dot.style.transform = "";
  }
  const i = heldKeys.get(id);
  heldKeys.delete(id);
  if (i !== undefined && ![...heldKeys.values()].includes(i))
    ui.querySelector(`[data-key="${i}"]`)?.classList.remove("held");
}
function drag(e: PointerEvent) {
  const el = ui.querySelector<HTMLElement>(".stick");
  if (!el || stick !== e.pointerId) return;
  const r = el.getBoundingClientRect();
  const x = ((e.clientX - r.left - r.width / 2) / r.width) * 3,
    y = ((e.clientY - r.top - r.height / 2) / r.width) * 3;
  const d = Math.max(1, Math.hypot(x, y));
  sx = x / d;
  sy = y / d;
  el.querySelector("div")!.style.transform =
    "translate(" + sx * 46 + "px," + sy * 46 + "px)";
}
ui.onpointermove = drag;
ui.onpointerdown = (e) => {
  const pad = (e.target as Element).closest<HTMLElement>(".stick");
  if (pad && stick < 0) {
    stick = e.pointerId;
    pad.setPointerCapture(stick);
    drag(e);
    return;
  }
  let el = (e.target as Element).closest<HTMLElement>("[data-key]");
  if (el) {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    press(+el.dataset.key!, String(e.pointerId));
  }
};
window.onpointerup = window.onpointercancel = (e) =>
  release(String(e.pointerId));
const arrows = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
];
window.onkeydown = (e) => {
  if (mode === "fight" && arrows.includes(e.code)) {
    directions.add(e.code);
    e.preventDefault();
    return;
  }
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
    i = keys.indexOf(k);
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
  enemy!: Phaser.GameObjects.Image;
  layer!: Phaser.GameObjects.Image;
  view!: Ringside;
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
    const tex = this.textures.createCanvas("ring", 480, 270)!;
    this.view = new Ringside(
      tex.context,
      this.textures.get("env").getSourceImage() as HTMLImageElement,
    );
    this.layer = this.add.image(0, 0, "ring").setOrigin(0);
    home();
  }
  update(time: number, delta: number) {
    if (!mode || paused) return;
    const fight = mode === "fight" || mode === "result";
    this.layer.setVisible(fight);
    this.enemy.setVisible(mode === "home" || mode === "select");
    if (!fight) {
      this.bg.setFrame(
        mode === "gym" || mode === "profile" ? 3 : Math.floor(time / 220) % 3,
      );
      this.enemy
        .setFrame(
          (mode === "select" ? index + 1 : 7) * 36 +
            (Math.floor(time / 340) % 2),
        )
        .setScale(mode === "select" ? 1.97 : 2.75)
        .setPosition(353, mode === "select" ? 13 : 24);
      return;
    }
    const dir = (l: string, k: string) =>
      Number(directions.has(l) || directions.has(k));
    b.mx = sx + dir("ArrowRight", "KeyD") - dir("ArrowLeft", "KeyA");
    b.my = sy + dir("ArrowDown", "KeyS") - dir("ArrowUp", "KeyW");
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
    if (mode !== "result") this.view.draw(b, hero, delta);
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
