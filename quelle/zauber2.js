/* ============================================================
   Zauber im Bild (Runde „Zauber 2“, 29.11.): eigene, leise Geheimnisse für Neugierige – nichts aus fremden Spielen.
   A  Versteckte Fundstücke: 14 unscheinbare Stellen im großen Bild (#bild-gross), ohne Hinweis. Kurzes Antippen →
      Funkeln (einmal, 0,9 s) und ein Eintrag in „Fundstücke“ (S.fundstuecke, id „z2-…“). Jede Stelle nur einmal.
      Ab 10 Funden: Hühnchen bekommt „Schlüsselchen am Band“ (Kleiderschrank) und Rita einen Zettel (Kurze Post).
   B  Gastauftritte: Sebastian (Sackkarre), Greta (Bank), Max (winkt aus einem Fenster), Pauli (Rucksack).
      Jede Figur etwa 1× in 17 Tagen, an einem festen Tag ihres Abschnitts (Datum + Seed), nie zwei am selben Tag.
      Antippen → kurzer Satz in einer Sprechblase.
   C  Traumbild: 1× im Monat (fester Tag aus Monat + Seed) und in der längsten Nacht (21.12.), nur von 20 bis 24 Uhr:
      Glühwürmchen bzw. leuchtende Schneeflocken, ein zarter zweiter Mond, Hühnchen schläft auf einem kleinen Zaun.
      Einmal eine Sternschnuppe (1,4 s, REDUCED/„ruhig“ → keine). Antippen → „Was für ein stiller Abend.“ unter dem Bild.
   Stille: Am Update-Tag 0 bzw. während des Rundgangs (update2.js) keine Gäste, kein Traum, keine Fundstellen.
   Zustand: S.zauber2 = { funde: { stelle: "JJJJ-MM-TT" }, ueber: "JJJJ-MM-TT" } (core.js frisch()).
   Einhängen: scene.js ruft z2Zeichnen (vor Hühnchen), z2Oben (nach dem Nachtschleier) und z2HuhnPos/z2HuhnSchlaeft.
   Muss VOR main.js geladen werden (Skin-ID existiert dann schon bei skinsMigrieren()).
   ============================================================ */
const Z2_STELLEN = [
  { id: "fensterbank", x: 716, y: 572, ding: ["faeustling", "kiesel"], t: ["Auf einer Fensterbank am Flügel liegt ein einzelner roter Fäustling. Jemand hat ihn ordentlich hingelegt, damit er gefunden wird.", "Auf einer Fensterbank am Flügel liegt ein Kieselstein mit einem aufgemalten Lächeln. Er lächelt zurück."] },
  { id: "bank", x: 748, y: 872, ding: ["knopf", "knopf"], t: ["Unter der Bank: ein Hosenknopf aus Horn. Er sieht aus, als hätte er viel erlebt.", "Unter der Bank: ein Hosenknopf aus Horn. Er sieht aus, als hätte er viel erlebt."] },
  { id: "postkarte", x: 350, y: 895, ding: ["karte", "karte"], t: ["Am Straßenrand liegt eine Postkarte ohne Absender. Drauf steht nur: „Grüß den Wald.“", "Am Straßenrand liegt eine Postkarte ohne Absender. Drauf steht nur: „Grüß den Wald.“"] },
  { id: "dach", x: 300, y: 418, ding: ["federball", "federball"], t: ["Oben auf dem Dach liegt ein Federball. Seit wann, weiß keiner. Er wartet geduldig.", "Oben auf dem Dach liegt ein Federball. Seit wann, weiß keiner. Er wartet geduldig."] },
  { id: "moos", x: 970, y: 858, ding: ["eichel", "schneckenhaus"], t: ["Im Moos unter der großen Kiefer: eine Eichel mit Hütchen.", "Im Moos unter der großen Kiefer: ein leeres Schneckenhaus, blitzblank."] },
  { id: "antenne", x: 700, y: 410, ding: ["schleife", "schleife"], t: ["An der Antenne hängt ein Drachenschwanz aus Papierschleifen. Vom Drachen keine Spur.", "An der Antenne hängt ein Drachenschwanz aus Papierschleifen. Vom Drachen keine Spur."] },
  { id: "gully", x: 232, y: 900, ding: ["muenze", "muenze"], t: ["Am Straßenrand blinkt ein Pfennig von 1971. Wer hat ihn wohl verloren?", "Am Straßenrand blinkt ein Pfennig von 1971. Wer hat ihn wohl verloren?"] },
  { id: "halme", x: 418, y: 872, ding: ["stein", "feder"], t: ["In den Halmen: ein flacher Stein, ideal zum Flitschen. Fürs Frühjahr aufheben.", "In den Halmen: eine kleine blaue Feder. War hier ein Eisvogel?"] },
  { id: "wurzel", x: 190, y: 640, ding: ["murmel", "murmel"], t: ["Zwischen den Wurzeln der Eiche: eine grüne Murmel mit Wirbel. Rollt immer zur Eiche zurück.", "Zwischen den Wurzeln der Eiche: eine grüne Murmel mit Wirbel. Rollt immer zur Eiche zurück."] },
  { id: "rinde", x: 972, y: 604, ding: ["zettel", "zettel"], t: ["In der Rinde der großen Kiefer steckt ein eng gerollter Zettel: „Hier war’s schön.“", "In der Rinde der großen Kiefer steckt ein eng gerollter Zettel: „Hier war’s schön.“"] },
  { id: "wiesenrand", x: 560, y: 902, ding: ["zapfen", "klee"], t: ["Am Wiesenrand: ein Kiefernzapfen, so groß wie eine Faust.", "Am Wiesenrand: ein vierblättriges Kleeblatt."] },
  { id: "kiefernfuss", x: 22, y: 640, ding: ["schluessel", "schluessel"], t: ["Am Stamm der Kiefer links: ein winziger alter Schlüssel. Zu welchem Schloss? Das behält er für sich.", "Am Stamm der Kiefer links: ein winziger alter Schlüssel. Zu welchem Schloss? Das behält er für sich."] },
  { id: "krone", x: 62, y: 424, ding: ["laterne", "laterne"], t: ["Hoch in der Kiefer hängt eine Papierlaterne mit Mond drauf. Vom Laternelaufen übrig.", "Hoch in der Kiefer hängt eine Papierlaterne mit Mond drauf. Vom Laternelaufen übrig."] },
  { id: "rinne", x: 800, y: 604, ding: ["ball", "ball"], t: ["In der Dachrinne am Flügel liegt ein verblichener Tennisball. Irgendwo sucht ihn bestimmt noch jemand.", "In der Dachrinne am Flügel liegt ein verblichener Tennisball. Irgendwo sucht ihn bestimmt noch jemand."] }
];
const Z2_UEBER_AB = 10;
const Z2_GAESTE = [
  { id: "sebastian", name: "Sebastian", port: () => sebastianSVG(30), saetze: ["Nur kurz die Kisten in den Keller. Schönen Tag dir, Rita!", "Wasser links, Saft rechts. Wie immer. Bis bald!", "Ich schleppe, du genießt. So ist das abgemacht."], wort: "Sebastian schiebt seine Sackkarre mit zwei Kisten die Zufahrt entlang." },
  { id: "greta", name: "Greta", port: () => gretaSVG(30), saetze: ["Ich sitz nur kurz hier und guck in die Bäume. Schön habt ihr’s!", "Hallo Rita! Diese Bank ist die beste im ganzen Viertel.", "Ich genieß die Ruhe. Und dich zu sehen, freut mich."], wort: "Greta sitzt auf einer kleinen Bank auf der Wiese." },
  { id: "max", name: "Max", port: () => maxSVG(30), saetze: ["Hallo Rita! Ich wollte nur mal winken.", "Ich guck nur, ob alles läuft.", "Huhu! Ich bin gleich wieder weg. Hab dich lieb."], wort: "Max winkt aus einem Fenster des Hauptgebäudes." },
  { id: "pauli", name: "Pauli", port: () => pauliSVG(30), saetze: ["Ich bin auf dem Sprung in den Forst. Rucksack voller Brote!", "Hallo Rita! Nur auf der Durchreise. Bleib, wie du bist.", "Wenn ich zurück bin, erzähl ich dir alles. Versprochen."], wort: "Pauli kommt mit Rucksack über die Wiese." }
];
const Z2_ABSCHNITT = 17; // Tage: jede Figur einmal je Abschnitt (≈ 1× in 2–3 Wochen)
const Z2_TRAUM_BANK = [92, 806], Z2_GRETA_BANK = [440, 790], Z2_SEB = [340, 712], Z2_PAULI = [172, 772];

/* ---------- Zustand ---------- */
function z2S() {
  if (!S.zauber2 || typeof S.zauber2 !== "object" || Array.isArray(S.zauber2)) S.zauber2 = { funde: {}, ueber: "" };
  const z = S.zauber2; if (!z.funde || typeof z.funde !== "object" || Array.isArray(z.funde)) z.funde = {};
  if (typeof z.ueber !== "string") z.ueber = "";
  return z;
}
function z2Still() { try { return (typeof u2Still === "function" && u2Still()) || (typeof u2HeuteRuhig === "function" && u2HeuteRuhig()); } catch (e) { return false; } }
const z2Warm = d => ["fruehling", "sommer"].includes(jahreszeit(d || jetzt())) ? 1 : 0;
function z2Offen() { if (!S.onboard || z2Still()) return []; const F = z2S().funde; return Z2_STELLEN.filter(s => !F[s.id]); }
function z2FundZahl() { const F = z2S().funde; return Z2_STELLEN.filter(s => F[s.id]).length; }

/* ---------- B: Wer kommt wann (rein aus Datum + Seed, für Tests ohne Zustand berechenbar) ---------- */
function z2TagNr(tag) { const [y, m, d] = tag.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
function z2Geplant(g, i, nr) { // geplanter Tag der Figur g in dem Abschnitt, der nr enthält
  const ph = i * 4, b = Math.floor((nr + ph) / Z2_ABSCHNITT);
  return b * Z2_ABSCHNITT - ph + hash32("z2gast" + g.id + b + (S.seed || "")) % (Z2_ABSCHNITT - 8);
}
function z2Kandidaten(nr) { return Z2_GAESTE.filter((g, i) => z2Geplant(g, i, nr) === nr).sort((a, b) => hash32("z2w" + nr + a.id) - hash32("z2w" + nr + b.id)); }
function z2GastAm(tag) {
  const nr = z2TagNr(tag), heuteK = z2Kandidaten(nr), gestern = z2Kandidaten(nr - 1);
  if (gestern.length > 1) return gestern[1]; // gestern kamen zwei: die zweite Figur rückt einen Tag weiter
  return heuteK[0] || null;
}
function z2GastHeute() {
  if (!S.onboard || S.start === heute() || z2Still() || z2TraumJetzt()) return null;
  return z2GastAm(heute());
}

/* ---------- C: Traumbild ---------- */
function z2TraumAm(tag) {
  if (/-12-21$/.test(tag)) return true; // längste Nacht
  const mon = tag.slice(0, 7); return Number(tag.slice(8)) === 1 + hash32("z2traum" + mon + (S.seed || "")) % 28;
}
function z2TraumJetzt() { if (!S.onboard || z2Still()) return false; const d = jetzt(); return d.getHours() >= 20 && z2TraumAm(heute()); }
function z2Winter(d) { return [11, 12, 1, 2].includes((d || jetzt()).getMonth() + 1); } // ab November leuchten Schneeflocken statt Glühwürmchen
function z2HuhnPos() { return z2TraumJetzt() ? [Z2_TRAUM_BANK[0], Z2_TRAUM_BANK[1] - 21] : null; }

/* ---------- Zeichnen (Szenen-Koordinaten) ---------- */
function z2Ding(ctx, art, x, y) {
  const P = (bau, f, t = .8) => { const p = new Path2D(); bau(p); papier(ctx, p, f, t); };
  switch (art) {
    case "faeustling": P(p => { rr(p, x - 3.4, y - 4, 6.8, 9, 3); ellipse(p, x - 4.4, y - 1, 1.8, 2.8, -.5); }, "#C8463B"); ctx.fillStyle = "#EFE7D6"; ctx.fillRect(x - 3.4, y + 3.6, 6.8, 1.8); break;
    case "kiesel": P(p => ellipse(p, x, y, 4.6, 3.2), "#A8A296"); ctx.strokeStyle = "#3A3028"; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(x, y - .4, 1.8, .3, 2.8); ctx.stroke(); break;
    case "knopf": P(p => kreis(p, x, y, 3.6), "#8A6A48"); ctx.fillStyle = "#4A3A2C"; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.arc(x + a * .9, y + b * .9, .5, 0, TAU); ctx.fill(); } break;
    case "karte": P(p => poly(p, [[x - 5, y - 2], [x + 4, y - 4.6], [x + 5.4, y + 1.4], [x - 3.6, y + 4]], null, 0), "#F1E6CF"); ctx.fillStyle = "#C9563A"; ctx.fillRect(x + 1.6, y - 3, 2, 2); break;
    case "federball": P(p => { poly(p, [[x - 4, y - 4], [x + 4, y - 4], [x + 1.6, y + 2], [x - 1.6, y + 2]], null, 0); }, "#F4F0E2"); P(p => kreis(p, x, y + 2.8, 1.8), "#C9563A", .4); break;
    case "eichel": P(p => ellipse(p, x, y + 1, 2.6, 3.4), "#A0703F", .5); P(p => ellipse(p, x, y - 1.8, 3.2, 1.6), "#6B4A30", .4); break;
    case "schneckenhaus": P(p => kreis(p, x, y, 3.6), "#D9B98A", .6); ctx.strokeStyle = "#8A6A48"; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, 2, 0, 4.6); ctx.stroke(); break;
    case "schleife": ctx.strokeStyle = "#5A4A3A"; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.quadraticCurveTo(x + 4, y, x - 1, y + 9); ctx.stroke(); for (const [i, c] of [[0, "#E0558A"], [1, "#F2D27A"], [2, "#3E7FB8"]]) P(p => poly(p, [[x - 2.6 + i * .8, y - 4 + i * 4.4], [x + 2.6 + i * .8, y - 5.4 + i * 4.4], [x + 2.2 + i * .8, y - 2.6 + i * 4.4], [x - 2.2 + i * .8, y - 1.6 + i * 4.4]], null, 0), c, .3); break;
    case "muenze": P(p => ellipse(p, x, y, 3.4, 2.2), "#C9A46A", .4); ctx.fillStyle = "rgba(255,248,220,.9)"; ctx.fillRect(x - 1.6, y - 1.2, 1.4, .8); break;
    case "stein": P(p => ellipse(p, x, y, 5, 2.4, .1), "#8E8A80", .6); break;
    case "feder": P(p => { p.moveTo(x - 4, y + 3); p.quadraticCurveTo(x - 2, y - 5, x + 4, y - 4); p.quadraticCurveTo(x + 1, y, x - 4, y + 3); }, "#3E7FB8", .4); break;
    case "murmel": P(p => kreis(p, x, y, 2.8), "#5BA35A", .5); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.arc(x - .9, y - .9, .8, 0, TAU); ctx.fill(); break;
    case "zettel": P(p => rr(p, x - 1.6, y - 4.6, 3.2, 9, 1.4), "#F4EDD6", .5); ctx.fillStyle = "#C9563A"; ctx.fillRect(x - 1.6, y - .6, 3.2, 1); break;
    case "zapfen": P(p => ellipse(p, x, y, 3, 5, .3), "#7A5230", .6); ctx.strokeStyle = "#5A3A1E"; ctx.lineWidth = .5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x - 2.4, y + i * 1.6); ctx.lineTo(x + 2.4, y + i * 1.6 - .6); ctx.stroke(); } break;
    case "klee": for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(p => kreis(p, x + a * 1.7, y + b * 1.7, 1.9), "#4F8A3E", 0); break;
    case "schluessel": ctx.strokeStyle = "#B08A4A"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(x - 3, y, 1.8, 0, TAU); ctx.moveTo(x - 1.2, y); ctx.lineTo(x + 4.4, y); ctx.moveTo(x + 3.4, y); ctx.lineTo(x + 3.4, y + 1.8); ctx.moveTo(x + 2, y); ctx.lineTo(x + 2, y + 1.4); ctx.stroke(); break;
    case "laterne": ctx.strokeStyle = "#3A3028"; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 4); ctx.stroke(); P(p => ellipse(p, x, y, 3.6, 4.4), "#E2A93B", .5); ctx.fillStyle = "#F4EDD6"; ctx.beginPath(); ctx.arc(x + .6, y - .4, 1.4, 0, TAU); ctx.fill(); break;
    case "ball": P(p => kreis(p, x, y, 3.2), "#C9C46A", .5); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.arc(x - 3, y, 3, -.8, .8); ctx.stroke(); break;
  }
}
/* kleiner Gartenzaun (wie der weiße Zaun am Parkplatz), Fuß bei y */
function z2Zaun(ctx, x, y, nacht) {
  const p = new Path2D(); for (let k = 0; k < 5; k++) { const zx = x - 22 + k * 10.5; poly(p, [[zx, y], [zx, y - 18], [zx + 3, y - 22], [zx + 6, y - 18], [zx + 6, y]], null, 0); }
  poly(p, [[x - 24, y - 14], [x + 26, y - 14], [x + 26, y - 10], [x - 24, y - 10]], null, 0);
  papier(ctx, p, mix("#F4F0E2", "#6A7896", nacht * .35), 1.5);
}
/* Sackkarre mit zwei Getränkekisten */
function z2Sackkarre(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = "#3A3A40"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-2, -44); ctx.lineTo(4, -2); ctx.lineTo(14, -2); ctx.stroke();
  const k1 = new Path2D(); rr(k1, 3, -16, 13, 13, 1.5); papier(ctx, k1, "#3E6FA8", 1);
  const k2 = new Path2D(); rr(k2, 1.6, -30, 13, 13, 1.5); papier(ctx, k2, "#C8463B", 1);
  ctx.fillStyle = "rgba(255,255,255,.55)"; for (const yy of [-12, -26]) for (let i = 0; i < 3; i++) ctx.fillRect(5 + i * 3.6 - (yy < -20 ? 1.4 : 0), yy, 1.6, 4);
  ctx.fillStyle = "#2A2A2A"; ctx.beginPath(); ctx.arc(5, -1, 3.4, 0, TAU); ctx.fill(); ctx.fillStyle = "#8A8A90"; ctx.beginPath(); ctx.arc(5, -1, 1.2, 0, TAU); ctx.fill();
  ctx.restore();
}
/* Gäste als Papierfiguren – gleiche figur() wie Rita und Besuch, eigene Schlüssel („z2-…“), damit Einträge sie nie als Besuch zeigen */
Object.assign(FIGUREN, {
  "z2-sebastian": { haut: "#E8B898", haar: null, kranz: "#9A8A72", frisur: "kranz", oben: "#3F5E4A", unten: "#3A3F4A", schuh: "#2A2A2A", gross: 1.22 },
  "z2-greta": { haut: "#F2CDB2", haar: "#B5532F", frisur: "lang", oben: "#2FA4A0", unten: "#3A4A66", schuh: "#5A3A2A", gross: .97 },
  "z2-pauli": { haut: "#F0C9AA", haar: "#B9A27E", locken: true, oben: "#3E6FA8", unten: "#4A4A52", schuh: "#2A2A2A", gross: .96 }
});
function z2Massstab(y) { return 1.15 * y / 800; }
function z2Gast(ctx, g, nacht) {
  const reg = (x, y, w, h) => { SZ.z2Gast = { id: g.id, x, y, w, h, mitte: [x + w / 2, y + h / 2], oben: [x + w / 2, y] }; };
  if (g.id === "sebastian") { const [x, y] = Z2_SEB, s = z2Massstab(y) * .82; z2Sackkarre(ctx, x + 10 * s, y, s); figur(ctx, x, y, s, "z2-sebastian"); reg(x - 14 * s, y - 100 * s, 40 * s, 100 * s); }
  if (g.id === "greta") { const [x, y] = Z2_GRETA_BANK, s = z2Massstab(y) * .82; bank(ctx, x, y, s * .9);
    const F = FIGUREN["z2-greta"], fs = s * F.gross; // sitzt: Oberkörper über der Sitzfläche, Unterschenkel davor
    ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 200, 120, 200 - 12.4 * s); ctx.clip(); figur(ctx, x, y + 17 * fs, s, "z2-greta"); ctx.restore();
    ctx.fillStyle = F.unten; ctx.fillRect(x - 7 * fs, y - 13 * s, 13.6 * fs, 3.6 * fs); ctx.fillRect(x - 6 * fs, y - 11 * s, 4 * fs, 10 * s); ctx.fillRect(x + 2 * fs, y - 11 * s, 4 * fs, 10 * s);
    ctx.fillStyle = F.schuh; ctx.fillRect(x - 7.4 * fs, y - 2 * s, 5.6 * fs, 2.4 * s); ctx.fillRect(x + 1.8 * fs, y - 2 * s, 5.6 * fs, 2.4 * s);
    reg(x - 30 * s, y - 95 * s, 60 * s, 95 * s); }
  if (g.id === "pauli") { const [x, y] = Z2_PAULI, s = z2Massstab(y) * .82;
    const r = new Path2D(); rr(r, x - 16 * s, y - 54 * s, 9 * s, 20 * s, 3 * s); papier(ctx, r, "#C98A3E", 1); // Rucksack hinter dem Rücken
    figur(ctx, x, y, s, "z2-pauli"); ctx.strokeStyle = "#8A5A2B"; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(x - 7 * s, y - 56 * s); ctx.lineTo(x - 2 * s, y - 40 * s); ctx.stroke();
    reg(x - 18 * s, y - 92 * s, 36 * s, 92 * s); }
  if (g.id === "max") { const F = (SZ.z2Fenster || []).filter(f => !f[2] && f[1] < 540); const f = F.length ? F[0] : null; if (!f) return; // oben links: weit weg von Katze und Laterne
    const [fx, fy] = f, fw = 40, fh = 32, fr = new Path2D(); rr(fr, fx - fw / 2, fy - fh / 2, fw, fh, 2);
    const vor = new Path2D(); rr(vor, fx - fw / 2, fy - fh / 2, fw, fh * .5 + 6, 2); // nur über der Balkonbrüstung
    ctx.save(); ctx.fillStyle = nacht > .3 ? "#EBC97F" : "#C9D8DE"; ctx.fill(vor); ctx.clip(vor);
    const M = FIGUREN.max; ctx.translate(fx - 4, fy + 9); ctx.scale(.62, .62);
    ctx.fillStyle = M.oben; ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(-12, -6); ctx.lineTo(12, -6); ctx.lineTo(14, 12); ctx.fill();
    ctx.fillStyle = M.haut; ctx.fillRect(-2.2, -10, 4.4, 5); ctx.beginPath(); ctx.ellipse(0, -16, 7, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = M.bart; ctx.beginPath(); ctx.moveTo(-6.6, -16); ctx.quadraticCurveTo(-6.4, -8.6, 0, -8); ctx.quadraticCurveTo(6.4, -8.6, 6.6, -16); ctx.quadraticCurveTo(4, -12.4, 0, -12.8); ctx.quadraticCurveTo(-4, -12.4, -6.6, -16); ctx.fill();
    ctx.fillStyle = M.haar; for (const [hx, hy, hr] of [[-4.5, -22, 3.4], [-1, -25, 3.8], [3.5, -24.5, 3.6], [6, -21, 3], [0, -21, 3]]) { ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill(); }
    ctx.fillStyle = M.oben; ctx.save(); ctx.translate(11, -4); ctx.rotate(-.5); ctx.fillRect(-2, -18, 4.6, 18); ctx.restore(); // winkender Arm
    ctx.fillStyle = M.haut; ctx.beginPath(); ctx.arc(20.6, -19.6, 2.8, 0, TAU); ctx.fill();
    ctx.restore();
    reg(fx - fw / 2 - 6, fy - fh / 2 - 6, fw + 12, fh + 12); }
}
/* Hook 1 (scene.js, vor Hühnchen): Fundstücke, Gast, Traum-Zaun */
function z2Zeichnen(ctx, o) {
  SZ.z2Gast = null; SZ.z2Traum = false;
  const gross = o.canvas && o.canvas.id === "bild-gross", d = o.d || jetzt(), w = z2Warm(d);
  if (gross) for (const s of z2Offen()) { ctx.save(); if (o.nacht > .3) ctx.filter = `brightness(${1 - o.nacht * .35})`; z2Ding(ctx, s.ding[w], s.x, s.y); ctx.restore(); }
  const g = z2GastHeute(); if (g) z2Gast(ctx, g, o.nacht);
  if (z2TraumJetzt()) { SZ.z2Traum = true; z2Zaun(ctx, Z2_TRAUM_BANK[0], Z2_TRAUM_BANK[1], o.nacht); }
}
/* Hook 2 (scene.js, nach dem Nachtschleier): was im Traum leuchtet */
function z2Oben(ctx, o) {
  if (!SZ.z2Traum) return;
  const winter = z2Winter(o.d), r = mulberry32(hash32("z2t" + heute()));
  // zarter zweiter Mond (rosé), klein und links vom echten Mond
  ctx.save(); const mx = 250, my = 132; let gr = ctx.createRadialGradient(mx, my, 0, mx, my, 40); gr.addColorStop(0, "rgba(255,222,226,.35)"); gr.addColorStop(1, "rgba(255,222,226,0)");
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(mx, my, 40, 0, TAU); ctx.fill(); ctx.fillStyle = "#F6E2DC"; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(mx, my, 12, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = "rgba(220,190,196,.6)"; ctx.beginPath(); ctx.arc(mx + 4, my - 2, 12, 0, TAU); ctx.arc(mx, my, 12, 0, TAU, true); ctx.fill(); ctx.restore();
  // Glühwürmchen (sonst) bzw. leuchtende Schneeflocken (Winter): ruhig verteilt über Wiese und Waldrand
  const n = winter ? 26 : 22;
  for (let i = 0; i < n; i++) {
    const x = 20 + r() * 960, y = winter ? 120 + r() * 760 : 600 + r() * 300, a = .55 + r() * .4;
    gr = ctx.createRadialGradient(x, y, 0, x, y, winter ? 11 : 13); gr.addColorStop(0, winter ? `rgba(220,236,255,${a * .55})` : `rgba(232,240,140,${a * .6})`); gr.addColorStop(1, "rgba(255,255,220,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill();
    if (winter) { ctx.strokeStyle = `rgba(250,252,255,${a})`; ctx.lineWidth = .9; ctx.beginPath(); for (let k = 0; k < 3; k++) { const w = k * Math.PI / 3 + r() * .3; ctx.moveTo(x - Math.cos(w) * 3.4, y - Math.sin(w) * 3.4); ctx.lineTo(x + Math.cos(w) * 3.4, y + Math.sin(w) * 3.4); } ctx.stroke(); }
    else { ctx.fillStyle = `rgba(250,255,190,${a})`; ctx.beginPath(); ctx.arc(x, y, 1.7, 0, TAU); ctx.fill(); }
  }
}
/* Hühnchen schläft (Traum): Augen zu */
function z2HuhnSchlaeft(ctx, x, y, s) {
  const k = s * .62; ctx.save(); ctx.translate(x - 50 * k, y - 94 * k); ctx.scale(k, k);
  if (LICHT.nacht > .3) ctx.filter = `brightness(${1 - LICHT.nacht * .4})`;
  ctx.fillStyle = "#E4B24F"; ctx.beginPath(); ctx.ellipse(65, 31, 9.6, 10.6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#1C2620"; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(66, 29, 6, .35, Math.PI - .35); ctx.stroke();
  ctx.filter = "none"; ctx.fillStyle = "rgba(244,237,214,.8)"; ctx.font = "italic 700 15px 'Familjen Grotesk', sans-serif"; ctx.fillText("z", 82, 12); ctx.font = "italic 700 11px 'Familjen Grotesk', sans-serif"; ctx.fillText("z", 92, 2);
  ctx.restore();
}

/* ---------- Antippen ---------- */
function z2Punkt(c, cx, cy) { const r = c.getBoundingClientRect(); return [(cx - r.left - SZ.ox) / SZ.sk, (cy - r.top - SZ.oy) / SZ.sk]; }
const Z2_TREFFER_PX = () => Math.max(26, 30 * SZ.sk); // Radius in Bildschirm-Pixeln: Durchmesser ≥ 52 px
function z2Geschuetzt(x, y) { // Bereiche, die vorgehen: Figuren, Hühnchen, Kellerfenster
  return SZ.regionen.some(g => ["figuren", "huehnchen", "keller"].includes(g.ort) && x >= g.x - 4 && x <= g.x + g.w + 4 && y >= g.y - 4 && y <= g.y + g.h + 4);
}
function z2StelleBei(x, y) {
  const R = Z2_TREFFER_PX() / SZ.sk; let best = null, bd = 1e9;
  for (const s of z2Offen()) { const dd = Math.hypot(x - s.x, y - s.y); if (dd < R && dd < bd) { best = s; bd = dd; } }
  return best && !z2Geschuetzt(x, y) ? best : null;
}
function z2GastBei(x, y) {
  const g = SZ.z2Gast; if (!g) return null; let m = Math.max(0, (44 / SZ.sk - g.w) / 2), n = Math.max(0, (44 / SZ.sk - g.h) / 2);
  // Steht Rita oder Hühnchen direkt darunter (Greta auf der Bank über der Wiese), wächst die Fläche nach oben statt über die beiden (Nachbesserung 31.12.)
  const unten = (SZ.regionen || []).some(q => (q.ort === "figuren" || q.ort === "huehnchen") && q.x < g.x + g.w + m && q.x + q.w > g.x - m && q.y >= g.y + g.h - 4 && q.y < g.y + g.h + 2 * n + 48 / SZ.sk);
  if (unten) { m = Math.max(0, (48 / SZ.sk - g.w) / 2); n = Math.max(0, (48 / SZ.sk - g.h) / 2); } // 48: etwas Luft über 44 px
  const o = unten ? 2 * n + 8 : n, u = unten ? -8 : n; // die Füße gehören dann zur Fläche darunter (Fingerkuppen-Luft)
  return x >= g.x - m && x <= g.x + g.w + m && y >= g.y - o && y <= g.y + g.h + u && !z2Geschuetzt(x, y) ? g : null;
}
function z2Blase(P, html, text, unten) {
  const b = FX.cv && FX.cv.parentElement; if (!b) return; b.querySelectorAll(".bild-blase").forEach(x => x.remove());
  const [x, y] = fxP(P), el = document.createElement("div"); el.className = "bild-blase z2-blase" + (unten ? " unten" : ""); el.innerHTML = html;
  el.style.top = (unten ? y + 16 : y - 10) + "px"; b.appendChild(el);
  const bh = el.offsetHeight; if (!unten && y - 10 - bh < 4) { el.classList.add("unten"); el.style.top = Math.min(y + 16, FX.h - bh - 4) + "px"; }
  const hw = Math.min(el.offsetWidth, FX.w - 12) / 2, lx = clamp(x, hw + 6, FX.w - hw - 6); el.style.left = lx + "px"; el.style.setProperty("--pfeil", clamp(x - lx, -hw + 14, hw - 14) + "px");
  if (typeof sag === "function") sag(text);
  setTimeout(() => { el.classList.add("weg"); setTimeout(() => el.remove(), 400); }, 4200);
}
function z2Funkeln(P) {
  if (!FX.geo) return;
  FX.anim.push({ id: "z2-funkeln", t0: performance.now(), dauer: 900, P: fxP(P), mal(g, t, [x, y], k) {
    if (t >= 1) return; const a = Math.sin(t * Math.PI);
    for (let i = 0; i < 5; i++) { const w = i / 5 * TAU - Math.PI / 2, d = (4 + t * 16) * k, r = (2.4 + 3 * a) * k;
      g.globalAlpha = a; g.fillStyle = "#FFF4C8"; stern4(g, x + Math.cos(w) * d, y + Math.sin(w) * d, r); g.fillStyle = "#F2C36B"; stern4(g, x + Math.cos(w) * d, y + Math.sin(w) * d, r * .45); }
    g.globalAlpha = a * .8; g.fillStyle = "#FFF8DC"; stern4(g, x, y, (6 + 4 * a) * k); g.globalAlpha = 1; } });
  if (FX.raf) { cancelAnimationFrame(FX.raf); FX.raf = 0; } fxLos();
}
function z2Finden(s) {
  const Z = z2S(); if (Z.funde[s.id]) return; Z.funde[s.id] = heute();
  const text = s.t[z2Warm()]; S.fundstuecke = [{ id: "z2-" + s.id, tag: heute(), wer: "", text }, ...(S.fundstuecke || [])];
  const zahl = z2FundZahl(); let ueber = false;
  if (zahl >= Z2_UEBER_AB && !Z.ueber) { Z.ueber = heute(); ueber = true;
    try { if (S.skins && S.skins.besitz && !S.skins.besitz["h-fundband"]) { S.skins.besitz["h-fundband"] = heute(); S.skins.geschenkt["h-fundband"] = heute(); } } catch (e) { }
    S.briefe = S.briefe || []; S.briefe.push({ tag: heute(), wer: "huhn", text: "Zehn Sachen hast du im Bild gefunden! Ich hab dir aus dem ganzen Fundkram ein Schlüsselchen an ein rotes Band geknotet. Wozu es passt, weiß ich nicht. Es liegt im Kleiderschrank." }); }
  speichern(); haptik("auswahl"); z2Funkeln([s.x, s.y]);
  setTimeout(() => z2Blase([s.x, s.y], `<span class="wer">Gefunden</span>${esc(text)}`, text, s.y < 520), REDUCED() ? 0 : 450);
  if (ueber) setTimeout(() => toast("Zehn Fundstücke! Hühnchen hat dir etwas in den Kleiderschrank gelegt.\nDer Zettel dazu liegt in „Kurze Post“.", { erfolg: true }), REDUCED() ? 300 : 1600);
  setTimeout(() => { const c = document.getElementById("bild-gross"); if (c) zeichneSzene(c, {}); }, REDUCED() ? 0 : 900); // Ding verschwindet nach dem Funkeln
}
function z2GastSagen(gr) {
  const g = Z2_GAESTE.find(x => x.id === gr.id); if (!g) return;
  const satz = g.saetze[hash32("z2s" + heute() + (window._z2Tipp = (window._z2Tipp || 0) + 1)) % g.saetze.length];
  haptik("auswahl"); z2Blase(gr.oben, `<span class="wer"><span class="z2-port" aria-hidden="true">${g.port()}</span>${esc(g.name)}</span>${esc(satz)}`, `${g.name}: ${satz}`, gr.oben[1] < 300);
}
function z2TraumSatz() {
  const bu = document.getElementById("buehne-gross"); if (!bu) return;
  let p = document.getElementById("z2-traum-satz");
  if (!p) { p = document.createElement("p"); p.id = "z2-traum-satz"; p.className = "klein z2-traum-satz"; p.setAttribute("role", "status"); bu.insertAdjacentElement("afterend", p); }
  p.textContent = "Was für ein stiller Abend.";
}
document.addEventListener("click", ev => {
  const c = ev.target && ev.target.closest ? ev.target.closest("#bild-gross") : null; if (!c || !SZ.sk) return;
  const [x, y] = z2Punkt(c, ev.clientX, ev.clientY);
  if (SZ.z2Traum) z2TraumSatz(); // nur ein leiser Satz, das Bild reagiert sonst wie immer
  const g = z2GastBei(x, y), s = g ? null : z2StelleBei(x, y); if (!g && !s) return;
  ev.stopImmediatePropagation(); ev.preventDefault(); if (typeof lupeWeg === "function") lupeWeg();
  if (g) z2GastSagen(g); else z2Finden(s);
}, true);

/* Sternschnuppe: einmal je Abend, wenn das große Bild im Traum zum ersten Mal erscheint (REDUCED → nichts, das Standbild bleibt) */
function z2NachZeichnen(canvas) {
  if (!canvas || canvas.id !== "bild-gross" || !SZ.z2Traum || REDUCED() || window._z2Schnuppe === heute()) return;
  window._z2Schnuppe = heute();
  setTimeout(() => { if (!FX.geo) return; FX.anim.push({ id: "z2-schnuppe", t0: performance.now(), dauer: 1400, P: fxP([620, 70]), mal(g, t, [x, y], k) {
    if (t >= 1) return; const u = ein(t, 0, .8), a = Math.sin(Math.min(1, t / .9) * Math.PI), hx = x + u * 150 * k, hy = y + u * 46 * k;
    const gr = g.createLinearGradient(hx - 40 * k, hy - 12 * k, hx, hy); gr.addColorStop(0, "rgba(255,248,220,0)"); gr.addColorStop(1, `rgba(255,248,220,${.9 * a})`);
    g.strokeStyle = gr; g.lineWidth = 1.6 * k; g.lineCap = "round"; g.beginPath(); g.moveTo(hx - 40 * k, hy - 12 * k); g.lineTo(hx, hy); g.stroke(); g.fillStyle = `rgba(255,252,236,${a})`; g.beginPath(); g.arc(hx, hy, 1.6 * k, 0, TAU); g.fill(); } });
    if (FX.raf) { cancelAnimationFrame(FX.raf); FX.raf = 0; } fxLos(); }, 700);
}

/* ---------- Das Bild in Worten ---------- */
(function () {
  const alt = bildBeschreibung;
  bildBeschreibung = function (M) {
    const z = alt(M);
    try { const g = z2GastHeute(); if (g) z.push(Z2_GAESTE.find(x => x.id === g.id).wort);
      if (z2TraumJetzt()) z.push(z2Winter() ? "Ein stiller Abend: Sanft leuchtende Schneeflocken schweben über allem, ein zarter zweiter Mond steht am Himmel, und Hühnchen schläft auf einem kleinen Zaun am Wiesenrand."
        : "Ein stiller Abend: Glühwürmchen schweben über der Wiese, ein zarter zweiter Mond steht am Himmel, und Hühnchen schläft auf einem kleinen Zaun am Wiesenrand."); } catch (e) { }
    return z;
  };
})();

/* ---------- Überraschung ab 10 Funden: Accessoire für Hühnchen ---------- */
(function () {
  if (typeof D_SKINS === "undefined" || D_SKINS.some(s => s.id === "h-fundband")) return;
  const s = { id: "h-fundband", fuer: "huhn", fach: "hals", geschenk: "funde", name: "Schlüsselchen am Band", text: "Für zehn Fundstücke im Bild: ein altes Schlüsselchen an einem roten Band. Wozu es passt, weiß niemand. Hühnchen trägt es trotzdem mit Stolz.",
    s: { koerper: [SL("M56.4 48.6 Q63.4 54.6 71.2 48.4", "#C8363A", 1.4), SC(63.6, 56.4, 2.4, null, { s: "#C9A04A", w: 1.3 }), SL("M63.6 58.8 L63.6 66 M63.6 63.6 L66 63.6 M63.6 65.6 L65.4 65.6", "#C9A04A", 1.3)] },
    f: { kopf: [SL("M56 51 Q68 59 80 51", "#C8363A", 1.4), SC(68, 59.4, 2.4, null, { s: "#C9A04A", w: 1.3 }), SL("M68 61.8 L68 69 M68 66.6 L70.4 66.6 M68 68.6 L69.8 68.6", "#C9A04A", 1.3)] } };
  D_SKINS.push(s); if (typeof SKIN_MAP === "object") SKIN_MAP[s.id] = s;
})();
