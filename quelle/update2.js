/* ============================================================
   Update Dezember 2026: Rundgang mit Max, Stille davor, Max-Nachfrage, Hühnchen-Foto
   (BRIEF 14/15, ux-gemeinsam.md B2, Muss 2–4)
   - Tag 0 (erstes Öffnen nach dem Update, nur wer schon eingerichtet war): Max führt durch die Neuigkeiten
     (Mechanik aus rundgang.js, eigene Stationsliste). Vorher und währenddessen ist alles still: keine Tab-Zahl,
     kein Besuch, keine Neu-Karte, kein NEU-Schild, automatische Meldungen warten. Am ganzen Tag 0 kein Besuch,
     keine Neu-Karte, kein Puls an Tab-Zahlen, das NEU-Schild am Kleiderschrank kommt ab Tag 1.
   - 2. und 3. Kalendertag mit Öffnen: Max-Karte statt Hühnchens Satz (Sprachnachricht per Signal, Anrufen, „Alles gut“).
   - Frühestens Tag 5 und 2 Tage nach der letzten Max-Karte: Max ploppt auf und bittet um ein Foto vom Ton-Hühnchen. Einmalig
     („Später“ höchstens einmal noch, nach 2 Tagen).
   - Höchstens eine Figur mit Bitte am Tag: die Essensfrage am Sonntag geht vor, die Max-Karte rückt dann einen Tag weiter.
   Zustand: S.update2 = { v, rundgang: "offen"|"fertig"|"weg"|"neu", tage: [..], mk1, mk1ok, mk2, mk2ok, foto: {tag, n, spaeter, erledigt} }
   Start: main.js start() → u2Vorbereiten() (vor dem ersten render) und u2Start() (danach).
   Update 2.1 (29.11., „Max konnte es nicht lassen“): zweiter, kurzer Rundgang mit eigener Liste U3_STATIONEN.
     Merker S.update3 = { v: "2.1", rundgang: "offen"|"fertig"|"weg"|"neu", tag, ende }. Nur für Bestandsnutzerinnen, deren
     Rundgang 2.0 an einem früheren Tag fertig bzw. übersprungen wurde – nie zwei Rundgänge am selben Tag: wer 2.0 heute
     hatte (oder noch nicht), bekommt 2.1 frühestens am nächsten Öffnungstag. Neueinrichtung: "neu" (kein Rundgang).
     Stille wie bei 2.0: u2Still()/u2HeuteRuhig() gelten auch für den 2.1-Tag (zauber.js, zauber2.js, kursweg.js, tabzahl.js
     fragen nur diese beiden ab); Max-Karten (mk1/mk2) rücken an dem Tag einen Tag weiter.
   Testläufe (navigator.webdriver): alles aus, außer window.U2_AUTOSTART = true.
   Achtung: Funktionen, die start() aufruft, dürfen keine const/let dieser Datei brauchen (sie läuft vorher).
   ============================================================ */
function u2An() { try { return !navigator.webdriver || window.U2_AUTOSTART === true; } catch (e) { return true; } }
function u2S() { try { const u = S.update2; return u && typeof u === "object" && !Array.isArray(u) ? u : null; } catch (e) { return null; } }
function u2Vorbereiten() {
  if (!u2An() || (typeof LADEFEHLER !== "undefined" && LADEFEHLER)) return;
  let u = u2S();
  if (!u) u = S.update2 = { v: "2026-12", rundgang: S.onboard ? "offen" : "neu", tage: [] };
  if (!Array.isArray(u.tage)) u.tage = [];
  u.tage = u.tage.filter(t => typeof t === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t));
  if (!["offen", "fertig", "weg", "neu"].includes(u.rundgang)) u.rundgang = S.onboard ? "fertig" : "neu";
  const h = heute();
  // Rundgang kam nicht dran (z. B. Timer lief): Tag 0 rückt mit
  if (u.rundgang === "offen" && u.tage.length && u.tage[0] !== h) u.tage = [];
  if (!u.tage.includes(h) && u.tage.length < 12) u.tage.push(h);
  u3Pruefen(u, h);
  try { speichern(); } catch (e) { }
  window._u2Bereit = true;
  u2Klassen();
}
/* Update 2.1: Merker anlegen bzw. den offenen Tag mitrücken (läuft in u2Vorbereiten, also vor dem ersten Bild) */
function u3S() { try { const w = S.update3; return w && typeof w === "object" && !Array.isArray(w) ? w : null; } catch (e) { return null; } }
function u3Pruefen(u, h) {
  let w = u3S();
  if (w && !["offen", "fertig", "weg", "neu"].includes(w.rundgang)) w.rundgang = "fertig";
  if (!w) {
    if (u.rundgang === "neu" || !S.onboard) { S.update3 = { v: "2.1", rundgang: "neu" }; return; }
    if (u.rundgang !== "fertig" && u.rundgang !== "weg") return; // erst 2.0
    const ende = u.ende || u.tage[0];
    if (!ende || ende >= h) return; // 2.0 lief heute: 2.1 frühestens beim nächsten Öffnungstag
    w = S.update3 = { v: "2.1", rundgang: "offen", tag: h };
  }
  if (w.rundgang === "offen" && w.tag !== h) w.tag = h; // kam nicht dran (z. B. Timer lief): Tag rückt mit
}
/* heute ist der 2.1-Tag (auch nach dem Rundgang) */
function u3Heute() { const w = u3S(); return !!(w && w.rundgang !== "neu" && w.tag === heute()); }
/* still: vor und während des Update-Rundgangs (2.0 oder 2.1) */
function u2Still() {
  const u = u2S(); if (!u || !u2An() || window._u2Blockiert) return false;
  const w = u3S();
  if (u.rundgang === "offen" || (w && w.rundgang === "offen")) return true;
  return !!(window.RUNDGANG && RUNDGANG.aktiv && (RUNDGANG.art === "update2" || RUNDGANG.art === "update3"));
}
/* Tag 0 des Updates bzw. der 2.1-Tag (auch nach dem Rundgang): kein Besuch, keine Neu-Karte, kein Puls */
function u2HeuteRuhig() {
  const u = u2S(); if (!u || !u2An() || u.rundgang === "neu") return false;
  return u.tage[0] === heute() || u3Heute();
}
function u2Klassen() {
  try { const r = document.documentElement; r.classList.toggle("u2-still", u2Still()); r.classList.toggle("u2-tag0", u2HeuteRuhig()); } catch (e) { }
}
function u2Start() {
  if (!window._u2Bereit) return;
  try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { } // erster Aufbau lief vor den Haken unten
  // höchstens ein Rundgang je Öffnen: 2.0 geht vor, 2.1 kommt erst an einem späteren Tag (u3Pruefen)
  const welcher = () => { const u = u2S(), w = u3S(); return u && u.rundgang === "offen" ? "2.0" : u && w && w.rundgang === "offen" ? "2.1" : null; };
  if (!welcher()) return;
  if (S.timer) { window._u2Blockiert = true; u2Klassen(); return; } // läuft ein Timer, kommt der Rundgang beim nächsten Öffnen
  let n = 0;
  const versuch = () => {
    const v = welcher(); if (!v) return;
    if (window.RUNDGANG && RUNDGANG.aktiv) return;
    if ((typeof SHEETS !== "undefined" && SHEETS.length) || document.hidden) { if (++n < 20) setTimeout(versuch, 1500); else { window._u2Blockiert = true; u2Klassen(); } return; }
    if (v === "2.0") u2RundgangStarten(); else u3RundgangStarten();
  };
  setTimeout(versuch, REDUCED() ? 500 : 1300);
}
function u2RundgangStarten() {
  if (!window.RUNDGANG) { const u = u2S(); if (u && u.rundgang === "offen") { u.rundgang = "weg"; speichern(); } u2Klassen(); return; }
  RUNDGANG.start({
    stationen: U2_STATIONEN, art: "update2",
    skipText: "Die Neuigkeiten zeigt Max dir jederzeit wieder: Einstellungen, ganz oben.",
    beiStart: () => { const u = u2S(); if (u) u.gestartet = u.gestartet || heute(); u2Klassen(); },
    beiEnde: wie => u2RundgangEnde(wie)
  });
  u2Klassen();
}
function u2RundgangEnde(wie) {
  const u = u2S();
  if (u && u.rundgang === "offen") {
    u.rundgang = wie === "fertig" ? "fertig" : "weg"; u.ende = heute();
    try { tzAnsehen("lichtung"); } catch (e) { } // die Spielereien im Bild hat der Rundgang mit gezeigt
  }
  u2NachRundgang();
}
function u2NachRundgang() {
  try { speichern(); } catch (e) { }
  u2Klassen();
  setTimeout(() => { try { if (!SHEETS.length) render({ halteScroll: true, ohneAnim: true }); tabZahlen(); } catch (e) { } }, 320);
}
function u3RundgangStarten() {
  if (!window.RUNDGANG) { const w = u3S(); if (w && w.rundgang === "offen") { w.rundgang = "weg"; speichern(); } u2Klassen(); return; }
  RUNDGANG.start({
    stationen: U3_STATIONEN, art: "update3",
    skipText: "Die Neuigkeiten zeigt Max dir jederzeit wieder: Einstellungen, ganz oben.",
    beiStart: () => { const w = u3S(); if (w) w.gestartet = w.gestartet || heute(); u2Klassen(); },
    beiEnde: wie => { const w = u3S(); if (w && w.rundgang === "offen") { w.rundgang = wie === "fertig" ? "fertig" : "weg"; w.ende = heute(); } u2NachRundgang(); }
  });
  u2Klassen();
}

/* ---------- Die Stationen (Mechanik: rundgang.js) ---------- */
const U2_HUHN = () => { try { return S.huhn !== false; } catch (e) { return true; } };
const U2_MITTEN = () => { try { const g = (D.tagesmodi || []).filter(m => m.gross).map(m => `„${m.name}“`); return g.length === 2 ? `${g[0]} oder ${g[1]}` : ""; } catch (e) { return ""; } };
const U2_KELLER = () => { try { return SHEETS.find(s => s.id === "keller") || null; } catch (e) { return null; } };
const U2_STATIONEN = [
  { id: "u2-hallo", titel: "Was neu ist", tab: "heute", mitte: true, lacht: true,
    max: () => `Hallo ${(S && S.name) || "Rita"}! Ich hab ein bisschen umgebaut. Ich zeig dir kurz, wo was Neues ist. Den Rest findest du selbst.`,
    huhn: "Ich hab beim Umbau zugeguckt. Sehr anstrengend." },
  { id: "u2-morgen", titel: "Am Morgen", tab: "heute", ueberspringen: true,
    ziel: [["#main .tm-wahl .tm-gross"], [".tm-wahl", ".tm-anders"], [".tm-gewaehlt"]], alle: true, // die zwei neuen Knöpfe, frei neben der Karte
    max: "Morgens stellst du dir deinen Tag jetzt selbst zusammen: Erledigungen, Training, Laufen und Pausen, jedes mit eigenem Schalter. Die Ideen richten sich danach.",
    huhn: "Ich frag trotzdem weiter jeden Morgen. Das ist mein Job." },
  { id: "u2-essen", titel: "Einkauf und Essensplan", tab: "heute", ueberspringen: true,
    ziel: [["#einkauf-heute .es-knopf"], ["[data-act=ek-auf]", "[data-act=es-auf]"]], alle: true,
    max: "„Einkauf“ ist deine Einkaufsliste zum Abhaken, getrennt von der To-do-Liste. Im „Essensplan“ planst du die Woche, daraus wird die Liste. Sonntagabends fragt Hühnchen nach.",
    huhn: "Tragen musst du allein. Ich hab nur Flügel." },
  { id: "u2-keller", titel: "Fitnessraum", tab: "lichtung", ueberspringen: true,
    // Das eine Blatt, das sich im Rundgang öffnet: kurz auf, bei „Weiter“ wieder zu
    vor: () => new Promise(r => { try { if (!U2_KELLER() && typeof fitKellerSheet === "function") fitKellerSheet(); } catch (e) { } setTimeout(r, REDUCED() ? 80 : 420); }),
    nach: () => { try { if (aktuellesSheet() && aktuellesSheet().dataset.id === "keller") sheetZu(); else if (U2_KELLER()) alleSheetsZu(); } catch (e) { } },
    ziel: [[".sheet:not(.zu)[data-id=keller] .fit-raum"], ["[data-act=fit-auf]"]],
    frei: () => !!U2_KELLER(),
    max: "Neu im Keller: dein Fitnessraum. Tipp ruhig auf die Geräte. Einen Plan suchst du dir aus, wenn du magst.",
    huhn: "Ich bleib oben. Treppen sind nichts für Hühner." },
  { id: "u2-schrank", titel: "Kleiderschrank", tab: "lichtung", ueberspringen: true,
    ziel: [["#main [data-act=sk-schrank]"]],
    max: "Im Kleiderschrank verschwindet nichts mehr. Unter „Meine Sachen“ liegt alles, was dir gehört, und du kombinierst, wie du magst. Deine Perlen hängen wieder dran.",
    huhn: "Meine Schleife auch. Ich hab nachgeguckt." },
  { id: "u2-laeden", titel: "Ladenzeile", tab: "lichtung", ueberspringen: true,
    // umrahmt wird der Salon (seit 27.12. mit den Tattoos als Abteilung); mit dem Kramladen dazu passte das Ziel bei Schrift 3 nicht neben die Karte
    ziel: [["#main [data-act=sa-auf]"], ["#main [data-act=laden]"]], alle: true,
    max: "Gleich um die Ecke gibt’s jetzt eine Ladenzeile: neben dem Kramladen der Salon Hahnenkamm, mit Frisuren, Farben und kleinen Tattoos zum Aufkleben. Anprobieren kostet nichts.",
    huhn: "Tattoo? Ich überleg noch." },
  { id: "u2-einladen", titel: "Ich lade ein", tab: "ideen", ueberspringen: true,
    ziel: [[".ini-kachel"], ["[data-act=ini-auf]"]], bereich: el => el.closest(".ini-abschnitt") || el,
    max: "Neu für den Winter: „Ich lade ein“. Kleine Unternehmungen für zwei bis vier Leute, meist draußen, mit allem, was man dafür braucht. Das Planetarium steht auch drin.",
    huhn: "Ich komm mit. Ich brauch auch kaum Platz." },
  { id: "u2-sterne", titel: "Sternbilder", tab: "ideen", ueberspringen: true,
    ziel: [["[data-ziel=sterne-auf]"], ["[data-act=sterne-auf]"]],
    max: "Und für Sofa-Abende: Sternbilder lernen. Hier üben, draußen finden.",
    huhn: "Ich üb mit. Den Großen Wagen find ich schon." },
  { id: "u2-ende", titel: "Das war’s", tab: "heute", mitte: true, lacht: "ha",
    max: "Das war’s schon. Wenn was hakt oder dir was fehlt: Ich frag morgen noch mal kurz nach. Viel Spaß beim Stöbern!",
    huhn: () => U2_HUHN() ? "Und ich bin wie immer hier. Wo auch sonst." : null }
];

/* ---------- Die Stationen von 2.1 („Ich konnte es nicht lassen“) ---------- */
const U3_SHEET_ZU = id => { try { if (aktuellesSheet() && aktuellesSheet().dataset.id === id) sheetZu(); else if (SHEETS.some(s => s.id === id)) alleSheetsZu(); } catch (e) { } };
const U3_KURS = () => { try { return kuStand("claude").n > kuStand("chatgpt").n ? "claude" : "chatgpt"; } catch (e) { return "chatgpt"; } };
/* Ziel im gerade geöffneten Blatt nach oben holen, wenn es sonst unter Max' Karte läge (Schrift 3): das Blatt selbst scrollt, die Seite nicht */
const U3_HOCH = sel => { try {
  const e = document.querySelector(sel); if (!e || e.getBoundingClientRect().bottom < innerHeight * .45) return;
  let sc = e.parentElement; while (sc && sc !== document.body && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
  if (!sc || sc === document.body) return;
  const k = e.closest(".sheet") && e.closest(".sheet").querySelector(".sheet-kopf"), oben = k ? k.getBoundingClientRect().bottom + 8 : sc.getBoundingClientRect().top;
  sc.scrollTop += e.getBoundingClientRect().top - oben;
} catch (x) { } };
const U3_UEBUNG = () => { try { return FIT_UEB.aufstehen ? "aufstehen" : Object.keys(FIT_UEB)[0]; } catch (e) { return null; } };
const U3_STATIONEN = [
  { id: "u3-hallo", titel: "Schon wieder neu", tab: "heute", mitte: true, lacht: true,
    max: () => `Hallo ${(S && S.name) || "Rita"}! Ich weiß, ich war gerade erst da. Aber ich konnte es nicht lassen und hab noch ein paar Sachen überarbeitet. Kommst du kurz mit?`,
    huhn: "Schön, dass du da bist." },
  { id: "u3-bild", titel: "Dein Zuhause", tab: "lichtung", ueberspringen: true,
    // umrahmt wird der Knopf; das Bild mit den Schildern bleibt darüber sichtbar (beides zusammen passt nicht neben die Karte)
    ziel: [["#main [data-act=wb-hilfe]"]], bereich: el => el.closest(".bild-worte") || el,
    max: "Weißt du mal nicht, wo du hintippen kannst? Dafür gibt’s jetzt den Knopf „Was kann ich antippen?“. Im Bild gibt’s außerdem Kleinigkeiten zu entdecken, und manchmal schaut Besuch vorbei. Und manchmal passiert etwas Unerwartetes. Mehr verrat ich nicht.",
    huhn: "Schau ruhig in Ruhe hin." },
  { id: "u3-fitness", titel: "Fitnessraum", tab: "lichtung", ueberspringen: true,
    // eine Übung kurz auf: die Figur, die vormacht, ist jetzt Rita (bei „Weiter“ wieder zu)
    vor: () => new Promise(r => { try { const id = U3_UEBUNG(); if (id && typeof fitUebungSheet === "function" && !SHEETS.some(s => s.id === "fit-uebung")) fitUebungSheet(id); } catch (e) { } setTimeout(() => { U3_HOCH(".sheet:not(.zu)[data-id=fit-uebung] .fit-fig"); r(); }, REDUCED() ? 80 : 420); }),
    nach: () => U3_SHEET_ZU("fit-uebung"),
    ziel: [[".sheet:not(.zu)[data-id=fit-uebung] .fit-fig"]], frei: () => true,
    max: () => "Die Frau, die da turnt, kennst du, oder? Tipp drauf, dann macht sie’s nochmal vor." + (U2_HUHN() ? " Und Hühnchen auf dem Stepper im Fitnessraum darfst du jetzt auch antippen." : ""),
    huhn: "Tipp mich an, wenn du unten bist." },
  { id: "u3-kurse", titel: "Kurse", tab: "ideen", ueberspringen: true,
    vor: () => new Promise(r => { try { if (typeof kursSheet === "function" && !SHEETS.some(s => s.id === "kurs")) kursSheet(U3_KURS()); } catch (e) { } setTimeout(() => { U3_HOCH(".sheet:not(.zu)[data-id=kurs] .kw-weg"); r(); }, REDUCED() ? 80 : 420); }),
    nach: () => U3_SHEET_ZU("kurs"),
    ziel: [[".sheet:not(.zu)[data-id=kurs] .kw-weg"], ["#main [data-ziel=kurse-auf]"]],
    max: () => "Bei den Kursen gibt’s jetzt einen Weg mit Häkchen." + (U2_HUHN() ? " Hühnchen wartet immer an der nächsten Station." : "") + " Wo stehst du gerade?",
    huhn: "Ich warte an der nächsten Station auf dich." },
  { id: "u3-ideen", titel: "Angebote und Würfel", tab: "ideen", ueberspringen: true,
    ziel: [["#main [data-ziel=angebote]"], ["#main [data-act=angebote]"]],
    max: () => (typeof angHatFalkensee === "function" && angHatFalkensee() ? "Die Angebote reichen jetzt bis Falkensee." : "Die Angebote stehen jetzt ganz oben.") + " Und der Ideen-Würfel in der Stöberkiste ist größer geworden, man kann ihn besser lesen. Was würfelst du als Erstes?",
    huhn: "Ich bin gespannt, was du würfelst." },
  { id: "u3-telefon", titel: "Kurz plaudern", tab: "heute", ueberspringen: true,
    ziel: [["#main [data-act=tel-auf]"], ["#main [data-ziel=tel-auf]"]],
    max: "Ein paar Leute haben neue Geschichten zum Erzählen. Wer ruft wohl als Erstes an?",
    huhn: "Ich bin gespannt." },
  { id: "u3-ende", titel: "Das war’s", tab: "heute", mitte: true, lacht: "ha",
    max: "Das war’s schon. Viel Freude beim Entdecken!",
    huhn: () => U2_HUHN() ? "Bis gleich, Rita." : null }
];

/* ---------- Figuren-Platz auf Heute: Max-Nachfrage (Tag 2/3) und Hühnchen-Foto ---------- */
function u2SonntagAbend() { const j = jetzt(), s = j.getHours(); return j.getDay() === 0 && s >= 17 && s < 22; }
/* Welche Max-Karte gehört auf Heute? setzen=false: nur nachsehen (nichts merken) */
function u2Figur(setzen) {
  const u = u2S(); if (!u || !u2An() || !S.onboard || u.rundgang === "neu" || u.rundgang === "offen") return null;
  const h = heute(); if (!u.tage.length || u.tage[0] === h) return null;
  if (u3Heute()) return null; // 2.1-Tag: Max hat heute schon geredet, die Nachfrage rückt einen Tag weiter
  if (window.RUNDGANG && RUNDGANG.aktiv) return null;
  // Am selben Tag steht schon eine andere Bitte im Figuren-Platz (Essensfrage): Max wartet einen Tag
  try { if (typeof esFrageAktiv === "function" && esFrageAktiv()) return null; } catch (e) { }
  if (u.mk1 === h) return u.mk1ok === h ? null : "mk1";
  if (u.mk2 === h) return u.mk2ok === h ? null : "mk2";
  if (!u.mk1) { if (setzen) { u.mk1 = h; speichern(); } return "mk1"; }
  if (u.mk1 < h && !u.mk2) { if (setzen) { u.mk2 = h; speichern(); } return "mk2"; }
  // Hühnchen-Foto: ab Tag 5, 2 Tage nach der letzten Max-Karte, nicht Sonntagabend
  const F = u.foto && typeof u.foto === "object" ? u.foto : {};
  if (F.erledigt) return null;
  if (F.tag === h || F.tag2 === h) return F.weg === h ? null : "foto";
  if (u2SonntagAbend()) return null;
  if (!F.tag) {
    if (h < tagPlus(u.tage[0], 4) || !u.mk2 || h < tagPlus(u.mk2, 2)) return null;
    if (setzen) { u.foto = { tag: h, n: 1 }; speichern(); } return "foto";
  }
  // „Später“ (oder nicht beantwortet): höchstens einmal noch, frühestens 2 Tage danach
  const sp = F.spaeter || F.tag;
  if (!F.tag2 && h >= tagPlus(sp, 2)) { if (setzen) { u.foto = Object.assign({}, F, { tag2: h, n: 2 }); speichern(); } return "foto"; }
  return null;
}
const U2_TEXT = {
  mk1: "Na, klappt alles mit dem Umbau? Wenn was hakt oder komisch aussieht: Schick mir einfach eine Sprachnachricht über Signal. Das geht am schnellsten.",
  mk2: "Ich frag nur noch einmal, versprochen: Kommst du gut zurecht? Fehlt was, nervt was, hast du eine Idee? Ruf einfach an oder sprich mir was auf.",
  foto: "Ich hab eine Bitte: Schick mir doch ein frisches Foto vom echten Hühnchen bei dir. Ich will sehen, ob es noch so guckt wie in der App. Per Signal reicht."
};
function u2SignalLink() { return `https://signal.me/#p/+${MAX_WA}`; } // Nummer wie in wunsch.js, nicht im Klartext
function u2TelLink() { return `tel:+${MAX_WA}`; }
function u2KarteHTML(art) {
  const foto = art === "foto";
  const knoepfe = foto
    ? `<a class="knopf klein haupt u2-link" href="${u2SignalLink()}" target="_blank" rel="noopener" data-u2-link="signal">${ic("brief")} Foto per Signal</a><button class="knopf klein zweit" data-act="u2-foto" data-v="erledigt">${ic("haken")} Erledigt</button><button class="knopf klein leise" data-act="u2-foto" data-v="spaeter">Später</button>`
    : `<a class="knopf klein haupt u2-link" href="${u2SignalLink()}" target="_blank" rel="noopener" data-u2-link="signal">Sprachnachricht per Signal</a><a class="knopf klein zweit u2-link" href="${u2TelLink()}" data-u2-link="tel">Max anrufen</a><button class="knopf klein leise" data-act="u2-gut" data-v="${art}">Alles gut</button>`;
  return `<section class="abschnitt u2-platz"><div class="u2-karte${foto ? " u2-foto" : ""}" data-u2="${art}"><span class="u2-max" aria-hidden="true">${maxSVG(64)}</span><div class="sprechblase u2-blase"><span class="wer">Max</span><span class="u2-text">${esc(U2_TEXT[art] || "")}</span><span class="u2-knoepfe">${knoepfe}</span></div></div></section>`;
}
/* in den HTML-Text von viewHeute einsetzen: an die Stelle von Hühnchens Tagessatz */
function u2Einsetzen(html, karte) {
  const i = html.indexOf('data-act="huhn-tap"');
  if (i >= 0) {
    const a = html.lastIndexOf("<section", i), e = html.indexOf("</section>", i);
    if (a >= 0 && e > i) return html.slice(0, a) + karte + html.slice(e + 10);
  }
  if (S.huhn) return null; // Hühnchen fragt gerade (Morgenfrage) oder es gibt keinen Platz: heute später
  const j = html.indexOf('<section class="abschnitt" id="eintragen-heute"');
  return j >= 0 ? html.slice(0, j) + karte + html.slice(j) : null;
}
let U2_GELACHT = "";
function u2Arm() {
  const k = document.querySelector("#main .u2-karte"); if (!k) return;
  const art = k.dataset.u2, schl = art + heute();
  if (U2_GELACHT === schl) return;
  if (typeof IntersectionObserver === "undefined") return;
  const io = new IntersectionObserver(es => {
    const e = es[es.length - 1]; if (!e.isIntersecting || e.intersectionRatio < .6) return;
    io.disconnect(); if (U2_GELACHT === schl || document.hidden) return;
    U2_GELACHT = schl;
    if (REDUCED()) return;
    const m = k.querySelector(".u2-max");
    if (art === "foto" && m) { m.classList.add("plopp"); m.dataset.geploppt = "1"; setTimeout(() => m.classList.remove("plopp"), 700); }
    setTimeout(() => { try { maxLacht(m, { ha: art === "foto", dauer: 1400 }); } catch (x) { } }, art === "foto" ? 380 : 150);
  }, { threshold: [0, .6, 1] });
  io.observe(k);
}

/* Max-Karte bzw. Foto-Bitte auf Heute sichtbar? Dann warten automatische Meldungen und Besuche (Blindtest final S1) */
function u2KarteImBild() {
  const k = document.querySelector("#main .u2-karte"); if (!k) return false;
  const r = k.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight;
}
/* ---------- Kopf gestapelter Fenster (core.js sheet()): Titel nie mitten im Wort trennen ----------
   Passt der Titel zwischen „‹ Zurück“ und „Schließen“ nicht (ein Wort ist breiter als der Platz oder er bräuchte mehr
   als zwei Zeilen), steht er in einer eigenen Zeile unter den Knöpfen. Function-Deklaration: core.js ruft sie auf. */
function sheetKopfPassen(sh) {
  const k = sh && sh.querySelector(".sheet-kopf.gestapelt"), h = k && k.querySelector("h2"); if (!h) return;
  k.classList.remove("zweizeilig");
  const zeile = parseFloat(getComputedStyle(h).lineHeight) || h.getBoundingClientRect().height;
  const zuBreit = h.scrollWidth > h.clientWidth + 1, zuHoch = h.getBoundingClientRect().height > zeile * 2.2;
  let wortZuBreit = false;
  try { // längstes Wort messen (ohne weiche Trennstellen)
    const m = document.createElement("span"); m.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit";
    h.appendChild(m);
    for (const w of h.textContent.split(/\s+/)) { m.textContent = w.replace(/\u00AD/g, ""); if (m.getBoundingClientRect().width > h.clientWidth + 1) { const teile = w.split("\u00AD"); if (teile.length < 2 || teile.some(x => { m.textContent = x + "-"; return m.getBoundingClientRect().width > h.clientWidth + 1; })) { wortZuBreit = true; break; } } }
    m.remove();
  } catch (e) { }
  if (zuBreit || zuHoch || wortZuBreit) k.classList.add("zweizeilig");
}
addEventListener("resize", () => { try { (typeof SHEETS !== "undefined" ? SHEETS : []).forEach(s => sheetKopfPassen(s.sh)); } catch (e) { } });

/* ---------- Haken in die App (diese Datei kommt als letzte, start() lief schon) ---------- */
(function () {
  // Heute: Figuren-Platz
  const altHeute = viewHeute;
  viewHeute = function () {
    let html = altHeute.apply(this, arguments);
    try {
      if (html.indexOf("es-frage-platz") < 0 && u2Figur(false)) {
        const art = u2Figur(false), neu = u2Einsetzen(html, u2KarteHTML(art));
        if (neu != null) { u2Figur(true); html = neu; }
      }
    } catch (e) { }
    return html;
  };
  // „Neu für dich“: am Update-Tag aus, an Tagen mit Max-Karte ebenfalls (eine Bitte am Tag)
  const altNfd = neuFuerDichHTML;
  neuFuerDichHTML = function () { try { if (u2HeuteRuhig() || u2Figur(false)) return ""; } catch (e) { } return altNfd.apply(this, arguments); };
  // Besuche: am Update-Tag keiner (ein schon geplanter rückt auf morgen)
  const altPruef = ereignisPruefen;
  ereignisPruefen = function () { try { if (u2Still() || u2HeuteRuhig()) return; } catch (e) { } return altPruef.apply(this, arguments); };
  const altZeig = ereignisZeigen; let ER_WARTET = null;
  ereignisZeigen = function (e) {
    // Blindtest final S1: steht Max' Karte (oder die Foto-Bitte) im Bild, wartet der Besuch, bis sie weg ist (höchstens 10 Min.)
    try { if (!u2Still() && !u2HeuteRuhig() && TAB === "heute" && u2KarteImBild()) {
      if (!ER_WARTET) { ER_WARTET = e; const t0 = Date.now();
        const w = setInterval(() => { try {
          if (Date.now() - t0 > 600e3) { clearInterval(w); ER_WARTET = null; return; }
          if ((TAB === "heute" && u2KarteImBild()) || SHEETS.length || document.querySelector(".ereignis") || (window.RUNDGANG && RUNDGANG.aktiv)) return;
          clearInterval(w); const x = ER_WARTET; ER_WARTET = null; setTimeout(() => { if (!SHEETS.length && !document.querySelector(".ereignis")) ereignisZeigen(x); }, 1200);
        } catch (z) { clearInterval(w); ER_WARTET = null; } }, 1500); }
      return; } } catch (x) { }
    try { if (u2Still() || u2HeuteRuhig()) { const id = typeof e === "string" ? e : e && e.id; if (id && S.ereignisse && S.ereignisse[id] === heute()) { delete S.ereignisse[id]; speichern(); } return; } } catch (x) { }
    return altZeig.apply(this, arguments);
  };
  // Meldungen: warten, solange es still ist – und solange auf Heute die Morgenwahl offen ist (Blindtest 2: Meldung lag über den Knöpfen).
  // Was Rita gerade selbst angetippt hat, meldet sich sofort.
  const altToast = toast, WARTE = [];
  const toastWarten = () => {
    if (u2Still() || (window.RUNDGANG && RUNDGANG.aktiv)) return true;
    // ein eigener Tipp meldet sich sofort – nicht aber der Tipp, der gerade den Rundgang beendet hat (Blindtest final S5: Mütze über der Morgenwahl)
    if (Date.now() - (window._letzterTipp || 0) < 1500 && !(Date.now() - (window._rgEnde || 0) < 2500)) return false;
    return TAB === "heute" && !SHEETS.length && (!!document.querySelector("#main .tm-wahl") || u2KarteImBild());
  };
  toast = function (text, opt) {
    try { if (toastWarten()) { if (WARTE.length < 3 && !WARTE.some(w => w[0] === text)) WARTE.push([text, opt]); return; } } catch (e) { }
    // „Rückgängig“ bleibt mindestens 6 s (Blindtest 3)
    if (opt && opt.rueck && opt.dauer && opt.dauer < 6000) opt = Object.assign({}, opt, { dauer: 6000 });
    return altToast.call(this, text, opt || {});
  };
  // Verschwindet eine Meldung, landet ein Tipp kurz danach (400 ms) an ihrer Stelle nicht auf dem Knopf darunter
  let TOAST_WEG = null;
  new MutationObserver(ms => {
    for (const m of ms) for (const n of m.removedNodes) if (n.nodeType === 1 && n.classList.contains("toast") && n._u2r) TOAST_WEG = { r: n._u2r, t: performance.now() };
    // Nur echtes Verschwinden sperrt: wird die Meldung durch eine neue ersetzt (Ritas eigener Tipp woanders), bleibt der nächste Tipp gültig
    if (TOAST_WEG && document.querySelector(".toast:not(.weg)")) TOAST_WEG = null;
  }).observe(document.body, { childList: true });
  setInterval(() => { for (const t of document.querySelectorAll(".toast")) { const r = t.getBoundingClientRect(); if (r.width) t._u2r = { l: r.left, t: r.top, r: r.right, b: r.bottom }; } }, 200);
  const toastSperre = ev => {
    const w = TOAST_WEG; if (!w || performance.now() - w.t > 400 || ev.clientX == null) return;
    if (ev.clientX >= w.r.l && ev.clientX <= w.r.r && ev.clientY >= w.r.t && ev.clientY <= w.r.b && !(ev.target.closest && ev.target.closest(".toast"))) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  };
  addEventListener("click", toastSperre, true);
  setInterval(() => {
    if (!WARTE.length || document.hidden || document.querySelector(".toast") || SHEETS.length || document.querySelector(".ereignis:not(.weg)")) return;
    try { if (toastWarten()) return; } catch (e) { return; }
    const [t, o] = WARTE.shift(); altToast(t, o);
  }, 1200);
  // Aktionen
  const altAktion = aktion;
  aktion = function (a, d, el, ev) {
    const u = u2S();
    if (a === "u2-gut" && u) { const k = d.v === "mk2" ? "mk2ok" : "mk1ok"; u[k] = heute(); speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); return; }
    if (a === "u2-foto" && u) {
      const F = u.foto = Object.assign({}, u.foto);
      if (d.v === "erledigt") { F.erledigt = heute(); haptik("erfolg"); toast("Danke! Ich freu mich drauf.", { dauer: 4000 }); }
      else { F.spaeter = heute(); F.weg = heute(); haptik("auswahl"); }
      speichern(); render({ halteScroll: true, ohneAnim: true }); return;
    }
    if (a === "u2-rundgang") { u2RundgangStarten(); return; }
    if (a === "u3-rundgang") { u3RundgangStarten(); return; }
    return altAktion.apply(this, arguments);
  };
  // Einstellungen: „Neuigkeiten nochmal ansehen“ direkt unter dem großen Rundgang
  const altEinst = einstellungenInhalt;
  einstellungenInhalt = function () {
    const html = altEinst.apply(this, arguments);
    // Unterzeile mit Monat, damit die Rundgänge unterscheidbar sind (Blindtest 27.12.; 2.2 in update4.js: „· Dezember 2026“)
    const zeile = (act, titel, wann) => `<button class="rg-einst u2-einst" data-act="${act}"><span class="rg-einst-bild">${maxSVG(48)}</span><span class="rg-einst-text"><span class="titel">${titel}</span><span class="unter">Rundgang nochmal ansehen · ${wann}</span></span>${ic("pfeil", "rg-einst-pfeil")}</button>`;
    const knopf = zeile("u2-rundgang", "Neuigkeiten mit Max", "Herbst 2026") + zeile("u3-rundgang", "Noch mehr Neues mit Max", "November 2026");
    const i = html.indexOf('data-act="rundgang"'), e = i >= 0 ? html.indexOf("</button>", i) : -1;
    return e >= 0 ? html.slice(0, e + 9) + knopf + html.slice(e + 9) : knopf + html;
  };
  // nach jedem Aufbau: Klassen (still/Tag 0) und Max lacht einmal, wenn seine Karte ins Bild kommt
  const altRender = render;
  render = function () { const r = altRender.apply(this, arguments); u2Klassen(); try { u2Arm(); } catch (e) { } return r; };
  // Wieder geöffnet an einem neuen Tag (ohne Neuladen): Tag zählen und neu aufbauen
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !window._u2Bereit) return;
    const u = u2S(), vorher = u ? u.tage.length : 0, w0 = u3S(), offen0 = !!(w0 && w0.rundgang === "offen");
    try { u2Vorbereiten(); } catch (e) { }
    const v = u2S(); if (v && v.tage.length !== vorher && !SHEETS.length) try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { }
    // an einem neuen Tag wieder geöffnet (ohne Neuladen) und 2.1 ist jetzt dran: wie beim Start
    const w = u3S(); if (!offen0 && w && w.rundgang === "offen") try { window._u2Blockiert = false; u2Start(); } catch (e) { }
  });
  u2Klassen();
})();
