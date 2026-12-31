import { settings } from "./audio";
import type { Quick, Entrant } from "./match";
import { arenas, divisions, roster, styles, weights } from "./roster";
export const pick = (
  id: string,
  labels: readonly string[],
  selected: number,
  values?: number[],
) =>
  `<select aria-label="${id}" data-field="${id}">${labels.map((s, i) => `<option value="${values?.[i] ?? i}" ${selected === (values?.[i] ?? i) ? "selected" : ""}>${s}</option>`).join("")}</select>`;
export const button = (
  act: string,
  text: string,
  hot = false,
  disabled = false,
) =>
  `<button data-action="${act}" class="${hot ? "hot" : ""}" ${disabled ? "disabled" : ""}>${text}</button>`;
export const portrait = (side: string) =>
  `<canvas width="116" height="162" class="face" data-face="${side}"></canvas>`;
export function tale(p: Entrant) {
  return `<div class="tale"><em>${styles[p.style]}</em> · ${p.stance}<br>${p.height} CM &nbsp; ${weights[p.div]} KG &nbsp; REACH ${p.span}</div>`;
}
export const diff = ["Santai", "Normal", "Pro"];
export function exhibition(q: Quick) {
  const list = roster(q.div).map((f) => f.name),
    { left, right } = q.card;
  const side = (s: string, f: Entrant, i: number) =>
    `<div class="weigh ${s}"><i>${s === "left" ? "P1 • Red corner" : "CPU • Blue corner"}</i>${pick(s, list, i)}${portrait(s)}${tale(f)}</div>`;
  return `<div class="showdown"><div class="topline">${button("home", "‹ Menu")}<h2>QUICK <b>FIGHT</b></h2><small>EXHIBITION</small></div>
 <div class="vsgrid">${side("left", left, q.left)}
 <div class="configure"><i>Divisi</i>${pick("div", divisions, q.div)}<i>Arena</i>${pick("arena", arenas, q.arena)}<i>Ronde</i>${pick(
   "rounds",
   [1, 3, 4, 6, 8, 10, 12].map(
     (n) => n + " × " + (settings.duration === 120 ? 120 : 60) + "s",
   ),
   q.rounds,
   [1, 3, 4, 6, 8, 10, 12],
 )}<i>AI</i>${pick("difficulty", diff, q.difficulty)}</div>
 ${side("right", right, q.right)}</div>
 <div class="quickfoot">${button("quickstance", "P1 · " + left.stance + " ↔")}<span>Rekor karier aman</span>${button("fight", "FIGHT! »", true)}</div></div>`;
}
