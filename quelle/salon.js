/* ============================================================
   Ladenzeile (Interview 28.11., Punkt 9): Salon Hahnenkamm (Frisuren, Haarfarben, Haarschmuck) und – seit 27.12. als Abteilung
   im Salon (vorher eigener Laden „Tattoo-Studio Abziehbild“) – kleine Klebe-Tattoos, abwaschbar. Lustige Kleinigkeiten für Ritas Porträt.
   Die Teile sind ganz normale Kleiderschrank-Teile (D_SKINS, fuer: "rita", laden: "salon" | "tattoo"):
   gleicher Besitz (S.skins.besitz), gleiches Tragen (S.skins.an.rita), gleiche Sicherung, gleiches Rückgängig.
   Plätze: frisur · farbe · straehne · haar (Haarschmuck, teilt sich den Platz mit Tango-Rose und Blumen) · tattoo-wange · tattoo-hals.
   Gemalt wird in ritaSVG (figuren.js): L.haar ersetzt Ritas Bob (hinten/vorn), L.haut legt die Tattoos auf die Haut.
   „Meine eigene Frisur“ = Platz frisur leer (und farbe leer = eigene Farbe). Nichts davon wird je gelöscht.
   Lade-Reihenfolge: nach laden2.js und VOR main.js – die Teile müssen in SKIN_MAP stehen, bevor migrieren() läuft.
   ============================================================ */

/* ---------- Farben: Ritas eigenes Haar (wie im Porträt) und die Salon-Farben ----------
   h: Haar hinten · v: vorn · l: helle Fläche · g: Glanzstrich · s: Strähne an der Seite */
const SA_EIGEN = { h: "#AFA184", v: "#C6B999", l: "#D8CFBA", g: "#E6E2D8", s: "#DCD6C8" };
const SA_OHR = "#DDB596"; // Ritas Haut (#F0C9AA), etwas dunkler – für Frisuren, die das Ohr zeigen

/* ---------- Frisuren (Ritas Kopf: Gesicht 31,7–68,3, Stirn ab y 28,5, Kinn 75,4) ----------
   hinten: hinter dem Gesicht · form: Haar vorn (auch Maske für die Strähne) · deko: Licht und Linien darüber · ohr: Ohren zeigen */
const SA_FRISUR = {
  bob: P => ({ hinten: `<path d="M22 56 Q17 20 50 15 Q83 20 78 56 Q78 68 71 72 L66 71 Q70 42 50 37 Q30 42 34 71 L29 72 Q22 68 22 56Z" fill="${P.h}"/>`,
    form: "M29 44 Q31 19 54 19 Q74 22 73 45 Q66 31 50 32 Q40 33 34 40 Q31 43 29 46Z",
    deko: `<path d="M33 38 Q40 27 56 26 Q46 31 41 39Z" fill="${P.l}"/><path d="M44 23 Q55 20 66 27" stroke="${P.g}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/><path d="M27 50 Q26 60 30 68" stroke="${P.s}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>` }),
  dutt: P => ({ ohr: true, hinten: `<ellipse cx="50" cy="21.6" rx="8" ry="4.4" fill="${P.h}"/><circle cx="50" cy="14.6" r="9.4" fill="${P.h}"/><path d="M42.4 15.6 Q44.6 8 50.6 7.6 Q56.4 7.8 57.8 13" stroke="${P.v}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M44.6 19.4 Q50 22.6 56 18.6" stroke="${avMix(P.h, "#2A1A12", .25)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>`,
    form: "M31 48 Q28.6 22 50 20.4 Q71.4 22 69 48 Q67.4 35.6 60.4 32 Q55 30.4 50 31 Q45 30.4 39.6 32 Q32.6 35.6 31 48Z",
    deko: `<path d="M39.6 25.6 Q46 22 54 22.6" stroke="${P.g}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/><path d="M32.2 44.6 Q30.2 52 32.8 58.4 M67.8 44.6 Q69.6 50.4 67.4 55.6" stroke="${P.v}" stroke-width="1.2" fill="none" stroke-linecap="round"/>` }),
  knoten: P => ({ ohr: true, hinten: `<ellipse cx="50" cy="19.6" rx="5.6" ry="3.4" fill="${P.h}"/><circle cx="50" cy="12.8" r="7.4" fill="${P.h}"/><path d="M50 8.6 A4 4 0 1 1 46.2 13.8 A2.4 2.4 0 1 1 49.2 11.2" stroke="${avMix(P.h, "#2A1A12", .3)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/><path d="M45 9.4 Q48 6.6 52 6.8" stroke="${P.g}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>`,
    form: "M31.4 47 Q29.6 22.6 50 21 Q70.4 22.6 68.6 47 Q67.6 37 62 33 Q56 30.2 50 30.8 Q44 30.2 38 33 Q32.4 37 31.4 47Z",
    deko: `<path d="M50 21.4 L50 30.4" stroke="${avMix(P.v, "#2A1A12", .3)}" stroke-width=".9" stroke-linecap="round" opacity=".7"/><path d="M38 27.6 Q43 23.6 48.4 23.2 M51.6 23.2 Q57 23.6 62 27.6" stroke="${P.g}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".85"/>
      <path d="M50 20.6 L44.2 17.6 Q43.2 20.6 44.4 23.4Z M50 20.6 L55.8 17.6 Q56.8 20.6 55.6 23.4Z" fill="#A8283A"/><path d="M49 21 L46.8 25.6 L48.4 25.2Z M51 21 L53.2 25.6 L51.6 25.2Z" fill="#8E1E2E"/><circle cx="50" cy="20.6" r="1.6" fill="#8E1E2E"/><path d="M45 19 Q46 18.4 47 18.8" stroke="#D86070" stroke-width=".6" fill="none" opacity=".8"/>` }),
  locken: P => ({ hinten: [[25.4, 62, 8], [24, 50, 9], [26, 37, 9.6], [33, 25.6, 10], [43.4, 18.4, 10], [56.6, 18.4, 10], [67, 25.6, 10], [74, 37, 9.6], [76, 50, 9], [74.6, 62, 8], [29.6, 71, 6.4], [70.4, 71, 6.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.h}"/>`).join("")
      + `<path d="M19 50 Q21 46 24 48 M21 36 Q24 32 27 35 M72 35 Q75 32 78 36 M76 48 Q79 46 81 50 M22 62 Q25 59 28 62 M72 62 Q75 59 78 62" stroke="${P.v}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>`,
    kreise: [[36, 33.4, 5.4], [42.4, 29, 5.6], [49.4, 27.6, 5.8], [56.6, 28.6, 5.6], [63.4, 33, 5.4], [33, 40, 4.2], [67, 40, 4.2], [46, 23.4, 4.6], [54, 23.4, 4.6]],
    deko: `<path d="M33.2 34.4 Q36 37.8 38.8 34.4 M46.4 28.8 Q49.4 32.4 52.4 28.8 M60.6 34 Q63.4 37.4 66.2 34 M39.8 30 Q42.4 33.4 45 30 M54 29.6 Q56.6 33 59.2 29.6" stroke="${avMix(P.v, "#2A1A12", .3)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".6"/><path d="M43 20.4 Q47 18 51 18.6" stroke="${P.g}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>` }),
  zopf: P => {
    const kette = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.06 + i / 12 * .88), x = 50 + Math.cos(a) * 20.8, y = 46 + Math.sin(a) * 23.6, w = a * 180 / Math.PI + 90 + (i % 2 ? 24 : -24);
      kette.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4" ry="2.7" fill="${i % 2 ? P.l : P.v}" stroke="${avMix(P.v, "#2A1A12", .22)}" stroke-width=".5" transform="rotate(${w.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`); }
    return { ohr: true, hinten: `<path d="M31 50 Q28.6 22 50 20.6 Q71.4 22 69 50 Z" fill="${P.h}"/>`,
      form: "M31.6 47 Q29.6 23.4 50 22 Q70.4 23.4 68.4 47 Q67 37 61 33.4 Q55.6 31 50 31.4 Q44.4 31 39 33.4 Q33 37 31.6 47Z",
      deko: `<g>${kette.join("")}</g><path d="M37 27.4 Q50 21.6 63 27.4" stroke="${P.g}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".6"/>` }; },
  foehn: P => ({ hinten: `<path d="M17 58 Q11 14 50 9 Q89 14 83 58 Q83 70.6 75 74.6 Q70.4 72.6 66 71 Q70 42 50 37 Q30 42 34 71 Q29.6 72.6 25 74.6 Q17 70.6 17 58Z" fill="${P.h}"/><path d="M25 74.6 Q19.4 76.6 17.6 71.6 M75 74.6 Q80.6 76.6 82.4 71.6" stroke="${P.h}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    form: "M27 46 Q26 14 54 14.6 Q78 16.6 75.6 46 Q67.6 29 50 30.8 Q39 31.8 33 39 Q29.6 43 27 48Z",
    deko: `<path d="M31 37 Q37 22 55 20.6 Q44 25.6 38.6 37.6Z" fill="${P.l}"/><path d="M43 19 Q56 15.4 68 23.4 M60 25 Q66 27 70 32" stroke="${P.g}" stroke-width="1.9" fill="none" stroke-linecap="round" opacity=".9"/><path d="M22.6 52 Q21.6 62 25.4 70" stroke="${P.s}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>
      <g fill="#FFF6D8"><path d="M77.6 15.4 l.7 2 l2 .7 l-2 .7 l-.7 2 l-.7 -2 l-2 -.7 l2 -.7Z"/><path d="M84 25.4 l.5 1.4 l1.4 .5 l-1.4 .5 l-.5 1.4 l-.5 -1.4 l-1.4 -.5 l1.4 -.5Z"/></g>` }),
  pony: P => ({ hinten: `<path d="M22.4 56 Q18 20 50 15.6 Q82 20 77.6 56 L77.8 70.4 L66 70.8 Q70 42 50 37 Q30 42 34 70.8 L22.2 70.4Z" fill="${P.h}"/>`,
    form: "M30 46 Q28.4 19.4 50 18.4 Q71.6 19.4 70 46 L67.4 46 L67 39.8 Q50 37.8 33 39.8 L32.6 46Z",
    deko: `<path d="M38 30.4 L37.6 39.4 M44 29.4 L43.8 38.6 M50 29 L50 38.4 M56 29.4 L56.2 38.6 M62 30.4 L62.4 39.4" stroke="${avMix(P.v, "#2A1A12", .3)}" stroke-width=".8" stroke-linecap="round" opacity=".45"/><path d="M38 24.4 Q50 21 62 24.4" stroke="${P.g}" stroke-width="1.9" fill="none" stroke-linecap="round" opacity=".9"/><path d="M26 52 L26.2 66" stroke="${P.s}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>` }),
  pferd: P => ({ ohr: true, hinten: `<path d="M61 20 Q74 16 77 30 Q80 44 76 58 Q73.6 64 71 57 Q73 44 69.4 33 Q66.6 26 61 25Z" fill="${P.h}"/><path d="M70 30 Q73.6 40 72.6 52" stroke="${P.v}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>`,
    form: "M31.4 47 Q29.4 22 50 20.6 Q70.6 22 68.6 47 Q67.4 36 61 32.6 Q55.6 30.4 50 30.8 Q44.4 30.4 39 32.6 Q32.6 36 31.4 47Z",
    deko: `<path d="M38.6 26 Q45 22.4 53 22.8 M56 23.2 Q61 24.4 64.6 28" stroke="${P.g}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/><ellipse cx="64.4" cy="24.2" rx="2.4" ry="3.2" fill="#3E7FB8" transform="rotate(30 64.4 24.2)"/><path d="M63.4 22.4 Q64.8 23 65.2 25" stroke="#8FB8E0" stroke-width=".6" fill="none"/>` }),
  welle: P => ({ hinten: `<path d="M24 54 Q19 21 50 16 Q81 21 76 54 Q76 64 70 67 L66.4 66 Q70 42 50 37 Q30 42 33.6 66 L30 67 Q24 64 24 54Z" fill="${P.h}"/>`,
    form: "M29.6 46 Q29 19.6 50 18.4 Q71 19.6 70.4 46 Q68.4 42 69 38 Q66 34 66.6 30.6 Q60 30.4 57 27.6 Q53 31.4 46 30.4 Q42 33.4 37 33 Q35 37.4 32 39.4 Q32.6 43 29.6 46Z",
    deko: `<path d="M34 30 Q38 26 42 28 Q46 30 50 26 Q54 22.4 58 24.6 Q62 27 66 24.4 M31.6 38 Q34.4 34.6 37.6 36.4" stroke="${P.l}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M38 22.6 Q44 20.4 50 21.4" stroke="${P.g}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/><path d="M25.6 50 Q27.6 54 25.8 58 Q24 62 26.4 65" stroke="${P.s}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>` })
};
let SA_N = 0;
/* Haar für ritaSVG: Frisur × Farbe (+ Strähne, liegt nur auf dem Haar vorn) */
function saHaar(frisur, P, straehne) {
  const F = (SA_FRISUR[frisur] || SA_FRISUR.bob)(P), id = "sah" + (++SA_N);
  const form = F.form ? `<path d="${F.form}" fill="${P.v}"/>` : (F.kreise || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.v}"/>`).join("");
  const maske = F.form ? `<path d="${F.form}"/>` : (F.kreise || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  const ohr = F.ohr ? `<ellipse cx="31.4" cy="51" rx="2.7" ry="4.4" fill="${SA_OHR}"/><ellipse cx="68.6" cy="51" rx="2.7" ry="4.4" fill="${SA_OHR}"/>` : "";
  const st = straehne ? `<defs><clipPath id="${id}">${maske}</clipPath></defs><g clip-path="url(#${id})"><path d="M36.6 10 L44.6 10 L37.4 52 L29.4 52Z" fill="${straehne}" opacity=".88"/><path d="M41.6 12 L35 48" stroke="#FFFFFF" stroke-width=".9" opacity=".45" stroke-linecap="round"/></g>` : "";
  return { hinten: (F.hinten || "") + ohr, vorn: form + F.deko + st };
}
/* ---------- Tattoo-Motive (Kasten −10…10, Mitte 0/0). gross: Schriftzug nur auf dem Abziehbild lesbar ---------- */
const SA_MOTIV = {
  herz: () => `<path d="M0 7 C-9 0.6 -8 -6.6 -3.6 -6.6 C-1.6 -6.6 0 -5 0 -3.2 C0 -5 1.6 -6.6 3.6 -6.6 C8 -6.6 9 0.6 0 7Z" fill="#D23A48"/><path d="M-5 -3.6 Q-4.4 -5 -3 -5" stroke="#FFFFFF" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".7"/>`,
  huhn: () => `<path d="M-7 3 Q-9 -2 -6 -4 Q-5 0 -2 1Z" fill="#C9913C"/><ellipse cx="-1" cy="3" rx="7" ry="5.4" fill="#E4B24F"/><circle cx="4" cy="-3" r="4.4" fill="#E4B24F"/><circle cx="2.4" cy="-7.4" r="1.7" fill="#D9473A"/><circle cx="4.6" cy="-8.4" r="1.9" fill="#D9473A"/><circle cx="6.6" cy="-7.4" r="1.5" fill="#D9473A"/><path d="M8 -3.6 L11 -2.4 L8 -1.2Z" fill="#F4B92A"/><circle cx="5.2" cy="-3.6" r="1.1" fill="#1C2620"/><path d="M-4 3 Q-1 0 2 3 Q0 6 -3 5.4Z" fill="#CC913C"/><path d="M-4 8.6 L-4 10 M1 8.6 L1 10" stroke="#D9921C" stroke-width="1.1" stroke-linecap="round"/>`,
  noten: () => `<path d="M1.4 9.6 Q-1.6 10 -1.4 7.6 Q-1.2 5.8 1 6.2 L-.2 -8 Q.6 -10.4 2.4 -8.8 Q4.2 -6.4 -.8 -1.8 Q-4.8 1.8 -2.8 4.8 Q-.8 7.4 2.6 5.8 Q5 4.2 3.4 1.6 Q1.6 -.6 -1 1.2" stroke="#2A2E3A" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-.2" cy="9" r="1.3" fill="#2A2E3A"/>`,
  kanel: () => `<ellipse cx="0" cy="1" rx="8.6" ry="6.6" fill="#B8783E"/><path d="M0 1 m-1 0 a1.6 1.4 0 1 1 2.6 .8 a3.6 3 0 1 1 -5.8 -1.6 a5.6 4.6 0 1 1 9.4 2.6" stroke="#7A4A22" stroke-width="1.3" fill="none" stroke-linecap="round"/>${[[-5, -2.6], [-1.4, -4.4], [3, -3.8], [5.6, .4], [-6, 2.4], [1, 5.4], [-3, 5]].map(([x, y]) => `<rect x="${x}" y="${y}" width="1.3" height=".9" rx=".3" fill="#FFFDF5"/>`).join("")}`,
  anker: () => `<g stroke="#2C4A7A" stroke-width="1.7" fill="none" stroke-linecap="round"><circle cx="0" cy="-7.4" r="2"/><path d="M0 -5.4 V8.4 M-4.4 -2.6 H4.4 M-7 3.4 Q-5.4 8.6 0 8.6 Q5.4 8.6 7 3.4"/></g><path d="M-8.4 4.6 L-6.6 1.8 L-5.4 4.8Z M8.4 4.6 L6.6 1.8 L5.4 4.8Z" fill="#2C4A7A"/>`,
  rose: () => `<path d="M-2 4 Q-8 6 -9 1 Q-5 0 -2 3Z" fill="#4F8A45"/><path d="M2 5 Q8 8 9 3 Q5 1.6 2 4Z" fill="#5D9A50"/><path d="M0 5 L0 10" stroke="#4F8A45" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="-1" r="6.2" fill="#A51E28"/><circle cx="0" cy="-1.2" r="4.6" fill="#C8303A"/><path d="M.4 -4.4 Q3.6 -3.4 2.8 -.4 Q.8 2 -1.8 0 Q-2.2 -2.4 .2 -2.6 Q1.6 -1.8 .6 -.6" stroke="#86141E" stroke-width="1" fill="none" stroke-linecap="round"/>`,
  tanzschuh: () => `<path d="M-9 2.6 Q-9 -1 -5 -1.2 Q-1 -1 3 2 Q6 4 8 3.6 L8.6 6 Q2 7.4 -6 6.6 Q-9 6.4 -9 2.6Z" fill="#C8303A"/><path d="M6.4 6.2 L7.6 10 L9 10 L8.8 5.4Z" fill="#7A1A22"/><path d="M-3 -1 Q-1.6 -4.4 1 -3.4" stroke="#7A1A22" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M-6.6 1 Q-4 .2 -1.6 1.6" stroke="#F08A92" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".8"/>`,
  dala: () => `<g transform="scale(1.6) translate(-60 -86)"><path d="M55.2 87 L56.6 85 L61 85 L62 82.8 L61.4 81 L63.2 81.2 L64.8 82.8 L64.4 84.4 L63.4 84.6 L62.8 86.8 L62.8 91 L61.6 91 L61.4 88.4 L57.2 88.4 L57 91 L55.8 91 L55.8 88.2Z" fill="#C8363A"/><path d="M57.4 86.2 Q59 85.2 60.6 86.2" stroke="#FBF8F1" stroke-width=".7" fill="none" stroke-linecap="round"/><circle cx="59" cy="87.2" r=".55" fill="#3E7FB8"/><circle cx="61.6" cy="83.6" r=".5" fill="#FBF8F1"/><path d="M62.2 82 Q63 81 64 82" stroke="#F2C33A" stroke-width=".6" fill="none"/></g>`,
  kiefer: () => `<path d="M-8 7 Q-1 1 7 -8" stroke="#7A5232" stroke-width="1.4" fill="none" stroke-linecap="round"/><g stroke="#3F6B3A" stroke-width="1.1" stroke-linecap="round">${[[-5, 4.4], [-2, 1.6], [1, -1.2], [4, -4.4]].map(([x, y]) => `<path d="M${x} ${y} l-3.4 -4 M${x} ${y} l-1 -5 M${x} ${y} l4 3 M${x} ${y} l5 1"/>`).join("")}</g><ellipse cx="-6.4" cy="7.6" rx="1.8" ry="2.4" fill="#9A6A3E" transform="rotate(-30 -6.4 7.6)"/>`,
  spandau: gross => `<path d="M-9.6 -2.6 L-7.4 -1 L-9.6 .8 Z M9.6 -2.6 L7.4 -1 L9.6 .8 Z" fill="#8E2A36"/><path d="M-8 -4 Q0 -6.4 8 -4 L8 1.6 Q0 -.8 -8 1.6Z" fill="#C8436A"/><path d="M0 2.4 C-3.4 -.2 -3 -2.6 -1.4 -2.6 C-.6 -2.6 0 -2 0 -1.4 C0 -2 .6 -2.6 1.4 -2.6 C3 -2.6 3.4 -.2 0 2.4Z" transform="translate(0 6)" fill="#D23A48"/>${gross ? `<text x="0" y="-.6" text-anchor="middle" font-family="Georgia, serif" font-size="3.6" font-style="italic" fill="#FFF8EC">Spandau</text>` : `<path d="M-5 -1.8 Q-2.6 -2.8 0 -2.2 Q2.6 -2.8 5 -1.8" stroke="#FFF8EC" stroke-width=".9" fill="none" stroke-linecap="round"/>`}`,
  kranich: () => `<path d="M-9 2 Q-3 -6 2 -2 Q6 -7 10 -4 Q6 -3 3 1 Q-2 4 -9 2Z" fill="#7F8A96"/><path d="M2 -2 Q4 -6 7 -7.4" stroke="#3A3A40" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="7.4" cy="-7.8" r="1" fill="#C8363A"/><path d="M-2 3 L-4 9 M0 2.6 L.6 9" stroke="#3A3A40" stroke-width=".9" stroke-linecap="round"/>`,
  elch: () => `<path d="M-5 2 Q-5 -3 0 -3 Q5 -3 5 2 Q4 7 0 8.4 Q-4 7 -5 2Z" fill="#8A5A38"/><ellipse cx="0" cy="6.4" rx="2.6" ry="2" fill="#6E4428"/><path d="M-4 -2.4 Q-8 -4 -9 -8 M-6.6 -3.4 L-8.6 -2.6 M-7.4 -5.4 L-5.6 -8.6 M4 -2.4 Q8 -4 9 -8 M6.6 -3.4 L8.6 -2.6 M7.4 -5.4 L5.6 -8.6" stroke="#B8864E" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="-2" cy="1" r=".8" fill="#1C2620"/><circle cx="2" cy="1" r=".8" fill="#1C2620"/>`,
  juliusturm: () => `<path d="M-5 9 L-4.4 -4 L4.4 -4 L5 9Z" fill="#C9A27A"/><path d="M-5.6 -4 L-5.6 -6.6 L-4 -6.6 L-4 -5.4 L-2.4 -5.4 L-2.4 -6.6 L-.8 -6.6 L-.8 -5.4 L.8 -5.4 L.8 -6.6 L2.4 -6.6 L2.4 -5.4 L4 -5.4 L4 -6.6 L5.6 -6.6 L5.6 -4Z" fill="#A9825A"/><path d="M-1.4 9 L-1.4 5 Q0 3.4 1.4 5 L1.4 9Z M-2.6 -1.6 h1.6 v2.4 h-1.6Z M1 -1.6 h1.6 v2.4 h-1.6Z" fill="#6B4A30"/><path d="M0 -6.6 V-10 L3 -9 L0 -8" stroke="#6B4A30" stroke-width=".7" fill="#C8363A"/>`
};
const SA_ORT = { "tattoo-wange": { x: 63.2, y: 55.6, k: .38, name: "auf der Wange" }, "tattoo-hals": { x: 54.2, y: 74, k: .35, name: "am Hals" } };
const SA_TATTOO_AB = 96; // darunter wäre ein Tattoo nur ein Fleck im Gesicht (QA S5) – kleine Porträts zeigen es nicht
function saTattoo(s, mal = 1) { const o = SA_ORT[s.fach], m = SA_MOTIV[s.motiv]; if (!o || !m) return ""; return `<g class="sa-tattoo" opacity=".93" transform="translate(${o.x} ${o.y}) scale(${+(o.k * mal).toFixed(3)})">${m(false)}</g>`; }

/* ---------- Die Teile ---------- */
const SA_HAAR = { pastell: "#EE9CC0" };
/* In Sätzen und Listen („Du trägst …“) heißen Tattoos so – sonst stünde da „… und Hühnchen“ */
const SA_LISTE = { "ta-herz": "Herzchen-Tattoo", "ta-huhn": "Hühnchen-Tattoo", "ta-noten": "Notenschlüssel-Tattoo", "ta-kanel": "Zimtschnecken-Tattoo", "ta-anker": "Anker-Tattoo",
  "ta-rose": "Rosen-Tattoo", "ta-tanzschuh": "Tanzschuh-Tattoo", "ta-dala": "Dalapferd-Tattoo", "ta-kiefer": "Kiefernzweig-Tattoo", "ta-spandau": "„Spandau“-Tattoo",
  "ta-kranich": "Kranich-Tattoo", "ta-elch": "Elch-Tattoo", "ta-juliusturm": "Juliusturm-Tattoo" };
const SALON_TEILE = [
  /* Frisuren */
  { id: "sa-dutt", fach: "frisur", frisur: "dutt", name: "Dutt mit Schwung", preis: 90, text: "Hochgesteckt, zwei Strähnen dürfen raus. Sieht nach Theaterpause aus, auch wenn du nur Kartoffeln schälst." },
  { id: "sa-knoten", fach: "frisur", frisur: "knoten", name: "Knoten mit Samtschleife", preis: 110, text: "Straff nach hinten, Knoten oben, rote Samtschleife. Sitzt den ganzen Tag, auch bei einem Foxtrott im Wohnzimmer." },
  { id: "sa-locken", fach: "frisur", frisur: "locken", name: "Lockenpracht", preis: 120, text: "Locken von hier bis Falkensee. Hühnchen hat sich darin schon zweimal verlaufen." },
  { id: "sa-zopf", fach: "frisur", frisur: "zopf", name: "Schwedenzopf", preis: 120, text: "Einmal rund um den Kopf geflochten, wie in Dalarna. Karin würde sagen: „Så fint!“" },
  { id: "sa-foehn", fach: "frisur", frisur: "foehn", name: "Frisch vom Föhn", preis: 80, text: "Doppelt so viel Volumen wie sonst. Hält genau bis zur nächsten Mütze." },
  { id: "sa-pony", fach: "frisur", frisur: "pony", name: "Pagenkopf mit Pony", preis: 90, text: "Gerader Pony, klare Kante. Wie bei einer Kommissarin im Schwedenkrimi." },
  { id: "sa-pferd", fach: "frisur", frisur: "pferd", name: "Pferdeschwanz", preis: 90, ab: "2027-01", text: "Hoch gebunden, mit blauem Gummi. Wippt beim Gehen – ein bisschen wie früher beim Training." },
  { id: "sa-welle", fach: "frisur", frisur: "welle", name: "Wasserwelle", preis: 110, ab: "2027-03", text: "Weiche Wellen wie im alten Film. Dazu passt ein Foxtrott. Oder wenigstens ein Kaffee." },
  /* Haarfarben und Strähnen */
  { id: "sa-silber", fach: "farbe", farbe: { h: "#A9ADB4", v: "#CDD1D6", l: "#E4E7EA", g: "#FFFFFF", s: "#D9DCE0" }, name: "Silberglanz", preis: 60, text: "Silber mit Glanz, wie frisch poliertes Besteck. Nur schöner." },
  { id: "sa-kupfer", fach: "farbe", farbe: { h: "#A04A2A", v: "#C4663A", l: "#D9844F", g: "#F0A878", s: "#CF7445" }, name: "Kupfer à la Pippi", preis: 70, text: "Kupferrot wie bei Pippi Langstrumpf. Frech und fröhlich." },
  { id: "sa-flieder", fach: "farbe", farbe: { h: "#9F90B4", v: "#BFB1D3", l: "#D6CCE5", g: "#EEE8F5", s: "#CBBFDD" }, name: "Hauch von Flieder", preis: 70, text: "Ein zarter Fliederton. Passt zu Mai, zu Tee und zu den Ohrenwärmern." },
  { id: "sa-kastanie", fach: "farbe", farbe: { h: "#5E3A24", v: "#7A4C2E", l: "#946240", g: "#B98058", s: "#8A5A38" }, name: "Kastanienbraun", preis: 70, ab: "2027-02", text: "Warmes Braun wie die Kastanien am Johannesstift. Glänzt genauso schön." },
  { id: "sa-straehne", fach: "straehne", straehne: SA_HAAR.pastell, name: "Pastell-Strähne", preis: 50, text: "Eine einzelne rosa Strähne. Klein, frech, und sie passt zu jeder Frisur." },
  /* Haarschmuck (teilt sich den Platz mit Tango-Rose und Blumen) */
  { id: "sa-haarreif", fach: "haar", name: "Haarreif mit Schleife", preis: 40, text: "Ein roter Haarreif mit Schleife an der Seite. Hält den Pony aus den Augen und die Laune oben.",
    r: { vorn: [SL("M29.6 42 Q30 22.6 50 21.4 Q70 22.6 70.4 42", "#C8436A", 2.4), SL("M31.4 34 Q35 24.6 47 22.6", "#E890AA", .8, { op: .8 }),
      SP("M35.4 26.6 L29.4 21.4 Q28 26.4 30.4 30.4Z", "#C8436A"), SP("M35.4 26.6 L40.6 20.6 Q43.4 24.6 41.6 29.2Z", "#C8436A"), SC(35.4, 26.6, 1.9, "#A8304E"), SL("M30.4 24 L32.4 26.4 M40.4 23.2 L38.6 26", "#E890AA", .6)] } },
  { id: "sa-spange", fach: "haar", name: "Libellen-Spange", preis: 45, text: "Eine kleine Libelle aus Glitzer, seitlich ins Haar gesteckt. Am Teich im Forst gibt’s die in echt – die hier fliegt nicht weg.",
    r: { vorn: [SE(61.6, 27.4, 5.2, 1.9, "rgba(190,226,240,.92)", { rot: -30, s: "#6FA8C0", w: .4 }), SE(63.4, 31.6, 5.2, 1.9, "rgba(190,226,240,.92)", { rot: 20, s: "#6FA8C0", w: .4 }),
      SE(66.6, 26.4, 4.4, 1.7, "rgba(206,234,246,.92)", { rot: -60, s: "#6FA8C0", w: .4 }), SE(68.6, 30.2, 4.4, 1.7, "rgba(206,234,246,.92)", { rot: 40, s: "#6FA8C0", w: .4 }),
      SL("M62 34.6 L68 25.4", "#2F6F8A", 1.6), SC(68.4, 24.8, 1.4, "#2F6F8A"), SC(64.6, 30.6, .7, "#F2D27A"), SC(66.2, 28.2, .6, "#F2D27A"), SC(63.4, 32.6, .5, "#F2D27A")] } },
  /* Klebe-Tattoos */
  { id: "ta-herz", fach: "tattoo-wange", motiv: "herz", name: "Herzchen", preis: 25, text: "Ein kleines rotes Herz. Für Tage, an denen man’s einfach mal draufkleben will." },
  { id: "ta-huhn", fach: "tattoo-wange", motiv: "huhn", name: "Hühnchen", preis: 35, text: "Hühnchen in klein. Hühnchen findet das sehr gelungen." },
  { id: "ta-noten", fach: "tattoo-wange", motiv: "noten", name: "Notenschlüssel", preis: 30, text: "Ein Notenschlüssel – bei dir spielt die Musik." },
  { id: "ta-kanel", fach: "tattoo-wange", motiv: "kanel", name: "Zimtschnecke", preis: 30, text: "Eine Kanelbulle mit Hagelzucker. Riecht leider nicht. Hühnchen hat geschnuppert." },
  { id: "ta-anker", fach: "tattoo-hals", motiv: "anker", name: "Anker", preis: 30, text: "Ein klassischer Anker wie bei Seeleuten. Ein Gruß an die Havel." },
  { id: "ta-rose", fach: "tattoo-hals", motiv: "rose", name: "Rose", preis: 35, text: "Eine rote Rose mit zwei Blättern. Passt zur Tango-Rose. Muss aber nicht." },
  { id: "ta-tanzschuh", fach: "tattoo-hals", motiv: "tanzschuh", name: "Tanzschuh", preis: 35, text: "Ein roter Tanzschuh mit kleinem Absatz. Für alle, die beim Tango nie auf Füße treten. Also für dich." },
  { id: "ta-dala", fach: "tattoo-hals", motiv: "dala", name: "Dalapferd", preis: 35, text: "Das rote Pferdchen aus Dalarna, diesmal zum Aufkleben. Wiehert nicht." },
  { id: "ta-kiefer", fach: "tattoo-hals", motiv: "kiefer", name: "Kiefernzweig", preis: 30, text: "Ein Zweig mit Zapfen, direkt aus dem Spandauer Forst. Ohne Harz." },
  { id: "ta-spandau", fach: "tattoo-hals", motiv: "spandau", name: "„Spandau“-Schriftzug", preis: 40, text: "Ein Band mit „Spandau“ und einem Herz darunter. Heimatliebe zum Aufkleben." },
  { id: "ta-kranich", fach: "tattoo-wange", motiv: "kranich", name: "Kranich", preis: 35, ab: "2027-01", text: "Ein Kranich im Flug, wie die über dem Forst. Nur leiser." },
  { id: "ta-elch", fach: "tattoo-hals", motiv: "elch", name: "Elch", preis: 35, ab: "2027-02", text: "Ein kleiner Elch mit großem Geweih. Hühnchen ruft „Älg!“, sobald es ihn sieht." },
  { id: "ta-juliusturm", fach: "tattoo-hals", motiv: "juliusturm", name: "Juliusturm", preis: 40, ab: "2027-03", text: "Der Turm der Zitadelle, im Kleinformat. Bewacht jetzt deinen Hals." }
].map(s => ({ ...s, fuer: "rita", laden: /^ta-/.test(s.id) ? "tattoo" : "salon", plaetze: [s.fach], ...(SA_LISTE[s.id] ? { liste: SA_LISTE[s.id] } : {}) }));
if (typeof D_SKINS !== "undefined" && typeof SKIN_MAP !== "undefined") for (const s of SALON_TEILE) if (!SKIN_MAP[s.id]) { D_SKINS.push(s); SKIN_MAP[s.id] = s; }

/* ---------- Für ritaSVG (über skinSchichten): Haar und Haut ---------- */
function salonSchichten(T, gr) {
  const fr = T.find(s => s.fach === "frisur"), fa = T.find(s => s.fach === "farbe"), st = T.find(s => s.fach === "straehne"), ta = T.filter(s => /^tattoo-/.test(s.fach));
  const o = {};
  if (fr || fa || st) o.haar = saHaar(fr ? fr.frisur : "bob", fa ? fa.farbe : SA_EIGEN, st && st.straehne);
  if (ta.length && !(gr && gr < SA_TATTOO_AB)) o.haut = ta.map(s => saTattoo(s)).join(""); // nicht .map(saTattoo): der Index käme als „mal“ an → scale(0) // klein nur ein Fleck – dann lieber gar nicht
  return o;
}
/* Abziehbild (Kachel): das Motiv groß auf einem Stück Folie */
function saAbziehbild(s, gr) {
  const m = SA_MOTIV[s.motiv]; if (!m) return "";
  return `<svg class="sa-bogen" viewBox="0 0 48 48" width="${gr}" height="${gr}" aria-hidden="true"><rect x="4" y="5" width="40" height="38" rx="6" fill="#FBF7EE" stroke="#D9CFBC" stroke-width="1.2"/><path d="M36 5 h2 a6 6 0 0 1 6 6 v2Z" fill="#E9E0CF"/><path d="M6 37 Q5 41 9 42" stroke="#E9E0CF" stroke-width="1.4" fill="none"/>
    <g transform="translate(24 24.4) scale(1.62)"><g stroke="#FFFFFF" stroke-width="2.6" stroke-linejoin="round" opacity=".95">${m(true)}</g>${m(true)}</g></svg>`;
}
/* Bild für Kacheln (Salon, Studio, Kleiderschrank „Meine Sachen“) */
function salonBild(s, gr) { return /^tattoo-/.test(s.fach) ? saAbziehbild(s, gr) : ritaSVG(gr, { skin: s.id }); }
/* „Meine eigene“-Kachel für Frisur oder Haarfarbe (Kleiderschrank und Salon) */
function salonEigenKachel(art, an, act = "sa-eigen") {
  const plaetze = art === "frisur" ? ["frisur"] : ["farbe"], traegt = an.some(id => SKIN_MAP[id] && plaetze.includes(SKIN_MAP[id].fach));
  return `<button class="ks-teil ms-teil sa-eigen${traegt ? "" : " traegt"}" data-act="${act}" data-v="${art}" aria-pressed="${!traegt}"><span class="ks-teil-bild" aria-hidden="true">${ritaSVG(64, { skin: false })}</span><span class="ks-teil-name">${art === "frisur" ? "Meine eigene Frisur" : "Meine eigene Farbe"}</span><span class="ms-status${traegt ? "" : " an"}">${traegt ? "zurück dahin" : `${ic("haken")} ${A("Trägst du", "Tragen Sie")}`}</span></button>`;
}

/* ============================================================
   Ladenzeile unter „Zuhause“: eine schmale Häuserzeile mit zwei Läden
   ============================================================ */
const SALON_FRONT = `<svg class="lz-front-svg" viewBox="0 0 96 64" aria-hidden="true"><rect x="10" y="18" width="76" height="44" fill="#F2DCD6"/><rect x="10" y="18" width="76" height="44" fill="none" stroke="#C9A69E" stroke-width="2"/>
  <path d="M6 9h84l-4 11H10Z" fill="#C8436A"/><path d="M18 9l-3 11M30 9l-2 11M42 9l-1 11M54 9l1 11M66 9l2 11M78 9l3 11" stroke="#FBEFF0" stroke-width="5"/><path d="M10 20 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 4 0" fill="#C8436A"/>
  <rect x="15" y="30" width="38" height="24" rx="3" fill="#CFE2E6"/><path d="M22 54 V44 Q22 36 30 36 Q38 36 38 44 V54" fill="#E8C9D2"/><path d="M24 40 Q30 33 36 40 Q34 44 30 44 Q26 44 24 40Z" fill="#B8A0AC"/><rect x="28.6" y="44" width="2.8" height="10" fill="#8E7A84"/><circle cx="45" cy="38" r="4.6" fill="#F6F0E4" stroke="#C9A24A" stroke-width="1.4"/><path d="M15 30 L26 42" stroke="#FFFFFF" stroke-width="2" opacity=".5"/>
  <rect x="60" y="30" width="20" height="32" rx="2" fill="#3F7A6A"/><circle cx="76" cy="47" r="1.4" fill="#E2A93B"/><rect x="62.6" y="33" width="14.8" height="9" rx="1.4" fill="#BFD3DC" opacity=".8"/>
  <g transform="translate(48 15.6)"><circle cx="-5.4" cy="0" r="2.6" fill="#D9473A"/><circle cx="0" cy="-1.6" r="3" fill="#D9473A"/><circle cx="5.4" cy="0" r="2.6" fill="#D9473A"/></g></svg>`;
const TATTOO_FRONT = `<svg class="lz-front-svg" viewBox="0 0 96 64" aria-hidden="true"><rect x="10" y="18" width="76" height="44" fill="#DCE4E8"/><rect x="10" y="18" width="76" height="44" fill="none" stroke="#9FB0B8" stroke-width="2"/>
  <path d="M6 9h84l-4 11H10Z" fill="#2C4A7A"/><path d="M18 9l-3 11M30 9l-2 11M42 9l-1 11M54 9l1 11M66 9l2 11M78 9l3 11" stroke="#F3EDE0" stroke-width="5"/><path d="M10 20 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 4 0" fill="#2C4A7A"/>
  <rect x="15" y="30" width="38" height="24" rx="3" fill="#F6EFE2"/><rect x="18" y="33" width="14" height="18" rx="2" fill="#FFFDF7" stroke="#D9CFBC"/><rect x="35" y="33" width="15" height="18" rx="2" fill="#FFFDF7" stroke="#D9CFBC"/>
  <path d="M25 46 C20 42.6 20.6 38.6 23 38.6 C24 38.6 25 39.4 25 40.4 C25 39.4 26 38.6 27 38.6 C29.4 38.6 30 42.6 25 46Z" fill="#D23A48"/><g stroke="#2C4A7A" stroke-width="1.3" fill="none" stroke-linecap="round"><circle cx="42.6" cy="36.6" r="1.2"/><path d="M42.6 37.8 V47 M40 39.6 H45.2 M38.6 44 Q39.6 47.2 42.6 47.2 Q45.6 47.2 46.6 44"/></g>
  <rect x="60" y="30" width="20" height="32" rx="2" fill="#6B4A30"/><circle cx="76" cy="47" r="1.4" fill="#E2A93B"/><rect x="62.6" y="33" width="14.8" height="9" rx="1.4" fill="#BFD3DC" opacity=".8"/>
  <path d="M48 17.4 C41.6 12.6 42.6 7.6 45.6 7.6 C46.8 7.6 48 8.6 48 9.8 C48 8.6 49.2 7.6 50.4 7.6 C53.4 7.6 54.4 12.6 48 17.4Z" fill="none" stroke="#F2C33A" stroke-width="1.6"/></svg>`;
const SALON_LAEDEN = {
  salon: { name: "Salon Hahnenkamm", titel: "Salon Hahnenkamm", unter: "Frisuren, Farben, Schmuck und Tattoos", front: () => SALON_FRONT, markise: "#C8436A", markise2: "#FBEFF0",
    kasse: "Waschen, legen, staunen. Anprobieren im Spiegel kostet nichts.", bald: "Bald im Salon",
    huhn: ["Ich hab den Föhn schon vorgewärmt.", "Setz dich, ich hol schon mal den Spiegel.", "Spliss? Hier nicht. Hab ich verboten.", "Waschen, schneiden, Hühnchen zugucken lassen.", "Der Stuhl dreht sich. Ich hab’s ausprobiert. Dreimal."],
    gruppen: [["frisur", "Frisuren"], [["farbe", "straehne"], "Haarfarben und Strähne"], ["haar", "Haarschmuck"]] },
  tattoo: { name: "Tattoo-Studio Abziehbild", titel: "Im Tattoo-Studio", unter: "Klebe-Tattoos, abwaschbar", front: () => TATTOO_FRONT, markise: "#2C4A7A", markise2: "#F3EDE0",
    kasse: "Alles nur aufgeklebt – hält, bis du es abwischst. Kein Pieks, versprochen.", bald: "Bald im Studio",
    huhn: ["Tut nicht weh. Hab’s am Flügel getestet.", "Alles nur aufgeklebt. Abwischen geht immer.", "Ich hätte gern ein Herz. Mit „Keks“ drin.", "Wasser marsch, und weg ist es. Fast schade.", "Die Rose steht dir. Sag ich als Fachhuhn."],
    gruppen: [["tattoo-wange", "Für die Wange"], ["tattoo-hals", "Für den Hals"]] }
};
/* Runde 2 (Max, 27.12.): aus drei Läden werden zwei. Das Tattoo-Studio zieht als Abteilung in den Salon Hahnenkamm –
   ein Eingang, ein Blatt, innen zwei Abteilungen (SA_ABT). Alle Teile, IDs, Käufe und Funktionen bleiben (laden: "tattoo" am Teil);
   alte Einstiege (data-act="sa-auf" data-v="tattoo") öffnen den Salon gleich bei den Tattoos. */
const SA_ABT = [
  { id: "haare", laden: "salon", name: "Haare", unter: "Frisuren, Farben, Spangen", gruppen: SALON_LAEDEN.salon.gruppen },
  { id: "tattoo", laden: "tattoo", name: "Tattoos", unter: "zum Aufkleben, abwaschbar", gruppen: SALON_LAEDEN.tattoo.gruppen }
];
const saAbt = () => SA_ABT.find(a => a.id === SA.abt) || SA_ABT[0];
function ladenzeileKarten() {
  const neu = SALON_TEILE.some(s => s.ab && s.ab === skMonat() && !skinHat(s.id)), L = SALON_LAEDEN.salon;
  return [ortKarte({ act: `data-act="sa-auf" data-v="salon"`, k: L.markise, laden: true, k2: "ort-salon", bild: L.front(), titel: L.name, unter: L.unter, neu })];
}
function ladenzeileHTML() { return `<div class="ort-liste">${ladenzeileKarten().join("")}</div>`; } // alter Name

/* ============================================================
   Salon und Studio (ein Blatt, zwei Läden): Spiegel mit Anprobe, Regal, Kasse
   ============================================================ */
const SA = { laden: "salon", abt: "haare", sel: null, frage: null, sicher: null }; // sicher: Kauf wartet auf „Ja“ (Blindtest 3: versehentliche Käufe)
function saTeile(l) { return SALON_TEILE.filter(s => s.laden === l); }
/* Spiegel: was du trägst, dazu die Anprobe (nimmt sich ihren Platz) */
function saSpiegelListe() {
  const an = skinsEffektiv("rita"), p = SA.sel && SKIN_MAP[SA.sel];
  if (!p || an.includes(p.id)) return an;
  return [...an.filter(x => !skKonflikt(SKIN_MAP[x], p)), p.id];
}
function saLupe(liste, ort) {
  const o = SA_ORT[ort]; if (!o) return "";
  const vb = ort === "tattoo-wange" ? "50 50 24 24" : "35 67 24 24";
  if (ort === "tattoo-hals") liste = liste.filter(id => !skHalsDeckt([id]).length);
  return `<span class="sa-lupe" aria-hidden="true">${ritaSVG(160, { skin: liste }).replace('viewBox="0 0 100 100"', `viewBox="${vb}"`).replace(/style="width:160px;height:160px"/, 'style="width:76px;height:76px"')}</span>`;
}
function saInhalt() {
  const L = SALON_LAEDEN[SA.laden], L0 = SALON_LAEDEN.salon, AB = saAbt(), t = talerStand(), liste = saSpiegelListe(), an = skinsEffektiv("rita");
  const satz = L.huhn[hash32(SA.laden + heute()) % L.huhn.length], p = SA.sel && SKIN_MAP[SA.sel];
  const probe = p && !an.includes(p.id);
  const reiter = `<div class="sa-abt-reiter" role="group" aria-label="Abteilungen im Salon">${SA_ABT.map(a => `<button class="sa-abt-knopf" data-act="sa-abt" data-v="${a.id}" aria-pressed="${a.id === AB.id}"><span class="sa-abt-name">${esc(a.name)}</span><span class="sa-abt-unter">${esc(a.unter)}</span></button>`).join("")}</div>`;
  let h = `<div class="laden-front sa-front sa-salon" style="--m1:${L0.markise};--m2:${L0.markise2}"><div class="markise sa-markise" aria-hidden="true"></div><p class="sa-schild">${esc(L0.name)}</p><div class="laden-kasse"><button class="muenze-knopf" data-act="sk-muenze" aria-label="Münze drehen">${MUENZE("muenze gross")}</button><span><span class="zahl" style="font-weight:700;font-size:1.25em">${t} Taler</span><br><span class="klein">${esc(L.kasse)}</span></span></div>${S.huhn ? `<p class="laden-huhn">${huhnSVG({ gr: 40, kopf: true })}<span><span class="wer">Hühnchen</span> ${esc(satz)}</span></p>` : ""}</div>`;
  h += reiter;
  h += `<div class="sa-spiegel-rahmen"><div class="sa-spiegel">${ritaSVG(132, { skin: liste })}${p && /^tattoo-/.test(p.fach) ? saLupe(liste, p.fach) : ""}</div><p class="klein sa-spiegel-text">${probe ? `<span class="ks-probe-marke">zur Probe</span> ${esc(p.name)}` : liste.length ? `${A("Du trägst", "Sie tragen")}: ${esc(skNamen(liste))}` : A("So wie du bist. Schön.", "So wie Sie sind. Schön.")}</p>${saVersteckt(liste)}${saRueckKnoepfe(an, probe)}</div>`;
  for (const [fach, name] of AB.gruppen) {
    const teile = saTeile(AB.laden).filter(s => [].concat(fach).includes(s.fach)), da = teile.filter(s => skinDa(s) || skinHat(s.id));
    if (!da.length) continue;
    h += `<h3 class="ks-fach">${esc(name)}</h3><div class="ks-raster">${da.map(s => saKachel(s, t, an)).join("")}</div>`;
  }
  const bald = saTeile(AB.laden).filter(s => !skinDa(s) && !skinHat(s.id)).sort((a, b) => a.ab < b.ab ? -1 : 1);
  if (bald.length) h += `<section class="laden-abt sa-bald"><h3 class="abt-schild">${ic("uhr")} ${esc(L.bald)}</h3><div class="regal">${bald.map(s => `<div class="ware-kachel bald-kachel"><span class="ware-bild">${salonBild(s, 60)}</span><span class="ware-name">${esc(s.name)}</span><span class="klein">ab ${MONAT[Number(s.ab.slice(5)) - 1]}${s.ab.slice(0, 4) !== String(jetzt().getFullYear()) ? " " + s.ab.slice(0, 4) : ""}</span></div>`).join("")}</div><div class="regal-brett" aria-hidden="true"></div></section>`;
  h += `<p class="klein sa-fusszeile">Alles, was dir gehört, liegt auch im Kleiderschrank unter „Meine Sachen“ – dort kannst du frei kombinieren.</p>`;
  return h;
}
/* Hals-Tattoo unterm Schal: dezent sagen, wo man es sieht (B1/S6) */
function saVersteckt(liste) {
  const ta = liste.map(id => SKIN_MAP[id]).find(s => s && s.fach === "tattoo-hals"), deckt = skHalsDeckt(liste);
  if (SA.laden !== "tattoo" || !ta || !deckt.length) return "";
  return `<p class="klein sa-versteckt">${ic("info")} Unter ${esc(skKurz(deckt[0]) === "Federboa" ? "der Boa" : /pulli|Kommissarin|Forscherin/i.test(skKurz(deckt[0])) ? "dem Kragen" : "dem Schal")} versteckt. ${A("Tipp oben auf dein Gesicht, dann zeigst du’s.", "Tippen Sie oben auf Ihr Gesicht, dann zeigen Sie’s.")}</p>`;
}
/* Sichtbare Rücknahme: Probe weg („Ohne probieren“) und je Platz „Meine eigene …“ – Frisur, Farbe und Strähne einzeln */
function saRueckKnoepfe(an, probe) {
  const k = [];
  if (probe) k.push(`<button class="knopf klein zweit" data-act="sa-ohne">Ohne probieren</button>`);
  if (SA.laden === "salon") {
    const hat = f => an.some(id => SKIN_MAP[id] && SKIN_MAP[id].fach === f);
    if (hat("frisur")) k.push(`<button class="knopf klein leise sa-eigen-knopf" data-act="sa-eigen" data-v="frisur">Meine eigene Frisur</button>`);
    if (hat("farbe")) k.push(`<button class="knopf klein leise sa-eigen-knopf" data-act="sa-eigen" data-v="farbe">Meine eigene Farbe</button>`);
    if (hat("straehne")) k.push(`<button class="knopf klein leise sa-eigen-knopf" data-act="sa-eigen" data-v="straehne">Ohne Strähne</button>`);
  }
  return k.length ? `<div class="sa-rueck">${k.join("")}</div>` : "";
}
function saKachel(s, t, an) {
  const hat = skinHat(s.id), traegt = an.includes(s.id), sel = SA.sel === s.id;
  const marke = traegt ? `<span class="ks-marke traegt">${A("Trägst du", "Tragen Sie")}</span>` : (s.ab && s.ab === skMonat() && !hat) ? `<span class="ks-marke">Neu</span>` : "";
  const preis = hat ? `<span class="ks-hat">${ic("haken")} Gehört dir</span>` : `<span class="preis-schild${t >= s.preis ? " geht" : ""}">${MUENZE()}${s.preis}</span>`;
  return `<button class="ks-teil sa-teil${sel ? " gewaehlt" : ""}${traegt ? " traegt" : ""}" data-act="sa-probe" data-id="${s.id}" aria-pressed="${sel}"><span class="ks-teil-bild" aria-hidden="true">${salonBild(s, 70)}</span>${marke}<span class="ks-teil-name">${esc(s.name)}</span>${preis}</button>`;
}
function saFuss() {
  const q = SA.frage && SKIN_MAP[SA.frage];
  if (q) { const tausch = skTauscht("rita", q.id);
    return `<div class="ks-fuss ks-frage"><div class="ks-fuss-text"><span style="font-weight:700">${ic("haken")} ${esc(q.name)} gehört ${A("dir", "Ihnen")}.</span><span class="klein">Gleich ${q.laden === "tattoo" ? "aufkleben" : q.fach === "frisur" ? "frisieren lassen" : q.fach === "haar" ? "anstecken" : "färben lassen"}? ${esc(skNamen(tausch))} ${tausch.length > 1 ? "warten" : "wartet"} solange im Schrank – zurücktauschen geht jederzeit.</span></div>
      <div class="stapel"><button class="knopf haupt voll" data-act="sa-frage-ja" data-id="${q.id}">Ja, gleich ${q.laden === "tattoo" ? "aufkleben" : "tauschen"}</button><button class="knopf zweit voll" data-act="sa-frage-nein" data-id="${q.id}">Erst mal in den Schrank</button></div></div>`; }
  const s = SA.sel && SKIN_MAP[SA.sel];
  if (!s) return `<p class="klein ks-fuss-tipp">${SA.laden === "salon" ? "Tipp auf eine Frisur, dann zeigt der Spiegel sie dir." : "Tipp auf ein Motiv, dann klebt es zur Probe."} Kostet nichts.</p>`;
  const t = talerStand(), hat = skinHat(s.id), traegt = skinsEffektiv("rita").includes(s.id), tausch = traegt ? [] : skTauscht("rita", s.id);
  const verb = s.laden === "tattoo" ? "aufkleben" : s.fach === "frisur" ? "frisieren lassen" : s.fach === "haar" ? "kaufen" : "färben lassen";
  let k;
  if (hat) k = traegt ? `<button class="knopf zweit voll" data-act="sa-aus" data-id="${s.id}">${s.laden === "tattoo" ? "Abwischen" : s.fach === "frisur" ? "Zurück zu meiner eigenen Frisur" : s.fach === "farbe" ? "Zurück zu meiner eigenen Farbe" : "Abnehmen"}</button>`
    : `<button class="knopf haupt voll" data-act="sa-an" data-id="${s.id}">${s.laden === "tattoo" ? "Aufkleben" : "Tragen"}${tausch.length ? ` und ${esc(skKurz(tausch[0]))} in den Schrank` : ""}</button>`;
  else if (t >= s.preis && skinDa(s)) k = SA.sicher === s.id
    ? `<div class="sa-sicher" role="group" aria-label="Kauf bestätigen"><p class="sa-sicher-frage">Wirklich für ${s.preis} Taler ${verb}?</p><div class="zeile sa-sicher-knoepfe"><button class="knopf haupt" data-act="sa-kaufen-ja" data-id="${s.id}">${MUENZE()} Ja</button><button class="knopf zweit" data-act="sa-kaufen-nein" data-id="${s.id}">Lieber nicht</button></div></div>`
    : `<button class="knopf haupt voll" data-act="sa-kaufen" data-id="${s.id}">${MUENZE()} Für ${s.preis} Taler ${verb}</button>`;
  else if (!skinDa(s)) k = `<p class="klein" style="margin:0">Kommt im ${MONAT[Number(s.ab.slice(5)) - 1]}. Anprobieren geht schon.</p>`;
  else k = skFortschritt(s.preis, t, A("dann gehört es dir", "dann gehört es Ihnen"));
  const ort = SA_ORT[s.fach], probe = !traegt, liste = saSpiegelListe();
  const hinweis = s.fach === "tattoo-hals" && skHalsDeckt(liste).length ? ` <b>${A("Unterm Schal sieht man’s erst, wenn du oben auf dein Gesicht tippst.", "Unterm Schal sieht man’s erst, wenn Sie oben auf Ihr Gesicht tippen.")}</b>` : "";
  const bild = `<span class="ks-vorschau sa-vorschau" aria-hidden="true">${ritaSVG(120, { skin: s.fach === "tattoo-hals" ? liste.filter(id => !skHalsDeckt([id]).length) : liste })}</span>`;
  return `<div class="ks-fuss mit-vorschau">${bild}<div class="ks-fuss-text"><span style="font-weight:700">${esc(s.name)}</span><span class="klein">${ort ? `Klebt ${ort.name}. ` : ""}${esc(s.text)}</span>${hinweis ? `<span class="klein sa-fuss-hinweis">${hinweis}</span>` : ""}${probe ? `<button class="knopf klein leise ks-probe-aus" data-act="sa-ohne">Ohne probieren</button>` : ""}</div>${k}</div>`;
}
function saAbtSetzen(v) { SA.abt = (SA_ABT.find(a => a.id === v || a.laden === v) || SA_ABT[0]).id; SA.laden = saAbt().laden; }
function salonSheet(laden) {
  saAbtSetzen(laden === "tattoo" ? "tattoo" : "haare"); SA.sel = null; SA.frage = null; SA.sicher = null;
  if (SA.abt === "tattoo" && typeof teilenGeoeffnet === "function") teilenGeoeffnet("tattoo");
  sheet({ titel: SALON_LAEDEN.salon.titel, id: "salon", inhalt: saInhalt(), fuss: saFuss(), onclose: () => { SA.sel = null; SA.frage = null; SA.sicher = null; } });
}
/* Blatt neu malen, Scroll halten. anim: "frisch" (gekauft, einmal) oder "probe" (kurzer Wackler) */
function salonNeu(anim) {
  const sh = aktuellesSheet(); if (!sh || !SALON_LAEDEN[sh.dataset.id]) return;
  const sc = sh.querySelector(".sheet-inhalt"), y = sc ? sc.scrollTop : 0;
  sheetInhalt(saInhalt()); sheetFuss(saFuss()); if (sc && sc.isConnected) sc.scrollTop = y;
  if (!anim || REDUCED()) return;
  const sp = sh.querySelector(".sa-spiegel"); if (!sp) return;
  sp.classList.remove("frisch", "probe"); void sp.offsetWidth; sp.classList.add(anim);
  if (anim === "frisch") sp.insertAdjacentHTML("beforeend", `<span class="sa-funkel" aria-hidden="true"><i></i><i></i><i></i></span>`);
  setTimeout(() => { sp.classList.remove(anim); const f = sp.querySelector(".sa-funkel"); if (f) f.remove(); }, 1300);
}
function saNachher() { figurenAktualisieren(); try { ksNeu("rita"); } catch (e) { } salonNeu(); skRender(); }

/* ---------- Aktionen (in main.js aktion() eingehängt, wie kurse.js) ---------- */
function salonAktion(a, d) {
  switch (a) {
    case "sa-auf": { const offen = aktuellesSheet(); if (offen && !["laden", "schrank"].includes(offen.dataset.id)) { alleSheetsZu(); setTimeout(() => salonSheet(d.v), 240); } else salonSheet(d.v); return true; }
    case "sa-abt": { if (d.v === SA.abt) return true; saAbtSetzen(d.v); SA.sel = null; SA.frage = null; SA.sicher = null; haptik("auswahl");
      if (SA.abt === "tattoo" && typeof teilenGeoeffnet === "function") teilenGeoeffnet("tattoo");
      salonNeu(); const sh = aktuellesSheet(), r2 = sh && sh.querySelector(".sa-abt-reiter"); // Reiter bleibt in Sicht (nur über imBlattZeigen)
      if (r2) imBlattZeigen(r2, "nearest"); return true; }
    case "sa-probe": { const s = SKIN_MAP[d.id]; if (!s || !s.laden) return true; SA.frage = null; SA.sicher = null; SA.sel = SA.sel === s.id ? null : s.id; haptik("auswahl"); salonNeu(SA.sel ? "probe" : null); return true; }
    case "sa-kaufen": { const s = SKIN_MAP[d.id]; if (!s || !s.laden) return true; SA.sicher = s.id; haptik("auswahl"); salonNeu(); return true; }
    case "sa-kaufen-nein": { SA.sicher = null; haptik("auswahl"); salonNeu(); return true; }
    case "sa-kaufen-ja": { const s = SKIN_MAP[d.id]; if (!s || !s.laden || SA.sicher !== s.id) return true; SA.sicher = null;
      const r = skinKaufen(s.id, true); if (!r) { salonNeu(); return true; }
      KS.frage = null; if (r === "frage") SA.frage = s.id; else SA.sel = null;
      salonNeu("frisch"); try { ksNeu("rita"); } catch (e) { }
      return true; }
    case "sa-an": case "sa-frage-ja": { const s = SKIN_MAP[d.id]; if (!s || !skinHat(s.id)) { SA.frage = null; salonNeu(); return true; } /* z. B. nach „Rückgängig“: kein toter Knopf */ SA.frage = null; SA.sel = null; KS.frage = null; skTragen(s.id, true); saNachher(); salonNeu("frisch"); return true; }
    case "sa-frage-nein": { const s = SKIN_MAP[d.id]; SA.frage = null; SA.sel = null; KS.frage = null; KS.probe = {}; salonNeu(); toast(s ? `${s.name} liegt im Kleiderschrank bereit – unter „Meine Sachen“.` : "Liegt im Kleiderschrank bereit.", { dauer: 3200 }); return true; }
    case "sa-aus": { const s = SKIN_MAP[d.id]; if (!s) return true; SA.sel = null; skTragen(s.id, false); saNachher(); return true; }
    case "sa-ohne": { SA.sel = null; SA.frage = null; SA.sicher = null; haptik("auswahl"); salonNeu(); return true; }
    case "sa-eigen": { const pl = d.v === "farbe" ? ["farbe"] : d.v === "straehne" ? ["straehne"] : ["frisur"]; // „alles“ (alter Knopf) = nur die Frisur
      const weg = skAn("rita").filter(id => SKIN_MAP[id] && pl.includes(SKIN_MAP[id].fach)); SA.sel = null;
      if (weg.length) { skAnSetzen("rita", skAn("rita").filter(id => !weg.includes(id))); speichern(); haptik("auswahl"); sag(d.v === "farbe" ? "Wieder deine eigene Farbe." : d.v === "straehne" ? "Strähne ist raus." : "Wieder deine eigene Frisur."); }
      saNachher(); return true; }
  }
  return false;
}
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    try { if (typeof a === "string" && a.startsWith("sa-") && salonAktion(a, d || {}, el)) return; } catch (e) { console.warn(e); return; }
    return alt(a, d, el, ev);
  };
})();

/* ============================================================
   Tattoo zeigen (BRIEF 16, ux-gemeinsam B1): Tipp auf Ritas Gesicht oben links → im großen Porträt zeigt sie ihr Tattoo.
   Hals bedeckt (Schal, Boa, Kragen): Kopf neigt sich, der Schal rutscht beiseite, das Tattoo liegt obenauf.
   Hals frei: kurze Kopfdrehung, ein Funkeln. Wange: breites Lächeln, ein Funkeln. Beides: abwechselnd, der verdeckte Hals zuerst.
   Wann: erster Tipp nach dem Aufkleben immer, danach in etwa 30 % der Tipps, nie öfter als alle 3 Minuten.
   Bewegung höchstens 0,5 s (Hals) bzw. 1,2 s, Standbild bis 2,4 s, Ausblenden 0,2 s. Einmal, dann still.
   „ruhig“/REDUCED: sofort das Endbild, 2 s, ohne Bewegung. Ohne Tattoo passiert hier nie etwas.
   Zustand: S.tattooZeig = { gezeigt: "<getragene Tattoo-IDs>", zuletzt: ms, wechsel: 0|1 }
   ============================================================ */
const TZ_SAETZE = ["Unterm Schal, aber da.", "Abwaschbar. Sag’s keinem.", "Na? Hast du’s gesehen?", "Ganz frisch geklebt."];
function tzS() { const z = S.tattooZeig; if (!z || typeof z !== "object" || Array.isArray(z)) S.tattooZeig = { gezeigt: "", zuletzt: 0, wechsel: 0 }; return S.tattooZeig; }
function tzTattoos() { return skinsEffektiv("rita").map(id => SKIN_MAP[id]).filter(s => s && /^tattoo-/.test(s.fach)); }
/* Soll dieser Tipp das Tattoo zeigen? (zufall: 0…1, für Tests) */
function tzWahl(zufall = Math.random()) {
  const T = tzTattoos(); if (!T.length) return false;
  const z = tzS(), key = T.map(s => s.id).sort().join(",");
  if (z.gezeigt !== key) return true; // erster Tipp nach dem Aufkleben: immer
  if (Date.now() - (Number(z.zuletzt) || 0) < 180000) return false;
  if (typeof logoLetzter !== "undefined" && logoLetzter === "tattoo") return false;
  return zufall < .3;
}
/* Welche Variante? hals-verdeckt | hals | wange */
function tzVariante() {
  const T = tzTattoos(), hals = T.find(s => s.fach === "tattoo-hals"), wange = T.find(s => s.fach === "tattoo-wange"), z = tzS();
  const deckt = hals && skHalsDeckt().length;
  const halsArt = hals ? (deckt ? "hals-verdeckt" : "hals") : null;
  if (hals && wange) return z.wechsel ? "wange" : halsArt; // der (verdeckte) Hals zuerst
  return halsArt || (wange ? "wange" : null);
}
const TZ_STERN = `<path d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5Z" fill="#F2C33A" stroke="#FFF6D8" stroke-width=".6"/>`;
function tattooZeigen(el) {
  const art = tzVariante(); if (!art) return false;
  const T = tzTattoos(), s = T.find(x => art === "wange" ? x.fach === "tattoo-wange" : x.fach === "tattoo-hals"), o = SA_ORT[s.fach];
  const z = tzS(); z.gezeigt = T.map(x => x.id).sort().join(","); z.zuletzt = Date.now(); if (T.some(x => x.fach === "tattoo-hals") && T.some(x => x.fach === "tattoo-wange")) z.wechsel = z.wechsel ? 0 : 1; speichern();
  try { logoLetzter = "tattoo"; } catch (e) { }
  document.querySelectorAll(".portrait-gross,.huhn-gross").forEach(x => x.remove());
  const r = el.getBoundingClientRect(), g = document.createElement("div");
  g.className = `portrait-gross tz-gross tz-${art}${REDUCED() ? " tz-still" : ""}`; g.setAttribute("aria-hidden", "true");
  const extra = `<g class="tz-kopie">${saTattoo(s, 1.3)}</g>`
    + (art === "wange" ? `<g class="tz-lach"><path d="M41.6 61.4 Q50 60.2 58.4 61.4 Q57.2 70.6 50 71 Q42.8 70.6 41.6 61.4Z" fill="#8A2E26"/><path d="M42.6 61.6 Q50 60.8 57.4 61.6 L56.9 63.2 Q50 64 43.1 63.2Z" fill="#FFFDF5"/><path d="M45.4 68.2 Q50 66.2 54.6 68.2 Q52.6 70.2 50 70.3 Q47.4 70.2 45.4 68.2Z" fill="#D9675C"/></g>` : "")
    + (art !== "hals-verdeckt" ? `<g transform="translate(${o.x + 5} ${o.y - 5})"><g class="tz-funke">${TZ_STERN}</g></g>` : "");
  const svg = ritaSVG(170), i = svg.lastIndexOf("</g>");
  g.innerHTML = svg.slice(0, i) + extra + svg.slice(i);
  g.style.left = Math.min(innerWidth - 186, r.right + 14) + "px"; g.style.top = (r.bottom + 10) + "px";
  document.body.appendChild(g);
  if (Math.random() < .6 || art === "hals-verdeckt") {
    const satz = art === "hals-verdeckt" ? TZ_SAETZE[Math.random() < .5 ? 0 : 1] : TZ_SAETZE[1 + Math.floor(Math.random() * 3)];
    const b = document.createElement("span"); b.className = "logo-sprech tz-sprech"; b.textContent = satz; b.style.left = (r.left + 4) + "px"; b.style.top = (r.bottom + 186) + "px"; document.body.appendChild(b); setTimeout(() => b.remove(), 2300);
  }
  haptik("auswahl");
  const bis = REDUCED() ? 2000 : 2400;
  setTimeout(() => { g.classList.add("zu"); setTimeout(() => g.remove(), 220); }, bis);
  return true;
}
/* Eingehängt in den Logo-Tipp (main.js logoSpass): erst prüfen, ob Rita ihr Tattoo zeigt, sonst die üblichen Späße */
(function () {
  if (typeof logoSpass !== "function") return;
  const alt = logoSpass;
  logoSpass = function (el) {
    try { if (el && !el.dataset.laeuft && tzWahl()) { el.dataset.laeuft = "1"; setTimeout(() => delete el.dataset.laeuft, 2600); if (tattooZeigen(el)) return; } } catch (e) { console.warn(e); }
    return alt(el);
  };
})();
