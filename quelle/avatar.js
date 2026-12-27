/* ============================================================
   Gesichter für eigene Herzensmenschen (Avatar-Editor)
   avatarSVG(cfg, gr) malt ein Porträt im Stil von figuren.js: viewBox 0 0 100 100, runder Hintergrund,
   flache Flächen, <g class="augen"> und <g class="mund"> (Blinzeln/Sprechen aus app.css).
   Gespeichert wird nur die Auswahl (m.avatar = { alter, haut, haar, frisur, … } mit festen Kennungen).
   ============================================================ */

const AV = {
  alter: [["jung", "Jung"], ["mittel", "Mittel"], ["aelter", "Älter"], ["hoch", "Hochbetagt"]],
  haut: [["h1", "#F7DCCB", "Sehr hell"], ["h2", "#F0C9AA", "Hell"], ["h3", "#E6B593", "Hell, warm"], ["h4", "#D9A07A", "Mittel"], ["h5", "#C08A62", "Oliv"], ["h6", "#9E6A47", "Braun"], ["h7", "#7C4F34", "Dunkelbraun"], ["h8", "#5C3A27", "Sehr dunkel"]],
  haar: [["schwarz", "#2B2522", "Schwarz"], ["dunkel", "#4A3426", "Dunkelbraun"], ["braun", "#6E4C32", "Braun"], ["hasel", "#9A7048", "Hellbraun"], ["kupfer", "#B0502E", "Rot"], ["blond", "#D9BC76", "Blond"], ["asch", "#AD9470", "Aschblond"], ["meliert", "#8A857C", "Grau meliert"], ["grau", "#B4B0A8", "Grau"], ["weiss", "#E8E4DC", "Weiß"], ["silber", "#C9CDD1", "Silber"], ["platin", "#EADFBE", "Platinblond"], ["aubergine", "#5E2F45", "Aubergine"]],
  frisur: [["glatze", "Glatze"], ["kranz", "Haarkranz"], ["kurz", "Kurz"], ["scheitel", "Seitenscheitel"], ["wuschel", "Wuschelig"], ["welle", "Kurze Locken"], ["locken", "Lockenkopf"], ["bob", "Bob"], ["lang", "Lang"], ["zopf", "Zopf"], ["dutt", "Dutt"], ["raspel", "Raspelkurz"], ["pony", "Mit Pony"], ["halblang", "Halblang, voll"], ["pferd", "Pferdeschwanz"]],
  augen: [["braun", "#6B4A30", "Braun"], ["dunkel", "#3E2A1E", "Dunkelbraun"], ["hasel", "#8A6E3A", "Haselnuss"], ["gruen", "#5E8A5A", "Grün"], ["blau", "#4A86AE", "Blau"], ["hellblau", "#7C9DB4", "Hellblau"], ["grau", "#7F8A90", "Grau"]],
  nase: [["klein", "Klein"], ["gerade", "Gerade"], ["kraeftig", "Kräftig"], ["stups", "Stups"]],
  mund: [["lachen", "Lachen"], ["laecheln", "Lächeln"], ["schmunzeln", "Schmunzeln"]],
  brille: [["keine", "Keine"], ["rund", "Rund"], ["eckig", "Eckig"], ["bunt", "Bunt"], ["lese", "Lesebrille"], ["katze", "Katzenauge"], ["sonne", "Sonnenbrille"]],
  bart: [["keiner", "Keiner"], ["stoppel", "Drei-Tage"], ["schnurr", "Schnurrbart"], ["voll", "Vollbart"], ["kurz", "Kurzer Bart"], ["kinn", "Kinnbart"]],
  ohrringe: [["keine", "Keine"], ["stecker", "Kleine Stecker"], ["creolen", "Creolen"], ["perlen", "Perlen"]],
  oben: [["marine", "#22304A", "Dunkelblau"], ["himmel", "#6D86C8", "Blau"], ["tuerkis", "#3E9A8E", "Türkis"], ["gruen", "#4F7A45", "Grün"], ["senf", "#C99A2E", "Senfgelb"], ["rot", "#B8352C", "Rot"], ["beere", "#A8336A", "Beere"], ["lila", "#7A5A9A", "Lila"], ["grau", "#6A6E72", "Grau"], ["creme", "#E6D8BC", "Creme"]],
  stil: [["rund", "Pullover"], ["kragen", "Hemd, Bluse"], ["rolli", "Rollkragen"], ["strick", "Strickjacke"], ["ringel", "Geringelt"], ["kapuze", "Kapuze"]],
  kopf: [["keine", "Nichts"], ["muetze", "Mütze"], ["hut", "Hut"], ["kappe", "Schiebermütze"], ["baske", "Baskenmütze"], ["kopftuch", "Kopftuch"]],
  hals: [["kein", "Nichts"], ["schal", "Schal"], ["tuch", "Halstuch"], ["kette", "Perlenkette"], ["fliege", "Fliege"]],
  akzent: [["rot", "#B8352C", "Rot"], ["senf", "#C99A2E", "Senfgelb"], ["gruen", "#4F7A45", "Grün"], ["marine", "#22304A", "Dunkelblau"], ["himmel", "#6D86C8", "Blau"], ["beere", "#A8336A", "Beere"], ["lila", "#7A5A9A", "Lila"], ["braun", "#7A5234", "Braun"], ["grau", "#6A6E72", "Grau"], ["creme", "#E6D8BC", "Creme"]],
  hg: [["sand", "#F3E3C0", "Sand"], ["salbei", "#E2EBDD", "Salbei"], ["rosa", "#F6E0E2", "Rosa"], ["himmel", "#DAE7F2", "Himmel"], ["flieder", "#E7E1F2", "Flieder"], ["apricot", "#F6DCC8", "Apricot"], ["mint", "#D8EEE6", "Mint"], ["zitrone", "#F4EDC2", "Zitrone"]]
};
const AV_STANDARD = { alter: "mittel", haut: "h2", haar: "braun", frisur: "kurz", augen: "braun", nase: "gerade", mund: "laecheln", brille: "keine", bart: "keiner", ohrringe: "keine", oben: "marine", hg: "salbei", stil: "rund", kopf: "keine", hals: "kein", akzent: "rot" }; // neue Angaben (27.12.) mit Standard = bisheriges Aussehen: alte Gesichter bleiben gleich
const AV_FEST = { max: "maxSVG", daniel: "daniSVG", dani: "daniSVG", christiane: "janeSVG", jane: "janeSVG", micha: "michaSVG", greta: "gretaSVG", pauli: "pauliSVG", karin: "karinKopfSVG", rita: "ritaSVG" };


/* Auswahl prüfen: alles Unbekannte fällt auf den Standard zurück (alte oder kaputte Daten) */
function avatarNorm(cfg) {
  const c = {}; const q = cfg && typeof cfg === "object" ? cfg : {};
  for (const k in AV_STANDARD) c[k] = AV[k].some(o => o[0] === q[k]) ? q[k] : AV_STANDARD[k];
  return c;
}
/* Ist mindestens eine Angabe bekannt? Sonst ist es kein (lesbares) Gesicht → Initiale */
function avatarGueltig(cfg) {
  try { return !!cfg && typeof cfg === "object" && Object.keys(AV_STANDARD).some(k => AV[k].some(o => o[0] === cfg[k])); } catch (e) { return true; }
}
function avWert(k, id) { const o = AV[k].find(x => x[0] === id) || AV[k][0]; return o[1]; }
/* Farben mischen: a → b um t (0…1) */
function avMix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
/* Helligkeit und Kontrast (WCAG) */
function avLum(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); }
function avKontrast(a, b) { const x = avLum(a), y = avLum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
/* Text: erstes Zeichen (auch Emoji mit Hautton) und Kürzen ohne kaputte Zeichen */
function avZeichen(t) {
  t = String(t == null ? "" : t);
  try { if (typeof Intl !== "undefined" && Intl.Segmenter) return [...new Intl.Segmenter("de", { granularity: "grapheme" }).segment(t)].map(x => x.segment); } catch (e) { }
  return Array.from(t);
}
function avKuerzen(t, n) { const z = avZeichen(t); return z.length > n ? z.slice(0, n).join("").trim() : String(t == null ? "" : t); }
function avInitiale(name) { const z = avZeichen(String(name == null ? "" : name).trim()); return (z[0] || "?").toLocaleUpperCase("de"); }

/* Frisuren: hinten (hinter Kopf/Körper), vorn (über der Stirn), ohren (sichtbar?) */
function avFrisur(id) {
  switch (id) {
    case "glatze": return { ohren: true, vorn: "", glanz: true };
    case "kranz": return { ohren: true, glanz: true, kahl: true, hinten: `<path d="M33.6 40 Q30.2 42.4 30 48.6 Q29.8 54.6 32.4 58.6 Q34 59.4 34.6 57.4Z M66.4 40 Q69.8 42.4 70 48.6 Q70.2 54.6 67.6 58.6 Q66 59.4 65.4 57.4Z"/>`, vorn: `<path d="M31.8 40.6 Q31 46 32.4 51 L34 50.4 Q33.2 46 33.8 41Z M68.2 40.6 Q69 46 67.6 51 L66 50.4 Q66.8 46 66.2 41Z"/>` };
    case "kurz": return { ohren: true, vorn: `<path d="M30.6 49 Q27.4 20.5 50 18.2 Q72.6 20.5 69.4 49 L67.8 49 Q67.6 38 63.6 33.6 Q60 31 55 32.4 Q52 30.4 48 31.8 Q43 30.2 39.6 33 Q33.6 37 32.2 49Z"/>`, licht: "M40 22.6 Q48 20 58 22" };
    case "scheitel": return { ohren: true, vorn: `<path d="M30.6 47.5 Q27.6 20.5 50 18.2 Q72.4 20.5 69.4 47.5 Q68.4 38 65 33.4 Q60 29.6 52 30.6 Q44 31.6 39 36.4 Q35.6 39.8 34 46 Q32 44 30.6 47.5Z"/><path d="M37.6 33 Q44 25.4 56 25.6 Q65.6 26.4 69 37 Q62.4 30.6 53 31.2 Q45 31.8 39.4 37.6Z"/>`, linie: "M40.6 20.6 Q38.4 25 37.6 31.6", licht: "M44 27.6 Q53 25.4 62 28.6" };
    case "wuschel": return { ohren: true, vorn: `<path d="M31 49 Q27 30 40 23 Q46 18 54 20 Q66 20 69 32 Q71 40 68.5 49 Q67 38 61 35 Q63 40 58 41 Q59 36 54 34.5 Q52 39 46 40 Q48 36 45 34 Q40 37 39.5 41 Q37 37 35 39 Q32.5 43 31 49Z"/>`, licht: "M40 25.6 Q44 21.6 49 22.4 M53 21.8 Q58.6 21.6 62 25" };
    case "welle": return { ohren: true, kreise: [[31.6, 45, 4.6], [32, 38, 5.6], [35.4, 31, 6.2], [41, 25.6, 6.6], [48, 22.6, 6.8], [55, 22.8, 6.8], [61.6, 26, 6.4], [66.4, 31.6, 6], [68.4, 38.4, 5.4], [68.6, 45, 4.4], [40, 32, 5], [47, 29.6, 5], [54, 29.8, 5], [60.6, 32.4, 4.8], [44, 22, 4], [52, 19.6, 4.4], [59, 21, 3.8]], licht: "M42 23 Q47 20 52 20.4" };
    case "locken": return { ohren: false, ringX: 33.4, hinten: [[25.4, 62, 8], [24, 50, 9], [26, 37, 9.6], [33, 25.6, 10], [43.4, 18.4, 10], [56.6, 18.4, 10], [67, 25.6, 10], [74, 37, 9.6], [76, 50, 9], [74.6, 62, 8], [29.6, 71, 6.4], [70.4, 71, 6.4]], kreise: [[36, 32.6, 5.4], [42.4, 28, 5.6], [49.4, 26.6, 5.8], [56.6, 27.6, 5.6], [63.4, 32, 5.4], [33, 39.4, 4.4], [67, 39.4, 4.4]], licht: "M38 23 Q44 18.6 50 18.8" };
    case "bob": return { ohren: false, ringX: 33.6, ringY: 57, hinten: `<path d="M22 57 Q17 20 50 15 Q83 20 78 57 Q78 68.6 71 72.6 L66 71.4 Q70 42 50 37 Q30 42 34 71.4 L29 72.6 Q22 68.6 22 57Z"/>`, vorn: `<path d="M29 44 Q31 19 54 19 Q74 22 73 45 Q66 31 50 32 Q40 33 34 40 Q31 43 29 46Z"/>`, licht: "M44 23 Q55 20 66 27" };
    case "lang": return { ohren: false, ringX: 33, hinten: `<path d="M27.6 42 Q25.6 21.6 50 19.6 Q74.4 21.6 72.4 42 L76 90 Q66 95 60 87 L40 87 Q34 95 24 90Z"/>`,
      vorn: `<path d="M50 19.8 Q36 20.6 31.6 35 Q29.4 50 30.4 64 Q30.6 79 27 91 Q33.6 93 38.6 87 Q36.4 74 37 60 Q36.6 45 40 36.6 Q44 30.4 50 29.6Z M50 19.8 Q64 20.6 68.4 35 Q70.6 50 69.6 64 Q69.4 79 73 91 Q66.4 93 61.4 87 Q63.6 74 63 60 Q63.4 45 60 36.6 Q56 30.4 50 29.6Z"/>`, linie: "M50 20.4 L50 29.2", licht: "M40.6 26.6 Q45 24 49 24 M57 25 Q62 26.6 65 31" };
    case "zopf": return { ohren: true, zopf: true, hinten: `<path d="M33 48 Q31 64 40 69 L60 69 Q69 64 67 48Z"/>`,
      vorn: `<path d="M30.8 48 Q28.6 20.6 50 19.4 Q71.4 20.6 69.2 48 Q67.4 34.4 60.4 30.6 Q55 28.6 50 29.6 Q45 28.6 39.6 30.6 Q32.6 34.4 30.8 48Z"/>`, linie: "M50 19.8 L50 29.2", licht: "M39 25.6 Q44 22.4 48.4 22.2 M51.6 22.2 Q56 22.4 61 25.6" };
    case "dutt": return { ohren: true, hinten: [[50, 15.4, 8.4]], vorn: `<path d="M30.8 48 Q28.6 21 50 19.6 Q71.4 21 69.2 48 Q67.4 34.4 60.4 30.8 Q55 28.8 50 29.2 Q45 28.8 39.6 30.8 Q32.6 34.4 30.8 48Z"/>`, band: true, licht: "M40 26 Q46 22.2 54 22.4" };
    case "raspel": return { ohren: true, deck: .9, vorn: `<path d="M31.2 47 Q30 22 50 20.6 Q70 22 68.8 47 Q67.6 34 61 29.6 Q55.4 27.6 50 27.8 Q44.6 27.6 39 29.6 Q32.4 34 31.2 47Z"/>`, licht: "M42 24 Q50 22.4 58 24" };
    case "pony": return { ohren: false, ringX: 33.6, ringY: 57, hinten: `<path d="M23 58 Q18 21 50 16 Q82 21 77 58 Q77 69 70.4 72.6 L66 71 Q69 44 50 38 Q31 44 34 71 L29.6 72.6 Q23 69 23 58Z"/>`, vorn: `<path d="M29.6 47 Q28.6 19 50 17.6 Q71.4 19 70.4 47 Q69.4 41.6 68.6 38.4 Q60 37 50 37.6 Q40 37 31.4 38.4 Q30.6 41.6 29.6 47Z"/>`, linie: "M38 37.4 L38.6 31 M46 37.6 L46.4 30 M54 37.6 L53.6 30 M62 37.4 L61.4 31", licht: "M40 23 Q50 20 60 23" };
    case "halblang": return { ohren: false, ringX: 32.6, ringY: 58, hinten: `<path d="M23.4 56 Q17.6 21 50 15.6 Q82.4 21 76.6 56 Q77.4 67 70 71 Q72.4 57 68 45 L32 45 Q27.6 57 30 71 Q22.6 67 23.4 56Z"/>`, vorn: `<path d="M28 51 Q24.6 19.6 50 16.8 Q75.4 19 72 49 Q70.4 37 63.6 31.6 Q57 34 47 31.4 Q39 33.4 34.4 40 Q31 45 30.4 53Z"/>`, licht: "M36 27 Q43 21 52 21.6 M58 22 Q65 24 68 30" };
    case "pferd": return { ohren: true, hinten: `<path d="M64 29 Q81 32 78.6 56 Q77.4 67 71.4 70 Q74 55 67.6 41Z"/>`, gummi: true, vorn: `<path d="M30.8 48 Q28.6 20.6 50 19.4 Q71.4 20.6 69.2 48 Q67 36 60 31.6 Q55 29.8 50 30 Q45 29.8 40 31.6 Q33 36 30.8 48Z"/>`, licht: "M39 25.6 Q46 22 54 22.4 Q60 23 64 27" };
  }
  return { ohren: true, vorn: "" };
}
const avKreise = k => (k || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
const AV_GRAU = ["grau", "weiss", "meliert", "silber"];
function avHash(t) { let h = 7; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; }

/* Farben eines Gesichts (auch für die Figur im Bild) */
function avFarben(c) {
  const haut = avWert("haut", c.haut), oben = avWert("oben", c.oben);
  let haar = avWert("haar", c.haar);
  const dunkleHaut = ["h6", "h7", "h8"].includes(c.haut), hellesHaar = ["blond", "grau", "weiss", "asch", "silber", "platin"].includes(c.haar);
  // Haar fast so hell/dunkel wie die Haut: dunkles Haar etwas dunkler machen, helles bekommt später eine feine Kante
  let haarKante = false;
  if (avKontrast(haar, haut) < 1.25) { if (avLum(haar) < .3) haar = avMix(haar, "#1A100A", .38); else haarKante = true; }
  const bart = hellesHaar ? avMix(haar, "#5A4030", .35) : dunkleHaut ? avMix(haar, "#000000", .3) : haar;
  return { haut, oben, haar, dunkleHaut, hellesHaar, haarKante, bart };
}

function avatarSVG(cfg, gr = 64, opt = {}) {
  const c = avatarNorm(cfg), n = "av" + (avatarSVG.n = (avatarSVG.n || 0) + 1);
  const FA = avFarben(c), { haut, oben, haar, dunkleHaut, hellesHaar } = FA;
  const iris = avWert("augen", c.augen), F = avFrisur(c.frisur);
  const klein = gr <= 40 && !opt.vb, k = klein ? 1.5 : 1; // kleine Bilder: kräftigere Linien, kein Schmuck
  const hoch = c.alter === "hoch", alt = c.alter === "aelter" || hoch, mittel = c.alter === "mittel";
  const tuch = c.kopf === "kopftuch", hut = ["muetze", "hut", "kappe", "baske"].includes(c.kopf), akz = avWert("akzent", c.akzent), akz2 = avMix(akz, "#101418", .25), akz3 = avMix(akz, "#FFFFFF", .5);
  const schatten = avMix(haut, "#7A4A30", .16);
  const linie = c.haut === "h8" ? avMix(haut, "#F2C8A8", .35) : c.haut === "h7" ? avMix(haut, "#1E0E08", .6) : avMix(haut, "#5A2A1A", dunkleHaut ? .45 : .3);
  const wange = dunkleHaut ? "#C0563F" : "#E07F62";
  const haarDunkel = avMix(haar, "#2A1A12", hellesHaar ? .22 : .3), haarHell = avMix(haar, "#FFF6E0", hellesHaar ? .45 : .22);
  const haarHinten = c.frisur === "dutt" || c.frisur === "kranz" ? haar : hellesHaar ? avMix(haar, "#2A1A12", .12) : haarDunkel;
  const braue = F.kahl || c.frisur === "glatze" ? (AV_GRAU.includes(c.haar) ? avMix(haar, "#3A2A22", .38) : avMix(haar, "#3A2A22", .3)) : avMix(haar, "#3A2A22", hellesHaar ? .38 : .18);
  const lippe = c.bart === "voll" || c.bart === "kurz" ? (c.haut === "h8" ? "#D48A7E" : "#C0625A") : c.haut === "h8" ? "#C47A6E" : c.haut === "h7" ? "#3A1712" : dunkleHaut ? "#6E2A22" : "#A9454A";
  const mundInnen = c.haut === "h8" ? "#2A0E0A" : dunkleHaut ? "#4A1C18" : "#8E3028";
  const oben2 = avMix(oben, "#101418", .22);
  const silber = alt && !AV_GRAU.includes(c.haar);
  // Hintergrund etwas abdunkeln, wenn Haut, Haar oder Oberteil sonst darin verschwinden
  let hg = avWert("hg", c.hg);
  const haarSichtbar = c.frisur !== "glatze" && !tuch;
  if (avKontrast(hg, haut) < 1.15 || (haarSichtbar && avKontrast(hg, haar) < 1.15) || avKontrast(hg, oben) < 1.12) hg = avMix(hg, "#7A6A5A", .12);
  // Kopf: Schädelform wie bei den festen Porträts, das Haar legt sich darüber
  const kopf = "M50 24 C62.4 24 68.6 33.6 68.6 47 C68.6 61 64 72 50 75.4 C36 72 31.4 61 31.4 47 C31.4 33.6 37.6 24 50 24Z";
  const vornForm = tuch ? "" : (F.vorn || "") + avKreise(F.kreise); // Kopftuch: das Haar liegt darunter
  const vb = opt.vb || (klein ? (c.frisur === "dutt" ? "8 5 84 84" : "9 9 82 82") : "0 0 100 100");
  const hk = { ...c }; for (const k of ["stil", "kopf", "hals", "akzent"]) if (hk[k] === AV_STANDARD[k]) delete hk[k]; // Blinzel-Takt wie vor dem 27.12.
  const blinz = (avHash(JSON.stringify(hk)) % 54) / 10;
  let s = `<svg class="portrait avatar" viewBox="${vb}" style="width:${gr}px;height:${gr}px" aria-hidden="true"><defs><clipPath id="${n}r"><circle cx="50" cy="50" r="49.2"/></clipPath>${vornForm ? `<clipPath id="${n}h">${vornForm}</clipPath>` : ""}${c.stil === "ringel" ? `<clipPath id="${n}o"><path d="M14 100 Q16 78 50 76 Q84 78 86 100Z"/></clipPath>` : ""}${c.bart === "stoppel" ? `<pattern id="${n}p" width="1.5" height="1.5" patternUnits="userSpaceOnUse"><circle cx=".75" cy=".75" r="${klein ? .5 : .36}" fill="${FA.bart}"/></pattern>` : ""}</defs><g clip-path="url(#${n}r)">
  <circle cx="50" cy="50" r="48" fill="${hg}"/>`;
  // Haar hinten (beim Zopf auch der Ansatz hinter dem Ohr)
  if (F.hinten && !tuch && !(hut && c.frisur === "dutt")) s += `<g fill="${haarHinten}">${typeof F.hinten === "string" ? F.hinten : avKreise(F.hinten)}</g>`;
  if (F.gummi && !tuch) s += `<rect x="64.4" y="30.4" width="4.4" height="3" rx="1.3" fill="${c.oben === "rot" ? "#F2C14E" : "#D2342C"}" transform="rotate(28 66.6 31.9)"/>`;
  if (tuch) s += `<path d="M26 52 Q23 15 50 13.6 Q77 15 74 52 Q74.6 70 66 82 L34 82 Q25.4 70 26 52Z" fill="${akz2}"/>`; // Kopftuch hinten
  if (F.zopf && !tuch) s += `<path d="M66.6 49 Q71.6 52.6 71.8 60" stroke="${haar}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (F.band && !tuch && !hut) s += `<path d="M42.6 21.6 Q50 18.8 57.4 21.6" stroke="${avMix(oben, "#000000", .1)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  // Oberteil und Hals
  s += `<path d="M14 100 Q16 78 50 76 Q84 78 86 100Z" fill="${oben}"/>`;
  if (c.stil === "kapuze") s += `<path d="M28 84 Q30 72 50 71 Q70 72 72 84 Q62 79 50 79.4 Q38 79 28 84Z" fill="${oben2}"/>`;
  if (c.stil === "ringel") s += `<g clip-path="url(#${n}o)" fill="${avMix(oben, avLum(oben) > .4 ? "#2A2A30" : "#FFFFFF", .55)}"><rect x="10" y="84" width="80" height="3.4"/><rect x="10" y="91" width="80" height="3.4"/><rect x="10" y="98" width="80" height="3.4"/></g>`;
  if (c.stil === "strick") s += `<path d="M43.4 77 L50 100 L56.6 77 Q50 80 43.4 77Z" fill="${avMix(oben, "#F4EDE0", .75)}"/><path d="M43.4 77 L50 100 M56.6 77 L50 100" stroke="${oben2}" stroke-width="1.4" fill="none"/><circle cx="47.4" cy="88" r="1.1" fill="${oben2}"/><circle cx="48.6" cy="94" r="1.1" fill="${oben2}"/>`;
  s += `<path d="M42 68 L58 68 L57.4 78.6 Q50 83 42.6 78.6Z" fill="${schatten}"/>`;
  if (c.stil === "rolli") s += `<path d="M41.4 70.6 Q50 73.4 58.6 70.6 L59.8 80.6 Q50 85 40.2 80.6Z" fill="${avMix(oben, "#FFFFFF", .12)}"/><path d="M44 72.4 L43.6 82 M47.4 73 L47.2 83.2 M50.8 73.2 L50.8 83.4 M54.2 72.8 L54.6 83 M57.2 72 L57.8 81.6" stroke="${oben2}" stroke-width=".7" opacity=".6"/>`;
  else if (c.stil === "kragen") s += `<path d="M41 77.4 L50 84.6 L45.4 90 L38.6 80Z M59 77.4 L50 84.6 L54.6 90 L61.4 80Z" fill="${avMix(oben, "#FFFFFF", .6)}"/><path d="M41 77.4 L50 84.6 L59 77.4" stroke="${oben2}" stroke-width=".8" fill="none"/><circle cx="50" cy="89" r="1" fill="${oben2}"/><circle cx="50" cy="95" r="1" fill="${oben2}"/>`;
  else if (c.stil === "strick") s += `<path d="M43 77.4 Q50 83 57 77.4" stroke="${avMix(oben, "#F4EDE0", .75)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  else s += `<path d="M40.6 77.6 Q50 86.6 59.4 77.6" stroke="${oben2}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  // Kopf, Ohren
  s += `<path d="${kopf}" fill="${haut}"/>`;
  if (["h1", "h2"].includes(c.haut)) s += `<path d="M33 60 Q38 71 50 75.4 Q62 71 67 60" stroke="${schatten}" stroke-width="1.4" opacity=".5" fill="none"/>`;
  if (F.ohren && !tuch) s += `<ellipse cx="31.2" cy="50.4" rx="2.7" ry="4.5" fill="${schatten}"/><ellipse cx="68.8" cy="50.4" rx="2.7" ry="4.5" fill="${schatten}"/><path d="M31.6 48.4 Q30.4 50.4 31.6 52.6 M68.4 48.4 Q69.6 50.4 68.4 52.6" stroke="${linie}" stroke-width=".6" fill="none" opacity=".5"/>`;
  // Stirnfalten (liegen unter dem Pony)
  if (alt) s += `<path d="M42.4 35.6 Q50 34 57.6 35.6 M44 38.4 Q50 37.2 56 38.4" stroke="${linie}" stroke-width=".65" fill="none" stroke-linecap="round" opacity=".55"/>`;
  if (F.glanz) s += `<path d="M42 29 Q50 26.6 58 29" stroke="#FFF4E6" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${dunkleHaut ? .22 : .5}"/>`;
  // Ohrringe bei Frisuren, die die Ohren bedecken: unter das Haar
  const ohrring = (x, y) => {
    if (klein || c.ohrringe === "keine" || tuch) return "";
    const p = (fx) => c.ohrringe === "stecker" ? `<circle cx="${fx}" cy="${y}" r="1.1" fill="#E4C76A"/>` : c.ohrringe === "perlen" ? `<circle cx="${fx}" cy="${y + .6}" r="1.5" fill="#FBF6EA"/><circle cx="${fx - .4}" cy="${y + .1}" r=".5" fill="#fff"/>` : `<circle cx="${fx}" cy="${y + 2.6}" r="2.8" fill="none" stroke="#D4B25A" stroke-width="1.3"/>`;
    return p(x) + p(100 - x);
  };
  if (!F.ohren) s += ohrring(F.ringX || 33.4, F.ringY || 57.6);
  // Haar vorn
  if (vornForm) {
    s += `<g fill="${haar}"${F.deck ? ` opacity="${F.deck}"` : ""}>${vornForm}</g>`;
    if (FA.haarKante && F.vorn) s += `<g fill="none" stroke="${avMix(haar, "#5A4030", .45)}" stroke-width=".8" opacity=".55">${F.vorn}</g>`;
    s += `<g clip-path="url(#${n}h)" fill="none" stroke-linecap="round">`;
    if (F.kreise) s += `<path d="${F.kreise.filter((q, i) => i % 2 === 0).map(([x, y, r]) => `M${(x - r * .55).toFixed(1)} ${(y + r * .25).toFixed(1)} Q${x} ${(y + r * .8).toFixed(1)} ${(x + r * .55).toFixed(1)} ${(y + r * .25).toFixed(1)}`).join(" ")}" stroke="${haarDunkel}" stroke-width="1" opacity="${hellesHaar ? .45 : .6}"/>`;
    if (F.licht) s += `<path d="${F.licht}" stroke="${haarHell}" stroke-width="1.7" opacity=".85"/>`;
    if (F.linie) s += `<path d="${F.linie}" stroke="${haarDunkel}" stroke-width="${hellesHaar ? .8 : 1.1}" opacity="${hellesHaar ? .45 : 1}"/>`;
    if (silber) s += `<path d="M30 46 Q32 30 46 22 M36 46 Q38 34 50 27 M56 21 Q68 26 70 42 M62 30 Q67 36 67.6 46" stroke="#ECE8DE" stroke-width="1.1" opacity=".6"/>`;
    else if (mittel && !AV_GRAU.includes(c.haar)) s += `<path d="M31 44 Q31.4 39 33.4 35.6 M69 44 Q68.6 39 66.6 35.6" stroke="#E6E2D8" stroke-width="1.1" opacity=".45"/>`;
    s += `</g>`;
  }
  // Kopfbedeckung (27.12.): Farbe aus „Farbe für Mütze & Schal“
  if (tuch) s += `<path d="M27.6 50 Q25.4 17.6 50 16.4 Q74.6 17.6 72.4 50 Q72.6 64 66.4 74 L62.6 71.4 Q67 61 66.6 48 Q66 32.6 50 31.8 Q34 32.6 33.4 48 Q33 61 37.4 71.4 L33.6 74 Q27.4 64 27.6 50Z" fill="${akz}"/><path d="M36 22 Q50 16.4 64 22" stroke="${akz3}" stroke-width="1.2" fill="none" opacity=".6"/>`;
  if (c.kopf === "muetze") s += `<path d="M29.4 40 Q28 13.6 50 12.6 Q72 13.6 70.6 40Z" fill="${akz}"/><path d="M28.4 33.6 Q50 30.4 71.6 33.6 L71.8 41.4 Q50 38.4 28.2 41.4Z" fill="${akz3}"/><path d="M38 17 L37 32 M44 14.6 L43.6 31.4 M50 13.8 L50 31 M56 14.6 L56.4 31.4 M62 17 L63 32" stroke="${akz2}" stroke-width=".8" opacity=".55"/><circle cx="50" cy="11" r="5.4" fill="${akz3}"/>`;
  if (c.kopf === "hut") s += `<path d="M34.6 33 Q33.6 13.6 50 13.4 Q66.4 13.6 65.4 33Z" fill="${akz}"/><path d="M34.8 28.4 Q50 26.6 65.2 28.4 L65.3 32 Q50 30.4 34.7 32Z" fill="${akz2}"/><ellipse cx="50" cy="33.6" rx="25.6" ry="4.4" fill="${akz}"/><path d="M26 34.4 Q50 39.6 74 34.4" stroke="${akz2}" stroke-width="1" fill="none" opacity=".6"/>`;
  if (c.kopf === "kappe") s += `<path d="M29.6 39.4 Q28.6 21.6 50 19.6 Q71.6 21.4 70.6 35.6 Q66 33.6 50 34.6 Q36 35.6 29.6 39.4Z" fill="${akz}"/><path d="M29.6 39.4 Q34.6 34.8 50 34.6 Q48.4 39.8 30.4 42.2Z" fill="${akz2}"/><circle cx="50" cy="20.6" r="1.4" fill="${akz2}"/>`;
  if (c.kopf === "baske") s += `<path d="M27 33.4 Q27.6 17 51 16.8 Q75.6 17.6 73.4 30.6 Q62 35.4 27 33.4Z" fill="${akz}"/><path d="M28.4 32.6 Q50 35.6 72.4 30.4" stroke="${akz2}" stroke-width="1.4" fill="none"/><path d="M51 16.8 L52.4 12.6" stroke="${akz2}" stroke-width="1.8" stroke-linecap="round"/>`;
  // Brauen (bei großer bunter Brille höher, damit der Rahmen sie nicht verdeckt)
  const by = c.brille === "bunt" ? -2.6 : c.brille === "eckig" ? -.8 : 0;
  s += `<path d="M39.8 ${42.6 + by} Q43.5 ${41.2 + by} 47 ${42.6 + by} M53 ${42.6 + by} Q56.5 ${41.2 + by} 60.2 ${42.6 + by}" stroke="${braue}" stroke-width="${(c.bart !== "keiner" ? 1.4 : 1.15) * (klein ? 1.4 : 1)}" fill="none" stroke-linecap="round"/>`;
  // Augen
  const ry = alt ? 1.7 : 1.9;
  const auge = (x, q) => `<g class="auge-${q}"><ellipse cx="${x}" cy="47.6" rx="3.2" ry="${ry}" fill="#FFFDF5"/><circle cx="${x + .3}" cy="47.8" r="1.75" fill="${iris}"/><circle cx="${x + .3}" cy="47.8" r=".8" fill="#1C2620"/><circle cx="${x + .9}" cy="47.2" r=".45" fill="#fff"/><path d="M${x - 3.6} 47.8 Q${x} ${alt ? 44.8 : 44.4} ${x + 3.6} 47.8" stroke="#3A2A22" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`;
  s += `<g class="augen" style="animation-delay:-${blinz}s">${auge(43.5, "l")}${auge(56.5, "r")}</g>`;
  if (alt || mittel) s += `<path d="M40.9 50.1 Q43.5 51.2 46.1 50.1 M53.9 50.1 Q56.5 51.2 59.1 50.1" stroke="${linie}" stroke-width=".7" fill="none" stroke-linecap="round" opacity="${alt ? .8 : .45}"/><path d="M37.6 47 L35.9 46.2${alt ? " M37.8 48.6 L36 48.8" : ""} M62.4 47 L64.1 46.2${alt ? " M62.2 48.6 L64 48.8" : ""}" stroke="${linie}" stroke-width=".7" stroke-linecap="round" opacity="${alt ? .75 : .45}"/>`;
  // Nase
  const nase = { klein: "M50.4 52 Q49.2 55 50.8 55.6", gerade: "M50.4 51 Q48.4 55.8 50.9 56.8", kraeftig: "M50.8 49.8 Q47.6 55.2 48.2 56.6 Q50 58.2 52.8 56.6", stups: "M50.2 52.4 Q48.6 55.6 50 56.2 Q51.4 56.6 52.4 55.4" }[c.nase];
  const nk = (opt.dick ? 1.6 : 1) * (klein ? 1.3 : 1);
  s += `<path d="${nase}" stroke="${linie}" stroke-width="${(c.nase === "kraeftig" ? 1.2 : 1) * nk}" fill="none" stroke-linecap="round"/>`;
  if (c.nase === "kraeftig") s += `<path d="M47.6 55.6 Q46.4 56.4 47.4 57.4" stroke="${linie}" stroke-width="${.8 * nk}" fill="none" stroke-linecap="round" opacity=".7"/>`;
  if (hoch) s += `<path d="M42.4 32.8 Q50 31.2 57.6 32.8 M37 54 Q36.2 60 38.4 64 M63 54 Q63.8 60 61.6 64 M45 68.6 Q50 70.4 55 68.6" stroke="${linie}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".55"/>`;
  if (alt) s += `<path d="M44.6 57 Q42 59.8 43 63.2 M55.4 57 Q58 59.8 57 63.2" stroke="${linie}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".5"/>`;
  // Bart
  if (c.bart === "stoppel") s += `<path d="M32.4 52 Q33 70.4 50 75.4 Q67 70.4 67.6 52 Q66.4 63.4 60 65.4 Q55 61.4 50 62 Q45 61.4 40 65.4 Q33.6 63.4 32.4 52Z M43 60 Q46 56.8 50 58 Q54 56.8 57 60 Q53.6 59.4 50 59.8 Q46.4 59.4 43 60Z" fill="url(#${n}p)" opacity=".85"/>`;
  if (c.bart === "voll") s += `<path d="M31.6 46.6 Q30.6 71 50 79 Q69.4 71 68.4 46.6 L66.6 50 Q65.8 62.6 59.6 65 Q55 61.4 50 62 Q45 61.4 40.4 65 Q34.2 62.6 33.4 50Z" fill="${FA.bart}"/><path d="M40 70 Q50 76.6 60 70" stroke="${avMix(FA.bart, "#1A100A", .3)}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".6"/>`;
  if (c.bart === "kurz") s += `<path d="M32.6 50 Q32.4 69 50 76.4 Q67.6 69 67.4 50 L66 53.6 Q65 62.6 59.6 65 Q55 61.4 50 62 Q45 61.4 40.4 65 Q35 62.6 34 53.6Z" fill="${FA.bart}"/>`;
  if (c.bart === "kinn") s += `<path d="M45 66.4 Q50 64.6 55 66.4 Q54.4 71.6 50 72.6 Q45.6 71.6 45 66.4Z" fill="${FA.bart}"/>`;
  if (c.bart === "schnurr" || c.bart === "voll" || c.bart === "kurz") s += `<path d="M42.4 60.6 Q44.6 56.6 50 58 Q55.4 56.6 57.6 60.6 Q55.4 61.8 53 61 Q50 60.2 47 61 Q44.6 61.8 42.4 60.6Z" fill="${c.bart === "voll" || c.bart === "kurz" ? avMix(FA.bart, "#1A100A", .25) : FA.bart}"/>`;
  // Mund
  const mund = {
    lachen: `<path d="M43 62.6 Q50 69.1 57 62.6 Q50 64.3 43 62.6Z" fill="${mundInnen}"/><path d="M44.3 63 Q50 64.8 55.7 63 L55 64.2 Q50 65.6 45 64.2Z" fill="#FFFDF5"/>`,
    laecheln: `<path d="M43.6 62.2 Q50 67.2 56.4 62.2 Q50 63.8 43.6 62.2Z" fill="${lippe}"/>`,
    schmunzeln: `<path d="M44.4 62.8 Q50.4 65.8 56.2 61.6" stroke="${lippe}" stroke-width="${1.6 * (klein ? 1.4 : 1)}" fill="none" stroke-linecap="round"/>`
  }[c.mund];
  s += `<g class="mund">${mund}</g>`;
  if (c.bart === "keiner" || c.bart === "stoppel") s += `<ellipse cx="38.5" cy="56.4" rx="3.4" ry="2.1" fill="${wange}" opacity="${c.alter === "jung" ? .42 : .32}"/><ellipse cx="61.5" cy="56.4" rx="3.4" ry="2.1" fill="${wange}" opacity="${c.alter === "jung" ? .42 : .32}"/>`;
  // Hals (27.12.): Schal, Halstuch, Perlenkette, Fliege
  if (c.hals === "schal") s += `<path d="M36.6 73.4 Q50 81.6 63.4 73.4 L64.6 80.6 Q50 89 35.4 80.6Z" fill="${akz}"/><path d="M53.6 82 L58.4 99 L52 100 L49.6 84Z" fill="${akz2}"/><path d="M38 77.4 Q50 84.6 62 77.4" stroke="${akz3}" stroke-width=".9" fill="none" opacity=".6"/>`;
  if (c.hals === "tuch") s += `<path d="M41.4 76.6 Q50 80.6 58.6 76.6 L50 88Z" fill="${akz}"/><circle cx="50" cy="79.6" r="2.2" fill="${akz2}"/>`;
  if (c.hals === "kette") s += `<g fill="#FBF6EA">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const t = i / 8, x = 41.6 + 16.8 * t, y = 79 + Math.sin(t * Math.PI) * 5.6; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2"/>`; }).join("")}</g>`;
  if (c.hals === "fliege") s += `<path d="M44.4 77 L49.6 79.6 L44.4 82.4Z M55.6 77 L50.4 79.6 L55.6 82.4Z" fill="${akz}"/><circle cx="50" cy="79.6" r="1.3" fill="${akz2}"/>`;
  // Zopf: fällt über die Schulter nach vorn
  if (F.zopf && !tuch) { const z2 = hellesHaar ? avMix(haar, "#6A6258", .35) : haarDunkel, gummi = c.oben === "rot" ? "#F2C14E" : "#D2342C";
    s += `<g>${[[71.8, 61], [72.4, 66.4], [72.8, 71.8], [73, 77.2]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="3.2" fill="${i % 2 ? z2 : haar}" transform="rotate(${i % 2 ? 14 : -14} ${x} ${y})"/>`).join("")}<rect x="70.6" y="79.4" width="5" height="2.6" rx="1.2" fill="${gummi}"/><path d="M71.4 82 Q71 86.6 73 89 Q75.2 86.6 74.8 82Z" fill="${haar}"/></g>`; }
  // Ohrringe am Ohrläppchen
  if (F.ohren) s += ohrring(31, 53.8);
  // Brille (Bügel nur, wenn die Ohren frei sind)
  const bk = klein ? 1.6 : 1;
  if (c.brille === "rund") s += `<g fill="none" stroke="#9A7A3E" stroke-width="${1.2 * bk}"><circle cx="43.5" cy="47.8" r="5"/><circle cx="56.5" cy="47.8" r="5"/><path d="M48.5 47.2 Q50 46 51.5 47.2${F.ohren ? " M38.5 47 L31.4 45.6 M61.5 47 L68.6 45.6" : ""}"/></g>`;
  if (c.brille === "eckig") s += `<g fill="none" stroke="#2A2A2E" stroke-width="${1.5 * bk}"><rect x="37.4" y="43.8" width="11.4" height="7.6" rx="1.6"/><rect x="51.2" y="43.8" width="11.4" height="7.6" rx="1.6"/><path d="M48.8 46.4 Q50 45.4 51.2 46.4${F.ohren ? " M37.4 46 L31.4 45 M62.6 46 L68.6 45" : ""}"/></g>`;
  if (c.brille === "bunt") s += `<g fill="none" stroke="#D2342C" stroke-width="${1.7 * bk}"><path d="M38 44 Q38.5 41 43.5 41.2 Q48.3 41.4 48 45.4 Q47.5 51.6 43 51.6 Q38.4 51.4 38 47Z M52 45.4 Q51.7 41.4 56.5 41.2 Q61.5 41 62 44 L62 47 Q61.6 51.4 57 51.6 Q52.5 51.6 52 45.4Z"/><path d="M48 45 Q50 43.8 52 45${F.ohren ? " M38 44.6 L31.4 44 M62 44.6 L68.6 44" : ""}" stroke-width="1.3"/></g>`;
  if (c.brille === "lese") s += `<g fill="none" stroke="#6A4A8A" stroke-width="${1.3 * bk}"><path d="M38.2 49 H48.2 Q47.8 52.8 43.2 52.8 Q38.6 52.8 38.2 49Z M51.8 49 H61.8 Q61.4 52.8 56.8 52.8 Q52.2 52.8 51.8 49Z"/><path d="M48.2 49.6 Q50 48.6 51.8 49.6${F.ohren ? " M38.2 49 L31.4 46.4 M61.8 49 L68.6 46.4" : ""}" stroke-width="1"/></g>`;
  if (c.brille === "katze") s += `<g fill="none" stroke="#3A2A4A" stroke-width="${1.5 * bk}"><path d="M36.6 44 Q41 42.6 48 43.8 Q48.4 50.8 43 51.4 Q38 51 37.4 46.6Z M63.4 44 Q59 42.6 52 43.8 Q51.6 50.8 57 51.4 Q62 51 62.6 46.6Z"/><path d="M36.6 44 L34.8 41.8 M63.4 44 L65.2 41.8 M48 46 Q50 45 52 46${F.ohren ? " M36.8 45 L31.4 45 M63.2 45 L68.6 45" : ""}" stroke-width="1.2"/></g>`;
  if (c.brille === "sonne") s += `<g><path d="M37.6 44.2 H48.6 Q48.6 51.8 43.2 51.8 Q37.6 51.8 37.6 44.2Z M51.4 44.2 H62.4 Q62.4 51.8 56.8 51.8 Q51.4 51.8 51.4 44.2Z" fill="#26262E" opacity=".9"/><path d="M48.6 45.6 Q50 44.8 51.4 45.6${F.ohren ? " M37.6 44.8 L31.4 44.4 M62.4 44.8 L68.6 44.4" : ""}" stroke="#26262E" stroke-width="${1.2 * bk}" fill="none"/><path d="M39.6 46 L42 45.6" stroke="#FFFFFF" stroke-width=".9" opacity=".5"/></g>`;
  return s + `</g></svg>`;
}

/* Bild einer Person für Listen, Chips, Einträge: feste Figuren → ihr Porträt, sonst eigenes Gesicht oder Initiale */
function personBild(m, gr = 40, ohneInitiale) {
  if (!m || typeof m !== "object") return "";
  const fest = AV_FEST[m.id];
  if (fest) { const f = { maxSVG, janeSVG, michaSVG, gretaSVG, pauliSVG, karinKopfSVG, ritaSVG, daniSVG: typeof daniSVG === "function" ? daniSVG : null }[fest]; if (f) return f(gr); }
  if (m.avatar && typeof m.avatar === "object") return avatarSVG(m.avatar, gr);
  if (ohneInitiale) return "";
  return avInitialeHTML(m, gr);
}
function avInitialeHTML(m, gr) {
  const farbe = typeof m.farbe === "string" && /^#[0-9a-f]{6}$/i.test(m.farbe) ? m.farbe : "#7A5A9A";
  return `<span class="person-initiale" style="width:${gr}px;height:${gr}px;background:${farbe};font-size:${Math.round(gr * .45)}px" aria-hidden="true">${esc(avInitiale(m.name))}</span>`;
}
const personFest = m => !!(m && AV_FEST[m.id]);

/* Farben und Frisur für die kleine Figur im Bild „Wer heute da ist“ (scene.js) */
function avatarFigur(id) {
  const m = (S.menschen || []).find(x => x.id === id); if (!m || !m.avatar) return null;
  const c = avatarNorm(m.avatar), FA = avFarben(c), kahl = c.frisur === "glatze" || c.frisur === "kranz";
  return { haut: FA.haut, haar: kahl || c.kopf === "kopftuch" ? null : FA.haar, kranz: c.frisur === "kranz" ? FA.haar : null, frisur: c.frisur, avBart: c.bart === "voll" || c.bart === "schnurr" ? FA.bart : null, bartArt: c.bart,
    oben: FA.oben, unten: "#5A6272", schuh: "#3A3530", brille: c.brille === "keine" ? null : c.brille === "bunt" ? "#D2342C" : c.brille === "lese" ? "#6A4A8A" : "#2A2A2E", locken: ["locken", "welle"].includes(c.frisur), gross: 1,
    kopf: c.kopf === "keine" ? null : c.kopf, akzent: avWert("akzent", c.akzent), tuch: ["schal", "tuch"].includes(c.hals) ? avWert("akzent", c.akzent) : null,
    hut: c.kopf === "hut" ? avWert("akzent", c.akzent) : null };
}

/* Frisur und Bart der kleinen Figur (Canvas, Kopf bei 0/-67) */
function avFigurExtras(ctx, F, flaeche) {
  const kreis = (x, y, r, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  if (F.haar && F.frisur === "lang") { flaeche([[-8.6, -62], [-9, -51], [-6, -51], [-6, -62]], F.haar); flaeche([[8.6, -62], [9, -51], [6, -51], [6, -62]], F.haar); }
  if (F.kopf === "kopftuch") { flaeche([[-8.6, -66], [-9.4, -56], [-5.6, -57], [-6, -66]], F.akzent); flaeche([[8.6, -66], [9.4, -56], [5.6, -57], [6, -66]], F.akzent);
    const t = new Path2D(); t.moveTo(-8.6, -64); t.quadraticCurveTo(-9.6, -77, 0, -77.4); t.quadraticCurveTo(9.6, -77, 8.6, -64); t.lineTo(6.4, -66); t.quadraticCurveTo(6, -72, 0, -72); t.quadraticCurveTo(-6, -72, -6.4, -66); t.closePath(); ctx.fillStyle = F.akzent; ctx.fill(t); return; }
  if (F.kopf === "muetze" || F.kopf === "baske" || F.kopf === "kappe") { const m = new Path2D(); m.moveTo(-7.8, -70); m.quadraticCurveTo(-8.2, -79.6, 0, -80); m.quadraticCurveTo(8.2, -79.6, 7.8, -70); m.closePath(); ctx.fillStyle = F.akzent; ctx.fill(m);
    if (F.kopf === "muetze") { ctx.beginPath(); ctx.arc(0, -81, 2.2, 0, Math.PI * 2); ctx.fill(); } if (F.kopf === "kappe") flaeche([[0, -71], [11, -70], [10, -68.6], [0, -69]], F.akzent); }
  if (F.haar && ["bob", "pony", "halblang"].includes(F.frisur)) { flaeche([[-8.6, -63], [-8.8, -58.6], [-6, -58.6], [-6, -63]], F.haar); flaeche([[8.6, -63], [8.8, -58.6], [6, -58.6], [6, -63]], F.haar); }
  if (F.haar && F.frisur === "dutt") kreis(0, -77.5, 3, F.haar);
  if (F.haar && (F.frisur === "zopf" || F.frisur === "pferd")) { ctx.strokeStyle = F.haar; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(6, -65); ctx.quadraticCurveTo(8.4, -60, 8, -52); ctx.stroke(); [[7.2, -60], [7.8, -56], [8, -52]].forEach(([x, y]) => kreis(x, y, 1.8, F.haar)); }
  if (F.kranz) { ctx.fillStyle = F.kranz; ctx.beginPath(); ctx.ellipse(-6.8, -66, 1.4, 3, 0, 0, Math.PI * 2); ctx.ellipse(6.8, -66, 1.4, 3, 0, 0, Math.PI * 2); ctx.fill(); }
  if (F.avBart && F.bartArt === "voll") { ctx.fillStyle = F.avBart; ctx.beginPath(); ctx.ellipse(0, -62.4, 5.6, 3.8, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(-5.6, -64, 11.2, 1.8); }
  if (F.avBart && F.bartArt === "schnurr") { ctx.fillStyle = F.avBart; ctx.fillRect(-2.6, -64.4, 5.2, 1.3); }
}

/* ---------- Editor ---------- */
let AVED = null; // { id, cfg, ohne (nur Anfangsbuchstabe), geaendert, neu, zurueck }
function avZufall() {
  const w = k => AV[k][Math.floor(Math.random() * AV[k].length)][0], ja = p => Math.random() < p;
  const alter = w("alter"), c = { alter, haut: w("haut"), augen: w("augen"), nase: w("nase"), mund: w("mund"), oben: w("oben"), hg: w("hg") };
  c.haar = alter === "aelter" || alter === "hoch" ? (ja(.6) ? AV_GRAU[Math.floor(Math.random() * 3)] : w("haar")) : AV.haar.filter(h => !["grau", "weiss"].includes(h[0]))[Math.floor(Math.random() * 8)][0];
  c.frisur = w("frisur"); if (c.frisur === "glatze" && alter === "jung" && ja(.7)) c.frisur = "kurz";
  c.bart = ja(.3) ? w("bart") : "keiner"; c.brille = ja(.45) ? AV.brille[1 + Math.floor(Math.random() * 3)][0] : "keine"; c.ohrringe = ja(.4) ? AV.ohrringe[1 + Math.floor(Math.random() * 3)][0] : "keine";
  c.stil = w("stil"); c.akzent = w("akzent"); c.kopf = ja(.15) ? AV.kopf[1 + Math.floor(Math.random() * 5)][0] : "keine"; c.hals = ja(.25) ? AV.hals[1 + Math.floor(Math.random() * 4)][0] : "kein";
  return c;
}
function avVorname(name) { const w = String(name || "").trim().split(/\s+/)[0] || ""; return avZeichen(w).length <= 14 ? w : ""; }
function avatarEditor(id, opt = {}) {
  const m = S.menschen.find(x => x.id === String(id)); if (!m || personFest(m)) return;
  const hat = !!(m.avatar && typeof m.avatar === "object");
  AVED = { id: m.id, cfg: avatarNorm(hat ? m.avatar : avZufall()), ohne: !hat && !opt.neu, geaendert: false, neu: !!opt.neu, zurueck: opt.zurueck || null, gruppe: "gesicht" };
  if (opt.neu) { m.avatar = { ...AVED.cfg }; speichern(); } // neues Gesicht gilt sofort (auch wenn die App zwischendurch zugeht)
  const vn = avVorname(m.name);
  const titel = opt.neu ? (vn ? `Wie sieht ${vn} aus?` : "Gesicht aussuchen") : hat ? "Gesicht ändern" : "Gesicht aussuchen";
  sheet({ titel, id: "avatar", inhalt: avatarEditorInhalt(),
    fuss: `<div class="zeile" style="gap:10px"><button class="knopf zweit" data-act="av-zufall" style="flex:1">${ic("funke")}Zufällig</button><button class="knopf haupt" data-act="av-fertig" style="flex:1.4">Fertig</button></div>`,
    onclose: () => { if (!AVED) return; avNamenUebernehmen(); const mm = S.menschen.find(x => x.id === AVED.id);
      if (mm && AVED.geaendert) { if (AVED.ohne) delete mm.avatar; else mm.avatar = { ...AVED.cfg }; }
      speichern(); const z = AVED.zurueck; AVED = null;
      try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { }
      if (z) z(); else if (SHEETS.length && SHEETS[SHEETS.length - 1].id === "einst") sheetInhalt(einstellungenInhalt()); } });
}
/* Vorschau für die Frisur-Kacheln: Haarfarbe, die sich sicher vom Hintergrund und der Haut abhebt */
function avFrisurVorschau(c) {
  const hg = "himmel", haut = avWert("haut", c.haut), ok = h => avKontrast(avWert("haar", h), haut) >= 1.3 && avKontrast(avWert("haar", h), avWert("hg", hg)) >= 1.3;
  return { ...c, hg, haar: ok(c.haar) ? c.haar : ["asch", "braun", "schwarz", "hasel"].find(ok) || "braun", bart: "keiner", brille: "keine", kopf: "keine" };
}
function avatarEditorInhalt() {
  const m = S.menschen.find(x => x.id === AVED.id); if (!m) return "";
  const c = AVED.cfg, ohne = AVED.ohne;
  const kachel = (k, o, bild) => `<button class="av-wahl" aria-pressed="${!ohne && c[k] === o[0]}" data-act="av-setz" data-k="${k}" data-v="${o[0]}">${bild}<span>${o[1].startsWith("#") ? o[2] : avTrenn(o[1])}</span></button>`;
  const kacheln = (k, titel, vb, basis = c, extra = {}) => `<h3 class="av-titel">${titel}</h3><div class="av-raster">${AV[k].map(o => kachel(k, o, avatarSVG({ ...basis, [k]: o[0] }, 56, { vb, ...extra }))).join("")}</div>`;
  const farben = (k, titel) => `<h3 class="av-titel">${titel}</h3><div class="av-farben">${AV[k].map(o => { const an = !ohne && c[k] === o[0]; return `<button class="av-farbe${avLum(o[1]) > .38 ? " hell" : ""}" aria-pressed="${an}" aria-label="${o[2]}" title="${o[2]}" data-act="av-setz" data-k="${k}" data-v="${o[0]}" style="--f:${o[1]}">${an ? ic("haken") : ""}</button>`; }).join("")}</div><p class="klein av-gewaehlt">${ohne ? "" : avName(k, c[k])}</p>`;
  const gesicht = "26 28 48 48", unten = "24 38 52 52";
  const bild = ohne ? avInitialeHTML(m, 116) : avatarSVG(c, 116);
  const listeBild = `<h3 class="av-titel">Bild in der Liste</h3><div class="av-raster av-zwei"><button class="av-wahl" aria-pressed="${!ohne}" data-act="av-mit">${avatarSVG(c, 56)}<span>Gesicht</span></button><button class="av-wahl" aria-pressed="${ohne}" data-act="av-ohne">${avInitialeHTML(m, 56)}<span>Nur der Buchstabe</span></button></div>
  <p class="klein" style="margin:8px 0 0">${ohne ? "Tipp auf „Gesicht“ oder gleich unten auf etwas, das passt." : "Alles lässt sich jederzeit wieder ändern."}</p>`;
  return `<div class="av-vorschau"><div class="av-bild">${bild}</div><div class="av-name"><label class="feld" for="av-name">Name</label><input id="av-name" class="text" value="${esc(m.name)}" maxlength="30" aria-label="Name"><label class="feld" for="av-rolle">Wer ist das für dich?</label><input id="av-rolle" class="text" value="${esc(m.rolle || "")}" maxlength="40" placeholder="z. B. Nachbarin" aria-label="Rolle"></div></div>
  ${ohne ? listeBild : ""}
  <div class="av-gruppen" role="group" aria-label="Was möchtest du gestalten?">${AV_GRUPPEN.map(([g, t]) => `<button class="av-gruppe" aria-pressed="${AVED.gruppe === g}" data-act="av-gruppe" data-v="${g}"><span class="av-gruppe-bild" aria-hidden="true">${avatarSVG(avGruppenBild(c, g), 40, { vb: AV_GRUPPE_VB[g] })}</span><span>${t}</span></button>`).join("")}</div>
  <div class="av-teil" id="av-teil">${avGruppeInhalt(AVED.gruppe, c, kacheln, farben, gesicht, unten)}</div>
  ${ohne ? "" : listeBild}`;
}
/* Gruppen statt einer langen Liste (27.12.): je Gruppe nur wenige Abschnitte, Vorschau bleibt oben */
const AV_GRUPPEN = [["gesicht", "Gesicht"], ["haare", "Haare & Bart"], ["kleidung", "Kleidung"], ["extras", "Brille & mehr"]];
const AV_GRUPPE_VB = { gesicht: "30 32 40 40", haare: "14 6 72 72", kleidung: "24 44 52 52", extras: "20 8 60 60" };
function avGruppenBild(c, g) { return g === "extras" ? { ...c, brille: c.brille === "keine" ? "rund" : c.brille } : c; }
function avGruppeInhalt(g, c, kacheln, farben, gesicht, unten) {
  if (g === "haare") return `${kacheln("frisur", "Frisur", "12 6 76 76", avFrisurVorschau(c))}${farben("haar", "Haarfarbe")}${kacheln("bart", "Bart", unten)}`;
  if (g === "kleidung") return `${kacheln("stil", "Was trägt sie oder er?", "24 44 52 52", { ...c, hals: "kein" })}${farben("oben", "Farbe der Kleidung")}${farben("hg", "Hintergrund")}`;
  if (g === "extras") return `${kacheln("brille", "Brille", gesicht)}${kacheln("kopf", "Auf dem Kopf", "10 2 80 80")}${kacheln("hals", "Um den Hals", "26 50 48 48")}${farben("akzent", "Farbe für Mütze, Tuch und Schal")}${kacheln("ohrringe", "Ohrringe", "22 36 56 56", c.kopf === "kopftuch" ? { ...c, kopf: "keine" } : c)}`;
  return `${kacheln("alter", "Alter", "30 28 40 40")}${farben("haut", "Hautfarbe")}${farben("augen", "Augenfarbe")}${kacheln("nase", "Nase", "38 45 24 24", { ...c, brille: "keine", bart: "keiner" }, { dick: true })}${kacheln("mund", "Mund", "34 48 32 32")}`;
}
/* Lange Wörter in den Kacheln sauber trennen (Chrome ohne Silbentrennung bricht sonst mitten im Wort) */
const AV_TRENN = { Haarkranz: "Haar&shy;kranz", Seitenscheitel: "Seiten&shy;scheitel", Wuschelig: "Wusche&shy;lig", Lockenkopf: "Locken&shy;kopf", Schmunzeln: "Schmun&shy;zeln", Schnurrbart: "Schnurr&shy;bart", Raspelkurz: "Raspel&shy;kurz", Pferdeschwanz: "Pferde&shy;schwanz", Hochbetagt: "Hoch&shy;betagt", Lesebrille: "Lese&shy;brille", Sonnenbrille: "Sonnen&shy;brille", Katzenauge: "Katzen&shy;auge", Schiebermütze: "Schieber&shy;mütze", Baskenmütze: "Basken&shy;mütze", Rollkragen: "Roll&shy;kragen", Strickjacke: "Strick&shy;jacke", Perlenkette: "Perlen&shy;kette", Halstuch: "Hals&shy;tuch", Geringelt: "Gerin&shy;gelt" };
const avTrenn = t => AV_TRENN[t] || t;
function avName(k, id) { const o = AV[k].find(x => x[0] === id); return o ? o[o.length - 1] : ""; }
function avNamenUebernehmen() {
  const m = S.menschen.find(x => x.id === AVED.id); if (!m) return;
  const ni = $("#av-name"), ri = $("#av-rolle"); if (!ni) return;
  const n = (ni.value || "").trim(), r = (ri ? ri.value : m.rolle || "").trim();
  if (n) m.name = avKuerzen(n, 30); m.rolle = avKuerzen(r, 40);
}
function avNeuMalen() {
  avNamenUebernehmen();
  const sh = aktuellesSheet(); if (!sh || sh.dataset.id !== "avatar") return;
  sheetInhalt(avatarEditorInhalt());
}
function avSpeichern(m) { AVED.geaendert = true; if (AVED.ohne) delete m.avatar; else m.avatar = { ...AVED.cfg }; speichern(); }
function avAktion(a, d) {
  if (a === "av-auf") { const m = S.menschen.find(x => x.id === d.id); if (m && !personFest(m)) avatarEditor(m.id); return; }
  if (!AVED) return;
  const m = S.menschen.find(x => x.id === AVED.id); if (!m) return;
  if (a === "av-setz") { if (!(d.k in AV_STANDARD)) return; AVED.cfg = avatarNorm({ ...AVED.cfg, [d.k]: d.v }); AVED.ohne = false; avSpeichern(m); haptik("auswahl"); avNeuMalen(); sag(`${avName(d.k, d.v)} gewählt.`); }
  else if (a === "av-gruppe") { if (!AV_GRUPPEN.some(x => x[0] === d.v)) return; AVED.gruppe = d.v; haptik("auswahl"); avNeuMalen(); const v = $(".av-vorschau"); if (v && typeof imBlattZeigen === "function") try { imBlattZeigen(v); } catch (e) { } /* nach oben: Vorschau, darunter gleich die Gruppen */ sag(`${(AV_GRUPPEN.find(x => x[0] === d.v) || [])[1]}: ${{ gesicht: "Alter, Haut, Augen, Nase, Mund", haare: "Frisur, Haarfarbe, Bart", kleidung: "Kleidung, Farbe, Hintergrund", extras: "Brille, Kopf, Hals, Ohrringe" }[d.v]}.`); }
  else if (a === "av-mit" || a === "av-ohne") { AVED.ohne = a === "av-ohne"; avSpeichern(m); haptik("auswahl"); avNeuMalen(); sag(AVED.ohne ? "Nur der Anfangsbuchstabe." : "Mit Gesicht."); }
  else if (a === "av-zufall") { AVED.cfg = avatarNorm(avZufall()); AVED.ohne = false; avSpeichern(m); haptik("auswahl"); avNeuMalen(); const b = $(".av-bild .portrait"); if (b && !REDUCED()) b.animate([{ transform: "scale(.9) rotate(-4deg)" }, { transform: "scale(1.04) rotate(2deg)" }, { transform: "none" }], { duration: 380, easing: "ease-out" }); }
  else if (a === "av-fertig") { avNamenUebernehmen(); avSpeichern(m); haptik("erfolg"); const neu = AVED.neu, ohne = AVED.ohne; sheetZu(); toast(ohne ? `${m.name} bleibt beim Anfangsbuchstaben.` : neu ? `${m.name} ist jetzt in der Auswahl – mit Gesicht.` : `So sieht ${m.name} jetzt aus.`, { dauer: 2800 }); }
}
