import {weekly as trainingPlan, changeSession} from "./weekly";
import { extra, staff, recruit, releaseStaff, properties, buyAsset, nicknames, chooseNickname, staffPortrait } from "./careerplus";
import {
  disciplines,
  effects,
  focus,
  focusCost,
  capacity,
  used,
} from "./special.ts";
import { markets, brands, quote, promotion } from "./business.ts";
import { programs, excess, target, setPlan, travel, fatigue } from "./camp.ts";
import { rent, fees, wages, nextMonth } from "./economy.ts";
import { relation, talk, scripts } from "./social.ts";
import { button as btn, pick } from "./lobby";
import {
  acceptMail,
  advance,
  type Career,
  ready,
  sign,
  stage,
  transfer,
  license,
  offers,
} from "./career.ts";
import {
  amRanking,
  competitions,
  eventDay,
  requirement,
  tournamentOpen,
  enter,
  roundName,
} from "./competition.ts";
import { country, flag, federation } from "./nations.ts";
import {
  agencies,
  eligible,
  appeal,
  terms,
  hirePromoter,
  declineMail,
} from "./management.ts";
import {
  honours,
  retire,
  p4p,
  date,
  ownership,
  type Mail,
} from "./universe.ts";
import { natural, adjustment, changeDays, effective } from "./physical.ts";
import { divisions, names, titles, weights, styles } from "./roster.ts";
import { rec } from "./ranking.ts";
import type { Hub } from "./hub";
const links: Record<string, string> = {
  people: "Fans",
  team:"Team",
  lifestyle:"Lifestyle",
  contracts:"Kontrak",
  fightcard:"Fight card",
  social:"Social",
  nickname:"Nickname",
  skills: "Spesialisasi",
  talk: "Dialog",
  camp: "Camp",
  brands: "Sponsor",
  money: "Rincian",
  contacts: "Relasi",
  office: "Bisnis",
  media: "Statistik",
  mail: "Inbox",
  news: "Boxing News",
  time: "Kalender",
  events: "Turnamen",
  tree: "Bagan",
  promoter: "Promotor",
  weight: "Kelas & fisik",
  belts: "Sabuk",
  pound: "P4P",
  fame: "Hall of Fame",
  records: "Arsip",
  friends: "Rivalitas",
  identity: "Profil",
  amrank: "Amatir",
  scout: "Scout",
};
const groups = [
  ["mail", "news", "time", "people", "talk"],
  ["skills", "camp", "weight", "team"],
  ["events", "tree", "promoter", "contracts"],
  ["belts", "pound", "fame", "amrank"],
  ["money", "brands", "promoter", "mail"],
  ["identity", "friends", "records", "contacts", "media"],
];
const pair = (a: string, b: string) =>
  '<div class="panes extra"><article>' +
  a +
  "</article><article>" +
  b +
  "</article></div>";
const title = (a: string, b: string) => "<i>" + a + "</i><h3>" + b + "</h3>";
const row = (s: string) => '<div class="entry">' + s + "</div>";
const paragraph = (s: string) => "<p>" + s + "</p>";
const link = (m: string, txt = links[m], active = false) =>
  btn("desk-" + m, txt, active);
const records = (a: { w: number; l: number; d: number; ko: number }) =>
  rec(a) + " • " + a.ko + " KO";
export class Desk {
  mode = "";
  index = 0;
  page = 0;
  other = 0;
  counter = false;
  d = 0;
  o = 0;
  all = false;
  reset(c: Career, m = "") {
    this.mode = m;
    this.index = this.page = this.other = 0;
    this.counter = this.all = false;
    this.d = c.div;
    this.o = 0;
    if (m === "mail") {
      const first = c.mail.findIndex((m) => m.state === "Aktif");
      this.index = Math.max(0, first);
      this.page = Math.floor(this.index / 5);
    }
    if (m === "brands") this.index = c.sponsor?.id ?? 0;
    if (m === "promoter") this.index = c.management?.id ?? 0;
  }
  menu(c: Career, h: Hub) {
    const count = c.mail.filter((m) => m.state === "Aktif").length;
    const menus = groups[h.tab];
    return (
      '<div class="desklinks">' +
      (this.mode ? btn("desk-back", "‹ Kembali") : "") +
      menus
        .map((m) =>
          link(
            m,
            links[m] +
              (m === "talk" && c.dialogs.length
                ? " " + c.dialogs.length
                : m === "mail" && count
                  ? " " + count
                  : ""),
            m === this.mode,
          ),
        )
        .join("") +
      "</div>"
    );
  }
  pager(len: number, n: number, right = false) {
    const i = right ? this.other : this.page;
    if (len <= n) return "";
    return (
      '<div class="dpager">' +
      btn(right ? "dless" : "dprev", "‹", false, i <= 0) +
      "<i>" +
      (i + 1) +
      " / " +
      Math.ceil(len / n) +
      "</i>" +
      btn(right ? "dmore" : "dnext", "›", false, i + 1 >= Math.ceil(len / n)) +
      "</div>"
    );
  }
  rows(
    items: string[],
    n = 5,
    interactive = false,
    empty = "Belum ada catatan",
  ) {
    const id = interactive ? this.page : this.other;
    return (
      '<div class="entries">' +
      (items
        .slice(n * id, n * (id + 1))
        .map((x, i) =>
          interactive
            ? btn("drow" + (id * n + i), x, this.index === id * n + i)
            : row(x),
        )
        .join("") || paragraph(empty)) +
      "</div>" +
      this.pager(items.length, n, !interactive)
    );
  }
  switchField(k: string, v: number) {
    if (k === "bookdiv") this.d = v;
    else if (k === "bookorg") this.o = v;
    else return false;
    this.index = this.page = this.other = 0;
    return true;
  }
  show(c: Career, h: Hub): string {
    const n = this.index;
    const pool = c.world.flatMap((x) => x.pool);
    switch (this.mode) {
      case "team": {
        const p=extra(c);
        const role=n<3?"cutman":"manager", st=staff[n]??staff[0], t=p[role];
        return pair(title("YOUR CORNER","Staf profesional")+this.rows(staff.map(f=>f.name+" • "+f.role),5,true),title(role,st.name)+staffPortrait(st.id)+paragraph(st.nation+" · "+st.age+" TH · REP "+st.reputation+" · "+st.trait)+paragraph("Quality "+st.quality+" • Gaji $"+st.salary+"/minggu • 182 hari")+(t?.id===st.id?paragraph("Aktif s.d. H"+t.until)+btn("drelease","Akhiri kontrak"):btn("drecruit","Review & sign",true,c.rep<st.reputation-30||c.cash<st.salary))+btn("dautocoach",p.autoCoach?"Coach auto: aktif":"Delegasikan auto plan",!!p.autoCoach)+paragraph("Coach tetap dikelola di Gym."));
      }
      case "lifestyle": {
        const p=extra(c),a=properties[n]??properties[0];
        return pair(title("LIFESTYLE","Personal brand")+this.rows(properties.map((a,i)=>(p.assets.includes(i)?"✓ ":"")+a.name),5,true),title("PROPERTY / GEAR",a.name)+paragraph("$"+a.cost+" • Perawatan $"+a.upkeep+"/bulan")+paragraph(a.perk)+btn("dbuyasset","Beli",true,p.assets.includes(n)||c.cash<a.cost)+paragraph("Fans "+c.fans+" • Sentimen "+p.sentiment+"%"));
      }
      case "fightcard": {
        const e=extra(c).card;
        return e?pair(title(e.position,e.arena)+paragraph("H"+e.date+" • "+e.promoter)+paragraph(c.name+" • "+(c.contract?.kind??"Acara selesai")),title("MATCHDAY","Fight Card")+this.rows(e.fights.map((f,i)=>(i===0?"Undercard":"Co-main")+" · "+f.leftName+" vs "+f.rightName+"<br>"+f.result),4,false,"Turnamen amatir")):pair(title("MATCHDAY","Belum ada acara"),paragraph("Tandatangani kontrak untuk mengetahui acara."));
      }
      case "contracts": {
        const p=extra(c),t=p.contracts[n];
        return pair(title("CONTRACT ARCHIVE","Riwayat kontrak")+this.rows(p.contracts.map(x=>x.status+" • "+x.name),5,true),t?title(t.status,t.name)+paragraph(t.kind+" • H"+t.day+" → H"+t.date)+paragraph("Purse $"+t.purse+" • Komisi "+t.fee+"% • Bonus $"+t.bonus):title("CONTRACT","Belum ada kontrak tercatat"));
      }
      case "social": {
        const p=extra(c);
        return pair(title("FAN SENTIMENT",p.sentiment+"%")+paragraph(c.fans+" fans · loyalitas "+c.loyalty+"%")+paragraph("Sentimen mengikuti hasil laga, lawan dan aktivitas."),title("SOCIAL FEED","Komentar fans")+this.rows(p.social,4,false,"Belum ada reaksi pertandingan"));
      }
      case "nickname": {
        const p=extra(c);return pair(title("FIGHTER IDENTITY",p.nickname||c.name)+paragraph("Pilih julukan atau dapatkan melalui perjalanan karier."),this.rows(nicknames.map(x=>x||"Tanpa julukan"),5,true)+btn("dnickname","Gunakan julukan",true));
      }
      case "skills": {
        const i=Math.min(n,13),val=c.skills[i];
        const deny=c.retired?"Pensiun":used(c.skills)>=capacity||val>=100?"Batas tercapai":"";
        return pair(
          "<i>FOKUS • " +
            used(c.skills) +
            " / " +
            capacity +
            "</i>" +
            this.rows(
              disciplines.map((v, j) => v + " • " + c.skills[j]),
              5,
              true,
            ),
          title(
            i < 5 ? "OFENSIF" : i < 10 ? "DEFENSIF" : "KOMUNIKASI",
            disciplines[i],
          ) +
            row(effects[i] + " <b>" + val + "/100</b>") +
            '<div class="meter"><div style="background:#5ddcd4;width:' +
            val +
            '%"></div></div>' +
            paragraph("Tambahkan fokus ke kalender mingguan. Progres ditentukan intensitas, kondisi, coach dan kapasitas.") +
            btn("dfocus",deny||"Atur fokus mingguan",true,!!deny),
        );
      }
      case "camp": {
        const t = c.contract;
        return pair(
          title(
            "TRAINING CAMP • " + (t ? "H" + t.date : "JADWAL KOSONG"),
            divisions[c.div],
          ) +
            row(
              "Alami " +
                natural(c).toFixed(1) +
                " kg • kini " +
                c.scale.toFixed(1) +
                " kg",
            ) +
            row(
              "Target " +
                target(c).toFixed(1) +
                " • batas " +
                weights[c.div] +
                " kg",
            ) +
            row(
              "Kesiapan " +
                (100 - fatigue(c)) +
                "% • beban " +
                Math.round(c.strain),
            ) +
            paragraph(
              t
                ? "Timbang di hari laga • " +
                    (excess(c) > 0
                      ? "Meleset " + excess(c).toFixed(1) + " kg"
                      : "Dalam batas")
                : "Terima laga di Fight untuk mulai camp.",
            ) +
            link("weight"),
          title(
            "PROGRAM • " +
              (t ? Math.max(0, t.date - c.day) + " HARI" : "BELUM AKTIF"),
            programs[c.plan],
          ) +
            programs
              .map((v, j) =>
                btn(
                  "dplan" + j,
                  v,
                  c.plan === j,
                  !t || (!!t && t.date <= c.day) || c.retired,
                ),
              )
              .join("") +
            paragraph(
              [
                "Adaptasi dan energi seimbang.",
                "Lebih cepat, lebih melelahkan.",
                "Perubahan lambat, beban lebih ringan.",
              ][c.plan],
            ) +
            (t
              ? row("Perjalanan $" + travel(c, t) + " • " + t.rounds + " ronde")
              : ""),
        );
      }
      case "people": {
        const series = c.fanLine,
          lo = Math.min(...series.map((v) => v[1])),
          hi = Math.max(lo + 1, ...series.map((v) => v[1]));
        const points = series.map(([d, f]) => [
          8 +
            (334 * (d - series[0][0])) /
              Math.max(1, series.at(-1)![0] - series[0][0]),
          90 - (78 * (f - lo)) / (hi - lo),
        ]);
        const plot =
          '<svg class="trajectory" viewBox="0 0 350 104" role="img" aria-label="Pertumbuhan fans"><path stroke="#453c63" d="M0 12H350M0 50H350M0 90H350"/><polygon fill="#206c7966" points="8,99 ' +
          points.join(" ") +
          " " +
          points.at(-1)![0] +
          ',99"/><polyline stroke="#53e0d2" stroke-width="3" fill="none" points="' +
          points.join(" ") +
          '"/>' +
          points
            .map(
              ([x, y]) =>
                '<circle r="3" cx="' + x + '" cy="' + y + '" fill="#ffd46a"/>',
            )
            .join("") +
          "</svg>";
        return pair(
          title(
            "LOYALITAS " + c.loyalty + "% • POP " + c.pop,
            c.fans.toLocaleString("id-ID") + " fans",
          ) +
            plot +
            row(
              "H" +
                series[0][0] +
                " • " +
                series[0][1] +
                " fans &nbsp; → &nbsp; H" +
                c.day,
            ) +
            link("talk"),
          "<i>FAKTOR PERTUMBUHAN</i>" +
            this.rows(
              c.fanNotes,
              5,
              false,
              "Hasil pertandingan dan penampilan media akan tercatat di sini.",
            ),
        );
      }
      case "contacts": {
        const names = Object.keys(c.contacts).map((k) => [
          k,
          k === "press"
            ? "Ringside TV"
            : k.startsWith("foe")
              ? (c.rivalry[+k.slice(3)]?.name ?? "Rival")
              : k.startsWith("agency")
                ? agencies[+k.slice(6)].name
                : k.startsWith("brand")
                  ? brands[+k.slice(5)].name
                  : ["Pelatih klub", "Mira", "Damar"][+k.slice(5)],
        ]);
        return pair(
          "<i>RELASI • −100 / +100</i>" +
            this.rows(
              names.map(([k, v]) => v + " • " + c.contacts[k]),
              5,
              true,
              "Temui tim dan media di Dialog.",
            ) +
            link("talk"),
          "<i>RIWAYAT INTERAKSI</i>" +
            this.rows(
              c.chat.filter((_, i) => c.chatKeys[i] === names[n]?.[0]),
              2,
              false,
              "Belum ada percakapan.",
            ),
        );
      }
      case "media":
        return pair(
          title("CATATAN KARIER", c.name) +
            row(c.w + " W • " + c.l + " L • " + c.d + " D • " + c.ko + " KO") +
            row("Skill " + c.rating + " • fans " + c.fans) +
            row("Kualitas lawan " + c.quality) +
            link("contacts") +
            link("fame"),
          "<i>STATISTIK LAGA</i>" +
            this.rows(
              c.fightLog,
              4,
              false,
              "Statistik akan tercatat setelah laga V0.6.",
            ),
        );
      case "talk": {
        const t = c.dialogs[n];
        return pair(
          "<i>PERCAKAPAN • " +
            c.dialogs.length +
            "</i>" +
            this.rows(
              c.dialogs.map((x) => x.kind + " • " + x.who),
              5,
              true,
              "Tidak ada permintaan baru.",
            ) +
            link("contacts") +
            link("mail"),
          t
            ? "<i>" +
                t.kind +
                " • H" +
                t.expires +
                " • RELASI " +
                relation(c, t.key) +
                "</i>" +
                paragraph(t.topic) +
                '<div class="dialog">' +
                scripts[t.kind]
                  .map((v, i) => btn("dreply" + i, v, false, c.retired))
                  .join("") +
                "</div>"
            : title("RUANG MEDIA", "Tenang hari ini") +
                paragraph(
                  "Periksa lagi setelah laga, undangan promotor atau sesi wawancara.",
                ),
        );
      }
      case "money":
        return pair(
          title("TETAP • $" + c.fixed, "Tagihan") +
            row("Hidup $" + rent(c) + " • berikut H" + nextMonth(c)) +
            row("Gym $" + fees[c.gym] + " • H" + c.gymPaid) +
            row("Pelatih $" + wages[c.coach] + " • H" + c.coachPaid) +
            paragraph(
              "Iuran setiap 7 hari. Biaya hidup 12 kali per musim." +
                (c.priorExpenses
                  ? " Pengeluaran versi lama $" + c.priorExpenses + "."
                  : ""),
            ),
          title("VARIABEL • $" + c.variable, "Arus kas") +
            row("Saldo awal $" + c.opening) +
            row("Masuk $" + c.income + " • keluar $" + c.expenses) +
            row("Saldo sekarang $" + c.cash) +
            row("Transport laga $" + (c.contract ? travel(c, c.contract) : 0)) +
            link("brands"),
        );
      case "brands": {
        const b = brands[n],
          a = c.sponsor,
          active = a && a.id === n,
          t = active
            ? a
            : (c.mail.find(
                (x) =>
                  x.type === "Sponsor" && x.state === "Aktif" && x.ref === n,
              )?.quote ?? quote(c, n)),
          office = c.brands[n];
        const roster = pool
          .filter((p) => p.endorser === n)
          .map((p) => p.name + " • " + p.nation + " • " + p.fans + " fans");
        if (active) roster.unshift(c.name + " • " + c.nation);
        return pair(
          "<i>SPONSOR • " +
            (a ? "AKTIF" : "PASAR") +
            "</i>" +
            this.rows(
              brands.map(
                (x, j) => (j === a?.id ? "★ " : "") + x.name + " • " + x.sector,
              ),
              5,
              true,
            ) +
            btn("dall", this.all ? "Ketentuan" : "Roster • " + roster.length) +
            link("mail"),
          this.all
            ? "<i>" + b.name + "</i>" + this.rows(roster, 5)
            : title("POP " + b.pop + " • " + b.priority, b.name) +
                row(b.market + " • $" + office.cash) +
                row("$" + t.pay + "/bln • $" + t.bonus + "/menang") +
                (active
                  ? row(
                      "S.d. H" +
                        a.until +
                        " • Promosi " +
                        a.done +
                        "/" +
                        a.goal,
                    ) +
                    btn(
                      "dpromo",
                      "Promosi +1 hari",
                      true,
                      c.energy < 12 ||
                        a.done >= a.goal ||
                        c.retired ||
                        c.contract?.date === c.day,
                    ) +
                    paragraph("12 energi • " + a.wins + " kemenangan")
                  : paragraph(
                      !a && c.sponsorEnd >= c.day && n === 0
                        ? "Atlas V0.5 • +$100/laga s.d. H" + c.sponsorEnd
                        : "Nilai profil " +
                            quote(c, n).score +
                            " • Periksa Inbox untuk tawaran.",
                    )),
        );
      }
      case "office": {
        const a = c.offices[n];
        return pair(
          "<i>PROMOTOR • BISNIS</i>" +
            this.rows(
              agencies.map(
                (v, i) => v.name + " • " + relation(c, "agency" + i),
              ),
              5,
              true,
            ) +
            link("promoter"),
          title(markets[n], agencies[n].name) +
            row("Kas $" + a.cash) +
            row("Masuk $" + a.income + " • biaya $" + a.expense) +
            row("Relasi " + relation(c, "agency" + n)) +
            paragraph(
              "Relasi antar promotor • " +
                c.alliances[n].map((v, i) => (i === n ? "—" : v)).join(" / "),
            ),
        );
      }
      case "time":
        return pair(
          title(date(c.day), "Kalender karier") +
            paragraph(
              c.contract
                ? "Jadwal terkunci sampai H" + c.contract.date
                : "Lompati waktu. Kalender berhenti saat kewajiban gelar jatuh tempo.",
            ) +
            row(
              "Pulih • " +
                (c.injury > c.day
                  ? "cedera sampai H" + c.injury
                  : c.readyDay > c.day
                    ? "sampai H" + c.readyDay
                    : "siap"),
            ) +
            row("Usia " + c.age + " • " + (c.pro ? "Pro" : "Amatir")) +
            '<div class="duo">' +
            [7, 28, 91]
              .map((d) =>
                btn(
                  "dadvance" + d,
                  "+" + d + " hari",
                  d === 28,
                  c.retired || c.contract?.date === c.day,
                ),
              )
              .join("") +
            "</div>",
          title("DUNIA TINJU", c.npcFights + " laga pro") +
            row(c.amFights + " duel antar-amatir") +
            row(c.debuts + " pendatang baru") +
            row(c.archive.length + " pensiun") +
            row(
              c.management
                ? "Kontrak s.d. H" + c.management.expires
                : "Tanpa kontrak promotor",
            ) +
            link("news"),
        );
      case "mail": {
        const m = c.mail[n];
        const detail = m
          ? title(m.type + " • H" + m.deadline, m.subject) +
            row("Dari " + m.sender) +
            paragraph(m.detail) +
            (m.state === "Aktif"
              ? '<div class="duo">' +
                btn("dno", "Tolak") +
                btn(
                  "dyes",
                  [
                    "Kontrak",
                    "Seleksi",
                    "Promosi",
                    "Evaluasi",
                    "Saldo",
                  ].includes(m.type)
                    ? "Baca"
                    : "Terima",
                  true,
                ) +
                "</div>" +
                (m.type === "Promotor" ? link("promoter", "Negosiasi »") : "")
              : row(m.state))
          : "";
        return pair(
          "<i>SURAT • BATAS RESPON</i>" +
            this.rows(
              c.mail.map(
                (x) =>
                  (x.state === "Aktif" ? "● " : "✓ ") +
                  x.type +
                  " · " +
                  x.sender,
              ),
              5,
              true,
              "Belum ada pesan",
            ),
          detail || title("INBOX", "Belum ada surat"),
        );
      }
      case "news": {
        const feed = this.all ? c.amNews : c.news;
        return pair(
          title("RINGSIDE • " + date(c.day), "Boxing News") +
            paragraph(feed[0] || "Berita muncul saat kalender berjalan.") +
            btn("dall", this.all ? "Berita pro" : "Berita amatir") +
            link("time"),
          "<i>HASIL & PERISTIWA</i>" + this.rows(feed, 4),
        );
      }
      case "events": {
        const events = competitions(c),
          why = requirement(c, n);
        return pair(
          "<i>" +
            federation(c.nation) +
            "</i>" +
            this.rows(
              events.map((e, j) => "H" + eventDay(c, j) + " · " + e),
              7,
              true,
            ),
          title("AMATIR • " + c.amPoints + " PTS", events[n]) +
            row((n ? "8" : "4") + " peserta • " + date(eventDay(c, n))) +
            row(
              c.team
                ? "Tim nasional " + country(c.nation)
                : "Seleksi via medali nasional",
            ) +
            paragraph(why || "Tanpa purse • Sistem gugur • 3 ronde") +
            btn(
              "denter",
              tournamentOpen(c) ? "Turnamen aktif" : "Daftar & buka Fight",
              true,
              !!why || tournamentOpen(c) || !!c.contract,
            ) +
            link("amrank"),
        );
      }
      case "tree": {
        const b = c.bracket;
        if (!b)
          return pair(
            title("PIALA & MEDALI", "Bagan turnamen") +
              paragraph(
                "Pilih turnamen atau terima tawaran Piala Kota melalui Fight.",
              ) +
              link("events"),
            "<i>PRESTASI AMATIR</i>" +
              this.rows(c.medals.map((m) => m.event + " • " + m.kind)),
          );
        const f = (i: number) =>
          i ? (c.amateurs.find((a) => a.id === i)?.name ?? "Alumni") : c.name;
        const pairs = b.winner
          ? [b.winner + " ★"]
          : b.entrants
              .map((id, i) =>
                i % 2
                  ? ""
                  : f(id) +
                    (i + 1 < b.entrants.length
                      ? " vs " + f(b.entrants[i + 1])
                      : " ★"),
              )
              .filter(Boolean);
        return pair(
          title(b.finished ? b.medal : roundName(b), competitions(c)[b.level]) +
            pairs.map(row).join("") +
            btn("tab2", "Fight »", true, !(!b.finished && !c.retired)),
          "<i>HASIL • PEMENANG DI KANAN</i>" + this.rows(b.lines, 5),
        );
      }
      case "amrank": {
        const order = amRanking(c);
        const x = order[n] ?? order[0];
        return pair(
          "<i>RANK • SIRKUIT AMATIR</i>" +
            this.rows(
              order.map(
                (v, i) =>
                  i +
                  1 +
                  " " +
                  flag(v.nation) +
                  " " +
                  v.name +
                  " • " +
                  v.points,
              ),
              5,
              true,
            ),
          title(federation(x.nation), x.name) +
            row(x.points + " poin • " + x.w + " menang • " + x.l + " kalah") +
            row("Peringkatmu #" + (order.findIndex((x) => !x.id) + 1)) +
            paragraph(
              c.medals.length + " medali • " + c.amPoints + " poin prestasi",
            ) +
            link("events"),
        );
      }
      case "promoter": {
        const a = agencies[n],
          held = c.management,
          active = held?.id === n,
          p = active ? held : terms(c, n, this.counter);
        const can =
          eligible(c, n) &&
          !held &&
          !c.contract &&
          (c.pro || ready(c)) &&
          !c.retired;
        const names = pool
          .filter((f) => f.agency === n)
          .map((f) => flag(f.nation) + f.name + " • " + divisions[f.div]);
        names.unshift(
          ...c.amateurs
            .filter((f) => f.scout === n)
            .map((f) => flag(f.nation) + f.name + " • Binaan amatir"),
        );
        if (active) names.unshift(c.name + " • " + divisions[c.div]);
        return pair(
          "<i>MINAT " +
            appeal(c) +
            " • SIMULASI FIKTIF</i>" +
            this.rows(
              agencies.map(
                (a, i) =>
                  (held?.id === i ? "★ " : eligible(c, i) ? "◆ " : "· ") +
                  a.name,
              ),
              5,
              true,
            ) +
            btn("dall", this.all ? "Ketentuan" : "Roster • " + names.length) +
            link("office"),
          this.all
            ? "<i>" + a.name + "</i>" + this.rows(names, 5)
            : title(
                "REP " + a.prestige + " • PASAR " + a.market + "/5",
                a.name,
              ) +
                row(a.plan) +
                row(
                  "$" +
                    p.paid +
                    " • " +
                    p.months +
                    " bln • " +
                    p.split +
                    "% purse",
                ) +
                row(p.done + "/" + p.target + " laga • sampai H" + p.expires) +
                (active
                  ? paragraph("Aktif • Bonus jika target tercapai.")
                  : can
                    ? '<div class="duo">' +
                      btn(
                        "dterms",
                        this.counter ? "Penawaran awal" : "Negosiasi",
                      ) +
                      btn("dagree", c.pro ? "Setuju" : "Debut pro", true) +
                      "</div>" +
                      paragraph(
                        this.counter
                          ? "Komisi turun, durasi +6 bulan, target +1 laga."
                          : "Kontrak baru • Pelatih klub saat debut.",
                      )
                    : paragraph(
                        held
                          ? "Tunggu kontrak aktif selesai."
                          : !c.pro && !ready(c)
                            ? "Butuh 2 menang, 100 XP dan turnamen selesai."
                            : c.contract
                              ? "Selesaikan laga dahulu."
                              : "Minat belum cukup. Tingkatkan prestasi.",
                      )),
        );
      }
      case "weight": {
        const d = h.move,
          next = d !== c.div,
          cost = adjustment(c, d),
          now = effective(c),
          future = effective(c, d, next ? cost : c.adapt);
        return pair(
          title(
            "BERAT ALAMI " + natural(c).toFixed(1) + " KG",
            divisions[c.div],
          ) +
            row(
              weights[c.div] +
                " kg di ring • " +
                c.height +
                " cm • " +
                c.age +
                " th",
            ) +
            pick("move", divisions, d) +
            paragraph(
              next
                ? "Persiapan " +
                    changeDays(c, d) +
                    " hari • adaptasi " +
                    cost +
                    " hari. Sabuk dilepas."
                : c.adapt + " hari adaptasi tersisa • sesi fisik mempercepat.",
            ) +
            btn(
              "transfer",
              "Pindah ke " + weights[d] + " kg",
              true,
              !next || !c.pro || !!c.contract || c.injury > c.day || c.retired,
            ),
          "<i>DASAR / RING / PROYEKSI</i>" +
            names
              .map((v, i) =>
                row(
                  v +
                    " <b>" +
                    c.stats[i] +
                    " &nbsp; / &nbsp; " +
                    now[i] +
                    " &nbsp; / &nbsp; " +
                    future[i] +
                    "</b>",
                ),
              )
              .join("") +
            "<small>Fatigue sekarang • Potensi " +
            c.potential +
            "</small>",
        );
      }
      case "belts": {
        const entries = c.historyBook
            .filter((x) => x.org === this.o && x.div === this.d)
            .reverse(),
          e = entries[n];
        const head =
          '<div class="filter">' +
          pick("bookdiv", divisions, this.d) +
          pick("bookorg", titles, this.o) +
          "</div>";
        return pair(
          head +
            this.rows(
              entries.map(
                (x) => x.name + " • H" + x.from + "–" + (x.to || "kini"),
              ),
              5,
              true,
            ),
          e
            ? title(
                e.peak === 4 ? "UNDISPUTED" : e.peak > 1 ? "UNIFIED" : "JUARA",
                e.name,
              ) +
                row(
                  "H" +
                    e.from +
                    " – " +
                    (e.to ? "H" + e.to + " • " + e.reason : "aktif"),
                ) +
                row(
                  "Defense " +
                    (e.before + e.def.filter((z) => z[2] !== "L").length) +
                    " • " +
                    honours(c, e.id).divs +
                    " kelas",
                ) +
                this.rows(
                  e.def.map(
                    ([day, foe, result]) =>
                      "H" + day + " · " + result + " · " + foe,
                  ),
                  3,
                  false,
                  e.before
                    ? "Detail lama tidak tercatat"
                    : "Belum ada pertahanan",
                )
            : paragraph("Belum ada pemegang gelar sejak awal arsip."),
        );
      }
      case "pound": {
        const order = p4p(c),
          f = order[n],
          stars = honours(c, f.id);
        return pair(
          "<i>POUND FOR POUND</i>" +
            this.rows(
              order.map(
                (v, i) =>
                  i + 1 + " " + flag(v.nation) + v.name + " • " + v.rating,
              ),
              5,
              true,
            ),
          title(divisions[f.div], flag(f.nation) + f.name) +
            row(records(f)) +
            row(stars.divs + " kelas juara • " + stars.belts + " sabuk") +
            row("Kualitas " + f.quality + " • " + f.winRun + " W beruntun") +
            row("Skill " + f.rating + " • REP " + f.rep + " • POP " + f.pop) +
            row(f.fans + " fans • $" + ("wallet" in f ? f.wallet : f.cash)) +
            link("belts"),
        );
      }
      case "records":
      case "fame": {
        const fame = this.mode === "fame",
          list = c.archive
            .slice()
            .reverse()
            .filter((x) => !fame || x.hall);
        const f = list[n];
        return pair(
          "<i>" +
            (fame ? "HALL OF FAME" : "PENSIUN") +
            " • " +
            list.length +
            "</i>" +
            this.rows(
              list.map((f) => flag(f.nation) + f.name + " · H" + f.day),
              5,
              true,
              "Belum ada yang memenuhi syarat.",
            ),
          f
            ? title(f.hall ? "HALL OF FAME" : "PENSIUN • H" + f.day, f.name) +
                row("Usia " + f.age + " • " + records(f)) +
                row("Puncak " + f.peak + " sabuk serentak") +
                row(f.belts + " sabuk • " + f.def + " pertahanan") +
                row("Streak " + f.run + " • Kualitas " + f.quality) +
                link(fame ? "records" : "fame")
            : title("LEGACY", "Kriteria legenda") +
                paragraph(
                  "Empat sabuk, juara lintas kelas, enam pertahanan, juara dengan 32 kemenangan atau emas Olimpiade.",
                ) +
                link(fame ? "records" : "fame"),
        );
      }
      case "friends": {
        const list = Object.values(c.rivalry).sort((a, b) => b.heat - a.heat),
          r = list[n];
        return pair(
          "<i>RIVALITAS • INTENSITAS</i>" +
            this.rows(
              list.map((v) => v.name + " • " + v.heat),
              5,
              true,
              "Mulai karier pro untuk membangun rivalitas.",
            ),
          r
            ? title("PERTEMUAN • H" + r.last, r.name) +
                row(rec(r) + " • intensitas " + r.heat) +
                this.rows(
                  c.history.filter((l) => l.includes(" · " + r.name + " · ")),
                  4,
                )
            : paragraph(
                "Duel ketat, kekalahan dan laga gelar menambah intensitas.",
              ),
        );
      }
      case "scout": {
        const f = h.selected(c);
        return pair(
          title(country(f.nation), flag(f.nation) + f.name) +
            row(f.age + " th • " + styles[f.style] + " • " + f.stance) +
            row(
              f.height +
                " cm • " +
                weights[f.div] +
                " kg • jangkauan " +
                f.span,
            ) +
            row(records(f) + " • potensi " + f.potential) +
            row("Skill " + f.rating + " • REP " + f.rep + " • POP " + f.pop) +
            row(f.fans + " fans • $" + ("wallet" in f ? f.wallet : f.cash)) +
            row(
              "Kondisi " +
                ("energy" in f ? f.energy : f.condition) +
                "% • " +
                (agencies[f.agency]?.name ?? "Amatir"),
            ),
          "<i>ATRIBUT DI RING</i>" +
            effective(f)
              .map((v, i) => row(names[i] + " <b>" + v + "</b>"))
              .join("") +
            paragraph(
              f.blocked
                ? "Perlu " + f.blocked + " kemenangan lagi"
                : ownership(c, f.div, f.id) + " gelar aktif",
            ),
        );
      }
      default: {
        const hnr = honours(c, 0);
        return pair(
          title(stage(c), flag(c.nation) + c.name) +
            row(
              country(c.nation) + " • " + c.age + " tahun • " + styles[c.style],
            ) +
            row("Amatir " + rec(c.am) + " • Pro " + records(c)) +
            row("REP " + c.rep + " • POP " + c.pop + " • Skill " + c.rating) +
            row(
              "Terbaik " +
                c.bestRun +
                " beruntun • " +
                hnr.divs +
                " kelas juara",
            ) +
            btn(
              "dretire",
              c.retired ? "Pensiun" : "Akhiri karier",
              false,
              c.retired || !!c.contract,
            ) +
            link("weight"),
          "<i>MEDALI & PRESTASI</i>" +
            this.rows(
              [
                ...c.medals.map(
                  (m) => m.kind + " • " + m.event + " • H" + m.day,
                ),
                ...c.collection,
                ...c.regional.map((d) => "Regional • " + divisions[d]),
              ],
              5,
            ),
        );
      }
    }
  }
  action(c: Career, h: Hub, id: string) {
    if (id.startsWith("desk-")) {
      const mode = id.slice(5);
      const from = this.mode === "mail" ? c.mail[this.index] : undefined;
      if (mode === "back") {
        this.mode = "";
        return true;
      }
      this.reset(c, mode);
      if (mode === "office") this.index = Math.min(4, c.agency);
      if (mode === "events" && tournamentOpen(c)) this.index = c.bracket!.level;
      if (mode === "belts") {
        this.d = h.div;
        this.o = h.org;
      }
      if (mode === "promoter" && from?.type === "Promotor" && !c.management)
        this.index = from.ref;
      return true;
    }
    if (!this.mode || !id.startsWith("d")) return false;
    const n = Number(id.match(/\d+$/)?.[0] ?? 0);
    const m = c.mail[this.index];
    if (id === "drecruit") { h.message=recruit(c,this.index)?"Kontrak staf aktif":"Tidak memenuhi syarat"; }
    else if(id==="dautocoach") {const p=extra(c);p.autoCoach=!p.autoCoach;}
    else if(id==="drelease") {h.message=releaseStaff(c,this.index<3?"cutman":"manager")?"Staf dilepas":"Saldo tidak cukup";}
    else if(id==="dbuyasset") {h.message=buyAsset(c,this.index)?"Aset diperoleh":"Tidak tersedia";}
    else if(id==="dnickname") chooseNickname(c,this.index);
    else if (id === "dfocus") {
      const plan=trainingPlan(c);
      plan.focus=this.index;
      changeSession(c,(c.day-1)%7,this.index>=10?6:4);
      h.reset(c,1);
      h.message="Fokus ditambahkan ke kalender";
    }
    else if (id.startsWith("dplan")) setPlan(c, n);
    else if (id === "dpromo") promotion(c, advance);
    else if (id.startsWith("dreply")) {
      talk(c, c.dialogs[this.index], n);
      this.index = this.page = 0;
    } else if (id.startsWith("dadvance")) advance(c, n);
    else if (id.startsWith("drow")) {
      this.index = n;
      this.other = 0;
      this.counter = false;
    } else if (id === "dprev" || id === "dnext") {
      this.page += id === "dnext" ? 1 : -1;
      this.index = 5 * this.page;
      this.other = 0;
    } else if (id === "dmore" || id === "dless")
      this.other += id === "dmore" ? 1 : -1;
    else if (id === "dall") {
      this.all = !this.all;
      this.other = 0;
    } else if (id === "dterms") this.counter = !this.counter;
    else if (id === "denter") {
      if (enter(c, this.index)) h.reset(c, 2);
    } else if (
      id === "dretire" &&
      confirm(
        "Akhiri karier dan lepas semua sabuk? Riwayat akan tetap tersimpan.",
      )
    ) {
      retire(c);
      h.reset(c, 5);
    } else if (id === "dagree") {
      if (
        c.pro
          ? hirePromoter(c, this.index, this.counter)
          : license(c, 0, this.index, this.counter)
      ) {
        h.reset(c, 2);
        h.message = "Kontrak ditandatangani";
      }
    } else if (id === "dno" && m) declineMail(c, m);
    else if (id === "dyes" && m) {
      if (acceptMail(c, m)) {
        h.reset(
          c,
          [
            "Tantangan",
            "Turnamen",
            "Gelar",
            "Rematch",
            "Mandatory",
            "Promotor",
          ].includes(m.type)
            ? 2
            : 0,
        );
        h.message = "Pesan diproses";
      } else {
        h.message = "Tidak tersedia • cek jadwal, ranking atau kontrak";
      }
    }
    return true;
  }
}
