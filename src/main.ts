import { chooseNickname } from "./careerplus";
import { weekly, autoPlan, changeSession } from "./weekly";
import { Tape } from "./tape.ts";
import { accuracy, bill, scorePanel, announce } from "./broadcast.ts";
import { weigh } from "./camp.ts";
const tape = new Tape();
import { codes } from "./nations";
import { Ringside } from "./ringside";
import { Hub, creator } from "./hub";
import { Quick, makeBout, type Card, type Entrant } from "./match";
import { exhibition, button as btn } from "./lobby";
import { load, key, persist } from "./storage";
import { look, arenas, weights } from "./roster";
import { post, fees } from "./economy";
import "./glory.css";
import Phaser from "phaser";
import "./style.css";
import "./beyond.css";
import { fresh, settle, card, matchDay } from "./career.ts";
import { Bout, moves } from "./engine.ts";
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
  b: Bout,
  paused = false,
  settled = false;
let current: Card,
  reward = "",
  notice = "",
  until = 0;
let scene: Ring;
const keys = ["j", "k", "l", "i", "q", "e", "shift", " ", "c", "enter"];
const directions = new Set<string>();
let stick = -1,
  sx = 0,
  sy = 0,
  quick = new Quick();
const hub = new Hub();
const controls =
  "<small>WASD / panah • Gerak &nbsp; Q / E • Dodge<br>Shift • Block &nbsp; C • Clinch &nbsp; Esc • Pause<br>J / K / L / I • Jab / Straight / Hook / Uppercut<br>Spasi • Kepala / badan &nbsp; Enter • Get up!<br>HP • Geser stik kiri dan ketuk tombol aksi</small>";

const holds = new Set<string>();

const safe = (s: string) =>
  s
    .replace(/[^a-zA-Z0-9 ._-]/g, "")
    .trim()
    .slice(0, 13);
const row = (a: string, b: string | number) =>
  `<div class="row">${a}<b>${b}</b></div>`;
const panel = (html: string) =>
  `<div class="shade"><div class="panel">${html}</div></div>`;
const actions = (...items: string[]) =>
  '<div class="actions">' + items.join("") + "</div>";
function save() {
  try {
    if (c) persist(localStorage, c);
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
    `<div class="home"><i>★ &nbsp; RINGSIDE ARCADE &nbsp; ★</i><h1>BOXING<br><b>LEGACY</b></h1><nav>${c ? btn("gym", "Continue Career", true) : ""}${btn("new", "Career Mode", !c)}${btn("quick", "Quick Fight")}${btn("settings", "Settings")}</nav><footer><small>V0.7 • The Sweet Science</small></footer></div>`,
  );
}
function paint(
  canvas: HTMLCanvasElement,
  p: Entrant,
  right = false,
  head = false,
  hp = 100,
) {
  const ctx = canvas.getContext("2d")!,
    renderer = scene.view,
    old = renderer.ctx;
  const preview = new Bout(p.stats, 0, 1, p.stance);
  preview.a.hp = hp;
  preview.a.style = p.style;
  preview.a.look = p;
  preview.a.x = preview.a.y = 0;
  preview.a.angle = right ? 2.58 : 0.56;
  preview.a.steps.reset(preview.a);
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (head) ctx.translate(-219, -82);
  else ctx.translate(-182, -46);
  renderer.ctx = ctx;
  renderer.fighter(preview, preview.a, 0);
  renderer.ctx = old;
  ctx.restore();
}
const field = (name: string) =>
  +ui.querySelector<HTMLSelectElement>('[data-field="' + name + '"]')!.value;
function draft() {
  const div = field("div"),
    build = field("build"),
    h = 167 + 3 * div + (2 - build) * 4;
  return {
    ...look(div),
    height: h,
    span: h + 4 - build,
    build,
    style: field("style"),
    skin: field("skin"),
    hair: field("hair"),
    glove: field("glove"),
    shorts: field("shorts"),
    name: safe(ui.querySelector("input")!.value) || "Rookie",
    stance: field("stance") ? "Southpaw" : "Orthodox",
    stats: [45, 45, 45, 45, 45, 45],
  };
}
function refreshDraft() {
  const p = draft();
  paint(ui.querySelector("canvas")!, p);
  ui.querySelector("#draftline")!.textContent =
    p.height + " cm · " + weights[p.div] + " kg · Reach " + p.span;
}
function gym() {
  if (!c) return home();
  paused = false;
  page("gym", hub.display(c));
  const cv = ui.querySelector("canvas");
  if (cv) paint(cv, hub.selected(c), hub.tab === 2);
}
function select() {
  career = false;
  page("select", exhibition(quick));
  const list = ui.querySelectorAll("canvas");
  paint(list[0], quick.card.left);
  paint(list[1], quick.card.right, true);
}
ui.onchange = (e) => {
  const t = e.target as HTMLSelectElement;
  const v = +t.value,
    k = t.dataset.field;
  if (!k) return;
  if (mode === "select") {
    quick.change(k, v);
    select();
  }
  if (mode === "new") refreshDraft();
  if (mode === "gym") {
    if(c && (k.startsWith("weekSlot") || ["weeklyPreset","weeklyIntensity","weeklyFocus"].includes(k))){
      if(k.startsWith("weekSlot")) changeSession(c,+k.slice(8),v);
      if(k==="weeklyPreset") autoPlan(c,v);
      if(k==="weeklyIntensity") weekly(c).intensity=v;
      if(k==="weeklyFocus") weekly(c).focus=v;
      persist(localStorage,c);
      gym(); return;
    }
    if (hub.desk.switchField(k, v)) {
      gym();
      return;
    }
    if (k === "move") hub.move = v;
    else {
      if (k === "org") hub.org = v;
      else hub.div = v;
      hub.view = hub.page = 0;
      hub.detail = -1;
    }
    gym();
  }
};
function options() {
  page(
    "settings",
    panel(
      "<h2>Settings</h2>" +
        row(
          "Durasi ronde",
          '<select data-opt="duration"><option value="60">Arcade • 60 dtk</option><option value="120" ' +
            (settings.duration === 120 ? "selected" : "") +
            ">Extended • 120 dtk</option></select>",
        ) +
        ["effects", "crowd"]
          .map((s, i) =>
            row(
              i ? "Penonton" : "Efek suara",
              `<input type=range data-opt="${s}" value="${settings[s]}">`,
            ),
          )
          .join("") +
        row(
          "Kesulitan AI (Quick Fight)",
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
  if (mode === "weigh" && c && id.startsWith("weigh")) {
    const choice = id.slice(5);
    if (
      choice === "cancel" &&
      !confirm("Batalkan kontrak laga dan kehilangan 5 REP?")
    )
      return;
    if (weigh(c, choice)) {
      save();
      if (choice === "cancel") {
        hub.reset(c);
        gym();
      } else start();
    }
    return;
  }
  if (id === "replay" && mode === "result") {
    page(
      "replay",
      '<canvas width="480" height="270"></canvas><i class="repeat">◉ REPLAY • ' +
        b.method +
        "</i>" +
        btn("scoreback", "Lewati »"),
    );
    const cv = ui.querySelector("canvas")!;
    tape.show(cv, () => mode === "replay" && cv.isConnected, result);
    return;
  }
  if (id === "scoreback") {
    result();
    return;
  }
  if (id.startsWith("score")) {
    page("scores", scorePanel(b, current, Number(id.slice(5))));
    return;
  }
  if (mode === "gym" && c && id !== "home" && id !== "bout") {
    hub.act(c, id);
    // Reading a long title ledger or scrolling the news should not serialize a world.
    if (
      !/^(desk-|drow|dprev|dnext|dmore|dless|dall|dterms|bio|opprev|opnext|backrank|nextrank|older|newer|history|collection)/.test(
        id,
      )
    )
      save();
    gym();
    return;
  }
  switch (id) {
    case "home":
      home();
      break;
    case "new":
      page("new", creator());
      refreshDraft();
      break;
    case "start": {
      if (c && !confirm("Ganti progres karier lama?")) return;
      const p = draft();
      c = Object.assign(
        fresh(
          p.name,
          p.glove,
          p.shorts,
          p.div,
          Math.floor(Math.random() * 2147483645) + 1,
          codes[field("nation")],
          18 + field("age"),
        ),
        p,
      );
      c.gym = field("gym");
      chooseNickname(c,field("nickname"));
      post(c, "Pendaftaran gym", -fees[c.gym]);
      hub.reset(c);
      save();
      gym();
      break;
    }
    case "gym":
      if (c) {
        if (mode === "home") save();
        hub.reset(c);
      }
      gym();
      break;
    case "quick":
      quick.difficulty = settings.difficulty;
      select();
      break;
    case "selectAgain":
      select();
      break;
    case "quickstance":
      quick.stance =
        quick.card.left.stance === "Orthodox" ? "Southpaw" : "Orthodox";
      select();
      break;
    case "bout":
      if (c && matchDay(c)) {
        career = true;
        if (c.checked) {
          start();
          return;
        }
        const fight = card(c, settings.difficulty);
        page("weigh", bill(c, fight));
        const cv = ui.querySelectorAll("canvas");
        paint(cv[0], fight.left);
        paint(cv[1], fight.right, true);
      }
      break;
    case "fast":
      fast();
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
  }
};
function fast() {
  if (mode !== "fight") return;
  if (b.phase === "intro") b.reset(true);
  else if (b.phase === "end") result();
}
function start() {
  current = career ? card(c!, settings.difficulty) : quick.card;
  tape.reset();
  current.seconds = settings.duration === 120 ? 120 : 60;
  reward = "";
  scene.view.burst = 0;
  scene.view.reaction = 0;
  scene.view.setArena(current.arena);
  b = makeBout(current);
  if (career && !c!.pro) current.left = { ...current.left, ...c!.am };
  sound("Crowd", 0.48 + b.crowd * 0.8);
  scene.acc = 0;

  until = 0;
  settled = false;
  paused = false;
  notice = "";
  b.event = (s, target) => {
    if (s === "End") {
      scene.view.reaction = 2600;
      sound(b.result > 0 ? "Win" : "Bell");
      sound("Crowd", 0.66 + b.crowd * 0.68);
      if (career && !settled) {
        reward = settle(c!, b.result, b.judges.label || b.method, {
          control: b.a.control,
          punches: b.a.punches,
          blocks: b.a.blocks,
          dodged: b.a.dodged,
          counters: b.a.counters,
          rounds: b.round,
          landed: b.a.landed,
          thrown: b.a.thrown,
          taken: b.b.damage,
          damage: b.a.damage,
          downs: b.a.downs,
        });
        save();
        settled = true;
      }
      return;
    }
    if (s === "Clinch") sound("Tie");
    else sound(s === "Hit" && target?.lowHit ? "Body" : s);
    if (s === "Down") scene.view.reaction = 1800;
    if (s === "Bell" || s === "Down") sound("Crowd", 0.66 + b.crowd * 0.68);
    if (
      target &&
      (s === "Hit" || s === "Counter") &&
      (target === b.a ? b.b : b.a).move >= 2
    ) {
      if (!scene.view.reaction) sound("Crowd", 0.66 + b.crowd * 0.68);
      scene.view.reaction = 900;
    }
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
  const bar = (name: string, x: number) =>
    `<div class="hud" style="left:${x}px"><canvas class="mug" width="46" height="43"></canvas>${name}<span class="guardLabel">GUARD</span><div class="track"><div></div></div><div class="track"><div></div></div><div class="track"><div></div></div></div>`;
  const control = (i: number, t: string) =>
    `<button data-key="${i}"><span>${keys[i]}</span>${t}</button>`;
  page(
    "fight",
    bar(current.left.name, 12) +
      bar(current.right.name, 552) +
      '<div class="announcement" hidden></div><button class="fast" data-action="fast">Skip »</button><div class="combo"></div><button class="target" data-key="7"></button><div class="timer"></div><div class="notice"></div><div class="signal"></div><div class="pausebox">' +
      btn(
        "pause",
        '<svg width="21" height="23" viewBox="0 0 21 23" role="img" aria-label="Pause"><path fill="currentColor" d="M2 1H8V22H2ZM13 1H19V22H13Z"/></svg>',
      ) +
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
  ui.dataset.phase = "";
  updateHUD();
}
let meters: HTMLElement[] = [],
  lastTime = "";
function updateHUD() {
  const { a, b: y, phase, clock } = b;
  const show = phase === "intro" || phase === "end" || phase === "break";
  if (ui.dataset.phase !== phase) {
    ui.dataset.phase = phase;
    const note = ui.querySelector<HTMLElement>(".announcement")!;
    note.hidden = !show;
    ui.querySelector<HTMLElement>(".fast")!.hidden = !show || phase === "break";
    if (show)
      note.innerHTML =
        phase === "intro"
          ? announce(current)
          : phase === "break"
            ? "R" +
              b.round +
              " • " +
              b.judges.rows
                .at(-1)!
                .cards.map((v) => v.join("–"))
                .join(" / ")
            : (b.result
                ? (b.result > 0 ? current.left.name : current.right.name) +
                  " • " +
                  (b.judges.label || b.method)
                : "Seri") + (b.title && b.result ? " &nbsp; ★ " + b.title : "");
  }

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
    if (hud.dataset.wear !== wear) {
      hud.dataset.wear = wear;
      paint(
        hud.querySelector("canvas")!,
        i ? current.right : current.left,
        !!i,
        true,
        hp,
      );
    }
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
      "/" +
      b.rounds +
      "</i><br>" +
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
    a.rd < (b.amateur ? 2 : 3)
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
    phase === "fight" &&
      b.inPocket &&
      !b.cooldown &&
      !a.busy &&
      !b.freeze &&
      a.uses < 2,
  );
  let status =
    phase === "doctor"
      ? "Doctor • Pemeriksaan"
      : phase === "clinch"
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
    panel(`<i>${b.judges.label || b.method} • Ronde ${b.round}</i><h2>${r > 0 ? (career && current.title ? "★ JUARA ★" : "Victory") : r < 0 ? "Defeat" : "Draw"}</h2>
 <table><tr><th>${current.left.name}</th><th>VS</th><th>${current.right.name}</th></tr>
 ${tr("Combo terbaik", a.best, y.best) + tr("Perfect dodge", a.perfects, y.perfects) + tr("Clinch", a.clinches, y.clinches) + tr("Pukulan", a.thrown, y.thrown) + tr("Masuk", a.landed, y.landed) + tr("Guard break", a.breaks, y.breaks) + tr("Damage", a.damage, y.damage) + tr("Counter", a.counters, y.counters) + tr("Knockdown", y.downs, a.downs) + tr("Akurasi %", accuracy(a), accuracy(y))}</table>
 <div class="resultlinks">${btn("score0", "Scorecard")}${b.method.endsWith("KO") && tape.length ? btn("replay", "Replay »") : ""}${career ? "<i>" + reward + "</i>" : ""}</div>
 ${career ? actions(btn("gym", "Career Hub", true)) : actions(btn("home", "Menu"), btn("selectAgain", "Ganti lawan"), btn("fight", "Rematch", true))}`),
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
            : !b.inPocket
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
  if (
    mode === "fight" &&
    ["intro", "end"].includes(b.phase) &&
    e.code === "Enter"
  ) {
    e.preventDefault();
    if (!e.repeat) fast();
    return;
  }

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
  if (mode === "replay" && (e.code === "Enter" || e.key === "Escape")) {
    result();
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
    const fight = ["fight", "result", "scores", "replay"].includes(mode);
    this.layer.setVisible(fight);
    this.enemy.setVisible(mode === "home");
    if (!fight) {
      this.bg.setFrame(mode === "gym" ? 3 : Math.floor(time / 220) % 3);
      this.enemy
        .setFrame(7 * 36 + (Math.floor(time / 340) % 2))
        .setScale(2.75)
        .setPosition(353, 24);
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
      if (b.phase === "end" && b.clock > 4.2) result();
    }
    if (mode === "fight" && !paused) {
      this.view.draw(b, delta);
      tape.record(this.view.ctx.canvas, b, delta);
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
