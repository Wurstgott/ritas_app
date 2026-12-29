/* ============================================================
   Anpassung an Ritas Nutzung (Gremium „Anpassung“, 29.12.2026) – alles lokal, nichts wird umgebaut, nur vorgeschlagen.
   1. Vorschläge zu Unentdecktem im Platz „Neu für dich“: „X oft gemacht & Y nie geöffnet → einmal Y vorschlagen“.
      Dosierung: höchstens 1 am Tag, 2 in 7 Tagen, 3 Tage Abstand (alte Entdecken-Karten zählen mit), je Kopplung höchstens
      2 Auftritte (der zweite frühestens nach 14 Tagen), entfällt nach dem Öffnen. Nie an ruhigen Tagen (C/D), Update-Tagen,
      am Einrichtungstag, an Tagen mit Post oder Brief von Max. Zweimal hintereinander „Danke, nicht jetzt“ → 3 Wochen Pause.
      Schalter in den Einstellungen (Hühnchen und Überraschungen).
   2. Kachel-Angebot: einmalige Frage, wenn etwas deutlich öfter eingetragen wird als die seltenste Kachel. „Lieber nicht“ gilt für immer.
   3. Stöberkiste: angesehene Ideen merken, Ungesehene zuerst; „Passt nicht zu mir“ (mit Rückgängig, Zurückholen im Thema);
      Ideen, die in den letzten 14 Tagen gemacht wurden, ruhen in „Jetzt vielleicht“.
   4. Wiederkehrende To-dos: beim zweiten Abhaken desselben Punkts „In etwa N Wochen wieder auf die Liste?“.
   5. „Heute entdecken“ (Ideen) bevorzugt nie geöffnete Fächer; Entdecken-Karten nicht an ruhigen Tagen.
   6. Kleinigkeiten: Süßbremse-Sätze rotieren ohne Wiederholung (anpRotation), Hühnchen-Satz zu „Ausgeruht“,
      spontane Meldungen warten, solange die Morgenwahl offen ist.
   Zustand: S.anpassung (frisch() in core.js, Reparatur in anpS()).
   Achtung Startreihenfolge: Diese Datei läuft NACH dem ersten render(). Darum hier nur Funktionen (gehoben) und Haken in IIFEs;
   keine top-level const/let/var-Werte in Funktionen, die beim ersten Aufbau laufen.
   ============================================================ */
function anpS() {
  const o = v => v && typeof v === "object" && !Array.isArray(v), TAG = /^\d{4}-\d{2}-\d{2}$/;
  let P = S.anpassung; if (!o(P)) P = S.anpassung = {};
  if (typeof P.vs !== "boolean") P.vs = true;
  for (const k of ["gez", "antwort", "kachelNein", "kachelGez", "ideeGesehen", "ideeWeg", "fach", "todoNie", "suess"]) if (!o(P[k])) P[k] = {};
  for (const k of Object.keys(P.gez)) { const l = Array.isArray(P.gez[k]) ? P.gez[k].filter(t => TAG.test(t)) : []; if (l.length) P.gez[k] = l.slice(-4); else delete P.gez[k]; }
  for (const k of Object.keys(P.kachelGez)) { const l = Array.isArray(P.kachelGez[k]) ? P.kachelGez[k].filter(t => TAG.test(t)) : []; if (l.length) P.kachelGez[k] = l.slice(-4); else delete P.kachelGez[k]; }
  if (!Array.isArray(P.todoWieder)) P.todoWieder = [];
  P.todoWieder = P.todoWieder.filter(x => o(x) && typeof x.text === "string" && x.text.trim() && TAG.test(x.ab || ""));
  if (!o(P.todoFrage) || typeof P.todoFrage.text !== "string" || !TAG.test(P.todoFrage.tag || "")) P.todoFrage = null;
  if (typeof P.pauseBis !== "string" || (P.pauseBis && !TAG.test(P.pauseBis))) P.pauseBis = "";
  if (!Number.isFinite(P.neinFolge)) P.neinFolge = 0;
  if (typeof P.rezepte !== "string") P.rezepte = "";
  return P;
}
function anpMigrieren() { try { anpS(); } catch (e) { S.anpassung = {}; anpS(); } }
function anpObj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
function anpOffen(id) { return Number(anpObj(anpObj(S.teilen).offen)[id]) > 0; }
function anpZahl(ids, tage) {
  const h = heute(), ab = tagPlus(h, -((tage || 30) - 1));
  return (S.eintraege || []).filter(e => e && ids.includes(e.t) && e.tag >= ab && e.tag <= h).length;
}
function anpTage(von, bis) { return Math.round((tagDatum(bis) - tagDatum(von)) / 864e5); }
function anpMonat() { return tagDatum(heute()).getMonth() + 1; }
function anpWinter() { return [10, 11, 12, 1, 2, 3].includes(anpMonat()); }
function anpEssensplanTage() { const t = anpObj(anpObj(S.essen).tage), ab = tagPlus(heute(), -13); return Object.keys(t).filter(k => k >= ab && k <= heute() && t[k] && Object.keys(anpObj(t[k])).length).length; }

/* ---------- Kopplungen: wenn (30 Tage) X oft, und Y nie geöffnet ---------- */
function ANP_KOPPLUNGEN() {
  return [
    { k: "uhr", grund: "Gelesen", wenn: () => anpZahl(["lesen"]) >= 6,
      da: () => typeof timerNeuSheet === "function",
      offen: () => anpOffen("timerneu") || anpOffen("timer") || Number(anpObj(anpObj(S.teilen).z).uhr) > 0 || !!S.timer,
      text: () => A("Zehn Minuten nur fürs Buch, die Kleine Uhr passt auf. Magst du sie einmal stellen?", "Zehn Minuten nur fürs Buch, die Kleine Uhr passt auf. Mögen Sie sie einmal stellen?"),
      auf: () => aktion("timer-neu", {}) },
    { k: "quiz", grund: "Post von Karin", wenn: () => typeof bvWoerter === "function" && bvWoerter(bvStufe()).length >= 3,
      da: () => typeof bvQuizStart === "function",
      offen: () => anpOffen("bv-quiz") || Number(anpObj(anpObj(S.brev).quiz).runden) > 0,
      text: () => A("Karin hat dir schon einige Wörter geschickt. Wollen wir sie einmal abfragen?", "Karin hat Ihnen schon einige Wörter geschickt. Wollen wir sie einmal abfragen?"),
      warum: () => A("Vorschlag, weil du schon einige Briefe von Karin gelesen hast.", "Vorschlag, weil Sie schon einige Briefe von Karin gelesen haben."),
      auf: () => bvQuizStart() },
    { k: "sterne", grund: "Spaziert", wenn: () => anpWinter() && anpZahl(["gehen"]) >= 8,
      da: () => typeof sterneSheet === "function",
      offen: () => anpOffen("sterne"),
      text: () => "Es wird früh dunkel über dem Forst. Welches Sternbild steht heute Abend da oben?",
      auf: () => aktion("sterne-auf", {}) },
    { k: "bingo", grund: "Spaziert", wenn: () => !anpWinter() && anpZahl(["gehen"]) >= 8,
      da: () => true,
      offen: () => anpOffen("bingo"),
      text: () => A("Hühnchen hat eine Bingo-Karte für den Forst gemalt. Nimmst du sie auf die nächste Runde mit?", "Hühnchen hat eine Bingo-Karte für den Forst gemalt. Nehmen Sie sie auf die nächste Runde mit?"),
      auf: () => aktion("bingo-auf", {}) },
    { k: "rezepte", grund: "Gekocht", wenn: () => anpZahl(["kochen"]) >= 4 || anpEssensplanTage() >= 3,
      da: () => typeof ladenSheet === "function" && (D.rezeptHefte || []).length > 0,
      offen: () => !!anpS().rezepte || S.ladenAbt === "rezepte" || (D.rezeptHefte || []).some(x => (S.gekauft || {})[x.id]),
      text: () => A("Im Kramladen steht ein Regal mit Festtagsgerichten, leicht gekocht. Magst du einmal hineinschauen?", "Im Kramladen steht ein Regal mit Festtagsgerichten, leicht gekocht. Mögen Sie einmal hineinschauen?"),
      warum: () => A("Vorschlag, weil du in letzter Zeit öfter kochst oder dein Essen planst.", "Vorschlag, weil Sie in letzter Zeit öfter kochen oder Ihr Essen planen."),
      auf: () => { anpS().rezepte = heute(); S.ladenAbt = "rezepte"; speichern(); ladenSheet(); } },
    { k: "erzaehl", grund: "Telefonieren", wenn: () => anpZahl(["telefon"]) >= 6,
      da: () => typeof lebensbuchSheet === "function" && (D.lebensbuch || []).length > 0,
      offen: () => !!anpS().fach.erzaehl || Object.values(anpObj(S.lebensbuch)).some(v => v && String(v).trim()),
      text: () => A("Wonach roch es in der Küche deiner Kindheit? Unter Ideen liegen mehr solche Erzählfragen, gut fürs nächste Telefonat.", "Wonach roch es in der Küche Ihrer Kindheit? Unter Ideen liegen mehr solche Erzählfragen, gut fürs nächste Telefonat."),
      auf: () => { anpFachGeoeffnet("erzaehl"); lebensbuchSheet(); } },
    { k: "kalender", grund: "Sport", wenn: () => anpZahl(["gymnastik", "krafttraining"]) >= 4,
      da: () => typeof fitKellerSheet === "function",
      offen: () => { const F = anpObj(S.fitness), K = anpObj(F.kal); return !!K.tag || !!anpObj(K.hinweis).tag; }, // Hühnchen hat schon gefragt (fitkalender.js): nicht doppelt
      text: () => A("Soll dein Handy-Kalender dich an die Kraftrunde erinnern? Im Fitnessraum geht das mit einem Tipp.", "Soll Ihr Handy-Kalender Sie an die Kraftrunde erinnern? Im Fitnessraum geht das mit einem Tipp."),
      warum: () => A("Vorschlag, weil du in letzter Zeit oft Sport einträgst.", "Vorschlag, weil Sie in letzter Zeit oft Sport eintragen."),
      auf: () => { fitKellerSheet(); setTimeout(() => { try { const k = document.querySelector(".sheet:not(.zu) #fk-karte"); if (k) imBlattZeigen(k); } catch (e) { } }, REDUCED() ? 120 : 520); } },
    { k: "ini", grund: "Zusammen", wenn: () => [11, 12, 1, 2].includes(anpMonat()) && anpZahl(["besuch"]) >= 3,
      da: () => typeof iniSheet === "function",
      offen: () => anpOffen("ini") || anpOffen("ini-idee"),
      text: () => "Ein Tee zu dritt an der frischen Luft? Unter Ideen steht, wie man so etwas einfädelt.",
      auf: () => iniSheet() },
    { k: "wuerfel", grund: "Kreativ", wenn: () => anpZahl(["handarbeit"]) >= 2,
      da: () => typeof i2WuerfelSheet === "function",
      offen: () => anpOffen("wuerfel") || Number(anpObj(S.ideen2).wuerfel) > 0,
      text: () => A("Drei Würfel, eine Bastelidee. Magst du einmal würfeln?", "Drei Würfel, eine Bastelidee. Mögen Sie einmal würfeln?"),
      auf: () => i2WuerfelSheet() }
  ];
}
function anpWarum(x) {
  const g = typeof x.warum === "function" ? x.warum() : A(`Vorschlag, weil du in letzter Zeit oft „${x.grund}“ einträgst.`, `Vorschlag, weil Sie in letzter Zeit oft „${x.grund}“ eintragen.`);
  return g + " " + A("Abschalten kannst du das in den Einstellungen.", "Abschalten können Sie das in den Einstellungen.");
}

/* ---------- Dosierung ---------- */
/* Heute überhaupt ein Vorschlag erlaubt? (Tagesregeln, ohne Abstand) */
function anpTagFrei() {
  try {
    const P = anpS(), h = heute();
    if (!S.onboard || !P.vs || h === S.start) return false;
    if (P.pauseBis && h < P.pauseBis) return false;
    const tf = (S.tf || {})[h]; if (tf === "C" || tf === "D") return false;
    if (typeof u2HeuteRuhig === "function" && u2HeuteRuhig()) return false;
    if (typeof u4Heute === "function" && u4Heute()) return false;
    if (window.RUNDGANG && RUNDGANG.aktiv) return false;
    if (typeof maxPost === "function" && maxPost()) return false; // Tag mit Post von Max (auch schon gelesen)
    if (S.extraPost && S.extraPost.tag === h) return false;
    if (typeof mbStill === "function" && mbStill()) return false;
    if (typeof mbHeutePost === "function" && mbHeutePost()) return false;
    return true;
  } catch (e) { return false; }
}
/* alle Tage, an denen ein Vorschlag oder eine Entdecken-Karte stand */
function anpVorschlagTage() {
  const P = anpS(), t = [];
  for (const k in P.gez) t.push(...P.gez[k]);
  for (const k in P.kachelGez) t.push(...P.kachelGez[k]);
  try { t.push(...Object.values(anpObj(anpObj(S.entdecken).gezeigt))); } catch (e) { }
  return [...new Set(t.filter(x => typeof x === "string"))].sort();
}
/* Abstand: 3 Tage seit dem letzten, höchstens 2 in 7 Tagen (heute nicht mitgezählt) */
function anpAbstandOk() {
  const h = heute(), tage = anpVorschlagTage().filter(t => t < h);
  const letzt = tage[tage.length - 1];
  if (letzt && anpTage(letzt, h) < 3) return false;
  return tage.filter(t => t >= tagPlus(h, -6)).length < 2;
}
function anpHeuteGezeigt() { const P = anpS(), h = heute(); for (const k in P.gez) if (P.gez[k].includes(h)) return "anp:" + k; for (const k in P.kachelGez) if (P.kachelGez[k].includes(h)) return "anpk:" + k; return ""; }
function anpKopplungFrei(x) {
  const P = anpS(), h = heute(), g = P.gez[x.k] || [], a = P.antwort[x.k] || "";
  if (a === "zeig" || a === "weg") return false;
  if (!x.da() || x.offen()) return false;
  if (g.length >= 2) return false;
  if (g.length === 1 && anpTage(g[0], h) < 14) return false;
  return !!x.wenn();
}
/* Der Vorschlag von heute (oder null) */
function anpVorschlag() {
  if (!anpTagFrei()) return null;
  const P = anpS(), h = heute(), heuteId = anpHeuteGezeigt(), K = ANP_KOPPLUNGEN();
  if (heuteId) {
    if (!heuteId.startsWith("anp:")) return null;
    const x = K.find(y => "anp:" + y.k === heuteId);
    const a = P.antwort[x && x.k] || "";
    return x && !x.offen() && !a.endsWith(h) && a !== "zeig" ? x : null;
  }
  if (!anpAbstandOk()) return null;
  return K.find(anpKopplungFrei) || null;
}
function anpVorschlagHTML(x) {
  const huhn = S.huhn ? `<span class="nfd-huhn" aria-hidden="true">${huhnSVG({ gr: 40, kopf: true })}</span>` : "";
  return `<div class="hinweis nfd-sammlung anp-vorschlag" role="note" data-anp="${x.k}">${huhn}<p style="margin:0">${esc(x.text())}</p>
    <div class="anp-unten"><div class="zeile zwischen anp-knoepfe"><button class="knopf klein zweit" data-act="anp-zeig" data-k="${x.k}">Zeig mal</button><button class="knopf klein leise" data-act="anp-weg" data-k="${x.k}">Danke, nicht jetzt</button></div>
    <button class="link-knopf anp-warum" data-act="anp-warum" data-k="${x.k}" aria-expanded="false" aria-controls="anp-warum-${x.k}">Warum?</button>
    <p class="klein anp-warum-text" id="anp-warum-${x.k}" hidden>${esc(anpWarum(x))}</p></div></div>`;
}

/* ---------- Kachel-Angebot ---------- */
function anpKachelWahl() { return ["gehen", "lesen", "telefon", "tagebuch", "handarbeit", "tanzstunde", "hoerbuch", "besuch", "ruhe", "gymnastik", "brief", "musik", "flaschen", "krafttraining", "kochen", "raetsel", "einkauf", ...(S.eigeneT || []).filter(x => x && !x.weg).map(x => x.id)].filter(id => (D.taetigkeiten || []).some(t => t.id === id) || (S.eigeneT || []).some(x => x && x.id === id)); }
function anpKachelKandidat() {
  const P = anpS(), k = (S.schnell || []).slice(0, 4); if (k.length < 4) return null;
  const z = id => anpZahl([id]);
  const selten = k.map((id, i) => ({ id, i, n: z(id) })).sort((a, b) => a.n - b.n)[0];
  const besser = anpKachelWahl().filter(id => !k.includes(id) && !P.kachelNein[id]).map(id => ({ id, n: z(id) }))
    .filter(x => x.n >= 6 && x.n >= 2 * selten.n + 3).sort((a, b) => b.n - a.n)[0];
  if (!besser) return null;
  const g = P.kachelGez[besser.id] || [];
  if (g.length >= 2 || (g.length === 1 && anpTage(g[0], heute()) < 14)) return null;
  return { id: besser.id, statt: selten.id, i: selten.i };
}
function anpKachel() {
  if (!anpTagFrei()) return null;
  const P = anpS(), h = heute(), heuteId = anpHeuteGezeigt();
  if (heuteId) {
    if (!heuteId.startsWith("anpk:")) return null;
    const id = heuteId.slice(5); if (P.kachelNein[id] || (S.schnell || []).includes(id)) return null;
    const k = (S.schnell || []).slice(0, 4), selten = k.map((x, i) => ({ x, i, n: anpZahl([x]) })).sort((a, b) => a.n - b.n)[0];
    return selten ? { id, statt: selten.x, i: selten.i } : null;
  }
  if (!anpAbstandOk()) return null;
  return anpKachelKandidat();
}
function anpKachelName(id) { try { return tat(id).kurz || tat(id).name; } catch (e) { return id; } }
function anpKachelHTML(x) {
  const n = anpKachelName(x.id), s = anpKachelName(x.statt);
  const huhn = S.huhn ? `<span class="nfd-huhn" aria-hidden="true">${huhnSVG({ gr: 40, kopf: true })}</span>` : "";
  return `<div class="hinweis nfd-sammlung anp-vorschlag anp-kachel" role="note">${huhn}<p style="margin:0">${esc(A(`Soll „${n}“ eine eigene Kachel auf „Heute“ bekommen? Dann geht das Eintragen mit einem Tipp.`, `Soll „${n}“ eine eigene Kachel auf „Heute“ bekommen? Dann geht das Eintragen mit einem Tipp.`))}</p>

    <div class="anp-unten"><div class="stapel anp-knoepfe"><button class="knopf klein zweit" data-act="anp-kachel-ja" data-id="${esc(x.id)}" data-i="${x.i}">Ja, statt „${esc(s)}“</button><button class="knopf klein leise" data-act="anp-kachel-nein" data-id="${esc(x.id)}">Lieber nicht</button></div>
    <button class="link-knopf anp-warum" data-act="anp-warum" data-k="kachel" aria-expanded="false" aria-controls="anp-warum-kachel">Warum?</button>
    <p class="klein anp-warum-text" id="anp-warum-kachel" hidden>${esc(A(`Weil du „${n}“ in letzter Zeit öfter einträgst als „${s}“. Die anderen Kacheln bleiben, wo sie sind.`, `Weil Sie „${n}“ in letzter Zeit öfter eintragen als „${s}“. Die anderen Kacheln bleiben, wo sie sind.`))}</p></div></div>`;
}

/* ---------- Fächer unter „Ideen“: geöffnet? (Zähler aus teilen.js, dazu eigene Merker ab jetzt) ---------- */
function ANP_FACH_BLATT() { return { buch: ["lesen"], tagebuch: ["tagebuch"], post: ["brevvan", "bv-brief"], tv: ["tv"], winter: ["winter"], kurse: ["kurse", "kurs"], sterne: ["sterne"], spiel: ["spiel"], timer: ["timerneu", "timer"], bingo: ["bingo"], ausflug: ["ausflug"], angebote: ["angebote"], basteln: [] }; }
function ANP_ZIEL_FACH() { return { lesebegleiter: "buch", "tagebuch-auf": "tagebuch", "bv-auf": "post", "tv-auf": "tv", "wi-auf": "winter", wissen: "wissen", "kurse-auf": "kurse", "sterne-auf": "sterne", lebensbuch: "erzaehl", missionen: "vorhaben", spiel: "spiel", "timer-neu": "timer", "bingo-auf": "bingo", ausflug: "ausflug", angebote: "angebote", praktisch: "praktisch" }; }
function anpFachGeoeffnet(id) { try { if (!id) return; const P = anpS(); P.fach[id] = heute(); } catch (e) { } }
function anpFachOffen(id) { const P = anpS(); return !!P.fach[id] || (ANP_FACH_BLATT()[id] || []).some(anpOffen); }
/* „Heute entdecken“ (views.js viewIdeen): nie geöffnete Fächer zuerst, nach Datum rotierend; der Vorschlag von heute geht vor */
function anpEntdeckenTop(wahl) {
  try {
    if (!Array.isArray(wahl) || !wahl.length) return null;
    const vs = anpHeuteGezeigt(), fachVon = { sterne: "sterne", bingo: "bingo", erzaehl: "erzaehl", uhr: "timer" };
    if (vs.startsWith("anp:")) { const f = wahl.find(x => x.id === fachVon[vs.slice(4)]); if (f && !anpFachOffen(f.id)) return Object.assign({}, f, { marke: "Hier warst du noch nicht" }); }
    const neu = wahl.filter(x => !anpFachOffen(x.id) && !["angebote", "post", "tagebuch"].includes(x.id)); // Gewohntes hat seinen festen Platz
    if (!neu.length) return null;
    const f = neu[cTag() % neu.length];
    return Object.assign({}, f, { marke: A("Hier warst du noch nicht", "Hier waren Sie noch nicht") });
  } catch (e) { return null; }
}

/* ---------- Stöberkiste ---------- */
function anpIdeeGesehen(id) { try { const P = anpS(); if (!P.ideeGesehen[id]) { P.ideeGesehen[id] = heute(); speichern(); } } catch (e) { } }
function anpIdeeIstGesehen(id) { const P = anpS(), I = anpObj(S.ideen2); return !!P.ideeGesehen[id] || !!anpObj(I.gemacht)[id] || !!anpObj(I.art)[id]; }
function anpIdeeWeg(id) { return !!anpS().ideeWeg[id]; }
/* in den letzten 14 Tagen gemacht (Gemacht-Knopf, „in der Art“, oder ein Eintrag mit ihrem Titel) */
function anpIdeeKuerzlich(v) {
  const h = heute(), ab = tagPlus(h, -13), I = anpObj(S.ideen2);
  const g = anpObj(I.gemacht)[v.id]; if (g && g >= ab) return true;
  if ((anpObj(I.art)[v.id] || []).some(x => x && x.tag >= ab)) return true;
  return (S.eintraege || []).some(e => e && e.tag >= ab && (e.idee === v.id || (v.titel && e.notiz === v.titel)));
}
function anpIdeeWegKnopf(v) {
  if (!v || !v.id) return "";
  return anpIdeeWeg(v.id) ? `<button class="knopf leise voll anp-idee-weg" data-act="anp-idee-zurueck" data-id="${esc(v.id)}">Doch wieder vorschlagen</button>`
    : `<button class="knopf leise voll anp-idee-weg" data-act="anp-idee-weg" data-id="${esc(v.id)}">Passt nicht zu mir</button>`;
}
/* Themen-Blatt: Ungesehene zuerst, Weggelegtes unten zum Zurückholen */
function anpThemaListe(arr) {
  const zeile = v => zeileBtn(katIcon(v.kat, v), v.titel, ideeKurz(v), `data-act="idee" data-id="${v.id}"`, "k-geist");
  const da = arr.filter(v => !anpIdeeWeg(v.id)), weg = arr.filter(v => anpIdeeWeg(v.id));
  const neu = da.filter(v => !anpIdeeIstGesehen(v.id)), alt = da.filter(v => anpIdeeIstGesehen(v.id));
  let h = "";
  if (neu.length && alt.length) h += `<h3 class="anp-thema-h">Noch nicht angesehen <span class="anp-zahl">${neu.length}</span></h3><div class="liste kurz-liste">${neu.map(zeile).join("")}</div><h3 class="anp-thema-h">Schon angesehen</h3><div class="liste kurz-liste">${alt.map(zeile).join("")}</div>`;
  else h += `<div class="liste kurz-liste">${da.map(zeile).join("")}</div>`;
  if (weg.length) h += `<details class="anp-weggelegt"><summary>Weggelegt <span class="anp-zahl">${weg.length}</span></summary><div class="liste kurz-liste">${weg.map(zeile).join("")}</div></details>`;
  return h;
}
function anpThemaNeu(kat) { try { const arr = ideenPool().filter(v => themaVon(v.kat) === kat && !anpIdeeWeg(v.id)), n = arr.filter(v => !anpIdeeIstGesehen(v.id)).length; return n && n < arr.length ? n : 0; } catch (e) { return 0; } }

/* ---------- Wiederkehrende To-dos ---------- */
function anpTodoKey(t) { return String(t || "").toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim().slice(0, 60); }
function anpTodoNachHaken(x) {
  try {
    const P = anpS(), key = anpTodoKey(x.text); if (!key || P.todoNie[key]) return;
    if (P.todoWieder.some(w => anpTodoKey(w.text) === key)) return;
    const tage = (S.eintraege || []).filter(e => e && e.t === "abgehakt" && anpTodoKey(e.notiz) === key).map(e => e.tag).sort();
    if (tage.length < 2) return;
    const a = tage[tage.length - 2], b = tage[tage.length - 1], abst = anpTage(a, b);
    const wochen = Math.max(1, Math.min(8, Math.round((abst || 28) / 7)));
    P.todoFrage = { text: x.text.trim(), tag: heute(), wochen, sitz: anpSitzung() };
    speichern();
  } catch (e) { }
}
function anpWochenText(n) { return n === 1 ? "einer Woche" : n + " Wochen"; }
/* Blindtest 3 (29.12.): Die Frage gilt nur, solange die App offen ist – nach Neuladen oder am nächsten Tag ist sie still weg */
function anpSitzung() { if (!window._anpSitz) window._anpSitz = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); return window._anpSitz; }
function anpTodoFrageHTML() {
  const P = anpS(), f = P.todoFrage; if (!f) return "";
  if (f.tag !== heute() || f.sitz !== anpSitzung()) { P.todoFrage = null; speichern(); return ""; }
  return `<div class="bogen mulde anp-todo" role="note"><p style="margin:0">„${esc(f.text)}“: In etwa ${anpWochenText(f.wochen)} wieder auf die Liste?</p><div class="zeile anp-knoepfe"><button class="knopf klein zweit" data-act="anp-todo-ja">Ja</button><button class="knopf klein leise" data-act="anp-todo-nein">Nein</button></div></div>`;
}
/* fällige Punkte still wieder auf die Liste (ohne Benachrichtigung, ohne „überfällig“) */
function anpTodoFaellig() {
  try {
    const P = anpS(), h = heute(); let neu = false;
    P.todoWieder = P.todoWieder.filter(w => {
      if (w.ab > h) return true;
      const key = anpTodoKey(w.text);
      if (!(S.liste || []).some(y => y && !y.erledigt && anpTodoKey(y.text) === key)) { S.liste = S.liste || []; S.liste.push({ id: "l" + Date.now().toString(36) + Math.floor(Math.random() * 99), text: w.text, neu: h, wieder: true }); neu = true; }
      if (w.immer) { w.ab = tagPlus(h, w.tage || 28); return true; }
      return false;
    });
    if (neu) speichern();
  } catch (e) { }
}

/* ---------- Süßbremse & Co.: Sätze rotieren ohne Wiederholung, bis alle einmal dran waren ---------- */
function anpRotation(name, liste, jedesMal) {
  try {
    const V = Array.isArray(liste) ? liste : []; if (!V.length) return "";
    const P = anpS(), h = heute(), R = anpObj(P.suess[name]);
    if (!jedesMal && R.tag === h && Number.isInteger(R.i) && V[R.i] != null) return V[R.i]; // am selben Tag derselbe Satz
    let dran = Array.isArray(R.dran) ? R.dran.filter(i => Number.isInteger(i) && i < V.length) : [];
    let frei = V.map((_, i) => i).filter(i => !dran.includes(i));
    if (!frei.length) { dran = []; frei = V.map((_, i) => i).filter(i => i !== R.i || V.length === 1); } // Runde vorbei: von vorn, nicht mit dem letzten Satz
    const i = frei[hash32(name + S.seed + h + dran.length) % frei.length];
    P.suess[name] = { tag: h, i, dran: dran.concat(i) };
    return V[i];
  } catch (e) { return (liste && liste[0]) || ""; }
}

/* ---------- Haken ---------- */
(function () { try { anpS(); } catch (e) { } })();
/* Hühnchen zu „Ausgeruht“ (statt „Erledigt ist erledigt“ der Quelle) */
(function () {
  if (typeof D !== "object" || !D) return;
  D.huehnchenReaktionen = D.huehnchenReaktionen || {};
  D.huehnchenReaktionen.ausgeruht = ["Füße hoch war eine gute Idee. Ich mach’s dir nach.", "Kraft getankt? Ich hab das Kissen schon aufgeschüttelt.", "Ausgeruht zählt hier genauso. Ich hab solange leise gemacht.", "Ich hab mich gleich mit hingelegt. Hast du gut geruht?"];
})();
/* „Neu für dich“: Vorschlag oder Kachel-Angebot als Kandidat (Rang 3.5 wie die Entdecken-Karten) */
(function () {
  if (typeof neuFuerDichKandidaten !== "function" || typeof nfdPrio !== "function") return;
  const altK = neuFuerDichKandidaten, altP = nfdPrio;
  nfdPrio = function (id) { const s = String(id); return s.startsWith("anpk:") ? 3.45 : s.startsWith("anp:") ? 3.5 : altP(id); };
  neuFuerDichKandidaten = function (tf) {
    const k = altK.apply(this, arguments);
    try {
      if (!k.some(x => String(x.id).startsWith("ent:"))) { // nie zwei Entdeckungen am selben Tag
        const kk = anpKachel();
        if (kk) k.push({ id: "anpk:" + kk.id, html: anpKachelHTML(kk) });
        else { const x = anpVorschlag(); if (x) k.push({ id: "anp:" + x.k, html: anpVorschlagHTML(x) }); }
        k.sort((a, b) => nfdPrio(a.id) - nfdPrio(b.id));
      }
    } catch (e) { console.warn(e); }
    return k;
  };
  const altH = neuFuerDichHTML;
  neuFuerDichHTML = function () {
    const html = altH.apply(this, arguments);
    try {
      const n = S.neuFuer, h = heute(), P = anpS();
      if (html && n && n.tag === h && typeof n.id === "string") {
        const log = (o, k) => { const l = o[k] || (o[k] = []); if (!l.includes(h)) { l.push(h); setTimeout(() => { try { speichern(); } catch (e) { } }, 0); } };
        if (n.id.startsWith("anp:")) log(P.gez, n.id.slice(4));
        else if (n.id.startsWith("anpk:")) log(P.kachelGez, n.id.slice(5));
      }
    } catch (e) { }
    return html;
  };
})();
/* Entdecken-Karten (views.js) nicht an ruhigen Tagen */
(function () {
  if (typeof entdeckenKarte !== "function") return;
  const alt = entdeckenKarte;
  entdeckenKarte = function () { try { const tf = (S.tf || {})[heute()]; if (tf === "C" || tf === "D") return null; } catch (e) { } return alt.apply(this, arguments); };
})();
/* „Jetzt vielleicht“ und „Ablenkung?“: kürzlich Gemachtes und Weggelegtes ruhen (reicht es nicht, füllt der Rest auf) */
(function () {
  if (typeof vorschlaege !== "function") return;
  const alt = vorschlaege;
  vorschlaege = function (tf, n, key) {
    const r = alt(tf, (n || 3) + 40, key);
    try {
      const gut = r.filter(v => !anpIdeeWeg(v.id) && !anpIdeeKuerzlich(v));
      const kats = new Set(), out = [];
      for (const v of gut) { if (out.length >= n) break; if (!kats.has(v.kat)) { out.push(v); kats.add(v.kat); } }
      for (const v of gut) { if (out.length >= n) break; if (!out.includes(v)) out.push(v); }
      for (const v of r) { if (out.length >= n) break; if (!out.includes(v) && !anpIdeeWeg(v.id)) out.push(v); }
      return out.slice(0, n);
    } catch (e) { return r.slice(0, n); }
  };
})();
/* Heute: fällige wiederkehrende Punkte vor dem Aufbau auf die Liste */
(function () {
  if (typeof viewHeute !== "function") return;
  const alt = viewHeute;
  viewHeute = function () { anpTodoFaellig(); return alt.apply(this, arguments); };
})();
/* To-do-Liste: die Frage nach dem zweiten Abhaken steht direkt unter der Liste */
(function () {
  if (typeof listeHTML !== "function") return;
  const alt = listeHTML;
  listeHTML = function () {
    const h = alt.apply(this, arguments);
    try { const f = anpTodoFrageHTML(); if (!f) return h; const i = h.lastIndexOf("</section>"); return i >= 0 ? h.slice(0, i) + f + h.slice(i) : h + f; } catch (e) { return h; }
  };
})();
/* Einstellungen: Schalter „Vorschläge, was es noch gibt“ unter „Hühnchen und Überraschungen“ */
function anpVsSchalter() { return schalter(anpS().vs, "Vorschläge, was es noch gibt", `data-act="anp-vs-um"`, A("Ab und zu ein Tipp unter „Neu für dich“, höchstens einer am Tag", "Ab und zu ein Tipp unter „Neu für dich“, höchstens einer am Tag")); }
(function () {
  if (typeof einstellungenInhalt !== "function") return;
  const alt = einstellungenInhalt;
  einstellungenInhalt = function () {
    const h = alt.apply(this, arguments);
    try {
      const g = h.indexOf('data-einst-gruppe="huhn"'); if (g < 0) return h;
      const e = h.indexOf("</div></details>", g); if (e < 0) return h;
      return h.slice(0, e) + anpVsSchalter() + h.slice(e);
    } catch (x) { return h; }
  };
})();
/* Spontane Meldungen mit Knopf (z. B. ein Geschenk) warten, solange die Morgenwahl offen ist –
   sie verdeckten sonst die Schalter (Blindtest 29.12.). Antworten auf Ritas eigenen Tipp kommen sofort. */
(function () {
  if (typeof toast !== "function") return;
  const alt = toast;
  let letzterTipp = 0, wartend = null, iv = 0;
  document.addEventListener("pointerdown", () => { letzterTipp = Date.now(); }, true);
  document.addEventListener("keydown", () => { letzterTipp = Date.now(); }, true);
  const frei = () => !document.getElementById("mw-wahl") || document.hidden === true;
  toast = function (text, opt) {
    try {
      const o = opt || {};
      if (o.knopf && !o.rueck && Date.now() - letzterTipp > 2500 && !frei()) {
        wartend = [text, opt]; clearInterval(iv);
        iv = setInterval(() => { if (!frei() || document.hidden) return; clearInterval(iv); const w = wartend; wartend = null; if (w) setTimeout(() => { try { alt.apply(window, w); } catch (e) { } }, 1600); }, 1000);
        setTimeout(() => clearInterval(iv), 30 * 60000);
        return;
      }
    } catch (e) { }
    return alt.apply(this, arguments);
  };
})();
/* Ideen-Blatt: gesehen merken (Stöberkiste); Fächer: geöffnet merken */
(function () {
  if (typeof ideeSheet !== "function") return;
  const alt = ideeSheet;
  ideeSheet = function (id) { const r = alt.apply(this, arguments); anpIdeeGesehen(id); return r; };
})();
/* Kramladen: Regal „Besondere Rezepte“ angesehen? */
(function () {
  if (typeof skAbtZeigen !== "function") return;
  const alt = skAbtZeigen;
  skAbtZeigen = function (v) { try { if (v === "rezepte") { anpS().rezepte = heute(); } } catch (e) { } return alt.apply(this, arguments); };
})();
/* Aktionen */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    d = d || {};
    if (a === "fenster" && d.ziel) { const f = ANP_ZIEL_FACH()[d.ziel]; if (f) anpFachGeoeffnet(f); }
    if (a === "lebensbuch") anpFachGeoeffnet("erzaehl");
    if (a === "idee-thema" && d.v === "Kreativ") anpFachGeoeffnet("basteln");
    if (a === "anp-warum") {
      const id = "anp-warum-" + (d.k || ""), p = document.getElementById(id); if (!p) return;
      p.hidden = !p.hidden; if (el) el.setAttribute("aria-expanded", String(!p.hidden)); haptik("auswahl"); return;
    }
    if (a === "anp-zeig") {
      const x = ANP_KOPPLUNGEN().find(y => y.k === d.k); if (!x) return;
      const P = anpS(); P.antwort[x.k] = "zeig"; P.neinFolge = 0; speichern(); haptik("auswahl");
      render({ halteScroll: true, ohneAnim: true });
      const los = () => { try { x.auf(); } catch (e) { console.warn(e); } };
      if (SHEETS.length) { alleSheetsZu(); setTimeout(los, 260); } else los();
      return;
    }
    if (a === "anp-weg") {
      const P = anpS(), h = heute(); P.antwort[d.k] = "spaeter:" + h; P.neinFolge = (P.neinFolge || 0) + 1;
      if (P.neinFolge >= 2) { P.pauseBis = tagPlus(h, 21); P.neinFolge = 0; }
      speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); return;
    }
    if (a === "anp-kachel-ja") {
      const i = Number(d.i), id = d.id; if (!(i >= 0 && i < 4) || !id) return;
      const vorher = S.schnell[i]; S.schnell[i] = id; S.schnellGeaendert = true; window._anpKachelAlt = { i, id: vorher };
      anpS().kachelNein[id] = "ja"; speichern(); haptik("erfolg"); render({ halteScroll: true, ohneAnim: true });
      toast(A(`„${anpKachelName(id)}“ steht jetzt unter „Eintragen“, statt „${anpKachelName(vorher)}“.`, `„${anpKachelName(id)}“ steht jetzt unter „Eintragen“, statt „${anpKachelName(vorher)}“.`), { knopf: { act: "anp-kachel-zurueck", text: "Rückgängig" }, dauer: 9000 });
      return;
    }
    if (a === "anp-kachel-zurueck") { const w = window._anpKachelAlt; if (w) { const id = S.schnell[w.i]; S.schnell[w.i] = w.id; anpS().kachelNein[id] = "nein"; speichern(); window._anpKachelAlt = null; } $$(".toast").forEach(t => t.remove()); render({ halteScroll: true, ohneAnim: true }); return; }
    if (a === "anp-kachel-nein") { if (d.id) { anpS().kachelNein[d.id] = "nein"; speichern(); } haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); return; }
    if (a === "anp-vs-um") {
      const P = anpS(); P.vs = !P.vs; if (P.vs) { P.pauseBis = ""; P.neinFolge = 0; } speichern(); haptik("auswahl");
      const z = el && el.closest(".schalter-zeile"); if (z) z.outerHTML = anpVsSchalter(); armHaptics();
      if (TAB === "heute") render({ halteScroll: true, ohneAnim: true });
      return;
    }
    if (a === "anp-idee-weg" || a === "anp-idee-zurueck") {
      const id = d.id; if (!id) return; const P = anpS();
      if (a === "anp-idee-weg") P.ideeWeg[id] = heute(); else delete P.ideeWeg[id];
      speichern(); haptik("auswahl");
      const thema = SHEETS.some(s => s && s.id === "thema");
      alleSheetsZu(); render({ halteScroll: true, ohneAnim: true });
      if (a === "anp-idee-weg") { window._anpIdeeWeg = id; toast(A("Weggelegt. Im Thema ganz unten kannst du sie zurückholen.", "Weggelegt. Im Thema ganz unten können Sie sie zurückholen."), { knopf: { act: "anp-idee-rueck", text: "Rückgängig" }, dauer: 8000 }); }
      else toast("Liegt wieder bei den anderen Ideen.", { dauer: 3500 });
      return;
    }
    if (a === "anp-idee-rueck") { const id = window._anpIdeeWeg; if (id) { delete anpS().ideeWeg[id]; speichern(); window._anpIdeeWeg = ""; } $$(".toast").forEach(t => t.remove()); render({ halteScroll: true, ohneAnim: true }); haptik("auswahl"); return; }
    if (a === "anp-todo-ja" || a === "anp-todo-nein") {
      const P = anpS(), f = P.todoFrage; if (!f) return;
      if (a === "anp-todo-ja") { P.todoWieder.push({ text: f.text, ab: tagPlus(heute(), f.wochen * 7), tage: f.wochen * 7 }); toast(`Kommt in etwa ${anpWochenText(f.wochen)} wieder auf die Liste.`, { dauer: 4000 }); }
      else P.todoNie[anpTodoKey(f.text)] = heute();
      P.todoFrage = null; speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); return;
    }
    const r = alt(a, d, el, ev);
    if (a === "liste-hak") { try { const x = (S.liste || []).find(y => y.id === d.id); if (x && x.erledigt === heute()) { anpTodoNachHaken(x); if (anpS().todoFrage) setTimeout(() => { try { if (!SHEETS.length) render({ halteScroll: true, ohneAnim: true }); } catch (e) { } }, 30); } } catch (e) { } }
    return r;
  };
})();
/* Der erste Aufbau lief vor dieser Datei: fällige To-dos jetzt eintragen und „Heute“ einmal still neu zeichnen */
(function () {
  if (typeof LADEFEHLER !== "undefined" && LADEFEHLER) return; // Notfall-Ansicht (Speicherstand unlesbar/Migration klemmt) bleibt stehen
  try { anpTodoFaellig(); } catch (e) { }
  setTimeout(() => { try { if (!SHEETS.length && TAB === "heute" && S.onboard) render({ halteScroll: true, ohneAnim: true }); } catch (e) { } }, 0);
})();
