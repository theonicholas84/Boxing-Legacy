import { button as btn, portrait, pick, tale } from "./lobby";
import {
  type Career,
  offers,
  advance,
  sign,
  decline,
  transfer,
  license,
  train,
  hire,
  matchDay,
  rival,
  due,
  stage,
  ready,
} from "./career.ts";
import {
  names,
  divisions,
  titles,
  styles,
  type Fighter,
  weights,
} from "./roster.ts";
import { held, place, ranking, rec } from "./ranking.ts";
import { gyms, coaches, fees, wages, post, weekly } from "./economy.ts";
const tabs = ["Home", "Training", "Fight", "Rankings", "Finance", "Profile"];
const paths = [
  "M1 7L8 1L15 7V15H10V10H6V15H1Z",
  "M0 5H2V3H5V7H11V3H14V5H16V11H14V13H11V9H5V13H2V11H0Z",
  "M1 7V4H3V2H12V4H15V10H13V12H4V10H1ZM4 13H13V16H4Z",
  "M1 9H5V15H1ZM6 2H10V15H6ZM11 6H15V15H11Z",
  "M1 3H15V13H1ZM3 5V11H13V5ZM6 6H10V10H6Z",
  "M5 1H11V7H5ZM2 12L5 9H11L14 12V15H2Z",
];
const icon = (i: number) =>
  `<svg width="19" height="19" viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="${paths[i]}"/></svg>`;
export function belt(i: number) {
  return `<span class="medal" style="--strap:${["#7a2750", "#138475", "#b83030", "#2857ae"][i]}"><strong>${titles[i]}</strong></span>`;
}
const dollars = (v: number) => "$" + v.toLocaleString("en-US");
const time = (c: Career) => "HARI " + c.day + " / MG " + Math.ceil(c.day / 7);
const color = ["Merah", "Biru", "Toska", "Emas", "Ungu", "Putih"];
const hair = [
  "Cepak",
  "Keriting",
  "Top knot",
  "Plontos",
  "Tembaga",
  "Headband",
];
const skin = ["Sawo", "Terang", "Perunggu", "Gelap"];
const opt = (text: string, v: string) =>
  `<label><small>${text}</small>${v}</label>`;
export function creator() {
  return `<div class="showdown"><div class="topline">${btn("home", "‹ Menu")}<h2>NEW <b>CAREER</b></h2><i>AMATEUR</i></div>
 <div class="maker"><div class="weigh left"><i>Gaya bertarung</i>${portrait("draft")}<div id="draftline"></div>${pick("style", styles, 3)}</div>
 <div class="formgrid">${opt("Nama", '<input type="text" maxlength="13" value="Rookie">')}${opt("Divisi", pick("div", divisions, 0))}
 ${opt("Tubuh", pick("build", ["Ramping", "Atletis", "Kekar"], 1))}${opt("Stance", pick("stance", ["Orthodox", "Southpaw"], 0))}
 ${opt("Rambut", pick("hair", hair, 0))}${opt("Kulit", pick("skin", skin, 0))}
 ${opt("Sarung", pick("glove", color, 0))}${opt("Celana", pick("shorts", color, 1))}
 ${opt(
   "Gym / minggu",
   pick(
     "gym",
     gyms.slice(0, 2).map((v, i) => v + " $" + fees[i]),
     0,
   ),
 )}${btn("start", "Masuk gym »", true)}</div></div></div>`;
}
function stats(p: { stats: number[] }) {
  return names
    .map(
      (s, i) =>
        `<div class="stat"><span>${s}</span><div><div style="width:${p.stats[i]}%"></div></div><b>${p.stats[i]}</b></div>`,
    )
    .join("");
}
function agenda(c: Career) {
  if (c.contract)
    return matchDay(c)
      ? "Saatnya naik ring"
      : "Laga dalam " + (c.contract.date - c.day) + " hari";
  if (!c.pro)
    return ready(c)
      ? "Ambil lisensi profesional"
      : "Lisensi • 2 menang + 100 XP";
  if (due(c).length)
    return (
      "Wajib tanda tangan ≤ H" +
      Math.min(...due(c).map((i) => c.world[c.div].belts[i].due + 28))
    );
  if (held(c).length)
    return (
      "Defense wajib • H" +
      Math.min(...held(c).map((i) => c.world[c.div].belts[i].due))
    );
  if (c.regional.includes(c.div)) return "Kejar 5 besar untuk gelar dunia";
  return "Regional • 3 menang + top 15";
}
function feed(items: string[], empty: string) {
  return items.length
    ? items.map((v) => `<div class="log">${v}</div>`).join("")
    : "<p>" + empty + "</p>";
}
export class Hub {
  tab = 0;
  div = 0;
  org = 0;
  choice = 0;
  view = 0;
  detail = -1;
  page = 0;
  move = 0;
  message = "";
  reset(c: Career, tab = 0) {
    this.tab = tab;
    this.div = this.move = c.div;
    this.choice = this.view = this.page = 0;
    this.detail = -1;
    this.message = "";
  }
  display(c: Career) {
    const active = c.contract,
      locked = matchDay(c);
    let body = "";
    const own = held(c);
    const pickRank = (n: number) => place(c, n) || "—";
    const profile = `<div class="bio">${portrait("hero")}<div><i>${stage(c)}</i><h2>${c.name}</h2><em>${divisions[c.div]}</em><p>Amatir &nbsp; ${rec(c.am)}<br>Pro &nbsp; ${rec(c)} &nbsp; • &nbsp; ${c.ko} KO</p>${btn("stance", c.stance + " ↔", false, locked)}</div></div>`;
    const energy = `<div class="condition"><span>Kesiapan &nbsp; ${c.energy}%</span><span>Fatigue &nbsp; ${100 - c.energy}%</span></div><div class="meter"><div style="width:${c.energy}%;background:${c.energy < 50 ? "#fa654e" : "#5ae8d9"}"></div></div>`;
    if (this.tab === 0) {
      body = `<div class="panes homegrid"><article>${profile}${energy}<div class="mini">REP ${c.rep} &nbsp; / &nbsp; ${c.xp} XP &nbsp; / &nbsp; ${c.cups} PIALA</div></article>
 <article class="next"><i>ROAD TO GLORY &nbsp; / &nbsp; ${gyms[c.gym]}</i><h3>${agenda(c)}</h3>
 ${active ? `<p>${active.kind} • H${active.date}<br>VS ${rival(c, active.foe).name} &nbsp; / &nbsp; ${active.rounds} RD</p>` : c.pro ? `<div class="worldrow">${titles.map((v, i) => `<span>${v}<br><b>${own.includes(i) ? "★" : "#" + pickRank(i)}</b></span>`).join("")}</div>` : `<p>Piala Kota &nbsp; / &nbsp; ${c.tourney ? "Final" : "Semifinal"}<br>${c.am.w} kemenangan &nbsp; · &nbsp; ${c.xp} XP</p>`}
 <div class="duo">${btn("rest", "Istirahat +1", false, locked)}${btn("skip", active ? "Ke hari laga" : "+7 hari", false, locked)}</div>
 ${btn(locked ? "bout" : "openFight", locked ? "Naik ring »" : active ? "Lihat kontrak »" : "Buka Fight »", true)}</article></div>`;
    }
    if (this.tab === 1) {
      const captions = [
        "Heavy bag",
        "Speed bag",
        "Jump rope",
        "Sparring",
        "Mitt drills",
        "Breathing",
      ];
      body = `<div class="panes"><article><i>CAMP &nbsp; / &nbsp; ${gyms[c.gym]}</i><h3>${coaches[c.coach]}</h3>${stats(c)}${energy}</article>
 <article><i>1 HARI &nbsp; / &nbsp; −18 ENERGI &nbsp; / &nbsp; +6 XP</i>
 <div class="drills">${captions.map((v, i) => btn("t" + i, v + "<small>" + names[i] + "</small>", false, locked || c.energy < 18 || c.stats[i] >= 95)).join("")}</div>
 <div class="duo">${btn("rest", "Pulih +1 hari", true, locked)}${btn("camp", "Gym & Coach")}</div>
 <p>Gear tersisa • ${c.gear} sesi</p></article></div>`;
      if (this.detail === -2)
        body = `<div class="panes">${[gyms, coaches].map((group, j) => `<article class="camp"><i>${j ? "COACH" : "GYM"} / DAFTAR + MINGGUAN</i>${group.map((v, i) => btn((j ? "coach" : "gym") + i, v + " · $" + (j ? wages : fees)[i], (j ? c.coach : c.gym) === i, locked || (!!j && !c.pro))).join("")}<p>${j ? "Mira • Speed, Defense, Technique<br>Damar • Strength, Stamina, Recovery" : "Harbor +1 di bawah 75 • Summit +1<br>Pelatih terbuka setelah lisensi."}</p></article>`).join("")}</div>`;
    }
    if (this.tab === 2) {
      if (this.detail === -3) {
        body = `<div class="panes"><article><i>PRO LICENSE</i><h3>Pilih pelatih debut</h3><p>Rekor amatir ${rec(c.am)} tetap tersimpan. Kamu mulai dari 0-0-0 sebagai profesional.</p><em>Proses lisensi • 3 hari</em></article><article class="camp"><i>BIAYA DAFTAR + MINGGUAN</i>${coaches.map((n, i) => btn("lic" + i, n + " · $" + wages[i], i === 0, c.cash < wages[i])).join("")}</article></div>`;
      } else {
        const list = offers(c);
        this.choice = Math.min(this.choice, list.length - 1);
        const deal = list[this.choice],
          f = rival(c, deal.foe);
        body = `<div class="panes fightgrid"><article class="opcard"><div class="ophead">${portrait("foe")}<div><i>${f.nation} • ${f.age} TH</i><h2>${f.name}</h2>${tale(f)}<p>${rec(f)} &nbsp; • &nbsp; ${f.ko} KO</p></div></div>${stats(f)}</article>
 <article class="deal"><div class="pager">${btn("opprev", "‹", false, list.length === 1)}<i>${active ? "KONTRAK" : "TAWARAN " + (this.choice + 1) + " / " + list.length}</i>${btn("opnext", "›", false, list.length === 1)}</div>
 <h3>${deal.kind}</h3><em>${deal.belts.map((i) => titles[i]).join(" + ") || divisions[c.div]}</em>
 <p>H${deal.date} &nbsp; · &nbsp; ${deal.rounds} RD &nbsp; · &nbsp; Kesiapan ${c.energy}%<br>${c.pro ? "Purse " + dollars(deal.purse) + " + " + dollars(deal.bonus) + " jika menang" : "Amatir • Tanpa bayaran laga"}</p>
 ${active ? btn(locked ? "bout" : "skip", locked ? "Naik ring »" : "Lompat ke hari laga »", true) : `<div class="duo">${btn("decline", "Tolak +3 hari")}${btn("sign", "Terima", true)}</div>`}
 ${!active && ready(c) ? btn("license", "Lisensi pro »", true) : '<div class="mini">' + agenda(c) + "</div>"}</article></div>`;
      }
    }
    if (this.tab === 3) {
      const group = c.world[this.div],
        beltState = group.belts[this.org];
      const champ =
        beltState.owner < 0
          ? null
          : beltState.owner === 0
            ? c
            : group.pool.find((p) => p.id === beltState.owner)!;
      const list = ranking(c, this.div, this.org),
        f =
          this.detail === 0
            ? c
            : (group.pool.find((x) => x.id === this.detail) ?? champ);
      const challenger = list.find(
        (x) => x.id !== 0 && !held(c, this.div, x.id).length,
      );
      body = `<div class="panes rankgrid"><article><div class="filter">${pick("division", divisions, this.div)}${pick("org", titles, this.org)}</div>
 <div class="pager">${btn("backrank", "‹")}<i>RANK ${1 + 5 * this.view} – ${5 + 5 * this.view} / 15</i>${btn("nextrank", "›")}</div>
 ${list
   .slice(this.view * 5, this.view * 5 + 5)
   .map((x, i) =>
     btn(
       "bio" + x.id,
       `<b>${i + 1 + this.view * 5}</b> ${x.name}<span>${rec(x)}</span>`,
       x.id === 0,
     ),
   )
   .join("")}</article>
 <article class="scout"><div class="champ">${belt(this.org)}${champ ? btn("bio" + champ.id, "★ " + champ.name) : "VACANT"}</div>
 ${
   f
     ? `<div class="scoutline">${portrait("scout")}<div><h3>${f.name}</h3><em>${styles[f.style]} • ${f.stance}</em><p>${"age" in f ? f.nation + " · " + f.age + " th · " : ""}Rep ${f.rep} • ${rec(f)}</p></div></div><div class="mini">STR ${f.stats[0]} · SPD ${f.stats[1]} · STA ${f.stats[2]} · DEF ${f.stats[3]} · TEC ${f.stats[4]} · REC ${f.stats[5]}</div>
 ${feed(f.history.slice(this.page * 2, this.page * 2 + 2), "Belum ada laga")}${this.pages(f.history.length, 2)}`
     : "<h3>Gelar lowong</h3>"
 }
 <div class="mini">${champ ? "H" + beltState.due + " • " + beltState.defenses + " defense" : "Perebutan berikutnya"} · ${challenger?.name ?? ""}</div></article></div>`;
    }
    if (this.tab === 4) {
      body = `<div class="panes"><article><i>DOMPET &nbsp; / &nbsp; ${dollars(weekly(c))} PER MINGGU</i><h2>${dollars(c.cash)}</h2><em>+${dollars(c.income)} &nbsp; / &nbsp; −${dollars(c.expenses)}</em>
 <div class="shop">${btn("work", "Bantu gym +2 hari • +$110", true, locked || (!!active && active.date - c.day < 2))}${btn("gear", "Gear +6 sesi • $85", false, locked || c.cash < 85 || c.gear > 0)}${btn("clinic", "Fisio +1 hari • $45", false, locked || c.cash < 45 || c.energy >= 100)}</div></article>
 <article><i>TRANSAKSI • SALDO AWAL ${dollars(c.opening)}</i>${feed(
   c.ledger
     .slice(this.page * 6, this.page * 6 + 6)
     .map(
       (t) =>
         `H${t.day} &nbsp; ${t.label} <b>${t.amount > 0 ? "+" : ""}${dollars(t.amount)}</b>`,
     ),
   "Belum ada transaksi",
 )}${this.pages(c.ledger.length, 6)}</article></div>`;
    }
    if (this.tab === 5) {
      body = `<div class="panes careerlog"><article><i>${c.name} / ${stage(c)}</i><p>Amatir ${rec(c.am)} · Pro ${rec(c)} · ${c.ko} KO<br>${c.height} cm · ${weights[c.div]} kg · Reach ${c.span} cm · ${styles[c.style]}</p>
 <div class="awards">${titles.map((_, i) => `<span style="opacity:${own.includes(i) ? 1 : 0.28}">${belt(i)}</span>`).join("")}</div>
 <p>${c.collection.length} sabuk dunia · ${c.regional.length} regional · ${c.cups} piala</p>
 ${pick("move", divisions, this.move)} ${btn("transfer", "Pindah +" + (14 + 7 * Math.abs(c.div - this.move)) + " hari", false, !c.pro || !!c.contract || c.div === this.move)}</article>
 <article><div class="duo">${btn("history", "Riwayat", this.detail !== -4)}${btn("collection", "Koleksi", this.detail === -4)}</div>
 ${this.records(c)}</article></div>`;
    }
    return `<div class="hub"><div class="ribbon">${btn("home", "‹ Menu")}<h3>${tabs[this.tab]}</h3><i>${time(c)}</i><b>${dollars(c.cash)}</b></div>
 ${body}<div class="toast">${c.note || this.message || this.tip(c)}</div><div class="tabs">${tabs.map((n, i) => btn("tab" + i, icon(i) + n, this.tab === i)).join("")}</div></div>`;
  }
  tip(c: Career) {
    if (this.detail === -3)
      return "Mira mengasah teknik. Damar melatih fisik. Pelatih klub gratis.";
    if (this.detail === -2) return "Ketuk Training untuk kembali ke latihan.";
    return [
      c.energy < 72
        ? "Fatigue menurunkan atribut. Istirahat sebelum laga."
        : agenda(c),
      "Latihan berlebih menurunkan kesiapan bertanding.",
      c.pro
        ? "Sponsor otomatis mulai reputasi 18."
        : "Menangkan semifinal dan final untuk meraih Piala Kota.",
      "Pilih nama untuk melihat statistik dan laga terakhir.",
      "Bantuan klub tersedia otomatis saat biaya hidup tak terpenuhi.",
      c.pro
        ? "Pindah kelas melepas sabuk aktif. Koleksi tetap ada."
        : "Pindah kelas tersedia setelah lisensi pro.",
    ][this.tab];
  }
  pages(n: number, k: number) {
    return n <= k
      ? ""
      : `<div class="pager">${btn("older", "‹", false, !this.page)}<i>${this.page + 1} / ${Math.ceil(n / k)}</i>${btn("newer", "›", false, (this.page + 1) * k >= n)}</div>`;
  }
  records(c: Career) {
    const items =
      this.detail === -4
        ? [
            ...c.collection,
            ...c.regional.map((i) => "Regional • " + divisions[i]),
            "Piala Kota × " + c.cups,
          ]
        : c.history;
    return (
      feed(items.slice(this.page * 4, this.page * 4 + 4), "Belum ada laga") +
      this.pages(items.length, 4)
    );
  }
  selected(c: Career): Fighter | Career {
    if (this.tab === 2) return rival(c, offers(c)[this.choice].foe);
    if (this.tab === 3) {
      const d = c.world[this.div],
        id = this.detail < 0 ? d.belts[this.org].owner : this.detail;
      return d.pool.find((x) => x.id === id) ?? c;
    }
    return c;
  }
  act(c: Career, id: string) {
    const n = Number(id.match(/\d+$/)?.[0] || 0);
    this.message = "";
    c.note = "";
    if (id.startsWith("tab")) this.reset(c, n);
    else if (id.startsWith("bio")) {
      this.detail = n;
      this.page = 0;
    } else if (/^t\d$/.test(id)) {
      let v = c.stats[n];
      if (train(c, n))
        this.message = names[n] + " +" + (c.stats[n] - v) + " • +6 XP";
    } else if (id.startsWith("lic") && id !== "license") {
      if (license(c, n)) {
        this.reset(c, 2);
        this.message = "Lisensi aktif • Pilih kontrak debut";
      }
    } else if (/^(coach|gym)\d/.test(id)) {
      if (!hire(c, id.startsWith("gym") ? "gym" : "coach", n))
        this.message = "Cek saldo atau pilihan aktif";
    } else
      switch (id) {
        case "openFight":
          this.reset(c, 2);
          break;
        case "camp":
          this.detail = -2;
          break;
        case "license":
          this.detail = -3;
          break;
        case "stance":
          c.stance = c.stance === "Orthodox" ? "Southpaw" : "Orthodox";
          break;
        case "rest":
          advance(c, 1);
          break;
        case "skip":
          advance(c, c.contract ? c.contract.date - c.day : 7);
          break;
        case "opnext":
        case "opprev":
          this.choice =
            (this.choice + (id === "opnext" ? 1 : -1) + offers(c).length) %
            offers(c).length;
          break;
        case "sign":
          sign(c, this.choice);
          this.choice = 0;
          this.message = "Kontrak aktif • Latihan atau istirahat sebelum laga";
          break;
        case "decline":
          decline(c);
          this.choice = 0;
          break;
        case "backrank":
        case "nextrank":
          this.view = (this.view + (id === "nextrank" ? 1 : 2)) % 3;
          break;
        case "older":
          this.page--;
          break;
        case "newer":
          this.page++;
          break;
        case "work":
          post(c, "Bantu gym", 110);
          advance(c, 2, false);
          c.energy = Math.max(0, c.energy - 10);
          break;
        case "gear":
          if (post(c, "Perlengkapan", -85)) c.gear = 6;
          break;
        case "clinic":
          if (post(c, "Fisioterapi", -45)) {
            advance(c, 1);
            c.energy = Math.min(100, c.energy + 39);
          }
          break;
        case "history":
        case "collection":
          this.page = 0;
          this.detail = id === "history" ? -1 : -4;
          break;
        case "transfer":
          if (
            confirm(
              "Pindah ke " +
                divisions[this.move] +
                "? Sabuk aktif akan dilepas.",
            )
          ) {
            transfer(c, this.move);
            this.reset(c);
            this.message = "Persiapan selesai • " + divisions[c.div];
          }
          break;
      }
  }
}
