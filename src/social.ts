import type { Career } from "./career.ts";
import type { Fighter } from "./roster.ts";
import { limit } from "./physical.ts";
import { learn } from "./special.ts";
import { report } from "./universe.ts";
import type { Talk as Interaction } from "./accounts.ts";
export type Athlete = Career | Fighter;
export const relation = (c: Career, k: string) => c.contacts[k] ?? 0;
export function bond(c: Career, k: string, n: number) {
  c.contacts[k] = limit(relation(c, k) + n, -100, 100);
}
export function fans(p: Athlete, change: number, why: string) {
  const old = p.fans;
  const scale = change > 0 ? 1 - old / 2000000 : 1 - p.loyalty * 0.006;
  p.fans = limit(old + Math.round(change * scale), 0, 2000000);
  if ("fanLine" in p && p.fans !== old) {
    const n = p.fans - old;
    p.fanNotes.unshift(
      "H" + p.day + " · " + (n > 0 ? "+" : "") + n + " · " + why,
    );
    p.fanNotes.length = Math.min(24, p.fanNotes.length);
    const last = p.fanLine.at(-1)!;
    if (last[0] === p.day) last[1] = p.fans;
    else p.fanLine.push([p.day, p.fans]);
    if (p.fanLine.length > 36) p.fanLine.shift();
  }
}
export function audience(
  p: Athlete,
  other: Athlete,
  r: number,
  ko: boolean,
  title: boolean,
  am = false,
) {
  const rivalry = "rivalry" in p ? (p.rivalry[other.id]?.heat ?? 0) : 0;
  const crowd = limit(1 + (other.points - p.points) / 500, 0.32, 1.9);
  const reach = am
    ? 110
    : 300 + p.rep * 21 + Math.min(4500, other.fans * 0.025);
  const scale =
    (1 + Math.min(12, rivalry) * 0.045) *
    (title ? 2.3 : 1) *
    (1 + p.skills[11] / 250);
  fans(
    p,
    r > 0
      ? reach * crowd * scale * (ko ? 1.26 : 1)
      : r < 0
        ? (-p.fans * 0.032) / crowd
        : reach * 0.13,
    r > 0
      ? title
        ? "Gelar"
        : ko
          ? "Menang KO/TKO"
          : "Menang angka"
      : r < 0
        ? "Kalah"
        : "Seri",
  );
  p.loyalty = limit(p.loyalty + (r > 0 ? 2 : r < 0 ? -1 : 0), 15, 95);
}
export function invite(
  c: Career,
  kind: string,
  key: string,
  who: string,
  topic: string,
  ref = 0,
  tone = 0,
  days = 30,
) {
  if (c.retired || c.dialogs.some((x) => x.kind === kind && x.key === key))
    return;
  c.dialogs.unshift({
    kind,
    key,
    who,
    topic,
    tone,
    ref,
    expires: c.day + days,
  });
  if (c.dialogs.length > 9) c.dialogs.pop();
}
export const scripts: Record<string, string[]> = {
  Rival: [
    "Saya siap. Kita bertemu di ring.",
    "Dia belum layak menantang saya.",
    "Saya hormati dia. Beri saya waktu.",
  ],
  Promotor: [
    "Saya siap jadi andalan Anda.",
    "Saya ingin komisi lebih rendah.",
    "Kita susun jadwal jangka panjang.",
  ],
  Sponsor: [
    "Saya siap bertemu penggemar.",
    "Bayar sesuai jangkauan saya.",
    "Saya utamakan nilai merek Anda.",
  ],
  Pelatih: [
    "Fokuskan saya pada teknik.",
    "Naikkan intensitas sekarang.",
    "Saya perlu waktu untuk pulih.",
  ],
  Media: [
    "Saya ingin menginspirasi mereka.",
    "Saya akan mendominasi divisi ini.",
    "Tim saya juga layak disorot.",
  ],
  "Face-off": [
    "Saya siap dengan strategi baru.",
    "Dia tidak akan bertahan lama.",
    "Saya menghormati persiapannya.",
  ],
  Pascatanding: [
    "Saya belajar banyak malam ini.",
    "Berikan saya panggung lebih besar.",
    "Terima kasih untuk lawan dan tim.",
  ],
};
export function talk(c: Career, t: Interaction, choice: number) {
  if (
    c.retired ||
    !c.dialogs.includes(t) ||
    t.expires < c.day ||
    !scripts[t.kind]?.[choice]
  )
    return false;
  const business = t.kind === "Promotor" || t.kind === "Sponsor";
  const rival = t.kind === "Rival" || t.kind === "Face-off";
  const trust = relation(c, t.key),
    skill = c.skills[business ? 12 : 10];
  const bold = choice === 1,
    calm = choice === 2,
    likesBold = t.tone > 0;
  const fit = bold
    ? likesBold
      ? 14
      : -18
    : calm
      ? likesBold
        ? -5
        : 10
      : t.tone === 0
        ? 9
        : 0;
  const pass =
    fit +
      skill * 0.48 +
      c.skills[13] * 0.19 +
      trust * 0.32 +
      c.rep * 0.14 +
      (bold ? -9 : calm ? 3 : 4) >=
    0;
  const impact = pass ? (calm ? 9 : bold ? 3 : 5) : bold ? -11 : -3;
  bond(c, t.key, impact);
  const before = c.fans;
  fans(
    c,
    (pass || (bold && rival) ? 1 : -0.6) *
      (bold ? 145 : calm ? 24 : 72) *
      (1 + c.pop * 0.02 + c.skills[11] / 100),
    "Media • " + t.kind,
  );
  c.loyalty = limit(c.loyalty + (calm ? 3 : bold ? -2 : 1));
  if(c.plus){
    c.plus.sentiment=limit(c.plus.sentiment+(calm?3:bold?(pass?-1:-4):1));
    c.plus.social.unshift("H"+c.day+" · Fans bereaksi pada wawancara "+t.kind+": "+(calm?"Apresiasi sikap sportif.":bold?"Reaksi beragam atas pernyataan berani.":"Menunggu aksi berikutnya."));
    c.plus.social=c.plus.social.slice(0,30);
  }
  c.rep = limit(c.rep + (pass ? Number(!bold) : bold ? -2 : -1));
  learn(c.skills, business ? 12 : 10, 2);
  learn(c.skills, calm ? 13 : 11, 1);
  let reply = pass
    ? calm
      ? "Saya menghargai sikap itu."
      : bold
        ? "Berani juga. Saya tertarik."
        : "Kita sepakat."
    : bold
      ? "Buktikan dulu di ring."
      : "Saya belum yakin.";
  if (rival) {
    const x = c.rivalry[t.ref] ?? {
      name: t.who,
      w: 0,
      l: 0,
      d: 0,
      heat: 0,
      last: c.day,
    };
    x.heat = Math.max(0, x.heat + (bold ? 4 : calm ? -1 : 1));
    c.rivalry[t.ref] = x;
    if (bold) {
      report(c, c.name + " memanaskan duel vs " + t.who);
      reply = likesBold
        ? "Bagus. Saya juga suka tantangan!"
        : "Simpan ucapan itu sampai bel berbunyi.";
    }
  }
  if (t.kind === "Pelatih") {
    if (calm) c.energy = limit(c.energy + 12);
    else {
      learn(c.skills, bold ? 5 : 0, pass ? 3 : 1);
      c.energy = limit(c.energy - (bold ? 13 : 5));
    }
    reply += calm
      ? " Pulih +12."
      : bold
        ? " Latihan daya tahan."
        : " Latihan jab.";
  }
  if (
    t.kind === "Sponsor" &&
    c.sponsor?.id === t.ref &&
    pass &&
    c.sponsor.done < c.sponsor.goal
  )
    c.sponsor.done++;
  if (t.kind === "Promotor" && pass && bold) {
    c.negotiate = true;
    c.negotiationWith = t.ref;
  }
  c.dialogs.splice(c.dialogs.indexOf(t), 1);
  c.chatKeys.unshift(t.key);
  c.chatKeys.length = Math.min(48, c.chatKeys.length);
  c.chat.unshift(
    "H" +
      c.day +
      " • " +
      t.who +
      " · “" +
      scripts[t.kind][choice] +
      "” → " +
      reply +
      " (" +
      (impact > 0 ? "+" : "") +
      impact +
      ")",
  );
  c.chat.length = Math.min(48, c.chat.length);
  c.note =
    reply +
    " • Relasi " +
    (impact > 0 ? "+" : "") +
    impact +
    " • Fans " +
    (c.fans - before > 0 ? "+" : "") +
    (c.fans - before);
  return true;
}
export function calendarTalk(c: Career) {
  c.dialogs = c.dialogs.filter((t) => t.expires >= c.day);
  if (c.day - c.lastMedia >= 77 && !c.contract) {
    c.lastMedia = c.day;
    invite(
      c,
      "Media",
      "press",
      "Ringside TV",
      c.pro
        ? "Apa target Anda untuk musim ini?"
        : "Apa arti membela negara bagi Anda?",
      0,
      (c.day % 3) - 1,
    );
  }
  if (c.day - c.lastChat >= 49) {
    c.lastChat = c.day;
    invite(
      c,
      "Pelatih",
      "coach" + c.coach,
      ["Pelatih klub", "Mira", "Damar"][c.coach],
      "Bagaimana kita membagi latihan berikutnya?",
      0,
      c.coach - 1,
    );
  }
}
