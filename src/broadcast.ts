import type { Bout } from "./engine.ts";
import type { Card, Entrant } from "./match.ts";
import type { Career } from "./career.ts";
import { flag, country } from "./nations.ts";
import { button as btn, portrait } from "./lobby.ts";
import { weights, divisions, arenas } from "./roster.ts";
import { excess, fatigue, target, travel } from "./camp.ts";
import type { Stats } from "./judging.ts";
export const format = (p: Entrant) =>
  p.w === undefined ? "" : p.w + "-" + p.l + "-" + p.d;
export const accuracy = (p: { landed: number; thrown: number }) =>
  Math.round((100 * p.landed) / Math.max(1, p.thrown));
export function bill(c: Career, card: Card) {
  const t = c.contract!,
    f = card.right,
    x = excess(c);
  const fighter = (p: Entrant, left: boolean) =>
    "<article>" +
    portrait(left ? "red" : "blue") +
    "<h3>" +
    flag(p.nation!) +
    p.name + (left && c.plus?.nickname ? " · "+c.plus.nickname:"") +
    "</h3><span>" +
    country(p.nation!) +
    " • " +
    (left && !c.pro ? [c.am.w, c.am.l, c.am.d].join("-") : format(p)) +
    "</span><b>" +
    (left ? c.scale : weights[p.div] - 0.2).toFixed(1) +
    " kg</b></article>";
  let actions = btn("weighpass", "Masuk arena »", true);
  if (x > 0)
    actions =
      (x <= 1
        ? btn(
            "weighretry",
            "Timbang ulang • −" + (Math.round(x * 15) + 6) + " kesiapan",
            true,
          )
        : "") +
      (x <= 2.5 ? btn("weighcatch", "Non-gelar • −23% purse") : "") +
      btn("weighcancel", "Batalkan • REP −5");
  return (
    '<div class="weighnight"><header>' +
    btn("gym", "‹ Hub") +
    "<i>OFFICIAL WEIGH-IN &nbsp; / &nbsp; H" +
    c.day +
    "</i><span>" +
    t.rounds +
    ' RD</span></header><div class="versus">' +
    fighter(c, true) +
    "<div><i>" +
    divisions[c.div] +
    "</i><h2>VS</h2><em>" +
    (card.title || t.kind) +
    "</em><p>Batas " +
    weights[c.div] +
    " kg • Target " +
    target(c).toFixed(1) +
    " kg<br>Kesiapan " +
    (100 - fatigue(c)) +
    "% • Perjalanan $" +
    travel(c, t) +
    "</p><strong>" +
    (x ? "MELESET " + x.toFixed(1) + " KG" : "LOLOS TIMBANG") +
    "</strong></div>" +
    fighter(f, false) +
    "</div><footer>" +
    actions +
    "</footer></div>"
  );
}
export function announce(c: Card) {
  const desc = (p: Entrant) =>
    flag(p.nation ?? "ID") + " " + p.name + (p.nickname?" · "+p.nickname:"") + " " + format(p);
  return (
    '<div class="billing">' +
    desc(c.left) +
    " <b>VS</b> " +
    desc(c.right) +
    "</div><small>" +
    arenas[c.arena] +
    " • " +
    c.rounds +
    " RD" +
    (c.title ? " • " + c.title : "") +
    "</small>"
  );
}
export function scorePanel(b: Bout, c: Card, index: number) {
  const r = b.judges.rows[index],
    count = b.judges.rows.length;
  const line = (title: string, key: (x: Stats) => number | string) =>
    '<div class="line"><b>' +
    key(r.red) +
    "</b>" +
    title +
    "<b>" +
    key(r.blue) +
    "</b></div>";
  const total = b.judges.totals.slice(0, b.amateur ? 1 : 3);
  const points = (a: number[]) => a.join(" – ");
  return (
    '<div class="ringsheet"><header>' +
    btn("scoreback", "‹ Hasil") +
    "<i>OFFICIAL SCORECARD</i><span>" +
    (b.judges.label || b.method) +
    '</span></header><div class="cols"><article><h3>' +
    c.left.name +
    " &nbsp; • &nbsp; " +
    c.right.name +
    "</h3>" +
    '<div class="line muted"><b>Juri</b>Ronde ' +
    (index + 1) +
    "<b>Total</b></div>" +
    total
      .map(
        (v, i) =>
          '<div class="line"><b>' +
          (b.amateur ? "Amatir" : ["A", "B", "C"][i]) +
          "</b>" +
          (r.cards[i] ? points(r.cards[i]) : "—") +
          "<b>" +
          points(v) +
          "</b></div>",
      )
      .join("") +
    "<p>" +
    (r.complete
      ? "Nilai sudut merah di kiri, biru di kanan."
      : "Laga dihentikan. Ronde ini tidak dinilai.") +
    "</p></article><article>" +
    line("Masuk / pukulan", (p) => p.landed + " / " + p.thrown) +
    line("Akurasi", (p) => accuracy(p) + "%") +
    line("Damage", (p) => Math.round(p.damage)) +
    line("Knockdown diterima", (p) => p.downs) +
    line("Block + slip", (p) => p.blocks + p.dodged) +
    line("Counter", (p) => p.counters) +
    line("Tekanan efektif", (p) => p.pressure) +
    line("Kontrol ring", (p) => p.control.toFixed(1) + "s") +
    "</article></div>" +
    "<footer>" +
    Array.from({ length: count }, (_, i) =>
      btn("score" + i, String(i + 1), i === index),
    ).join("") +
    "</footer></div>"
  );
}
