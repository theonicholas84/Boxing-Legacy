export const countries: Record<string, [string, string, string, string]> = {
  ID: ["Indonesia", "Asia", "e63244 fff", "h"],
  JP: ["Jepang", "Asia", "fff", "jp"],
  PH: ["Filipina", "Asia", "2256c3 e33545", "ph"],
  TH: ["Thailand", "Asia", "d43248 fff 142668 142668 fff d43248", "h"],
  KR: ["Korea Selatan", "Asia", "fff", "kr"],
  IN: ["India", "Asia", "fc982d fff 248c45", "in"],
  SG: ["Singapura", "Asia", "e63244 fff", "sg"],
  GB: ["Britania", "Eropa", "21398d", "gb"],
  FR: ["Prancis", "Eropa", "12358e fff e53242", "v"],
  ES: ["Spanyol", "Eropa", "c91c36 ffce35 ffce35 c91c36", "h"],
  IT: ["Italia", "Eropa", "00945a fff e53242", "v"],
  PT: ["Portugal", "Eropa", "218a54 218a54 d32434 d32434 d32434", "pt"],
  US: [
    "Amerika Serikat",
    "Amerika",
    "b6243a fff b6243a fff b6243a fff b6243a",
    "us",
  ],
  CA: ["Kanada", "Amerika", "dd223d fff fff dd223d", "ca"],
  BR: ["Brasil", "Amerika", "158244", "br"],
  AR: ["Argentina", "Amerika", "71beee fff 71beee", "ar"],
  CL: ["Chile", "Amerika", "fff e63244", "cl"],
  MX: ["Meksiko", "Amerika", "167657 fff d42341", "mx"],
  NG: ["Nigeria", "Afrika", "168653 fff 168653", "v"],
  MA: ["Maroko", "Afrika", "c82c3a", "ma"],
  EG: ["Mesir", "Afrika", "d12c43 fff 161616", "eg"],
  GH: ["Ghana", "Afrika", "d32635 ffc633 218e46", "gh"],
  AU: ["Australia", "Oseania", "152c77", "au"],
  NZ: ["Selandia Baru", "Oseania", "172965", "nz"],
};
export const codes = Object.keys(countries);
export const country = (n: string) => countries[n]?.[0] || n;
export const continent = (n: string) => countries[n]?.[1] || "Asia";
export const federation = (n: string) => "Federasi Tinju " + country(n);
export function flag(n: string) {
  const [, , ink, m] = countries[n] ?? countries.ID;
  const stripes = ink.split(" "),
    v = ["v", "pt", "ca", "mx"].includes(m);
  const circle = (color: string, r = 2) =>
    '<circle cx="12" cy="8" r="' + r + '" fill="#' + color + '"/>';
  const add: Record<string, string> = {
    jp: circle("c92648", 4.7),
    in: circle("18276a"),
    kr:
      circle("df3446", 4) +
      '<path fill="#114fa0" d="M8 8Q10 5 12 8T16 8A4 4 0 0 1 8 8"/>',
    us: '<path fill="#122f71" d="M0 0H11V9H0Z"/>',
    br:
      '<path fill="#ffd04b" d="M2 8L12 1L22 8L12 15Z"/>' + circle("0c3582", 4),
    ph: '<path fill="white" d="M0 0V16L10 8Z"/>',
    ca: '<path fill="#de3042" d="M12 3L14 7L17 6L14 11H10L7 6L10 7Z"/>',
    mx: circle("a47635"),
    ma: circle("136741", 3),
    ar: circle("ffb732"),
    eg: circle("c19424"),
    gh: circle("111"),
    pt: circle("e8b348"),
    cl: '<path fill="#154d99" d="M0 0H9V8H0Z"/>',
    sg: '<circle fill="white" cx="5" cy="4" r="2"/>',
    gb: '<path stroke="white" stroke-width="3" d="M0 0L24 16M0 16L24 0"/><path stroke="white" stroke-width="6" d="M12 0V16M0 8H24"/><path stroke="#d32940" stroke-width="3" d="M12 0V16M0 8H24"/>',
  };
  if (m === "au" || m === "nz")
    add[m] =
      '<path stroke="white" stroke-width="2" d="M5 0V8M0 4H10"/><path stroke="' +
      (m === "au" ? "white" : "red") +
      '" stroke-width="2" d="M17 4h2M14 8h2M19 12h2"/>';
  return (
    '<svg class="flag" role="img" aria-label="' +
    country(n) +
    '" viewBox="0 0 24 16">' +
    stripes
      .map(
        (x, i) =>
          '<rect x="' +
          (v ? (i * 24) / stripes.length : 0) +
          '" y="' +
          (v ? 0 : (i * 16) / stripes.length) +
          '" width="' +
          (v ? 24 / stripes.length + 0.15 : 24) +
          '" height="' +
          (v ? 16 : 16 / stripes.length + 0.15) +
          '" fill="#' +
          x +
          '"/>',
      )
      .join("") +
    (add[m] || "") +
    "</svg>"
  );
}
