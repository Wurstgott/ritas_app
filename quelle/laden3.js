/* ============================================================
   Laden 3 (Auftrag 27.12.2026, Punkt 9 + Jade, Team IDEEN): mehr, wofür sich Taler ausgeben lassen.
   1. Kleiderschrank: Jade-Schmuck (Ohrringe, Anhänger, Armband mit Ring), Lesebrille an der Kette, Strickstola.
      Ganz normale Kleiderschrank-Teile (D_SKINS): gleicher Besitz, gleiches Tragen, gleiches Rückgängig.
      Neuer Platz „hand“ (Armband und Ring an der Hand vor der Brust), in „Meine Sachen“ unter „Schmuck“.
   2. Kramladen, Reiter „Kleine Freuden“: Gutscheine für echte Mini-Freuden, die Rita sich selbst gönnt
      (immer wieder kaufbar). Kauf = Taler weg + Punkt auf der To-do-Liste („Gönn dir: …“), Rückgängig im Hinweis.
      Zustand: S.freuden = { kaeufe: [{ id, tag, l }] } (l = id des Listenpunkts) – Reparatur in freudenMigrieren()
   3. Regal „Aus Halle“: die großen Wünsche (Max kocht, Poster …) stehen in D.gutscheine (data-eier2.js).
      Für die teuren (ab L3_SPAR Taler) zeigt das Regal einen Sparbalken; „Als Ziel merken“ gibt’s im Waren-Blatt.
   Lade-Reihenfolge: nach salon.js, VOR main.js (Teile müssen in SKIN_MAP stehen, bevor migrieren() läuft).
   ============================================================ */

/* ---------- 1. Kleiderschrank ---------- */
const JADE = "#1F5A3E", JADE_D = "#163F2C", JADE_H = "#5E9C7C", SILBER = "#C9CED3", SILBER_D = "#8E979F";
/* Jade-Cabochon in Silberfassung (rx/ry der Fassung) */
const l3Jade = (x, y, rx, ry) => [SE(x, y, rx, ry, SILBER, { s: SILBER_D, w: .3 }), SE(x, y, rx * .72, ry * .74, JADE), SE(x + rx * .12, y + ry * .16, rx * .5, ry * .5, JADE_D, { op: .55 }), SE(x - rx * .28, y - ry * .3, rx * .2, ry * .16, "#FFFFFF", { op: .55 })];
const L3_TEILE = [
  { id: "r-jade-ohrringe", fuer: "rita", fach: "hals", plaetze: ["ohrringe"], name: "Jade-Ohrringe in Silber", preis: 60,
    text: "Dunkelgrüne Jade, in Silber gefasst, ganz klein unter den Creolen. Sieht man den Forst darin, wenn das Licht drauffällt?",
    r: { vorn: [SL("M31 62.6 L31 64.4 M69 62.6 L69 64.4", SILBER_D, .55), ...l3Jade(31, 66.4, 1.9, 2.5), ...l3Jade(69, 66.4, 1.9, 2.5)] } },
  { id: "r-jade-anhaenger", fuer: "rita", fach: "hals", plaetze: ["kette"], name: "Jade-Anhänger an der Silberkette", preis: 80,
    text: "Ein Tropfen Jade an einer feinen Silberkette. Er liegt ruhig da und ist nach einer Weile so warm wie du.",
    r: { vorn: [SL("M40.4 76.4 Q44 82.6 50 83.6 Q56 82.6 59.6 76.4", SILBER, .6), SC(50, 84.2, .75, null, { s: SILBER, w: .5 }),
      SP("M50 85 Q53 87.6 52.6 89.6 Q52 92 50 92 Q48 92 47.4 89.6 Q47 87.6 50 85Z", SILBER, { s: SILBER_D, w: .3 }),
      SP("M50 86.1 Q52.1 88 51.8 89.6 Q51.4 91.2 50 91.2 Q48.6 91.2 48.2 89.6 Q47.9 88 50 86.1Z", JADE), SE(50.5, 90, 1, 1, JADE_D, { op: .5 }), SE(49.2, 88.2, .45, .7, "#FFFFFF", { op: .5, rot: 20 })] } },
  { id: "r-jade-hand", fuer: "rita", fach: "hals", plaetze: ["hand"], name: "Jade-Armband und Ring mit Knoten", preis: 90,
    text: "Ein Armband aus Jadeperlen und ein Silberring mit keltischem Knoten. Sein Faden fängt nirgends an und hört nirgends auf.",
    // 27.12. Kreuzprüfung: Hand ganz im Kreis, schlichte Form ohne feine Fingerlinien, größere Perlen – liest sich auch im kleinen Kopfbild
    r: { vorn: [
      SP("M58 100.5 L60.4 93.4 Q65.8 91.4 71.4 93.4 L74 100.5Z", "#22304A"), SL("M60.4 93.4 Q65.8 91.4 71.4 93.4", "#34466A", .8),
      SP("M60.8 93.4 Q59.4 88 61 84.4 Q62.4 81.6 65.4 81.8 Q68.6 82 69.8 85 Q71 88.4 70.8 93.4Z", "#F0C9AA"),
      SP("M69.9 88.8 Q71.9 87.4 72.5 88.6 Q72.8 89.9 70.8 91.8Z", "#F0C9AA"), SL("M63.4 82.6 L63.6 85.6 M66.6 82.2 L66.6 85.4", "#D9A588", .4),
      SE(65.1, 86.5, 2.3, .8, null, { s: SILBER, w: .85 }), SC(65.1, 86.3, .75, SILBER, { s: SILBER_D, w: .3 }),
      SE(65.8, 93.7, 5.2, 1.2, null, { s: SILBER, w: .5 }),
      ...[[61.4, 93.3], [63.6, 93.9], [65.8, 94.1], [68, 93.9], [70.2, 93.3]].flatMap(([x, y]) => [SC(x, y, 1.3, JADE), SC(x - .4, y - .4, .4, JADE_H, { op: .9 })])] } },
  { id: "r-lesebrille", fuer: "rita", fach: "augen", name: "Lesebrille an der Kette", preis: 50,
    text: "Halbmondgläser, ein bisschen tiefer auf der Nase, und eine Kette, damit sie nie wieder im Kühlschrank liegt. Wer schaut da über den Rand?",
    r: { vorn: [SP("M38.4 49.6 H48.2 Q48 53.6 43.4 53.6 Q38.8 53.6 38.4 49.6Z M51.8 49.6 H61.6 Q61.2 53.6 56.6 53.6 Q52 53.6 51.8 49.6Z", "rgba(255,255,255,.2)", { s: "#6B4A30", w: 1.1 }),
      SL("M48.2 50.2 Q50 49 51.8 50.2", "#6B4A30", 1), SL("M38.4 50 L33.4 48.4 M61.6 50 L66.6 48.4", "#6B4A30", .9),
      SL("M33.4 48.6 Q29.6 62 34 76 M66.6 48.6 Q70.4 62 66 76", "#C9A24A", .5, { op: .9 })] } },
  { id: "r-stola", fuer: "rita", fach: "hals", name: "Strickstola, moosgrün", preis: 70, saison: [10, 11, 12, 1, 2, 3],
    text: "Weich, moosgrün und breit genug für beide Schultern. Riecht sie nach Kiefern, wenn man das Gesicht hineinsteckt?",
    r: { vorn: [SP("M18 92 Q20 78 38 75.6 Q50 81 62 75.6 Q80 78 82 92 L80 100.5 H20Z", "#5C7A4A"),
      SL("M24 86 Q36 80 46 84 M54 84 Q64 80 76 86 M22 93 Q36 87 47 91 M53 91 Q64 87 78 93", "#4B6A3C", 1.1),
      SP("M44 82.6 L50 100.5 L56 82.6 Q50 85.4 44 82.6Z", "#4F6E40"), SL("M47 88 L50 96 L53 88", "#6E8E5A", .7)] } }
];
if (typeof D_SKINS !== "undefined" && typeof SKIN_MAP !== "undefined") for (const s of L3_TEILE) if (!SKIN_MAP[s.id]) { D_SKINS.push(s); SKIN_MAP[s.id] = s; }
if (typeof SK_SCHICHT !== "undefined" && !SK_SCHICHT.rita.includes("hand")) SK_SCHICHT.rita.push("hand");      // ganz oben (über Schal und Mantel)
if (typeof SK_HALS_DECKT !== "undefined" && !SK_HALS_DECKT.includes("r-stola")) SK_HALS_DECKT.push("r-stola"); // Stola deckt Hals-Tattoos
/* Armband und Ring gehören in „Meine Sachen“ zum Schmuck */
(function () { if (typeof skArt !== "function") return; const alt = skArt; skArt = function (s) { return skPlaetze(s)[0] === "hand" ? "schmuck" : alt(s); }; })();

/* ---------- 2. Kleine Freuden (immer wieder kaufbar) ---------- */
const FREUDEN = [
  { id: "fr-kraeuter", name: "Ein Topf Kräuter fürs Fenster", preis: 40, icon: "blume", text: "Schnittlauch, Petersilie oder Basilikum vom Markt. Wonach duftet die Küche, wenn du morgens ein paar Blätter abzupfst?" },
  { id: "fr-strauss", name: "Ein Strauß für den Tisch", preis: 60, icon: "blume", text: "Tulpen, Zweige oder was der Blumenladen gerade hat. Wie lange schaust du ihn am ersten Abend an?" },
  { id: "fr-tee", name: "Ein Kännchen Tee im Café", preis: 50, icon: "tasse", text: "Am Fenster, an einem ruhigen Vormittag, mit einer Zeitung, die nicht deine ist. Draußen dürfen die anderen frieren." },
  { id: "fr-heft", name: "Eine Zeitschrift nach Lust", preis: 30, icon: "buch", text: "Die mit dem schönsten Titelbild, nicht die nützlichste. Für einen Nachmittag auf dem Sofa." },
  { id: "fr-raetsel", name: "Ein neues Rätselheft", preis: 30, icon: "raetsel", text: "Schwedenrätsel, Sudoku oder Kreuzworträtsel, dazu ein frisch gespitzter Bleistift." },
  { id: "fr-bad", name: "Ein Abend mit Schaumbad", preis: 30, icon: "waerme", text: "Wanne, Duft, ein Hörbuch und danach die warmen Socken. Wer klopft, muss warten." },
  { id: "fr-hoerbuch", name: "Ein neues Hörbuch", preis: 120, icon: "kopfhoerer", text: "Ein Krimi für mehrere lange Abende. Welche Stimme soll ihn dir vorlesen?" },
  { id: "fr-taxi", name: "Einmal Taxi statt Bus", preis: 150, icon: "schluessel", text: "Für einen Weg, der mit Bus und Umsteigen zu lang wäre. Hin und zurück, und vor der Tür wird gehalten." }
];
function freudenS() { const f = S.freuden; if (f && Array.isArray(f.kaeufe)) return f; return (S.freuden = { kaeufe: [] }); }
function freudenMigrieren() {
  const f = S.freuden && typeof S.freuden === "object" && !Array.isArray(S.freuden) ? S.freuden : {};
  S.freuden = { kaeufe: (Array.isArray(f.kaeufe) ? f.kaeufe : []).filter(k => k && typeof k.id === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k.tag || "")).map(k => ({ id: k.id, tag: k.tag, l: typeof k.l === "string" ? k.l : "" })).slice(-200) };
}
const frAnzahl = id => freudenS().kaeufe.filter(k => k.id === id).length;
function frBild(x, gr) { const f = ICF[x.icon] || ICF.stern; return `<svg class="ware-svg ic-f" viewBox="0 0 48 48" width="${gr}" height="${gr}" aria-hidden="true">${f}</svg>`; }
function freudenRegal() {
  const t = talerStand();
  return `<section class="laden-abt" id="abt-freuden"><h3 class="abt-schild">${ic("geschenk")} Kleine Freuden</h3>
    <p class="klein l3-erklaer">Gutscheine für echte Kleinigkeiten, die du dir selbst gönnst. Nach dem Kauf steht die Sache auf deiner Liste, und es gibt sie immer wieder.</p>
    <div class="regal">${FREUDEN.map(x => { const n = frAnzahl(x.id); return `<button class="ware-kachel" data-act="fr-ware" data-id="${x.id}"><span class="ware-bild">${frBild(x, 60)}</span><span class="ware-name">${esc(wareTrenn(x.name))}</span><span class="preis-schild${t >= x.preis ? " geht" : ""}">${MUENZE()}${x.preis}</span>${n ? `<span class="klein l3-schon">${n === 1 ? "schon einmal" : `schon ${n}-mal`}</span>` : ""}</button>`; }).join("")}</div><div class="regal-brett" aria-hidden="true"></div></section>`;
}
function freudeSheet(id) {
  const x = FREUDEN.find(y => y.id === id); if (!x) return;
  const t = talerStand(), n = frAnzahl(id);
  const fuss = t >= x.preis ? `<button class="knopf haupt voll" data-act="fr-kaufen" data-id="${x.id}">${MUENZE()} Für ${x.preis} Taler gönnen</button>`
    : `<div class="stapel">${skFortschritt(x.preis, t, "dann kannst du es dir gönnen")}</div>`;
  sheet({ titel: x.name, id: "freude", inhalt: `<div class="ware-gross">${frBild(x, 120)}</div><p>${esc(x.text)}</p><p class="klein">Nach dem Kauf steht „Gönn dir: ${esc(x.name)}“ auf deiner To-do-Liste.${n ? ` Schon ${n === 1 ? "einmal" : n + "-mal"} gegönnt.` : ""}</p>`, fuss });
}
let FR_LETZT = null;
function freudeKaufen(id) {
  const x = FREUDEN.find(y => y.id === id); if (!x || talerStand() < x.preis) return;
  S.taler -= x.preis; S.talerAusgegeben = (S.talerAusgegeben || 0) + x.preis;
  const l = { id: "l" + Date.now().toString(36), text: "Gönn dir: " + x.name, neu: heute(), freude: x.id };
  S.liste = S.liste || []; S.liste.push(l);
  freudenS().kaeufe.push({ id: x.id, tag: heute(), l: l.id }); FR_LETZT = l.id;
  speichern(); haptik("erfolg"); alleSheetsZu(); render({ halteScroll: true, ohneAnim: true });
  toast(`Steht auf deiner Liste: ${x.name}.\nLass es dir gut gehen.`, { erfolg: true, knopf: { act: "fr-zurueck", text: "Rückgängig" } });
}
function freudeZurueck() {
  const F = freudenS(), i = F.kaeufe.findIndex(k => k.l === FR_LETZT); if (i < 0) return;
  const k = F.kaeufe[i], x = FREUDEN.find(y => y.id === k.id); F.kaeufe.splice(i, 1);
  S.liste = (S.liste || []).filter(y => y.id !== k.l);
  if (x) { S.taler += x.preis; S.talerAusgegeben = Math.max(0, (S.talerAusgegeben || 0) - x.preis); }
  FR_LETZT = null; speichern(); $$(".toast").forEach(t => t.remove()); render({ halteScroll: true, ohneAnim: true }); toast("Rückgängig gemacht. Die Taler sind wieder da.");
}
if (typeof LADEN_TEILE !== "undefined" && !LADEN_TEILE.some(x => x.id === "freuden"))
  LADEN_TEILE.splice(Math.max(1, LADEN_TEILE.findIndex(x => x.id === "lesen") + 1), 0, { id: "freuden", name: "Kleine Freuden", icon: "geschenk" });

/* ---------- 3. Sparbalken im Regal „Aus Halle“ für die teuren Wünsche ---------- */
const L3_SPAR = 1300; // nur das Poster
function l3SparHTML() {
  const t = talerStand(), l = (D.laden || []).filter(x => x.gruppe === "Aus Halle" && x.preis >= L3_SPAR && !(S.gekauft || {})[x.id]); if (!l.length) return "";
  return `<div class="l3-spar-liste">${l.map(x => { const pct = Math.min(100, Math.round(t / x.preis * 100)), ziel = S.skins && S.skins.ziel === x.id;
    return `<button class="l3-spar" data-act="sk-ware" data-id="${x.id}"><span class="l3-spar-name">${esc(x.name)}${ziel ? ` <span class="ks-marke">Dein Ziel</span>` : ""}</span><span class="gk-balken" role="img" aria-label="${pct} Prozent gespart"><i style="width:${pct}%"></i></span><span class="klein">${t >= x.preis ? "Die Taler reichen." : `Noch ${x.preis - t} Taler`}</span></button>`; }).join("")}</div>`;
}
(function () {
  if (typeof kramladenInhalt !== "function") return;
  const alt = kramladenInhalt;
  kramladenInhalt = function () {
    let h = alt.apply(this, arguments);
    const an = ladenTeilAktiv(), teil = `<div class="laden-teil" id="teil-freuden" data-teil="freuden"${an === "freuden" ? "" : " hidden"}>${freudenRegal()}</div>`;
    const i = h.indexOf(`<section class="laden-abt laden-nebenan"`);
    h = i < 0 ? h + teil : h.slice(0, i) + teil + h.slice(i);
    return h.replace(/(<p class="klein halle-erklaer">[\s\S]*?<\/p>)/, m => m + l3SparHTML());
  };
})();

/* ---------- Aktionen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    switch (a) {
      case "fr-ware": freudeSheet(d.id); return;
      case "fr-kaufen": freudeKaufen(d.id); return;
      case "fr-zurueck": freudeZurueck(); return;
    }
    return alt(a, d, el, ev);
  };
})();
