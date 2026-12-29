/* ============================================================
   Tagesmodus, Essensplan und Einkaufsliste (Ritas Wünsche aus dem Gespräch vom 28.11.2026).
   Inhalte in data-essen.js, Gestaltung in essen.css. Aktionen sind in aktion() eingehängt (wie kurse.js).

   Tagesmodus: Die Morgenfrage hat zwei große Knöpfe für die Mitte und darunter leise „Bäume ausreißen“ und „Ruhiger Tag“.
     Gespeichert wird weiter S.tf[tag] = "A".."D" (Vorschläge, Sterne, Filter wirken unverändert). Die Mitte merkt sich zusätzlich
     S.tm[tag] = "sport" | "pause". Alte Tage ohne S.tm bleiben, wie sie waren (B = „Gemächlich“, D = „Sparflamme“).
     Wirkung: „sport“ erinnert freundlich an Training/Gymnastik aus „Mein Tag“, „pause“ zeigt eine Pause-Idee und kein Sportprogramm;
     abends kommen passende Chips dazu (views.js abendkarteHTML → tmAbendExtra).
   Essensplan: S.essen = { tage: { "JJJJ-MM-TT": [{ n, g?, e?, z: [] }] }, gemerkt: [{ id, n, z, halt, neu, aus? }],
     an, wt (Wochentag der Frage, 0 = Sonntag), ab (Uhrzeit), ek2 (Wochentag des zweiten Einkaufs, -1 = keiner),
     frageWeg: "JJJJ-MM-TT", lohn: { Montag der Woche: Taler } }
   Einkauf: S.einkauf = { liste: [{ id, text, r (0 frei, 1/2 Runde), wo (Montag der Planwoche) | "", von: [Gericht], an, weg, ww?, frei }],
     lohn: { "JJJJ-MM-TT": Eintrags-id | 1 } }
     Abgehaktes von gestern verschwindet von selbst; „Alles erledigt“ räumt Abgehaktes weg (Rückgängig). Verstecken statt löschen;
     erst nach 60 Tagen fällt Weggeräumtes aus dem Speicher (wie der Papierkorb).
   Taler: Essensplan mit mindestens 3 Tagen einmal je Woche 3 Taler. Einkauf: Ist eine Einkaufsrunde (oder alles) abgehakt
     und heute mindestens 3 Sachen, trägt die Liste die Tätigkeit „Eingekauft“ ein (normale Taler, einmal am Tag). Steht sie heute
     schon drin, zählt die Liste diesen Eintrag mit – nichts doppelt.
   Achtung: Datei läuft NACH dem ersten render() (start() am Ende von main.js). Deshalb oben nur var und Funktionen.
   ============================================================ */
var ES_E = null;        // Auswahl im Plan-Blatt: null = Wochenübersicht, sonst { tag, i }
var ES_MO = "";         // Montag der Woche im Plan-Blatt
var ES_RUECK = null;    // Rückgängig für den Frisch-Tausch
var EK_EDIT = false;    // Einkaufsliste: Entfernen-Knöpfe zeigen
var EK_RUECK = null;    // Rückgängig: { ids: [...], art: "weg" }
var EK_R2_RUECK = null; // Rückgängig für „Schweres in Runde 2 schieben“ ([{ id, in?, von?, au? }])
var ES_WEG_RUECK = null; // Rückgängig für „Entfernen“ im Plan
var EK_GLANZ = "";      // Tag, an dem der Stern im Einkaufsblatt einmal glänzt
var ES_ID = 0;

/* ---------- Kleinkram ---------- */
function esObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
/* Vergleichsform: klein, Leerzeichen glatt, Mehrzahl am letzten Wort grob angeglichen (Tomate/Tomaten, Zwiebel/Zwiebeln, Champignon/Champignons) */
/* Blindtest K1: frei eingetragene „Milch“ nimmt die „H-Milch“ eines Gerichts mit auf (nur beim Zusammenlegen mit Freiem) */
/* Runde 2: Synonyme zusammen (Milch, H-Milch, fettarme Milch → milch; festkochende/große Kartoffeln → kartoffel) */
function esKern(s) {
  // freie Einträge wie „6 Eier“, „500 g Kartoffeln“, „1 Pck. Quark“, „ein Apfel“: Menge vorne weg, Ei/Eier, Apfel/Äpfel, Karotte/Möhre gleich
  s = String(s || "").replace(/^\s*(\d+([.,]\d+)?|ein|eine|einen|zwei|drei|vier|fünf|sechs|ein paar|etwas)\s*(g|kg|ml|l|liter|stk\.?|stück|pck\.?|packung(en)?|becher|bund|dose[n]?|glas|gläser|beutel|netz|flasche[n]?|kopf|tüte[n]?)?\s+(?=\S)/i, "");
  return esNorm(s).replace(/^(ei|eier)$/, "eier").replace(/^äpfel$|^apfel$/, "äpfel").replace(/^karotte$/, "möhre").replace(/^h-(?=milch|sahne)/, "").replace(/^(fettarme|frische|h-)\s?milch\b.*$|^milch\b.*$/, "milch")
    .replace(/^(festkochende|mehligkochende|vorwiegend festkochende|große|kleine)\s+(?=kartoffel)/, "").replace(/^kartoffeln?$/, "kartoffel");
}
/* So steht eine Zutat auf der Einkaufsliste (Milch einheitlich) */
function esAnzeige(z) { return esKern(z) === "milch" ? "Milch (fettarm)" : esGross(z); }
/* Name mitten im Satz: „fettarme Milch“, „gehackte Mandeln“ – Nomen bleiben groß */
function esImSatz(t) {
  t = String(t || ""); if (esKern(t) === "milch") return "Milch";
  const w = t.split(" ");
  if (w.length > 1 && /^[A-ZÄÖÜ][a-zäöüß]+(e|er|es|en)$/.test(w[0]) && /^[A-ZÄÖÜ]/.test(w[1]) && !/^(Wiener|Berliner|Nürnberger|Thüringer)$/.test(w[0])) w[0] = w[0].toLowerCase();
  return w.join(" ");
}
/* Kurzname eines Gerichts für die Einkaufsliste („Lachs“, „Fischsuppe“) */
function esKurzName(n, b) {
  if (b && b.kurz) return b.kurz;
  let t = String(n || "").replace(/\s*\(.*?\)/g, "").split(/,| mit | in | aus | und | natur\b/)[0].trim();
  t = t.replace(/^(Gebratene[rs]?|Leichte[rs]?|Schnelle[rs]?|Warme[rs]?|Überbackene[rs]?|Nordische[rs]?|Schwedische[rs]?|Kleine[rs]?)\s+/, "");
  return t.length > 22 ? t.slice(0, 21) + "…" : t || String(n || "");
}
/* ---------- Feiertage in Berlin (Läden zu): Einkauf auf den Werktag davor ---------- */
var ES_FEI; // Cache je Jahr – erst in esFeiertage() angelegt: läuft schon im ersten render(), bevor diese Datei geladen ist (Start-Reihenfolge)
function esOstern(j) { // Gauß/Meeus (gregorianisch)
  const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mon = Math.floor((h + l - 7 * m + 114) / 31), tag = ((h + l - 7 * m + 114) % 31) + 1;
  return `${j}-${String(mon).padStart(2, "0")}-${String(tag).padStart(2, "0")}`;
}
function esFeiertage(j) {
  if (!ES_FEI) ES_FEI = {};
  if (ES_FEI[j]) return ES_FEI[j];
  const o = esOstern(j), F = { [`${j}-01-01`]: "Neujahr", [`${j}-03-08`]: "Frauentag", [`${j}-05-01`]: "1. Mai", [`${j}-10-03`]: "Tag der Deutschen Einheit", [`${j}-12-25`]: "1. Weihnachtstag", [`${j}-12-26`]: "2. Weihnachtstag" };
  F[tagPlus(o, -2)] = "Karfreitag"; F[tagPlus(o, 1)] = "Ostermontag"; F[tagPlus(o, 39)] = "Himmelfahrt"; F[tagPlus(o, 50)] = "Pfingstmontag";
  return ES_FEI[j] = F;
}
function esFeiertag(t) { return esFeiertage(Number(String(t).slice(0, 4)))[t] || ""; }
function esLadenZu(t) { return tagDatum(t).getDay() === 0 || !!esFeiertag(t); }
/* Tatsächlicher Einkaufstag einer Runde: der planmäßige Tag oder, wenn die Läden zu sind, der Werktag davor */
function esEinkaufTag(mo, r) { let t = esRundeStart(mo, r), n = 0; while (esLadenZu(t) && n++ < 6) t = tagPlus(t, -1); return t; }
function esTageZwischen(a, b) { return Math.round((tagDatum(b) - tagDatum(a)) / 864e5); }
function esNorm(s) {
  return String(s || "").toLowerCase().replace(/\s+/g, " ").trim()
    .replace(/([a-zäöüß]{3,}e)n$/, "$1").replace(/([a-zäöüß]{3,}[lr])n$/, "$1").replace(/([a-zäöüß]{4,}[^s])s$/, "$1");
}
/* Neue ID. Läuft auch schon in der Migration (vor der Zeile „var ES_ID = 0“), deshalb ES_ID || 0 und ein Zufallsanteil */
function esNeueId(p) { ES_ID = (Number(ES_ID) || 0) + 1; return p + Date.now().toString(36) + ES_ID.toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function esGross(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
function esKurzDatum(t) { const d = tagDatum(t); return `${d.getDate()}.${d.getMonth() + 1}.`; }
function esWtKurz(t) { return ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][tagDatum(t).getDay()]; }

/* ---------- Zustand und Migration (Hook in migrieren(), core.js) ---------- */
function esS() {
  if (!esObj(S.essen)) S.essen = {};
  const E = S.essen;
  if (!esObj(E.tage)) E.tage = {};
  if (!Array.isArray(E.gemerkt)) E.gemerkt = [];
  if (typeof E.an !== "boolean") E.an = true;
  if (![0, 1, 2, 3, 4, 5, 6].includes(E.wt)) E.wt = 0;
  if (!Number.isInteger(E.ab) || E.ab < 0 || E.ab > 22) E.ab = 16;
  if (![-1, 3, 4, 5].includes(E.ek2)) E.ek2 = 4;
  if (typeof E.frageWeg !== "string") E.frageWeg = "";
  if (!esObj(E.lohn)) E.lohn = {};
  if (typeof E.kcal !== "boolean") E.kcal = false;          // kcal pro Portion zeigen (Standard aus)
  if (typeof E.autoHinweis !== "string") E.autoHinweis = ""; // Tag des ersten „Zutaten stehen auf der Liste“-Hinweises
  if (typeof E.huhnSuess !== "string") E.huhnSuess = "";     // letzter Tag mit Hühnchens „Finger weg …“
  return E;
}
function ekS() {
  if (!esObj(S.einkauf)) S.einkauf = {};
  const K = S.einkauf;
  if (!Array.isArray(K.liste)) K.liste = [];
  if (!esObj(K.lohn)) K.lohn = {};
  return K;
}
function tmS() { if (!esObj(S.tm)) S.tm = {}; return S.tm; }
function essenMigrieren() {
  const TAG = /^\d{4}-\d{2}-\d{2}$/, txt = (v, n) => typeof v === "string" ? v.trim().slice(0, n) : typeof v === "number" ? String(v) : "";
  const zut = a => Array.isArray(a) ? a.map(z => txt(z, 60)).filter(Boolean).slice(0, 20) : [];
  // Tagesmodus: nur gültige Tage und Werte; gilt nur zusammen mit der Mitte (tf B)
  const T = tmS();
  for (const k of Object.keys(T)) if (!TAG.test(k) || !["sport", "pause"].includes(T[k])) delete T[k];
  const E = esS();
  for (const k of Object.keys(E.tage)) {
    if (!TAG.test(k) || !Array.isArray(E.tage[k])) { delete E.tage[k]; continue; }
    E.tage[k] = E.tage[k].filter(esObj).map(g => { const r = { n: txt(g.n, 60), z: zut(g.z) }; if (typeof g.g === "string") r.g = g.g; if (typeof g.e === "string") r.e = g.e; return r; }).filter(g => g.n).slice(0, 2);
    if (!E.tage[k].length) delete E.tage[k];
  }
  // IDs: fehlende neu, doppelte eindeutig machen (nie still verwerfen)
  const eindeutig = (ids, id, p) => { let i = typeof id === "string" && id && !/NaN$/.test(id) ? id : esNeueId(p); while (ids.has(i)) i = esNeueId(p); ids.add(i); return i; };
  { const ids = new Set();
    E.gemerkt = E.gemerkt.filter(esObj).map(g => ({ ...g, n: txt(g.n, 60), z: zut(g.z), halt: ["frisch", "mittel", "lang"].includes(g.halt) ? g.halt : "" }))
      .filter(g => g.n).map(g => ({ ...g, id: eindeutig(ids, g.id, "eg") })); }
  for (const k of Object.keys(E.lohn)) if (!TAG.test(k) || !Number.isFinite(E.lohn[k])) delete E.lohn[k];
  const K = ekS(), grenze = tagPlus(heute(), -60), ids = new Set();
  K.liste = K.liste.filter(esObj).map(x => ({ ...x, text: txt(x.text, 80),
    r: [0, 1, 2].includes(x.r) ? x.r : 0, wo: TAG.test(x.wo || "") ? x.wo : "", von: Array.isArray(x.von) ? x.von.map(v => txt(v, 60)).filter(Boolean).slice(0, 8) : [],
    an: TAG.test(x.an || "") ? x.an : "", weg: TAG.test(x.weg || "") ? x.weg : "", frei: !!x.frei }))
    .filter(x => x.text).map(x => ({ ...x, id: eindeutig(ids, x.id, "k") }))
    .map(x => { if (x.au !== undefined) { x.au = Array.isArray(x.au) ? x.au.filter(a => esObj(a) && typeof a.k === "string" && typeof a.n === "string").slice(0, 12) : []; } if (x.auto !== undefined) x.auto = !!x.auto; if (x.da !== undefined && !(TAG.test(x.da || "") && x.an)) delete x.da; if (x.am !== undefined && !TAG.test(x.am || "")) delete x.am; return x; }) // Auto-Zutaten (esSetzen)
    .filter(x => !((x.weg && x.weg < grenze) || (x.an && x.an < grenze))); // Weggeräumtes nach 60 Tagen
  for (const k of Object.keys(K.lohn)) if (!TAG.test(k)) delete K.lohn[k];
  try { ekAufraeumen(); } catch (e) { } // Runde 2: Offenes aus vergangenen Wochen still weg
}

/* ============================================================
   Tagesmodus
   ============================================================ */
function tmVon(tag = heute()) {
  if (typeof mwVon === "function") return mwVon(tag); // 27.12.: Morgenwahl mit Schaltern (morgenwahl.js)
  const tf = (S.tf || {})[tag]; if (!tf) return null;
  const M = D.tagesmodi || [], m = tf === "B" ? tmS()[tag] : "";
  if (m) { const x = M.find(y => y.id === m); if (x) return x; }
  const x = M.find(y => y.id === tf && !y.gross); if (x) return x;
  const f = (D.tagesformen || []).find(y => y.id === tf);
  return f ? { id: tf, tf, icon: f.icon, name: f.name, alt: true } : null;
}
function tmName(tag = heute()) { const m = tmVon(tag); return m ? m.name : ""; }
function tmModus(tag = heute()) { const m = tmVon(tag); return m ? m.id : ""; } // "sport" | "pause" | "A".."D" | ""
function tmSportHeute() { if (typeof mwTag === "function") { const w = mwTag(); return !!(w && (w.t || w.l)); } return tmModus() === "sport"; } // für andere Teile (z. B. Fitnessraum); Schalter: morgenwahl.js
function tmPauseHeute() { if (typeof mwTag === "function") { const w = mwTag(); return !!(w && w.p); } return tmModus() === "pause"; }

/* Morgenfrage: zwei große Knöpfe, darunter leise die selteneren Tage */
function tmWahlHTML() {
  if (typeof mwWahlHTML === "function") return mwWahlHTML(); // 27.12.: vier Schalter + zwei Voreinstellungen (morgenwahl.js)
  const M = D.tagesmodi || [], gross = M.filter(m => m.gross), klein = M.filter(m => !m.gross);
  return `<div class="tagesform tm-wahl">${gross.map(m => `<button class="tf tm-gross" aria-pressed="false" data-act="tm" data-m="${m.id}">${ic(m.icon)}<span>${esc(m.name)}<br><span class="tf-text">${esc(m.text)}</span></span></button>`).join("")}</div>
    <div class="tm-anders" role="group" aria-label="Seltener"><span class="tm-anders-text">Oder:</span>${klein.map(m => `<button class="tm-klein" aria-pressed="false" data-act="tf" data-v="${m.tf}">${esc(m.name)}</button>`).join("")}</div>`;
}
/* Zeile nach der Wahl */
function tmGewaehltHTML(tf) {
  if (typeof mwGewaehltHTML === "function") return mwGewaehltHTML(tf); // morgenwahl.js
  const m = tmVon() || { icon: "stern", name: tf }, text = tmWirkung(tf);
  return `<div class="bogen mulde tm-gewaehlt">${ic(m.icon, "icon tm-ic")}<span class="tm-name">${esc(m.kurz || m.name)}</span><span class="klein tm-text">${esc(text)}</span><button class="knopf klein leise tm-aendern" data-act="tf-aendern">Ändern</button></div>`;
}
function tmWirkung(tf) {
  const m = tmModus();
  if (m === "sport") return tmSportText();
  if (m === "pause") { const p = D.pausenIdeen || []; return p.length ? "Pause-Idee: " + p[hash32("pause" + S.seed + heute()) % p.length] : "Erledigen, was ansteht, und zwischendurch durchatmen."; }
  return (typeof TF_WIRKUNG === "object" && TF_WIRKUNG[tf]) || "";
}
function TM_SPORT_T() { return ["krafttraining", "gymnastik", "gleichgewicht", "ruecken", "sitztanz"]; } // Krafttraining: Fitnessraum (fitness.js)
function tmSportGewohnheit(h) {
  let f = []; try { f = typeof mtHeuteFaellig === "function" ? mtHeuteFaellig(h) : []; } catch (e) { }
  return f.find(g => /training|gymnastik|sport|laufen|fitness|keller|kraft|ruder|hantel|stepper/i.test(g.name || "") || TM_SPORT_T().includes(g.t)) || null;
}
function tmSportText(h = heute()) {
  const g = tmSportGewohnheit(h), H = typeof mtHaken === "function" ? mtHaken(h) : {};
  const da = eintraegeAm(h).some(e => TM_SPORT_T().includes(e.t) || (e.t === "gehen" && !e.gwp));
  if (g && H[g.id]) return `Obendrauf: ${g.name} ist schon abgehakt.`;
  if (g) return `Obendrauf: ${g.name}${g.zeit ? " um " + mtZeitText(g.zeit) : ""}, steht bei „Mein Tag“.`;
  if (da) return "Obendrauf: Bewegung ist schon eingetragen.";
  return "Obendrauf: Gymnastik, Training oder eine Runde laufen.";
}
/* Abends: passende Chips zum Nachtragen (views.js abendkarteHTML) */
function tmAbendExtra() {
  if (typeof mwAbendExtra === "function") return mwAbendExtra(); // aus den Schaltern (morgenwahl.js)
  const m = tmModus();
  if (m === "sport") return ["gymnastik", "krafttraining"].filter(id => D.taetigkeiten.some(t => t.id === id));
  if (m === "pause") return ["einkauf", "arzt"];
  return [];
}
var TM_HUHN = {
  sport: ["Sport obendrauf? Ich guck sehr aufmerksam zu.", "Wichtiges und Sport. Ich stell schon mal die Wasserflasche hin."],
  pause: ["Das Wichtige und Pausen dazwischen. Klingt nach meinem Tagesplan.", "Erst das Wichtige, zwischendurch Tee. Ich halt dir den Platz warm."],
  A: ["Bäume ausreißen? Dann los! Ich feuer dich an."],
  C: ["Ruhiger Tag. Gute Wahl, ich mach’s mir mit dir gemütlich."]
};
function tmHuhnSatz(k) { const v = TM_HUHN[k]; return v ? v[hash32("tmh" + S.seed + heute()) % v.length] : ""; }

/* ============================================================
   Essensplan
   ============================================================ */
function esMontag(tag) { const d = tagDatum(tag); return tagPlus(tag, -((d.getDay() + 6) % 7)); }
function esIdx(tag) { return (tagDatum(tag).getDay() + 6) % 7; } // Mo = 0 … So = 6
function esZielMontag(h = heute()) {
  const wd = tagDatum(h).getDay(), mo = esMontag(h);
  return wd === 0 || wd === 6 || (wd === 5 && esS().wt === 5) ? tagPlus(mo, 7) : mo;
}
function esWoche(mo) { return [0, 1, 2, 3, 4, 5, 6].map(i => tagPlus(mo, i)); }
function esZweiterIdx() { const e = esS().ek2; return e < 0 ? 7 : (e + 6) % 7; }
function esRunde(tag) { return esIdx(tag) < esZweiterIdx() ? 1 : 2; }
function esRundeStart(mo, r) { return r === 1 ? mo : tagPlus(mo, esZweiterIdx()); }
function esRundeTage(mo, r) { return esWoche(mo).filter(t => esRunde(t) === r); }
function esRunden() { return esZweiterIdx() >= 7 ? [1] : [1, 2]; }
function esRundeKlemm(r) { const R = esRunden(); return R.includes(r) ? r : R[R.length - 1]; } // Runde 2 gibt es nur mit zweitem Einkauf
function esRundeTitel(mo, r) {
  r = esRundeKlemm(Number(r) || 1);
  let t = esRundeTage(mo, r); if (!t.length) { r = 1; t = esRundeTage(mo, 1); }
  const plan = esRundeStart(mo, r), s = esEinkaufTag(mo, r), fei = esFeiertag(plan), md = tagDatum(s).getMonth() + 1, tg = tagDatum(s).getDate();
  const hinweis = s !== plan ? `${WOCHENTAG[tagDatum(plan).getDay()]}, ${esKurzDatum(plan)} ist ${fei || "Sonntag"}, die Läden sind zu.` : md === 12 && tg === 31 ? "Silvester: Die Läden schließen früh." : md === 12 && tg === 24 ? "Heiligabend: Die Läden schließen früh." : "";
  // Blindtest S7: bei zwei Einkäufen nummeriert („1. Einkauf · Montag, 30.11.“), damit „2. Einkauf“ überall dasselbe meint
  return { titel: `${esRunden().length > 1 ? r + ". Einkauf · " : "Einkauf "}${WOCHENTAG[tagDatum(s).getDay()]}, ${esKurzDatum(s)}`, tag: WOCHENTAG[tagDatum(s).getDay()], fuer: `für ${esWtKurz(t[0])}–${esWtKurz(t[t.length - 1])}`, hinweis };
}
/* Die Einkaufsrunde, deren Einkaufstag heute ist oder als nächster kommt: { mo, r, start } */
function esNaechsteRunde(h = heute()) {
  const mo = esMontag(h), L = [];
  for (const m of [mo, tagPlus(mo, 7)]) for (const r of esRunden()) L.push({ mo: m, r, start: esEinkaufTag(m, r) });
  return L.filter(x => x.start >= h).sort((a, b) => a.start < b.start ? -1 : 1)[0];
}
/* Zweiter Einkauf umgestellt: offene Plan-Zutaten neu einsortieren (Runde aus dem Plan), Doppeltes zusammenlegen (versteckt, nicht gelöscht) */
function ekNeuEinsortieren() {
  const E = esS(), K = ekS(), h = heute();
  for (const x of K.liste) {
    if (x.frei || !x.wo || x.weg) continue;
    const tage = esWoche(x.wo).filter(t => (E.tage[t] || []).some(g => (x.von || []).includes(g.n) && esZutaten(g).some(z => esNorm(z) === esNorm(x.text))));
    const ab = tage.filter(t => t >= h), t = (ab.length ? ab : tage)[0];
    x.r = t ? esRunde(t) : esRundeKlemm(x.r || 1);
  }
  const da = new Map();
  for (const x of K.liste) {
    if (x.frei || !x.wo || x.weg || x.an) continue;
    const k = x.wo + "|" + x.r + "|" + esNorm(x.text);
    const f = da.get(k); if (!f) { da.set(k, x); continue; }
    f.von = [...new Set([...(f.von || []), ...(x.von || [])])].slice(0, 8); x.weg = h; x.ww = "plan";
  }
}
function esOffset(tag) { return Math.max(0, esTageZwischen(esEinkaufTag(esMontag(tag), esRunde(tag)), tag)); } // ab dem echten Einkaufstag (Feiertage)
function esGericht(g) { return g && g.g ? (D.gerichte || []).find(x => x.id === g.g) : null; }
function esGemerkt(g) { return g && g.e ? esS().gemerkt.find(x => x.id === g.e) : null; }
function esHalt(g) { const b = esGericht(g); if (b) return b.halt; const m = esGemerkt(g); return m ? m.halt || "" : ""; }
function esZutaten(g) { if (g && Array.isArray(g.z) && g.z.length) return g.z; const b = esGericht(g); if (b) return b.z; const m = esGemerkt(g); return m ? m.z : []; }
function esHinweis(tag, g) { return esHalt(g) === "frisch" && esOffset(tag) >= 2 ? "frisch – lieber gleich nach dem Einkauf" : ""; }
function esWocheTage(mo) { const E = esS(); return esWoche(mo).filter(t => (E.tage[t] || []).length).length; }
function esWocheHatPlan(mo) { return esWocheTage(mo) > 0; }

/* Sonntagsfrage (Tag und Uhrzeit einstellbar) */
function esFrageAktiv(h = heute()) {
  const E = esS(); if (!E.an || !S.onboard) return false;
  const d = jetzt(); if (d.getDay() !== E.wt || d.getHours() < E.ab) return false;
  if (E.frageWeg === h) return false;
  return !esWocheHatPlan(esZielMontag(h));
}
function esFrageText() {
  const E = esS(), tag = WOCHENTAG[E.wt], std = jetzt().getHours(), zeit = std >= 17 ? "abend" : std >= 12 ? "nachmittag" : "";
  return `${zeit ? tag + zeit : tag}. ${A("Magst du deinen Essensplan für die Woche machen?", "Mögen Sie Ihren Essensplan für die Woche machen?")}`;
}

/* ---------- Heute, Figuren-Platz: die Frage nach dem Essensplan (views.js viewHeute) ----------
   Steht an der Stelle von Hühnchens Tagessatz. huhnBelegt: Hühnchen stellt gerade schon die Morgenfrage → schlichte Karte. */
function esFrageKarteHTML(huhnBelegt) {
  if (!S.onboard || !esFrageAktiv()) return "";
  const knoepfe = `<div class="es-frage-knoepfe"><button class="knopf klein haupt" data-act="es-auf">${ic("topf")} Essensplan machen</button><button class="knopf klein leise" data-act="es-frage-weg">Heute nicht</button></div>`;
  if (S.huhn && !huhnBelegt) return `<section class="abschnitt es-frage-platz"><div class="huhn-karte huhn-heute es-frage">${huhnSVG({ gr: 84, stimmung: "spricht" })}<div class="sprechblase"><span class="wer">Hühnchen</span><span class="es-frage-text">${esc(esFrageText())}</span>${knoepfe}</div></div></section>`;
  return `<section class="abschnitt es-frage-platz"><div class="bogen es-frage es-frage-schlicht"><div class="es-frage-kopf">${ic("topf")}<p>${esc(esFrageText())}</p></div>${knoepfe}</div></section>`;
}

/* ---------- Heute: zwei schlichte Kacheln unter der To-do-Liste (views.js viewHeute) ---------- */
function essenHeuteHTML() {
  if (!S.onboard) return "";
  const h = heute(), E = esS(), off = ekOffen();
  const heuteG = (E.tage[h] || []).map(g => g.n).filter(Boolean), mo = esZielMontag(h), nPlan = esWocheTage(mo);
  const abgehakt = ekSichtbar().filter(x => x.an === h).length;
  let html = `<section class="abschnitt es-heute" id="einkauf-heute" aria-label="Einkauf und Essen">`;
  const ekUnter = off.length ? `${off.length} offen` : abgehakt ? "Alles abgehakt" : "Noch leer";
  const esUnter = heuteG.length ? `Heute: ${heuteG.join(" und ")}` : nPlan ? `${nPlan} ${nPlan === 1 ? "Tag" : "Tage"} geplant` : "Woche planen";
  const vorschau = off.length ? off.slice(0, 3).map(x => x.text).join(", ") + (off.length > 3 ? " …" : "") : "";
  html += `<div class="es-duo"><button class="es-knopf" data-act="ek-auf" aria-label="Einkaufsliste: ${esc(ekUnter)}${vorschau ? ", " + esc(vorschau) : ""}">${ic("tasche")}<span class="es-knopf-text"><span class="titel">Einkauf</span><span class="unter">${esc(ekUnter)}</span></span></button>`;
  html += `<button class="es-knopf" data-act="es-auf" aria-label="Essensplan: ${esc(esUnter)}">${ic("topf")}<span class="es-knopf-text"><span class="titel">Essensplan</span><span class="unter">${esc(esUnter)}</span></span></button>`;
  return html + `</div></section>`;
}

/* ---------- Blatt „Essensplan“ ---------- */
function esSheet(mo) {
  ES_E = null; ES_MO = mo || esZielMontag();
  sheet({ titel: "Essensplan", inhalt: esInhalt(), fuss: esFuss(), id: "essen" });
}
function esNeuZeichnen() {
  const sh = aktuellesSheet(); if (!sh || sh.dataset.id !== "essen") return;
  ES_AUF = [...sh.querySelectorAll("details.es-gruppe[data-g]")].filter(d => d.open).map(d => d.dataset.g);
  sheetInhalt(esInhalt()); const f = sh.querySelector(".sheet-fuss"); if (f) f.innerHTML = esFuss();
  const k = sh.querySelector(".sheet-kopf h2"); if (k) k.textContent = ES_E ? `${WOCHENTAG[tagDatum(ES_E.tag).getDay()]}, ${esKurzDatum(ES_E.tag)}` : "Essensplan";
  if (ES_E) { const sc = sh.querySelector(".sheet-inhalt"); if (sc) sc.scrollTop = 0; }
  armHaptics();
}
function esInhalt() { return ES_E ? esWahlInhalt() : esWocheInhalt(); }
function esWocheInhalt() {
  const E = esS(), h = heute(), mo = ES_MO, diese = esMontag(h), naechste = tagPlus(diese, 7);
  const wahl = `<div class="chips es-woche" role="group" aria-label="Welche Woche?">${chip(mo === diese, "Diese Woche", `data-act="es-woche" data-mo="${diese}"`)}${chip(mo === naechste, "Nächste", `data-act="es-woche" data-mo="${naechste}" aria-label="Nächste Woche"`)}</div>`;
  // UX Runde 2: Kopf kurz – ein Satz, Knöpfe nebeneinander
  let html = `<p class="klein es-kopf-satz" style="margin-top:0">Die Zutaten kommen von selbst auf die Einkaufsliste.</p>${wahl}`, blatt = false, bauch = false, geplant = false;
  for (const r of esRunden()) {
    const rt = esRundeTitel(mo, r);
    // Design-Gremium 29.12.: Titel und „für Mo–Mi“ als zwei ruhige Zeilen; Datum bricht nie vom Wochentag weg
    html += `<h3 class="es-runde es-runde-plan">${ic("tasche")}<span><span class="es-runde-titel">${esc(rt.titel).replace(" · ", "\u00a0· ").replace(/, (\d)/, ",\u00a0$1")}</span><span class="es-runde-fuer">${esc(rt.fuer)}</span></span></h3>`;
    if (rt.hinweis) html += `<p class="klein es-fei">${ic("info", "icon es-zi-ic")}<span>${esc(rt.hinweis)}</span></p>`;
    html += `<div class="liste es-tage">`;
    for (const t of esRundeTage(mo, r)) {
      const G = E.tage[t] || [], vorbei = t < h, fei = esFeiertag(t);
      // Heute und gestern als Wort statt Datum: Vergangenes ist klar vorbei, ohne dass die Zeile kaputt aussieht
      const wann = t === h ? "heute" : t === tagPlus(h, -1) ? "gestern" : esKurzDatum(t);
      const kopf = `<span class="es-wt${t === h ? " es-heute-wt" : ""}" aria-hidden="true">${esWtKurz(t)}<small>${wann}</small></span>`;
      if (!G.length) { html += `<button class="liste-zeile es-tag es-leer${vorbei ? " es-vorbei" : ""}${t === h ? " es-heute" : ""}" id="es-tag-${t}-0" data-act="es-tag" data-tag="${t}" data-i="0" aria-label="${WOCHENTAG[tagDatum(t).getDay()]}${fei ? " (" + fei + ")" : ""}: Gericht wählen">${kopf}<span class="text"><span class="titel">Gericht wählen</span>${fei ? `<br><span class="unter">${esc(fei)}</span>` : ""}</span>${ic("plus", "pfeil")}</button>`; continue; }
      geplant = true;
      G.forEach((g, i) => {
        const halt = esHalt(g), hw = esHinweis(t, g), b = esInfo(g), kc = esKcalText(b), bz = esBlaeht(g);
        const teile = [hw ? `<span class="es-hinweis">${esc(hw)}</span>` : halt ? esc(D.gerichtHalt[halt].kurz) : esZutaten(g).length ? `${esZutaten(g).length} Zutaten` : "", b.mark === "selten" ? ES_ABZU : "", kc ? esc(kc) : "", bz ? esBauchKurzHTML(g) : ""].filter(Boolean);
        if (b.mark === "gut") blatt = true; if (bz) bauch = true;
        html += `<button class="liste-zeile es-tag${i ? " es-zweit" : ""}${vorbei ? " es-vorbei" : ""}${t === h ? " es-heute" : ""}${b.mark ? " es-m-" + b.mark : ""}" id="es-tag-${t}-${i}" data-act="es-tag" data-tag="${t}" data-i="${i}" aria-label="${WOCHENTAG[tagDatum(t).getDay()]}: ${esc(g.n)}${b.mark === "gut" ? ", leicht" : b.mark === "selten" ? ", lieber ab und zu" : ""}${hw ? " – " + hw : ""}">${i ? `<span class="es-wt" aria-hidden="true"></span>` : kopf}<span class="text"><span class="titel">${esMitMarke(g.n, b.mark)}</span>${teile.length ? `<br><span class="unter">${teile.join(" · ")}</span>` : ""}</span>${ic("pfeil", "pfeil")}</button>`;
      });
    }
    html += `</div>`;
    // Sprach-/UX-Gremium 29.12.: statt „Frisches auf die ersten Tage“ eine konkrete Frage mit Gericht und Tag, Ja-Knopf tauscht genau zwei Tage
    const ft = esFrischTausch(mo, r);
    if (ft) html += `<div class="es-frisch-tipp"><p>${esc(ft.kurz)} lieber schon ${esc(ft.wann)} essen?</p><button class="knopf klein zweit" data-act="es-ordnen" data-r="${r}" aria-label="${esc(ft.kurz)} auf ${esc(ft.wannLang)} ${ft.anderes ? "legen, " + esc(ft.anderes) + " auf " + esc(ft.vonLang) : "legen"}">${ft.anderes ? "Ja, tauschen" : "Ja, verschieben"}</button></div>`;
  }
  if (blatt || bauch) html += esLegendeHTML({ blatt, bauch });
  if (geplant) html += `<p class="klein es-zi-weg">${ic("info", "icon es-zi-ic")}<span>Tipp auf ein geplantes Gericht: Dort gibt’s kleine Hinweise zu den Zutaten.</span></p>`;
  return html + esKcalSchalter();
}
function esKcalSchalter() { return `<div class="es-kcal">${schalter(esS().kcal, "Kalorien zeigen", `data-act="es-kcal"`, "grob, pro Portion")}</div>`; }
function esFuss() {
  if (ES_E) return `<button class="knopf leise voll" data-act="es-zurueck">${ic("pfeil", "icon es-zurueck-pfeil")} Zurück zur Woche</button>`;
  // Design-Gremium 29.12.: ein Knopf im Fuß (verdeckt weniger). Fehlt wirklich etwas (z. B. Plan von vor dem Update), sagt er genau das.
  const mo = ES_MO, n = esWocheZutaten(mo).length && esUnversorgt(mo), off = ekOffen().length;
  return n ? `<button class="knopf haupt voll" data-act="es-liste">${ic("tasche")} Fehlendes auf die Liste</button>` : `<button class="knopf zweit voll" data-act="ek-auf">${ic("tasche")} <span>Zur Einkaufsliste${off ? ` <span class="es-off">(${off} offen)</span>` : ""}</span></button>`;
}
var ES_ABZU = `<span class="es-abzu">ab und zu</span>`; // UX Runde 2: Wort statt braunem Punkt
var ES_HALT_KURZ = { frisch: "frisch", mittel: "hält 2–3 Tage", lang: "hält lange" };
var ES_KAT = [["fisch", "Fisch"], ["gefluegel", "Geflügel"], ["suppe", "Suppen und Eintöpfe"], ["ohne", "Ohne Fleisch"]];
function esKat(g) {
  if (g.kat && ES_KAT.some(k => k[0] === g.kat)) return g.kat;
  const t = (g.name + " " + (g.z || []).join(" ")).toLowerCase();
  return /lachs|fisch|kabeljau|seelachs|hering|scholle|rotbarsch/.test(t) ? "fisch" : /suppe|eintopf|topf\b/.test(t) ? "suppe" : /hähnchen|huhn|hühner|pute/.test(t) ? "gefluegel" : "ohne";
}
/* Schnittstelle Kramladen (data-rezepte2.js): premium-Gerichte nur, wenn gekauft */
function esPremiumFrei(g) { return !g.premium || !!(S.gekauft || {})[g.ware || g.id]; }
var ES_AUF = []; // offene Gruppen in der Auswahl (bleiben beim Neuzeichnen offen)
function esGruppeHTML(key, titel, zahl, inhalt, unter) {
  return `<details class="es-gruppe" data-g="${key}"${ES_AUF.includes(key) ? " open" : ""}><summary><span class="es-gruppe-titel">${esc(titel)} <span class="es-gruppe-zahl">(${zahl})</span>${unter ? `<br><span class="es-runde-fuer">${esc(unter)}</span>` : ""}</span></summary><div class="liste">${inhalt}</div></details>`;
}
/* Auswahl für einen Tag */
function esWahlInhalt() {
  const E = esS(), { tag, i } = ES_E, G = E.tage[tag] || [], akt = G[i], off = esOffset(tag), r = esRunde(tag), h = heute();
  const rang = off <= 1 ? { frisch: 0, mittel: 1, lang: 2 } : { lang: 0, mittel: 1, frisch: 2 };
  const alle = (D.gerichte || []).filter(g => !g.aus && esPremiumFrei(g)).map((g, k) => ({ g, k })).sort((a, b) => (rang[a.g.halt] ?? 1) - (rang[b.g.halt] ?? 1) || a.k - b.k).map(x => x.g);
  const liste = alle.filter(g => !g.premium), besondere = alle.filter(g => g.premium);
  const eigene = E.gemerkt.filter(g => !g.aus).slice(-12).reverse();
  const rt = esRundeTitel(esMontag(tag), r);
  const wann = off === 0 ? `Einkaufstag${esRunden().length > 1 ? ` (${r}. Einkauf)` : ""}` : `${rt.titel} · ${off === 1 ? "am Tag danach" : `${off} Tage danach`}`;
  let html = `<p class="klein" style="margin-top:0">${esc(wann)}. ${off <= 1 ? "Gut für Frisches." : "Gut für Haltbares."}</p>`;
  if (rt.hinweis && tag <= esRundeStart(esMontag(tag), r) && tag >= h) html += `<p class="klein es-fei">${ic("info", "icon es-zi-ic")}<span>${esc(rt.hinweis)}</span></p>`;
  if (akt) html += esJetztHTML(tag, i, akt, G) + esRezeptHTML(esInfo(akt));
  const eigenZeile = g => { const bz = esBlaeht(g);
    return esZvPaar(`<button class="liste-zeile es-wahl" data-act="es-wahl" data-e="${esc(g.id)}" aria-label="${esc(g.n)}${bz ? ", " + esc(esBauchKurz(g)) : ""}">${ic("topf")}<span class="text"><span class="titel">${esc(g.n)}</span>${g.z.length || bz ? `<br><span class="unter">${[g.z.length ? esc(g.z.join(", ")) : "", bz ? esBauchKurzHTML(g) : ""].filter(Boolean).join(" · ")}</span>` : ""}</span>${ic("plus", "pfeil")}</button>`, g.z.length ? `data-e="${esc(g.id)}"` : "", g.n); };
  const zeile = g => { const kc = esKcalText(g), bz = esBlaeht(g);
    const teile = [`${g.min} Min.${g.dauer ? `, dann ${g.dauer} ${g.dauerWo || "von allein"}` : ""}`, `<span class="es-halt es-halt-${g.halt}">${esc(ES_HALT_KURZ[g.halt] || "")}</span>`, g.mark === "selten" ? ES_ABZU : "", kc ? esc(kc) : "", bz ? esBauchKurzHTML(g) : ""].filter(Boolean);
    return esZvPaar(`<button class="liste-zeile es-wahl${g.mark ? " es-m-" + g.mark : ""}" data-act="es-wahl" data-g="${g.id}" aria-label="${esc(g.name)}${g.mark === "gut" ? ", leicht" : g.mark === "selten" ? ", lieber ab und zu" : ""}${bz ? ", " + esc(esBauchKurz(g)) : ""}">${ic("topf")}<span class="text"><span class="titel">${esMitMarke(g.name, g.mark)}</span><br><span class="unter">${teile.join(" · ")}</span></span>${ic("plus", "pfeil")}</button>`, (g.z || []).length ? `data-g="${g.id}"` : "", g.name); };
  // B6: Legende und kcal-Schalter oben
  html += `<div class="es-wahl-kopf">${esLegendeHTML({ blatt: true, bauch: true })}<button class="chip es-kcal-chip" data-act="es-kcal" aria-pressed="${esS().kcal}">${E.kcal ? ic("haken") + " " : ""}Kalorien zeigen</button></div>`;
  // C1: Zuletzt gekocht (höchstens 4), offen
  const zuletzt = [], seen = new Set();
  for (const t of Object.keys(E.tage).filter(t => t < h).sort().reverse()) for (const g of E.tage[t] || []) {
    const k = g.g || g.e || ""; if (!k || seen.has(k) || zuletzt.length >= 4) continue; seen.add(k);
    const d = g.g ? (D.gerichte || []).find(x => x.id === g.g && !x.aus && esPremiumFrei(x)) : null, m = g.e ? E.gemerkt.find(x => x.id === g.e && !x.aus) : null;
    if (d) zuletzt.push(zeile(d)); else if (m) zuletzt.push(eigenZeile(m));
  }
  if (zuletzt.length) html += `<h3 class="es-ueber">Zuletzt gekocht</h3><div class="liste">${zuletzt.join("")}</div>`;
  html += `<details class="es-eigen"${ES_EIGEN_AUF ? " open" : ""}><summary>${ic("plus")}<span>Eigenes Gericht eintragen</span></summary>
    <label class="feld" for="es-frei">Eigenes Gericht</label><input id="es-frei" class="text" maxlength="60" autocomplete="off" placeholder="z. B. Kohlrouladen">
    <label class="feld" for="es-zut">Zutaten dafür (wenn du magst, mit Komma)</label><input id="es-zut" class="text" maxlength="200" autocomplete="off" placeholder="z. B. Weißkohl, Hackfleisch, Reis">
    <button class="knopf zweit voll es-frei-knopf" data-act="es-frei">${ic("plus")} Gericht nehmen</button></details>`;
  // Auftrag 27.12.: Leichtes zuerst, mit Zwischenzeilen (Gremium Runde 2). Die anderen Gruppen zugeklappt mit Anzahl (UX Runde 2).
  const klein = liste.filter(g => g.art === "klein"), gross = liste.filter(g => g.art !== "klein");
  const leicht = gross.filter(g => g.mark === "gut"), rest = gross.filter(g => g.mark !== "gut");
  const schnell = rest.filter(g => g.min <= 25 && !g.dauer), laenger = rest.filter(g => g.min > 25 || g.dauer);
  html += `<h3 class="es-ueber">Leicht und warm <span class="es-runde-fuer">höchstens 30 Minuten am Herd</span></h3>`;
  for (const [k, n] of ES_KAT) { const xs = leicht.filter(g => esKat(g) === k); if (xs.length) html += `<h4 class="es-zwischen">${esc(n)}</h4><div class="liste">${xs.map(zeile).join("")}</div>`; }
  if (eigene.length) html += esGruppeHTML("eigen", "Deine Gerichte", eigene.length, eigene.map(eigenZeile).join(""));
  if (besondere.length) html += esGruppeHTML("besonders", "Besondere Rezepte", besondere.length, besondere.map(zeile).join(""));
  if (klein.length) html += esGruppeHTML("klein", "Fürs Frühstück oder Abendbrot", klein.length, klein.map(zeile).join(""));
  if (schnell.length) html += esGruppeHTML("schnell", "Schnell und einfach", schnell.length, schnell.map(zeile).join(""), "10–25 Minuten");
  if (laenger.length) html += esGruppeHTML("laenger", "Mit etwas mehr Zeit", laenger.length, laenger.map(zeile).join(""));
  const W = D.essenWissen || [];
  if (W.length) html += `<details class="es-wissen"><summary>${ic("info")}<span>Gut zu wissen</span></summary><ul>${W.map(w => `<li>${esc(w)}</li>`).join("")}</ul></details>`;
  return html;
}
/* „Jetzt geplant“: Name mit Marke, Zutaten zum Antippen (ein Satz je Zutat), leichterer Tausch, Stand der Einkaufsliste */
function esJetztHTML(tag, i, akt, G) {
  const b = esInfo(akt), Z = esZutaten(akt), kc = esKcalText(b), h = heute();
  const alt = b.alt ? (D.gerichte || []).find(x => x.id === b.alt && !x.aus && esPremiumFrei(x)) : null;
  const zi = ES_ZI >= 0 && ES_ZI < Z.length ? esZutatInfo(Z[ES_ZI]) : "";
  const unter = [b.mark === "selten" ? ES_ABZU : "", kc ? esc(kc) : ""].filter(Boolean).join(" · ");
  let html = `<div class="bogen mulde es-jetzt"><p style="margin:0"><span class="klein">Jetzt geplant</span><br><span class="es-jetzt-name">${esMitMarke(akt.n, b.mark)}</span>${unter ? `<br><span class="klein">${unter}</span>` : ""}</p>`;
  if (Z.length) {
    html += `<p class="klein es-z-kopf">${ic("info", "icon es-zi-ic")}<span>Tipp auf eine unterstrichene Zutat, dann gibt’s einen kleinen Hinweis:</span></p><div class="chips es-zchips">${Z.map((z, k) => esZutatInfo(z)
      ? `<button class="chip es-zchip" data-act="es-zi" data-i="${k}" aria-pressed="${ES_ZI === k}" aria-expanded="${ES_ZI === k}">${esc(z)}</button>`
      : `<span class="es-zchip es-zchip-still">${esc(z)}</span>`).join("")}</div>`;
    if (zi) html += `<p class="es-zinfo" role="status"><svg class="es-zinfo-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${IC.blatt}"/></svg><span>${esc(zi)}</span></p>`;
  }
  if (esBlaeht(akt)) html += `<p class="klein es-bauch-satz">${ES_BAUCH_SVG}<span>${esc(esBauchSatz(akt))}</span></p>`;
  if (b.tipp) html += `<p class="klein es-tipp"><span class="es-tipp-wer">${b.mark === "gut" ? "Tipp:" : "Leichter:"}</span> ${esc(b.tipp)}</p>`;
  if (alt && alt.id !== akt.g) html += `<button class="knopf klein zweit es-tausch-knopf" data-act="es-tausch" data-g="${alt.id}">${esMarkeHTML("gut")}<span>Oder lieber: ${esc(alt.name)}?</span></button>`;
  if (tag >= h && Z.length) { const n = ekAutoZahl(tag, akt); html += `<p class="klein es-auf-liste">${ic("tasche")}<span>${n ? `${n} ${n === 1 ? "Zutat steht" : "Zutaten stehen"} auf der Einkaufsliste.` : "Alles abgehakt oder Vorrat."}</span></p>`; }
  html += `<div class="zeile" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="knopf klein zweit" data-act="es-weg">Entfernen</button>${tag >= h && Z.length ? `<button class="knopf klein leise" data-act="ek-auf">Zur Einkaufsliste</button>` : ""}${i === 0 && G.length < 2 ? `<button class="knopf klein leise" data-act="es-zweites">Noch ein Gericht für den Tag</button>` : ""}</div></div>`;
  return html;
}
/* Kurzes Rezept zum Aufklappen, unter „Jetzt geplant“ (UX Runde 2: kein Kasten im Kasten, Mengen fett) */
function esRezeptHTML(b) {
  const so = b && Array.isArray(b.so) ? b.so : []; if (!so.length) return "";
  const fuer = b.fuer === 0 ? "ein Blech" : b.fuer === 2 ? "für 2 Portionen" : "für 1 Portion";
  return `<details class="es-so"><summary>${ic("topf")}<span>So geht’s <span class="es-so-fuer">${esc(fuer)}</span></span></summary><ol>${so.map(x => `<li>${esMengenFett(x)}</li>`).join("")}</ol></details>`;
}
function esMengenFett(t) { return esc(t).replace(/(\d+(?:[,–-]\d+)?|½|¼)\s(?:gestrichene[n]?\s|gehäufte[n]?\s)?(?:g|kg|ml|l|Liter|EL|TL)(?![A-Za-zäöüß])/g, "<b>$&</b>"); }
/* Gericht-Zeile mit Knopf daneben: „Zutaten …“ öffnet den Vorschlag (ekVsOeffnen). Ohne Zutaten bleibt die Zeile allein. */
function esZvPaar(zeile, attr, name) {
  if (!attr || ES_ZV_AUS) return zeile;
  return `<div class="es-wahl-paar">${zeile}<button class="knopf zweit es-zv" data-act="ek-vs" ${attr} aria-label="Zutaten für ${esc(name)} auf die Einkaufsliste …">${ic("tasche")}<span>Zutaten …</span></button></div>`;
}
function esSetzen(tag, i, g) {
  const E = esS(), G = (E.tage[tag] || []).slice(), alt = i < G.length ? G[i] : null, h = heute();
  if (i >= G.length) G.push(g); else G[i] = g;
  E.tage[tag] = G.slice(0, 2);
  // Auftrag 27.12. (Rita): Zutaten kommen von selbst auf die Einkaufsliste; ein getauschtes Gericht nimmt seine offenen Auto-Zutaten mit
  if (alt && tag >= h) ekAutoWeg(tag, alt);
  const ek = tag >= h ? ekAutoDazu(tag, g) : { neu: 0, dazu: 0 };
  ekAufraeumen(); // Runde 2: Auto-Zutaten, die kein Gericht mehr braucht, verschwinden (versteckt)
  const mo = esMontag(tag), lohn = esLohnPruefen(mo), erstes = (ek.neu + ek.dazu) > 0 && !E.autoHinweis;
  if (erstes) E.autoHinweis = h;
  ES_E = null; speichern(); haptik("auswahl"); esNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
  esZumTag(tag, Math.min(i, E.tage[tag].length - 1)); // UX Runde 2: nach dem Wählen zum Tag
  const wt = WOCHENTAG[tagDatum(tag).getDay()], kurz = esKurzName(g.n, esGericht(g));
  const zl = ek.neu ? `${ek.neu} ${ek.neu === 1 ? "Zutat" : "Zutaten"} auf der Liste` : ek.dazu ? "steht schon alles auf der Liste" : "";
  const suess = esIstSuess(g);
  const melden = leise => {
    const L = leise ? "\n" + leise : "";
    // UX Runde 2: Taler und Hühnchens Spruch nur bei „Essensplan steht“, sonst eine Zeile; die Erklärung nur beim ersten Mal
    if (lohn) { haptik("erfolg"); toast(`Essensplan steht. +${lohn} Taler\n${S.huhn ? "Hühnchen: „Steht irgendwo Hühnchen drauf? Nein? Dann bin ich zufrieden.“" : "Gut geplant ist halb gekocht."}${L}`, { erfolg: true }); }
    else if (erstes) toast(`${g.n} am ${wt}.\nDie Zutaten stehen jetzt von selbst auf der Einkaufsliste. Was du schon da hast, streichst du dort einfach durch.${L}`);
    else toast(`${kurz} am ${wt}${zl ? " – " + zl : ""}.${L}`);
  };
  // Blindtest Runde 2: Hat Hühnchens großes „Finger weg“ gerade Pause, kommt bei Süßem wenigstens eine leise Zeile
  if (!esHuhnSuess(suess, () => melden(""))) melden(suess && S.huhn ? esLeiseSatz() : "");
}
function esLeiseSatz() { const V = D.huhnSuessLeise || []; if (!V.length) return ""; return typeof anpRotation === "function" ? anpRotation("leise", V, true) : V[hash32("hsl" + S.seed + heute() + Date.now()) % V.length]; } // rotiert ohne Wiederholung (anpassung.js)
function esZumTag(tag, i) {
  setTimeout(() => { const sh = aktuellesSheet(); if (!sh || sh.dataset.id !== "essen") return; const el = sh.querySelector(`#es-tag-${tag}-${Math.max(0, i)}`); if (el) imBlattZeigen(el, "center"); }, 40);
}
/* ---------- Auto-Einkauf (Auftrag 27.12.): Gericht im Plan → Zutaten auf die Liste der passenden Einkaufsrunde ----------
   Vorrat (Salz, Mehl, Zimt, Brühe …) bleibt weg wie im Vorschlag. Steht eine Zutat in der Runde schon offen drauf (auch frei
   eingetragen), kommt nur „für: Gericht“ dazu. Jeder Eintrag merkt sich in au: [{ k: Tag|Gericht, n: Name, neu: Name von uns }],
   neue tragen auto: true. Abwählen nimmt nur, was noch nicht abgehakt ist und nur von diesem Gericht kam (versteckt, nicht gelöscht). */
function ekAutoKey(tag, g) { return tag + "|" + (g.g || g.e || esNorm(g.n)); }
/* Runde, in der ein Eintrag gerade steht: „In Runde 2“ geschoben (r2) zählt als Runde 2 */
function ekRundeVon(x) { return ekR2(x) ? { wo: x.r2, r: 2 } : { wo: x.wo, r: esRundeKlemm(Number(x.r) || 1) }; }
/* Haltbares, das Rita in dieser Woche schon als „hab ich da“ durchgestrichen hat, kommt nicht noch einmal auf die Liste (Blindtest Runde 2) */
const EK_HALTBAR = /reis|nudel|spaghetti|haferflocken|graupen|linsen|couscous|senf|tk-|\(tk\)|dose|glas\)|passierte|pesto|honig|rosinen|kakao|knäcke|preiselbeer|apfelmus|suppennudeln|mandeln|lorbeer/i;
function ekSchonDa(z, wo) {
  if (!EK_HALTBAR.test(String(z || ""))) return null;
  const k = esKern(z), h = heute();
  return ekS().liste.find(x => x.da && esKern(x.text) === k && (x.wo === wo || x.da >= tagPlus(h, -6))) || null;
}
/* Menge grob aus dem Rezept („250 g Kartoffeln“), sonst "" */
function esMenge(g, z) {
  const b = esGericht(g); if (!b || !Array.isArray(b.so)) return "";
  const w = esKern(z).split(/[\s(]/).filter(x => x.length >= 4 && !/^(fettarm|frisch|oder)/.test(x)).pop(); if (!w) return "";
  const stamm = w.replace(/(en|e|n|s)$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(\\d+)\\s?(g|ml)\\s+(?:[a-zäöüß-]+\\s+){0,2}?[a-zäöüß-]*${stamm}`, "i");
  for (const s of b.so) { const m = re.exec(s); if (m) return `${m[1]} ${m[2]}`; }
  return "";
}
function ekMengeText(x) {
  const M = (x.au || []).map(a => a.m || "").filter(Boolean); if (!M.length || M.length !== (x.au || []).length) return "";
  const e = M[0].split(" ")[1]; if (!M.every(m => m.split(" ")[1] === e)) return "";
  const s = M.reduce((a, m) => a + Number(m.split(" ")[0]), 0);
  return e === "g" && s >= 1000 ? `${String(s / 1000).replace(".", ",")} kg` : e === "ml" && s >= 1000 ? `${String(s / 1000).replace(".", ",")} l` : `${s} ${e}`;
}
function ekAutoDazu(tag, g) {
  const R = { neu: 0, dazu: 0, da: 0 }; if (!g || !tag || tag < heute()) return R;
  const K = ekS(), ziel = ekVsZiel(tag), key = ekAutoKey(tag, g), schon = new Set(), h = heute();
  for (const z of esZutaten(g)) {
    const k = esKern(z); if (ekVorrat(z) || schon.has(k)) continue; schon.add(k);
    if (ekSchonDa(z, ziel.wo)) { R.da++; continue; }
    const m = esMenge(g, z);
    // offen in dieser Runde (auch nach Runde 2 geschoben) – oder heute schon abgehakt (dann nicht noch einmal auf die Liste)
    const da = ekVsDa(z, ziel) || ekSichtbar().find(x => { if (!x.an || x.frei || esKern(x.text) !== k) return false; const rv = ekRundeVon(x); return rv.wo === ziel.wo && rv.r === ziel.r; });
    if (da) {
      if (!Array.isArray(da.au)) da.au = [];
      if (da.au.some(a => a.k === key)) continue;
      const neu = !(da.von || []).includes(g.n); if (neu) da.von = [...(da.von || []), g.n].slice(0, 8);
      da.au.push({ k: key, n: g.n, neu, m }); R.dazu++; continue;
    }
    K.liste.push({ id: esNeueId("k"), text: esAnzeige(z), r: ziel.r, wo: ziel.wo, von: [g.n], an: "", weg: "", frei: false, auto: true, am: h, au: [{ k: key, n: g.n, neu: true, m }] }); R.neu++;
  }
  return R;
}
/* Runde 2: offene Auto-Zutaten ohne Gericht (z. B. Senf nach dem Tausch) und Offenes aus vergangenen Wochen still wegräumen (versteckt, nicht gelöscht) */
function ekAufraeumen() {
  const K = ekS(), E = esS(), h = heute(); let n = 0;
  for (const x of K.liste) {
    if (x.weg || x.an || x.frei || x.vs || !x.wo) continue;
    if (tagPlus(x.wo, 6) < h) { x.weg = h; x.ww = "alt"; n++; continue; }
    if (!x.auto) continue;
    const k = esKern(x.text), braucht = esWoche(x.wo).some(t => (E.tage[t] || []).some(g => esZutaten(g).some(z => esKern(z) === k)));
    if (!braucht) { x.weg = h; x.ww = "auto"; n++; }
  }
  return n;
}
function ekAutoWeg(tag, g) {
  if (!g || !tag || tag < heute()) return 0;
  const K = ekS(), E = esS(), h = heute(), key = ekAutoKey(tag, g), mo = esMontag(tag);
  const noch = esWoche(mo).some(t => (E.tage[t] || []).some(x => x.n === g.n)); // dasselbe Gericht steht noch an einem anderen Tag
  let weg = 0;
  for (const x of K.liste) {
    if (x.weg) continue;
    const au = Array.isArray(x.au) ? x.au : [], e = au.find(a => a.k === key);
    if (e) {
      x.au = au.filter(a => a !== e);
      if (e.neu && !x.au.some(a => a.n === e.n) && !noch) x.von = (x.von || []).filter(v => v !== e.n);
      if (x.auto && !x.an && !x.au.length && !(x.von || []).length) { x.weg = h; x.ww = "auto"; weg++; }
    } else if (!noch && !x.an && !x.frei && !x.vs && !x.auto && x.wo === mo && (x.von || []).includes(g.n)) {
      // aus „Einkaufsliste machen“ (ekAusPlan) – gleiche Regel
      x.von = x.von.filter(v => v !== g.n); if (!x.von.length) { x.weg = h; x.ww = "plan"; weg++; }
    }
  }
  return weg;
}
/* Wie viele offene Einträge der Liste gehören zu diesem Gericht an diesem Tag? */
function ekAutoZahl(tag, g) { const key = ekAutoKey(tag, g); return ekOffen().filter(x => (x.au || []).some(a => a.k === key) || (x.wo === esMontag(tag) && (x.von || []).includes(g.n))).length; }
/* Fehlt für geplante Tage ab heute noch etwas auf der Liste (z. B. Plan von vor dem Update)? Dann bleibt „Einkaufsliste machen“. */
function esUnversorgt(mo) {
  const E = esS(), h = heute();
  // Design-Gremium 29.12.: Was Rita schon abgehakt, weggeräumt („Alles erledigt“) oder selbst entfernt hat, gilt als versorgt –
  // sonst stand nach dem Einkauf wieder „Einkaufsliste machen“ da und holte Gekauftes zurück. Nur vom Plan versteckte Zeilen (ww plan) zählen nicht.
  const A = ekS().liste.filter(x => !x.weg || x.ww !== "plan");
  return esWoche(mo).filter(t => t >= h).some(t => (E.tage[t] || []).some(g => esZutaten(g).some(z => !ekVorrat(z) && !ekSchonDa(z, mo) && !A.some(x => esKern(x.text) === esKern(z) && ((x.von || []).includes(g.n) || (x.au || []).some(a => a.n === g.n))))));
}

/* ---------- Marken, kcal, Zutaten-Hinweise (Auftrag 27.12.) ---------- */
function esInfo(g) { return esGericht(g) || {}; }
function esMarkeHTML(mark) {
  if (mark === "gut") return `<span class="es-marke es-marke-gut" role="img" aria-label="leicht, passt gut zu Leber und Cholesterin"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${IC.blatt}"/></svg></span>`;
  if (mark === "selten") return `<span class="es-marke es-marke-selten" role="img" aria-label="lieber ab und zu"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5" fill="currentColor"/></svg></span>`;
  return "";
}
/* Name mit Marke: das letzte Wort bleibt mit dem Zeichen zusammen (kein einsames Blatt in der nächsten Zeile) */
function esMitMarke(name, mark) {
  const m = mark === "gut" ? esMarkeHTML(mark) : ""; // „ab und zu“ steht seit Runde 2 als Wort in der Unterzeile if (!m) return esc(name);
  const t = String(name || ""), i = Math.max(t.lastIndexOf(" "), t.lastIndexOf("-"));
  return `${esc(t.slice(0, i + 1))}<span class="es-nw">${esc(t.slice(i + 1))}${m}</span>`;
}
function esKcalText(b) { if (!esS().kcal || !b || !b.kcal) return ""; return `ca.\u00a0${b.kcal}\u00a0kcal${b.kcalStueck ? " das Stück" : ""}`; }
function esLegendeHTML(o = { blatt: true, bauch: true }) { return `<p class="klein es-legende">${o.blatt ? `<span class="es-leg">${esMarkeHTML("gut")}<span>leicht, passt gut zu Leber und Cholesterin</span></span>` : ""}${o.bauch ? `<span class="es-leg es-leg-bauch">${ES_BAUCH_SVG}<span>für den Bauch: kleine Portion, gut kauen</span></span>` : ""}</p>`; }
function esZutatInfo(z) { const t = String(z || ""); for (const [re, satz] of D.zutatInfo || []) if (re.test(t)) return satz; return ""; }
/* Bauch-Hinweis (Blindtest 27.12.): Gericht aus der Liste per id, eigenes nach Name und Zutaten */
/* Runde 2: Art des Bauch-Hinweises – "blaeht" (Liste D.blaehtIds / D.blaehtRe), sonst Feld bauch am Gericht ("pilz" | "nuss" | "zwiebel"); eigene nach Name und Zutaten */
function esBauchArt(x) {
  if (!x) return "";
  const id = x.g || (x.name && x.id) || "", d = id ? (D.gerichte || []).find(g => g.id === id) : null;
  if (d) return (D.blaehtIds || []).includes(id) ? "blaeht" : d.bauch || "";
  const z = Array.isArray(x.z) && x.z.length ? x.z : x.e ? ((esGemerkt(x) || {}).z || []) : [];
  const t = [x.n || x.name || "", ...z].join(" ");
  if (D.blaehtRe && new RegExp(D.blaehtRe, "i").test(t)) return "blaeht";
  return /champignon|pilz/i.test(t) ? "pilz" : /mandel|nüsse|nuss/i.test(t) ? "nuss" : "";
}
function esBlaeht(x) { return !!esBauchArt(x); }
function esBauchKurz(x) { const a = (D.bauchArten || {})[esBauchArt(x)]; return a ? a.kurz : D.blaehtKurz || "kann blähen"; }
function esBauchSatz(x) { const a = (D.bauchArten || {})[esBauchArt(x)]; return a ? a.satz : D.blaehtSatz || ""; }
var ES_BAUCH_SVG = `<svg class="es-bauch-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>`;
function esBauchKurzHTML(x) { return `<span class="es-bauch">${ES_BAUCH_SVG}${esc(x ? esBauchKurz(x) : D.blaehtKurz || "kann blähen")}</span>`; }
/* liefert "" | "haupt" (süßes Hauptgericht) | true (Süßes zum Naschen) – wahr/falsch wie bisher */
function esIstSuess(g) {
  if (!g) return false; const b = esGericht(g); if (b) return b.suess ? (b.fuer > 0 ? "haupt" : true) : false;
  const n = String(g.n || "").toLowerCase();
  if (D.suessHauptRe && new RegExp(D.suessHauptRe).test(n)) return "haupt";
  return esSuessText([g.n, ...esZutaten(g)].join(" "));
}
function esSuessText(t) {
  t = String(t || "").toLowerCase(); if (!D.suessRe) return false;
  if (D.suessNicht) t = t.replace(new RegExp(D.suessNicht, "g"), " ");
  return new RegExp(D.suessRe).test(t);
}
var ES_ZV_AUS = true; // Prüfteam Essen-Fach 27.12.: „Zutaten …“-Knopf neben den Gerichten ausgeblendet (Auto-Einkauf macht ihn überflüssig); Vorschlag-Blatt bleibt erreichbar (ek-vs)
var ES_EIGEN_AUF = false; // „Eigenes Gericht eintragen“ offen halten (nach leerem Absenden)
var ES_ZI = -1; // Index der Zutat, deren Hinweis im Plan-Blatt offen ist

/* ---------- Hühnchen: „Finger weg von den Süßigkeiten!“ (Auftrag 27.12., Punkt 6) ----------
   Selten: höchstens einmal am Tag und mindestens zwei Tage Pause. Groß, wegtippbar, einmal ≤ 1,3 s (huhnlacht.js), „ruhig“ → Endbild.
   nachher: läuft, wenn Hühnchen wieder weg ist (z. B. die Meldung zum Gericht). Gibt true zurück, wenn Hühnchen kam. */
var ES_HS_NACH = null;
function esHuhnSuessDarf(h = heute()) {
  const E = esS(); if (!S.huhn || !S.onboard) return false;
  if (!E.huhnSuess) return true;
  return E.huhnSuess < tagPlus(h, -1); // vorgestern oder früher
}
function esHuhnSuess(suess, nachher) {
  if (!suess || !esHuhnSuessDarf()) return false;
  const haupt = suess === "haupt" && Array.isArray(D.huhnSuessHaupt) && D.huhnSuessHaupt.length;
  const ruf = haupt ? (D.huhnSuessHauptRuf || "Finger weg von den Süßigkeiten!") : "Finger weg von den Süßigkeiten!";
  const E = esS(), h = heute(), V = (haupt ? D.huhnSuessHaupt : D.huhnSuess) || [""], satz = typeof anpRotation === "function" ? anpRotation(haupt ? "haupt" : "suess", V) : V[hash32("hs" + S.seed + h) % V.length]; // rotiert ohne Wiederholung (anpassung.js)
  E.huhnSuess = h; speichern();
  document.querySelectorAll(".es-hs").forEach(x => x.remove());
  const el = document.createElement("div"); el.className = "es-hs"; el.dataset.act = "es-hs-zu";
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Hühnchen: " + ruf);
  el.innerHTML = `<div class="es-hs-karte"><div class="es-hs-huhn">${huhnSVG({ gr: 190, stimmung: "spricht" })}</div><p class="es-hs-ruf">${esc(ruf)}</p>${satz ? `<p class="es-hs-satz">${esc(satz)}</p>` : ""}<button class="knopf haupt es-hs-knopf" data-act="es-hs-zu">Ist ja gut, Hühnchen</button></div>`;
  ES_HS_NACH = typeof nachher === "function" ? nachher : null;
  document.body.appendChild(el); armHaptics();
  if (!REDUCED()) { el.classList.add("es-hs-auf"); setTimeout(() => el.classList.remove("es-hs-auf"), 1300); }
  if (typeof huhnLacht === "function") huhnLacht(el, { still: REDUCED() });
  haptik("aktion");
  setTimeout(() => { const k = el.querySelector(".es-hs-knopf"); if (k) k.focus({ preventScroll: true }); }, 50);
  sag("Hühnchen: " + ruf + " " + satz);
  return true;
}
function esHuhnSuessZu() {
  const el = document.querySelector(".es-hs"); if (!el) return;
  el.remove(); const f = ES_HS_NACH; ES_HS_NACH = null; if (f) try { f(); } catch (e) { console.warn(e); }
}
addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(".es-hs")) { e.preventDefault(); e.stopImmediatePropagation(); esHuhnSuessZu(); } }, true);
/* Essensplan gemacht: ab 3 geplanten Tagen einmal je Woche 3 Taler (Wegnehmen nimmt nichts zurück, nochmal gibt’s nichts) */
function esLohnPruefen(mo) {
  const E = esS(), h = heute(); if (E.lohn[mo] || esWoche(mo).filter(t => t >= h && (E.tage[t] || []).length).length < 3) return 0;
  E.lohn[mo] = 3; S.taler += 3; return 3;
}
/* Frisch-Tausch: liegt ein frisches Gericht spät in der Einkaufsrunde, ein Tag ab heute direkt nach dem Einkauf (ohne Frisches) als Tauschpartner.
   Nur zwei Tage wechseln (vorhersehbar), freie Tage zuerst, dann lieber morgen als heute. Nichts passiert von selbst. */
function esKurzName(n) { const k = String(n || "").split(/ mit | und | in | auf /)[0].trim(); return k.length >= 3 && k.length <= 32 ? k : String(n || ""); }
function esWannWort(t) { const h = heute(); return t === h ? "heute" : t === tagPlus(h, 1) ? "morgen" : "am " + WOCHENTAG[tagDatum(t).getDay()]; }
function esFrischTausch(mo, r) {
  const E = esS(), h = heute(), tage = esRundeTage(mo, r).filter(t => t >= h);
  const von = tage.find(t => (E.tage[t] || []).some(g => esHinweis(t, g))); if (!von) return null;
  const zu = tage.filter(t => t < von && esOffset(t) <= 1 && !(E.tage[t] || []).some(g => esHalt(g) === "frisch"))
    .sort((a, b) => ((E.tage[a] || []).length ? 1 : 0) - ((E.tage[b] || []).length ? 1 : 0) || (a === h) - (b === h) || (a < b ? -1 : 1))[0];
  if (!zu) return null;
  const g = E.tage[von].find(x => esHinweis(von, x)), o = (E.tage[zu] || [])[0];
  const wl = t => { const w = esWannWort(t); return w.startsWith("am ") ? w.slice(3) : w; };
  return { von, zu, kurz: esKurzName(g.n), wann: esWannWort(zu), wannLang: wl(zu), vonLang: wl(von), anderes: o ? esKurzName(o.n) : "" };
}
function esWocheZutaten(mo) { const E = esS(), h = heute(); return esWoche(mo).filter(t => t >= h).flatMap(t => (E.tage[t] || []).flatMap(esZutaten)); }

/* ============================================================
   Einkaufsliste
   ============================================================ */
function ekSichtbar() { const h = heute(); return ekS().liste.filter(x => !x.weg && !(x.an && x.an < h)); } // Abgehaktes von gestern ist weg
function ekOffen() { return ekSichtbar().filter(x => !x.an); }
/* Aus dem Essensplan einer Woche: Zutaten nach Einkaufsrunde, Doppeltes zusammengefasst (Gerichte stehen darunter) */
function ekAusPlan(mo) {
  const E = esS(), K = ekS(), h = heute(), soll = new Map();
  for (const t of esWoche(mo)) {
    if (t < h) continue; // Vergangenes ist gegessen
    const r = esRunde(t);
    for (const g of E.tage[t] || []) for (const z of esZutaten(g)) {
      const k = esNorm(z) + "|" + r; if (!soll.has(k)) soll.set(k, { text: z, r, von: [] });
      const s = soll.get(k); if (!s.von.includes(g.n)) s.von.push(g.n);
    }
  }
  let neu = 0;
  for (const x of K.liste) {
    if (x.wo !== mo || x.frei) continue;
    const s = soll.get(esNorm(x.text) + "|" + x.r);
    if (s) { x.von = (x.vs ? [...new Set([...(x.von || []), ...s.von])] : s.von).slice(0, 8); if (x.weg && x.ww === "plan") { x.weg = ""; delete x.ww; } soll.delete(esNorm(x.text) + "|" + x.r); }
    else if (!x.an && !x.weg && !x.vs) { x.weg = h; x.ww = "plan"; } // Gericht gestrichen: Zutat nicht mehr nötig (versteckt, nicht gelöscht). Von Rita bestätigte Vorschläge (vs) bleiben.
  }
  const nr = esNaechsteRunde(h);
  for (const s of soll.values()) {
    // frei Eingetragenes zählt nur für die Runde mit dem nächsten Einkauf mit; spätere Runden bekommen einen eigenen Eintrag
    const f = nr && nr.mo === mo && nr.r === s.r && K.liste.find(x => x.frei && !x.weg && !x.an && esKern(x.text) === esKern(s.text));
    if (f) { f.von = [...new Set([...(f.von || []), ...s.von])].slice(0, 8); continue; }
    // Schon per Vorschlag für dasselbe Gericht eingetragen (andere Runde oder noch ohne Tag): zusammenlegen statt doppelt
    const v = K.liste.find(x => x.vs && !x.weg && !x.an && esKern(x.text) === esKern(s.text) && s.von.some(n => (x.von || []).includes(n)));
    if (v) { v.von = [...new Set([...(v.von || []), ...s.von])].slice(0, 8); continue; }
    K.liste.push({ id: esNeueId("k"), text: s.text, r: s.r, wo: mo, von: s.von.slice(0, 8), an: "", weg: "", frei: false }); neu++;
  }
  return neu;
}
function ekSheet() { EK_EDIT = false; if (ekAufraeumen()) speichern(); sheet({ titel: "Einkaufsliste", inhalt: ekInhalt(), fuss: ekFuss(), id: "einkauf" }); }
function ekNeuZeichnen() {
  const sh = aktuellesSheet(); if (!sh || sh.dataset.id !== "einkauf") return;
  sheetInhalt(ekInhalt()); const f = sh.querySelector(".sheet-fuss"); if (f) f.innerHTML = ekFuss(); armHaptics();
}
/* Gruppen der Einkaufsliste. Abgehaktes bleibt an seinem Platz (durchgestrichen). jetzt = die Runde von heute (bzw. die nächste) */
function ekGruppen() {
  const L = ekSichtbar(), g = new Map(), h = heute();
  for (const x of L) { const k = ekR2(x) ? x.r2 + "|2" : x.frei || !x.wo ? "frei" : x.wo + "|" + esRundeKlemm(Number(x.r) || 1); if (!g.has(k)) g.set(k, []); g.get(k).push(x); }
  const G = [...g.entries()].map(([k, xs]) => {
    let titel = "Frei eingetragen", fuer = "", start = "", hinweis = "";
    if (k !== "frei") { const [wo, r] = k.split("|"); const rt = esRundeTitel(wo, Number(r)); titel = rt.titel; fuer = rt.fuer; start = esEinkaufTag(wo, esRundeKlemm(Number(r))); hinweis = rt.hinweis; }
    return { k, titel, fuer, start, hinweis, xs };
  });
  const runden = G.filter(x => x.k !== "frei").sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
  const bisher = runden.filter(x => x.start <= h && x.xs.some(y => !y.an)), jetzt = bisher.length ? bisher[bisher.length - 1] : runden.find(x => x.start > h) || runden[runden.length - 1];
  if (jetzt) jetzt.jetzt = true;
  return (jetzt ? [jetzt] : []).concat(G.filter(x => x.k === "frei"), runden.filter(x => x !== jetzt));
}
/* Lücken-Team C: Schweres aufteilen. „In Runde 2“ ist nur eine Anzeige (x.r2 = Montag der Woche); x.r und der Plan bleiben,
   damit ekAusPlan die Zutat weiter erkennt. Nur, wenn es einen zweiten Einkauf gibt und der noch kommt. */
const EK_SCHWER = /kartoffel(?!püree)|milch(?!reis)|mehl|konserve|suppe \(dose\)|waschmittel|kürbis|kohl|steckrübe|äpfel|apfel(?!saft|mus)|saft|wasser|sprudel|\breis\b|nudeln|katzenstreu|blumenerde|erde\b/i; // Runde 2: Zucker und Puderzucker nicht mehr schwer
function ekSchwer(x) { return !!x && EK_SCHWER.test(x.text || ""); }
function ekR2(x) { return !!(x && typeof x.r2 === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.r2) && esRunden().length > 1); }
/* Wohin „In Runde 2“ schiebt: Woche der Runde, die als Nächstes eingekauft wird – nur, wenn das Runde 1 ist und Runde 2 noch kommt */
function ekZiel2() {
  const nr = esNaechsteRunde(heute()); if (!nr || nr.r !== 1 || esRunden().length < 2) return "";
  return esEinkaufTag(nr.mo, 2) > heute() ? nr.mo : "";
}
/* Für welche Tage wird ein Eintrag gebraucht? (Tage aus au, sonst die Plan-Tage der Gerichte in von) */
function ekNutzerTage(x, wo) {
  const E = esS(), T = new Set((x.au || []).map(a => String(a.k).split("|")[0]).filter(t => /^\d{4}-\d{2}-\d{2}$/.test(t)));
  const w = x.wo || wo, k = esKern(x.text);
  if (w) for (const n of x.von || []) for (const t of esWoche(w)) if ((E.tage[t] || []).some(g => g.n === n && esZutaten(g).some(z => esKern(z) === k))) T.add(t);
  return [...T].sort();
}
/* Blindtest Runde 2: Nur verschieben, was nicht schon vor dem 2. Einkauf gebraucht wird (frei Eingetragenes oder erst in Runde 2 Gebrauchtes) */
function ekSchiebbar(x) {
  const z = ekZiel2(); if (!z || !x || x.an || ekR2(x)) return false;
  if (!(x.frei || !x.wo || (x.wo === z && esRundeKlemm(Number(x.r) || 1) === 1))) return false;
  const s2 = esRundeStart(z, 2); return ekNutzerTage(x, z).every(t => t >= s2);
}
/* Verschieben in den 2. Einkauf; steht dort dieselbe Zutat schon, wird zusammengelegt. Gibt die Daten fürs Rückgängig zurück. */
function ekR2Schieben(xs, z) {
  const R = [], h = heute();
  for (const x of xs) {
    x.r2 = z; const k = esKern(x.text);
    const y = ekOffen().find(o => o !== x && esKern(o.text) === k && !o.frei && (() => { const rv = ekRundeVon(o); return rv.wo === z && rv.r === 2; })());
    if (y) { R.push({ id: x.id, in: y.id, von: (y.von || []).slice(), au: (y.au || []).slice() }); y.von = [...new Set([...(y.von || []), ...(x.von || [])])].slice(0, 8); y.au = [...(y.au || []), ...(x.au || [])].slice(0, 12); x.weg = h; x.ww = "r2"; }
    else R.push({ id: x.id });
  }
  return R;
}
function ekR2Zurueck(R) {
  const L = ekS().liste;
  for (const r of R || []) { const x = L.find(y => y.id === r.id); if (!x) continue; delete x.r2; if (r.in) { x.weg = ""; delete x.ww; const y = L.find(o => o.id === r.in); if (y) { y.von = r.von; y.au = r.au; } } }
}
/* UX Runde 2: eine Zeile am Listenende */
function ekSchwerHTML() {
  const schwer = ekOffen().filter(x => ekSchwer(x) && !ekR2(x)); if (schwer.length < 2) return "";
  const schieb = schwer.filter(ekSchiebbar), namen = [...new Map(schwer.map(x => [esKern(x.text), esImSatz(x.text)])).values()].slice(0, 3);
  return `<div class="bogen mulde ek-schwer" role="note"><p style="margin:0">${ic("tasche")}<span>Schwer: ${esc(namen.join(", "))} – auf zwei Taschen verteilen.</span></p>
    ${schieb.length ? `<button class="knopf klein zweit" data-act="ek-r2-schwer">${schieb.length === 1 ? esc(esImSatz(schieb[0].text)) : "Schweres"} erst am ${esc(esRundeTitel(ekZiel2(), 2).tag)} kaufen</button>` : ""}</div>`;
}
/* UX Runde 2: „für Di · Lachs“ statt abgeschnittener langer Namen, dazu grob die Menge */
function ekFuerText(x) {
  const E = esS(), L = [], seen = new Set(), k = esKern(x.text);
  const name = n => { const d = (D.gerichte || []).find(g => g.name === n), m = d ? null : E.gemerkt.find(g => g.n === n); return esKurzName(n, d || m); };
  for (const a of x.au || []) { const t = String(a.k).split("|")[0], l = (/^\d{4}-\d{2}-\d{2}$/.test(t) ? esWtKurz(t) + " " : "") + name(a.n); if (!seen.has(l)) { seen.add(l); L.push(l); } }
  for (const n of x.von || []) {
    if ((x.au || []).some(a => a.n === n)) continue;
    const w = x.wo || (esNaechsteRunde() || {}).mo, t = w ? esWoche(w).find(t => (E.tage[t] || []).some(g => g.n === n && esZutaten(g).some(z => esKern(z) === k))) : "";
    const l = (t ? esWtKurz(t) + " " : "") + name(n); if (!seen.has(l)) { seen.add(l); L.push(l); }
  }
  if (!L.length) return "";
  return L.length === 1 ? `für ${L[0].replace(/^(\S\S) /, "$1 · ")}` : `für ${L.length} Gerichte: ${L.join(", ")}`;
}
function ekZeile(x) {
  const an = !!x.an, menge = ekMengeText(x), fuer = ekFuerText(x);
  const unter = an && x.da ? "hab ich schon da" : [menge, fuer].filter(Boolean).join(" · ");
  const hak = `<button class="liste-zeile ek-zeile${an ? " ek-an" : ""}" data-act="ek-hak" data-id="${esc(x.id)}" data-fb="auswahl" aria-pressed="${an}" aria-label="${esc(x.text)}${menge ? ", " + esc(menge) : ""} – ${an ? (x.da ? "schon da" : "abgehakt") + ", antippen zum Zurücknehmen" : "antippen zum Abhaken"}">${ic(an ? "boxhaken" : "box", "icon ek-box")}<span class="text"><span class="titel">${esc(x.text)}</span>${unter ? `<br><span class="unter">${esc(unter)}</span>` : ""}</span></button>`;
  const r2 = EK_EDIT && (ekSchiebbar(x) || ekR2(x)) ? `<button class="knopf zweit ek-r2" data-act="ek-r2" data-id="${esc(x.id)}" aria-label="${esc(x.text)} ${ekR2(x) ? "zurück in den nächsten Einkauf" : "auf den 2. Einkauf legen"}">${ekR2(x) ? "1. Einkauf" : "2. Einkauf"}</button>` : "";
  return EK_EDIT ? `<div class="ek-edit">${hak}${r2}<button class="knopf zweit ek-weg" data-act="ek-weg" data-id="${esc(x.id)}" aria-label="${esc(x.text)} entfernen">${ic("schliessen")}</button></div>` : hak;
}
function ekInhalt() {
  const G = ekGruppen(), h = heute(), alle = ekSichtbar(), offen = alle.filter(x => !x.an), fertig = alle.length > 0 && !offen.length, ab = alle.length - offen.length;
  const eingabe = `<div class="zeile ek-neu" style="gap:8px"><input id="ek-neu" class="text" maxlength="80" autocomplete="off" placeholder="Was brauchst du?" aria-label="Neu auf die Einkaufsliste" style="flex:1;min-width:0"><button class="knopf zweit" data-act="ek-neu" aria-label="Auf die Einkaufsliste">${ic("plus")}</button></div>`;
  const gruppe = g => `<h3 class="es-runde${g.jetzt ? " ek-jetzt" : ""}"><span>${esc(g.titel)}${g.fuer ? ` <span class="es-runde-fuer">${esc(g.fuer)}</span>` : ""}</span></h3>${g.hinweis ? `<p class="klein es-fei">${ic("info", "icon es-zi-ic")}<span>${esc(g.hinweis)}</span></p>` : ""}<div class="liste ek-liste">${g.xs.map(ekZeile).join("")}</div>`;
  let html = "";
  if (!alle.length) html += `${eingabe}<div class="ek-leer">${S.huhn ? `<span class="ek-leer-huhn" aria-hidden="true">${huhnSVG({ gr: 64, kopf: true })}</span>` : `<span class="ek-leer-huhn" aria-hidden="true">${ic("tasche")}</span>`}<p>${S.huhn ? "Hühnchen: „Korb ist leer. Ich hab schon nachgeguckt.“ " : ""}Trag oben ein, was fehlt, oder mach einen Essensplan, dann kommen die Zutaten von selbst.</p></div>`;
  else { const erst = G[0] && G[0].k !== "frei" ? G[0] : null; if (erst) html += gruppe(erst); html += `<div class="ek-neu-platz">${eingabe}</div>`; for (const g of G) if (g !== erst) html += gruppe(g); html += ekSchwerHTML(); }
  if (fertig) {
    const glanz = EK_GLANZ === h && !REDUCED(); if (glanz) EK_GLANZ = "";
    const lohn = ekS().lohn[h], e = typeof lohn === "string" && S.eintraege.find(x => x.id === lohn);
    const nurDa = alle.every(x => x.da);
    html += nurDa ? `<div class="ek-fertig" role="status"><span class="ek-stern" aria-hidden="true">${ic("haken")}</span><p style="margin:0">${S.huhn ? "Hühnchen: „Alles schon im Schrank? Dann bleibt die Tasche diesmal leicht.“" : "Alles schon da."}</p></div>`
      : `<div class="ek-fertig" role="status"><span class="ek-stern${glanz ? " ek-glanz" : ""}" aria-hidden="true">${ic("stern")}</span><p style="margin:0">${S.huhn ? `Hühnchen: „${esc(ekLohnSatz())}“` : "Alles abgehakt."}${e && e.taler ? ` <span class="ek-taler">+${e.taler} Taler</span>` : ""}</p></div>`;
  }
  // UX Runde 2: Wegräumen und Entfernen ans Listenende, die Fußleiste hat nur „Essensplan“
  if (alle.length) html += `<div class="ek-ende">${fertig ? `<button class="knopf haupt voll" data-act="ek-fertig">${ic("haken")} Alles erledigt, Abgehaktes wegräumen</button>` : ""}<div class="zeile ek-ende-zeile">${ab && !fertig ? `<button class="knopf leise" data-act="ek-fertig">Abgehaktes wegräumen</button>` : ""}<button class="knopf leise" data-act="ek-edit">${EK_EDIT ? "Fertig" : "Entfernen …"}</button></div></div>`;
  return html;
}
function ekFuss() { return `<div class="stapel"><button class="knopf zweit voll" data-act="es-auf">${ic("topf")} Essensplan</button></div>`; }
function ekLohnSatz() {
  const v = ["Alles im Korb. Ich hätte nur Körner gekauft.", "Zwei Taschen, gut verteilt. Genau wie bei den Flaschen.", "Einkauf geschafft. Jetzt erst mal hinsetzen.", "Liste leer, Tasche voll. So mag ich das.", "Fertig! Und an Obst gedacht?"];
  return v[hash32("ek" + S.seed + heute()) % v.length];
}
function ekNeu(text) {
  const t = esGross(String(text || "").replace(/\s+/g, " ").trim().slice(0, 80)); if (!t) return false;
  const K = ekS(), h = heute(), n = esKern(t);
  const da = ekSichtbar().find(x => esKern(x.text) === n);
  if (da && !da.an) { toast(`${da.text} steht schon drauf.`); return true; }
  if (da && da.an) { da.an = ""; delete da.da; speichern(); sag(`${da.text}: wieder auf der Liste.`); return true; }
  K.liste.push({ id: esNeueId("k"), text: t, r: 0, wo: "", von: [], an: "", weg: "", frei: true, neu: h });
  speichern(); sag(`${t} steht auf der Einkaufsliste.`);
  const risiko = (D.ekRisiko || []).find(([re]) => re.test(t)); // Wechselwirkung (Grapefruit) oder Lebensmittelsicherheit (immunsupprimiert)
  if (risiko) toast(`${t} steht auf der Einkaufsliste.\n${risiko[1]}`);
  else esHuhnSuess(esSuessText(t));
  return true;
}
function ekHak(id) {
  const K = ekS(), x = K.liste.find(y => y.id === id); if (!x) return;
  const h = heute();
  if (x.an) { x.an = ""; delete x.da; speichern(); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); sag(`${x.text}: zurückgenommen.`); return; }
  const gruppe = ekGruppen().find(g => g.xs.includes(x));
  x.an = h; if (ekIstDa(x, gruppe)) x.da = h; else delete x.da;
  const rundeFertig = !!gruppe && gruppe.xs.every(y => y.an), allesFertig = !ekOffen().length;
  const { r, lohnText } = ekLohnPruefen(rundeFertig || allesFertig);
  // Alles einer Runde vor dem Einkaufstag durchgestrichen: vielleicht war Rita schon früher einkaufen? Einmal leise nachfragen.
  const frueh = !r && !lohnText && rundeFertig && x.da && !K.lohn[h] && gruppe.xs.filter(y => y.an === h && y.da).length >= 3;
  if (allesFertig && !x.da) EK_GLANZ = h;
  speichern(); haptik(allesFertig || r ? "erfolg" : "auswahl");
  ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
  if (r) toast(`Einkauf erledigt, eingetragen als „${tat("einkauf").kurz}“.\n${S.huhn ? `Hühnchen: „${ekLohnSatz()}“` : waehle(tat("einkauf").info, r.e.id)}\n+${r.e.taler} Taler`, { rueck: r.e.id, erfolg: true });
  else if (lohnText) toast(`Einkauf erledigt. ${lohnText}`, { erfolg: true });
  else if (frueh) { EK_FRUEH = gruppe.xs.filter(y => y.an === h && y.da).map(y => y.id); toast("Alles durchgestrichen. Hast du es schon da, oder warst du schon einkaufen?", { knopf: { act: "ek-doch-gekauft", text: "Ich war einkaufen" } }); }
  else if (x.da) sag(allesFertig ? `${x.text}: hast du schon da. Alles da.` : `${x.text}: hast du schon da.`);
  else sag(allesFertig ? `${x.text} abgehakt. Alles erledigt.` : `${x.text} abgehakt.`);
}
var EK_FRUEH = null; // ids, die „hab ich da“ wurden, falls Rita doch schon einkaufen war
/* Einkauf eintragen, wenn eine Runde (oder alles) fertig ist und heute mindestens 3 Sachen wirklich gekauft wurden (nicht „schon da“) */
function ekLohnPruefen(fertig) {
  const K = ekS(), h = heute(), heuteN = ekSichtbar().filter(y => y.an === h && !y.da).length;
  let r = null, lohnText = "";
  if (fertig && heuteN >= 3 && !K.lohn[h]) {
    const schon = S.eintraege.filter(e => e.tag === h && e.t === "einkauf").pop();
    if (schon) { K.lohn[h] = schon.id; lohnText = "Einkauf ist heute schon eingetragen."; }
    else { r = eintragSpeichern({ t: "einkauf", tag: h, notiz: "Einkaufsliste", draussen: false, mut: false }); K.lohn[h] = r ? r.e.id : 1; }
  }
  return { r, lohnText };
}
/* Prüfteam Essen-Fach 27.12.: Rita streicht durch, was sie schon hat. Das ist kein Einkauf (keine Taler, kein „Eingekauft“).
   „Hab ich da“, wenn der Einkaufstag dieser Runde noch kommt, oder wenn die Zutat heute erst von selbst aus dem Plan kam.
   Am Einkaufstag und danach zählt Abhaken wie bisher als gekauft. Gestern Durchgestrichenes verschwindet wie alles Abgehakte. */
function ekIstDa(x, gruppe) {
  const h = heute();
  if (x.auto && x.am === h) return true;
  const start = gruppe && gruppe.start ? gruppe.start : (x.wo && !x.frei ? esEinkaufTag(x.wo, esRundeKlemm(Number(x.r) || 1)) : "");
  return !!start && start > h;
}
function ekWegraeumen(ids) { const h = heute(); ekS().liste.forEach(x => { if (ids.includes(x.id)) x.weg = h; }); EK_RUECK = { ids }; }
function ekRueck() {
  if (!EK_RUECK) return; const ids = EK_RUECK.ids; EK_RUECK = null;
  ekS().liste.forEach(x => { if (ids.includes(x.id)) { x.weg = ""; delete x.ww; } });
  speichern(); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); toast("Rückgängig gemacht.");
}

/* ---------- Vorschlag: Zutaten eines Gerichts auf die Einkaufsliste (Max 28.11.: „aber nur als Vorschlag“) ----------
   Eigenes Blatt mit Häkchen-Zeilen; eingetragen wird erst nach „Diese X eintragen“. Vorgehakt ist alles außer Vorrat
   („hast du vermutlich da“) und dem, was in dieser Runde schon offen auf der Liste steht („steht schon drauf“).
   Ziel: geplanter Tag → dessen Einkaufsrunde (wo = Montag, r = Runde), ohne Tag die nächste Runde (esNaechsteRunde).
   Neue Einträge tragen vs: true: ekAusPlan versteckt sie nie von selbst und legt Plan-Zutaten desselben Gerichts mit ihnen
   zusammen („Einkaufsliste machen“ trägt nichts doppelt ein). Steht die Zutat schon drauf (esKern, also auch Milch/H-Milch),
   kommt nur „für: Gericht“ dazu. Frei Eingetragenes zählt wie in ekAusPlan nur für die nächste Runde. Rückgängig im Toast. */
var EK_VS = null;       // { q: { g } | { e }, n, tag, halt, zut: [], an: [bool] }
var EK_VS_RUECK = null; // { neu: [ids], von: [{ id, von }] }
const EK_VORRAT = /(^|[\s(-])(salz|pfeffer|(oliven|raps|sonnenblumen|speise)?öl|mehl|(puder|vanille)?zucker|zimt|backpulver|speisestärke|essig|majoran|muskat|kümmel|lorbeer\w*|paprika edelsüß|[a-zäöüß]*gewürz\w*|(gemüse|hühner|rinder)?brühe)(?![a-zäöüß])|getrocknet/i; // Runde 2: Gewürze und Zucker einheitlich Vorrat
function ekVorrat(z) { return EK_VORRAT.test(String(z || "")); }
function ekVsZiel(tag) {
  const h = heute();
  if (/^\d{4}-\d{2}-\d{2}$/.test(tag || "") && tag >= h) return { wo: esMontag(tag), r: esRundeKlemm(esRunde(tag)) };
  const nr = esNaechsteRunde(h); return nr ? { wo: nr.mo, r: nr.r } : { wo: esMontag(h), r: 1 };
}
function ekVsDa(z, ziel) {
  const nr = esNaechsteRunde(heute()), naechste = !!nr && nr.mo === ziel.wo && nr.r === ziel.r, k = esKern(z);
  return ekOffen().find(x => { if (esKern(x.text) !== k) return false; if (ekR2(x)) return x.r2 === ziel.wo && ziel.r === 2; if (x.frei || !x.wo) return naechste; return x.wo === ziel.wo && esRundeKlemm(Number(x.r) || 1) === ziel.r; }) || null;
}
/* Geplanter Tag des Gerichts: der offene Tag im Plan-Blatt, sonst der nächste geplante Tag ab heute (sonst ohne Tag) */
function ekVsTagFuer(q) {
  const E = esS(), h = heute(), passt = g => g && (q.g ? g.g === q.g : g.e === q.e);
  if (ES_E && ES_E.tag >= h && (E.tage[ES_E.tag] || []).some(passt)) return ES_E.tag;
  return Object.keys(E.tage).filter(t => t >= h && E.tage[t].some(passt)).sort()[0] || "";
}
function ekVsOeffnen(q, tag) {
  const b = q.g ? (D.gerichte || []).find(x => x.id === q.g) : q.e ? esS().gemerkt.find(x => x.id === q.e) : null; if (!b) return;
  const n = q.g ? b.name : b.n, zut = (b.z || []).filter(Boolean);
  if (!zut.length) { toast(`Für ${n} sind keine Zutaten hinterlegt.`); return; }
  tag = /^\d{4}-\d{2}-\d{2}$/.test(tag || "") && tag >= heute() ? tag : ekVsTagFuer(q);
  const ziel = ekVsZiel(tag);
  EK_VS = { q, n, tag, halt: b.halt || "", zut, an: zut.map(z => !ekVsDa(z, ziel) && !ekVorrat(z)) };
  sheet({ titel: "Auf die Einkaufsliste?", inhalt: ekVsInhalt(), fuss: ekVsFuss(), id: "ek-vorschlag" });
}
function ekVsInhalt() {
  const V = EK_VS; if (!V) return "";
  const ziel = ekVsZiel(V.tag), start = esEinkaufTag(ziel.wo, ziel.r), nr = esRunden().length > 1 ? `${ziel.r}.\u00a0Einkauf` : "Einkauf";
  const wann = V.tag ? `Geplant für ${WOCHENTAG[tagDatum(V.tag).getDay()]}, ${esKurzDatum(V.tag)}` : "Noch nicht im Plan.";
  let html = `<div class="bogen mulde ek-vs-kopf"><p style="margin:0"><span class="ek-vs-gericht">${esc(V.n)}</span><br><span class="klein">${esc(wann)}</span><br><span class="klein">Kommt in den ${esc(nr)} am ${WOCHENTAG[tagDatum(start).getDay()]}, ${esKurzDatum(start)}</span></p></div>`;
  html += `<p class="klein ek-vs-intro">Nur ein Vorschlag – du entscheidest per Haken.</p>`;
  if (V.halt === "frisch" && D.gerichtHalt && D.gerichtHalt.frisch) html += `<p class="klein ek-vs-frisch">${esc(D.gerichtHalt.frisch.lang)}</p>`;
  html += `<div class="liste ek-liste ek-vs-liste">${V.zut.map((z, i) => {
    const an = !!V.an[i], da = ekVsDa(z, ziel), unter = da ? "steht schon drauf" : ekVorrat(z) ? "hast du vermutlich da" : "";
    return `<button class="liste-zeile ek-zeile ek-vs-zeile${an ? " ek-vs-an" : ""}" data-act="ek-vs-hak" data-i="${i}" data-fb="auswahl" aria-pressed="${an}" aria-label="${esc(z)}${unter ? ", " + unter : ""} – ${an ? "kommt auf die Liste, antippen zum Weglassen" : "antippen zum Eintragen"}">${ic(an ? "boxhaken" : "box", "icon ek-box")}<span class="text"><span class="titel">${esc(z)}</span>${unter ? `<br><span class="unter">${esc(unter)}</span>` : ""}</span></button>`;
  }).join("")}</div>`;
  return html;
}
function ekVsFuss() {
  const n = EK_VS ? EK_VS.an.filter(Boolean).length : 0;
  return `<div class="stapel">${n ? `<button class="knopf haupt voll" data-act="ek-vs-ja">${ic("tasche")} ${n === 1 ? "Diese eine eintragen" : `Diese ${n} eintragen`}</button>` : `<button class="knopf haupt voll" data-act="ek-vs-ja" disabled>Nichts angehakt</button>`}<button class="knopf leise voll" data-act="ek-vs-nein">Lieber nicht</button></div>`;
}
function ekVsNeuZeichnen() {
  const sh = aktuellesSheet(); if (!sh || sh.dataset.id !== "ek-vorschlag") return;
  sheetInhalt(ekVsInhalt()); const f = sh.querySelector(".sheet-fuss"); if (f) f.innerHTML = ekVsFuss(); armHaptics();
}
/* Trägt die angehakten Zutaten ein: { neu, dazu, ziel } */
function ekVsEintragen() {
  const V = EK_VS; if (!V) return null;
  const K = ekS(), ziel = ekVsZiel(V.tag), R = { neu: [], von: [] }; let neu = 0, dazu = 0;
  V.zut.forEach((z, i) => {
    if (!V.an[i]) return;
    const da = ekVsDa(z, ziel);
    if (da) { if (!(da.von || []).includes(V.n)) { R.von.push({ id: da.id, von: (da.von || []).slice() }); da.von = [...(da.von || []), V.n].slice(0, 8); } dazu++; return; }
    const x = { id: esNeueId("k"), text: esGross(z), r: ziel.r, wo: ziel.wo, von: [V.n], an: "", weg: "", frei: false, vs: true };
    K.liste.push(x); R.neu.push(x.id); neu++;
  });
  EK_VS_RUECK = R; return { neu, dazu, ziel };
}
function ekVsRueck() {
  const R = EK_VS_RUECK; EK_VS_RUECK = null; if (!R) return;
  const h = heute(), K = ekS();
  K.liste.forEach(x => { if (R.neu.includes(x.id) && !x.weg) { x.weg = h; x.ww = "vs"; } });
  for (const v of R.von) { const x = K.liste.find(y => y.id === v.id); if (x) x.von = v.von; }
}

/* ---------- Aktionen ---------- */
function essenAktion(a, d, el) {
  const h = heute();
  switch (a) {
    case "es-auf": esSheet(); return true;
    case "es-frage-weg": esS().frageWeg = h; speichern(); render({ halteScroll: true, ohneAnim: true }); sag("Gut. Der Essensplan wartet weiter unten."); return true;
    case "es-woche": if (/^\d{4}-\d{2}-\d{2}$/.test(d.mo || "")) { ES_MO = d.mo; ES_E = null; esNeuZeichnen(); } return true;
    case "es-tag": ES_E = { tag: d.tag, i: Math.max(0, Math.min(1, Number(d.i) || 0)) }; ES_ZI = -1; esNeuZeichnen(); return true;
    case "es-zurueck": ES_E = null; esNeuZeichnen(); return true;
    case "es-zweites": if (ES_E) { ES_E = { tag: ES_E.tag, i: 1 }; esNeuZeichnen(); } return true;
    case "es-wahl": {
      if (!ES_E) return true;
      if (d.g) { const g = (D.gerichte || []).find(x => x.id === d.g); if (g) esSetzen(ES_E.tag, ES_E.i, { n: g.name, g: g.id, z: [] }); }
      else if (d.e) { const g = esS().gemerkt.find(x => x.id === d.e); if (g) esSetzen(ES_E.tag, ES_E.i, { n: g.n, e: g.id, z: [] }); }
      return true; }
    case "es-frei": {
      if (!ES_E) return true;
      const inp = document.getElementById("es-frei"), zi = document.getElementById("es-zut");
      const n = (inp && inp.value || "").trim().slice(0, 60); if (!n) { const dt = inp && inp.closest("details"); if (dt) dt.open = true; if (inp) inp.focus(); toast("Wie heißt das Gericht?"); return true; }
      const z = (zi && zi.value || "").split(/[,;\n]/).map(s => s.trim().slice(0, 60)).filter(Boolean).slice(0, 20);
      const E = esS(); let m = E.gemerkt.find(x => esNorm(x.n) === esNorm(n));
      if (m) { m.aus = false; if (z.length) m.z = z; } else { m = { id: esNeueId("eg"), n, z, halt: "", neu: h }; E.gemerkt.push(m); }
      esSetzen(ES_E.tag, ES_E.i, { n: m.n, e: m.id, z: [] }); return true; }
    case "es-weg": {
      if (!ES_E) return true; const E = esS(), tag = ES_E.tag, vorTage = (E.tage[tag] || []).slice(), G = vorTage.slice(); const g = G.splice(ES_E.i, 1)[0];
      // UX Runde 2: Meldung mit Rückgängig (Plan des Tages und die Liste von vorher)
      ES_WEG_RUECK = { tag, i: ES_E.i, tage: JSON.parse(JSON.stringify(vorTage)), liste: JSON.parse(JSON.stringify(ekS().liste)) };
      if (G.length) E.tage[tag] = G; else delete E.tage[tag];
      const vorher = ekOffen().length; if (g) ekAutoWeg(tag, g); ekAufraeumen(); const w = Math.max(0, vorher - ekOffen().length);
      ES_E = null; speichern(); esNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); esZumTag(tag, 0);
      if (g) toast(`${g.n} entfernt${w ? `, ${w} ${w === 1 ? "Zutat" : "Zutaten"} wieder von der Liste` : ""}.`, { knopf: { act: "es-weg-rueck", text: "Rückgängig" } }); return true; }
    case "es-weg-rueck": { $$(".toast").forEach(t => t.remove()); const R = ES_WEG_RUECK; ES_WEG_RUECK = null; if (!R) return true;
      const E = esS(); E.tage[R.tag] = R.tage; ekS().liste = R.liste; speichern(); esNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); esZumTag(R.tag, R.i); toast("Rückgängig gemacht."); return true; }
    case "es-zi": { const i = Number(d.i); ES_ZI = ES_ZI === i ? -1 : i; esNeuZeichnen(); return true; }
    case "es-kcal": { const E = esS(); E.kcal = !E.kcal; speichern(); haptik("auswahl"); esNeuZeichnen(); sag(E.kcal ? "Kalorien werden gezeigt." : "Kalorien ausgeblendet."); return true; }
    case "es-tausch": { if (!ES_E) return true; const g = (D.gerichte || []).find(x => x.id === d.g && !x.aus); if (g) esSetzen(ES_E.tag, ES_E.i, { n: g.name, g: g.id, z: [] }); return true; }
    case "es-hs-zu": esHuhnSuessZu(); return true;
    case "es-ordnen": {
      const ft = esFrischTausch(ES_MO, Number(d.r) || 1); if (!ft) return true;
      const E = esS(), a = E.tage[ft.von], b = E.tage[ft.zu]; ES_RUECK = { [ft.von]: a, [ft.zu]: b };
      E.tage[ft.zu] = a; if (b && b.length) E.tage[ft.von] = b; else delete E.tage[ft.von];
      speichern(); haptik("auswahl"); esNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
      toast(`${ft.kurz} jetzt ${ft.wann}${ft.anderes ? `, ${ft.anderes} ${esWannWort(ft.von)}` : ""}.`, { knopf: { act: "es-ordnen-rueck", text: "Rückgängig" } }); return true; }
    case "es-ordnen-rueck": { $$(".toast").forEach(t => t.remove()); if (!ES_RUECK) return true; const E = esS(); for (const t of Object.keys(ES_RUECK)) { if (ES_RUECK[t]) E.tage[t] = ES_RUECK[t]; else delete E.tage[t]; } ES_RUECK = null; speichern(); esNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); toast("Rückgängig gemacht."); return true; }
    case "es-liste": {
      const mo = ES_MO || esZielMontag(), n = ekAusPlan(mo); speichern(); haptik("erfolg");
      ekSheet(); render({ halteScroll: true, ohneAnim: true });
      toast(n ? `${n} ${n === 1 ? "Sache" : "Sachen"} neu auf der Einkaufsliste.` : "Die Einkaufsliste ist auf dem Stand des Plans."); return true; }
    case "ek-auf": ekSheet(); return true;
    case "ek-vs": { const q = d.g ? { g: d.g } : d.e ? { e: d.e } : null; if (q) ekVsOeffnen(q, d.tag || ""); return true; }
    case "ek-vs-hak": { const i = Number(d.i); if (!EK_VS || !(i >= 0 && i < EK_VS.an.length)) return true; EK_VS.an[i] = !EK_VS.an[i]; ekVsNeuZeichnen(); sag(`${EK_VS.zut[i]}: ${EK_VS.an[i] ? "kommt auf die Liste" : "bleibt weg"}.`); return true; }
    case "ek-vs-nein": EK_VS = null; sheetZu(); sag("Gut, nichts eingetragen."); return true;
    case "ek-vs-ja": {
      if (!EK_VS) return true; const n = EK_VS.n, q = EK_VS.q, r = ekVsEintragen(); EK_VS = null; if (!r || !(r.neu + r.dazu)) return true;
      speichern(); haptik("erfolg"); sheetZu(); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); // Plan-Blatt bleibt, wie es war (Scrollstand)
      const rt = esRundeTitel(r.ziel.wo, r.ziel.r);
      const kopf = r.neu ? `${r.neu} ${r.neu === 1 ? "Zutat" : "Zutaten"} für ${n} auf der Einkaufsliste.` : `Stand schon alles drauf. Jetzt steht „für: ${n}“ dabei.`;
      const melden = () => toast(`${kopf}\n${rt.titel}${r.neu && r.dazu ? ` · ${r.dazu} stand schon drauf` : ""}`, { erfolg: true, knopf: { act: "ek-vs-rueck", text: "Rückgängig" } });
      if (!esHuhnSuess(esIstSuess(q.g ? { g: q.g } : { e: q.e, n }), melden)) melden(); return true; }
    case "ek-vs-rueck": { $$(".toast").forEach(t => t.remove()); if (!EK_VS_RUECK) return true; ekVsRueck(); speichern(); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); toast("Rückgängig gemacht."); return true; }
    case "ek-neu": { const inp = document.getElementById("ek-neu"); const v = inp ? inp.value : ""; if (!v.trim()) { if (inp) inp.focus(); return true; }
      ekNeu(v); haptik("auswahl"); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); setTimeout(() => { const i = document.getElementById("ek-neu"); if (i && !document.querySelector(".es-hs")) i.focus({ preventScroll: true }); }, 30); return true; }
    case "ek-hak": ekHak(d.id); return true;
    case "ek-doch-gekauft": { $$(".toast").forEach(t => t.remove()); const ids = EK_FRUEH || []; EK_FRUEH = null; if (!ids.length) return true;
      ekS().liste.forEach(x => { if (ids.includes(x.id) && x.an === h) delete x.da; });
      const { r, lohnText } = ekLohnPruefen(true); EK_GLANZ = h; speichern(); haptik("erfolg"); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
      if (r) toast(`Einkauf erledigt, eingetragen als „${tat("einkauf").kurz}“.\n${S.huhn ? `Hühnchen: „${ekLohnSatz()}“` : waehle(tat("einkauf").info, r.e.id)}\n+${r.e.taler} Taler`, { rueck: r.e.id, erfolg: true });
      else toast(lohnText ? `Einkauf erledigt. ${lohnText}` : "Gut, als eingekauft vermerkt.", { erfolg: true }); return true; }
    case "ek-edit": EK_EDIT = !EK_EDIT; ekNeuZeichnen(); return true;
    case "ek-r2": { const x = ekS().liste.find(y => y.id === d.id); if (!x) return true;
      if (ekR2(x)) { delete x.r2; speichern(); ekNeuZeichnen(); sag(`${x.text}: wieder im nächsten Einkauf.`); return true; }
      const z = ekZiel2(); if (!z || !ekSchiebbar(x)) return true; EK_R2_RUECK = ekR2Schieben([x], z); speichern(); haptik("auswahl"); ekNeuZeichnen();
      if (EK_R2_RUECK[0].in) toast(`${x.text} kommt in den 2. Einkauf, dort stand es schon.`, { knopf: { act: "ek-r2-rueck", text: "Rückgängig" } }); else sag(`${x.text}: kommt in den 2. Einkauf.`); return true; }
    case "ek-r2-schwer": { const z = ekZiel2(), xs = ekOffen().filter(x => ekSchwer(x) && ekSchiebbar(x)); if (!z || !xs.length) return true;
      EK_R2_RUECK = ekR2Schieben(xs, z); speichern(); haptik("auswahl"); ekNeuZeichnen();
      const rt = esRundeTitel(z, 2); toast(`${xs.length === 1 ? xs[0].text + " wandert" : xs.length + " schwere Sachen wandern"} in den zweiten Einkauf (${rt.titel.replace(/^(2\. )?Einkauf (· )?/, "")}).\nHühnchen: „Zweimal leicht ist besser als einmal schwer.“`, { knopf: { act: "ek-r2-rueck", text: "Rückgängig" } }); return true; }
    case "ek-r2-rueck": { $$(".toast").forEach(t => t.remove()); const R = EK_R2_RUECK || []; EK_R2_RUECK = null; ekR2Zurueck(R); speichern(); ekNeuZeichnen(); toast("Rückgängig gemacht."); return true; }
    case "ek-weg": { const x = ekS().liste.find(y => y.id === d.id); if (!x) return true; ekWegraeumen([x.id]); speichern(); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
      toast(`Entfernt: ${x.text}.`, { knopf: { act: "ek-rueck", text: "Rückgängig" } }); return true; }
    case "ek-fertig": { const ids = ekSichtbar().filter(x => x.an).map(x => x.id); if (!ids.length) return true; ekWegraeumen(ids); EK_EDIT = false; speichern(); haptik("aktion"); ekNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
      toast(`${ids.length} abgehakt${ids.length === 1 ? "e Sache" : "e Sachen"} weggeräumt.`, { knopf: { act: "ek-rueck", text: "Rückgängig" } }); return true; }
    case "ek-rueck": $$(".toast").forEach(t => t.remove()); ekRueck(); return true;
    case "es-einst": {
      const E = esS(), v = Number(d.v);
      if (d.k === "an") E.an = !E.an; else if (d.k === "kcal") E.kcal = !E.kcal; else if (d.k === "wt" && [0, 1, 5, 6].includes(v)) E.wt = v; else if (d.k === "ab" && [11, 16, 18].includes(v)) E.ab = v; else if (d.k === "ek2" && [-1, 3, 4, 5].includes(v) && E.ek2 !== v) { E.ek2 = v; ekNeuEinsortieren(); }
      speichern(); haptik("auswahl"); sheetInhalt(einstellungenInhalt()); render({ halteScroll: true, ohneAnim: true }); return true; }
  }
  return false;
}

/* ---------- In die zentralen Wege einhängen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (typeof a === "string" && (a.startsWith("es-") || a.startsWith("ek-"))) { try { if (essenAktion(a, d || {}, el)) return; } catch (e) { console.warn(e); return; } }
    if (a === "tm" || a === "tf" || a === "tf-aendern") {
      const h = heute(), T = tmS();
      if (a === "tm") { const m = (D.tagesmodi || []).find(x => x.id === (d && d.m) && x.gross); if (!m) return; T[h] = m.id; alt("tf", { v: m.tf }, el, ev); }
      else { delete T[h]; alt(a, d, el, ev); }
      const k = a === "tm" ? T[h] : a === "tf" && d ? d.v : "";
      if (S.huhn && k && TM_HUHN[k] && S.huhnSagt && S.huhnSagt.tag === h) { S.huhnSagt.text = tmHuhnSatz(k); speichern(); }
      return;
    }
    return alt(a, d, el, ev);
  };
})();
document.addEventListener("keydown", ev => {
  const t = ev.target; if (ev.key !== "Enter" || !t || !t.id) return;
  if (t.id === "ek-neu") { ev.preventDefault(); aktion("ek-neu", {}, t, ev); }
  else if (t.id === "es-frei" || t.id === "es-zut") { ev.preventDefault(); aktion("es-frei", {}, t, ev); }
});

/* ---------- Einstellungen: eigener Punkt „Essensplan und Einkauf“ ---------- */
(function () {
  if (typeof einstellungenInhalt !== "function") return;
  const alt = einstellungenInhalt;
  einstellungenInhalt = function () {
    const html = alt(), E = esS();
    const zweiter = { "-1": "nur ein Einkauf", 3: "Mittwoch", 4: "Donnerstag", 5: "Freitag" };
    const inhalt = `<p class="klein" style="margin-top:0">Einmal in der Woche fragt Hühnchen nach dem Essensplan. Die Zutaten der Gerichte kommen von selbst auf die Einkaufsliste.</p>
      ${schalter(E.an, "Nach dem Essensplan fragen", `data-act="es-einst" data-k="an"`)}
      ${E.an ? `<h3 style="margin-top:14px">An welchem Tag?</h3><div class="chips">${[[5, "Freitag"], [6, "Samstag"], [0, "Sonntag"], [1, "Montag"]].map(([v, l]) => chip(E.wt === v, l, `data-act="es-einst" data-k="wt" data-v="${v}"`)).join("")}</div>
      <h3>Ab wann?</h3><div class="chips">${[[11, "ab 11 Uhr"], [16, "ab 16 Uhr"], [18, "ab 18 Uhr"]].map(([v, l]) => chip(E.ab === v, l, `data-act="es-einst" data-k="ab" data-v="${v}"`)).join("")}</div>` : ""}
      <h3 style="margin-top:14px">Zweiter Einkauf in der Woche</h3><p class="klein" style="margin:0 0 6px">Der erste ist am Montag. Gerichte danach landen auf der zweiten Liste.</p><div class="chips">${[3, 4, 5, -1].map(v => chip(E.ek2 === v, zweiter[v], `data-act="es-einst" data-k="ek2" data-v="${v}"`)).join("")}</div>
      <div style="margin-top:14px">${schalter(E.kcal, "Kalorien im Essensplan zeigen", `data-act="es-einst" data-k="kcal"`, "grob, pro Portion")}</div>`;
    const gruppe = typeof einstGruppe === "function" ? einstGruppe("essen", "topf", "Essensplan und Einkauf", E.an ? `Frage ${WOCHENTAG[E.wt]}s ab ${E.ab} Uhr` : "Ohne Frage", inhalt) : "";
    const i = html.indexOf(`<details class="einst-gruppe" data-einst-gruppe="menschen"`);
    return i >= 0 ? html.slice(0, i) + gruppe + html.slice(i) : html + gruppe;
  };
})();

/* ---------- Blindtest Runde 2 (B5): Rita sucht den Essensplan unter „Ideen“ – dort eine schlichte Zeile, Heute bleibt, wie es ist ---------- */
(function () {
  if (typeof viewIdeen !== "function") return;
  const alt = viewIdeen;
  viewIdeen = function () {
    const html = alt.apply(this, arguments);
    try {
      if (!S.onboard) return html;
      const E = esS(), mo = esZielMontag(), n = esWocheTage(mo), off = ekOffen().length;
      const unter = `${n ? `${n} ${n === 1 ? "Tag" : "Tage"} geplant` : "Woche planen"}${off ? ` · ${off} auf der Einkaufsliste` : ""}`;
      const zeile = `<section class="abschnitt es-ideen"><button class="kachel breit ort-karte es-ideen-knopf" data-act="es-auf"><span class="ort-bild es-ideen-bild" aria-hidden="true">${ic("topf")}</span><span class="ort-text"><span class="titel">Essensplan und Einkauf</span><span class="unter">${esc(unter)}</span></span>${ic("pfeil", "pfeil")}</button></section>`;
      const i = html.indexOf(`<section class="abschnitt c-raster-drinnen"`);
      return i >= 0 ? html.slice(0, i) + zeile + html.slice(i) : html + zeile;
    } catch (e) { return html; }
  };
})();
