/* ============================================================
   Rückschau „Dein Dezember“ (29.12., Max’ Wunsch; Gremium UX 70+ / Visual / Blindtest).
   Kein Reiter, keine Stimmungsabfrage, nichts zu pflegen: eine Monats-Rückschau auf ERREICHTES, die sich von selbst
   aus vorhandenen Daten ergibt (Einträge, Essensplan, Karins Briefe, Funde, Käufe …). Beim Anzeigen wird nichts gezählt
   oder geschrieben außer dem eigenen Merker S.rueckschau (gesehen/weg je Monat). Alles bleibt auf dem Gerät;
   teilen.js (Nutzungsübersicht) kennt das Blatt nicht (nicht in TEILEN_BLAETTER).
   Wege:  1. „Neu für dich“ auf Heute: an den ersten 7 Tagen eines Monats einmal „Dein Dezember“ (Vormonat), bis angesehen
             oder weggelegt.  2. Dauerhaft: „Meine Sammlung“ (Zuhause) › Zeile „Rückschau“ mit Monatswahl.
   Woche: bewusst nicht als eigene Ansicht (Ritas Urteil 27.12.: Wochenansicht „bringt nichts“). Im Monat zeigt nur ein
   schlichter Balken je Monatsviertel die Kilometer.
   Vergleich zum Vormonat: nur, wenn etwas MEHR wurde – nie „weniger“.
   Zustand: S.rueckschau = { gesehen: { "JJJJ-MM": "JJJJ-MM-TT" }, weg: { "JJJJ-MM": "JJJJ-MM-TT" } }
   Geladen nach views.js/rueckblick.js/fitness.js (wickelt neuFuerDichKandidaten, nfdPrio, sammlungInhalt, aktion).
   ============================================================ */
const RS = { monat: "" }; // Ansicht: gerade gezeigter Monat im Blatt
const RS_MIN = 4;          // so viele Einträge braucht ein Monat, damit eine Rückschau lohnt
const RS_BEWEGUNG = ["gymnastik", "krafttraining", "ruecken", "gleichgewicht", "dehnen", "sitztanz", "tanzstunde"];
/* Wegstrecken von Spandau aus (gerundet, über die Straße; „etwa“) – zusätzlich zum großen D.massstab */
const RS_WEGE = [
  { km: 6, t: "von dir bis in die Spandauer Altstadt" },
  { km: 12, t: "bis Falkensee und zurück" },
  { km: 16, t: "von Spandau bis zum Alexanderplatz" },
  { km: 25, t: "von Spandau bis Potsdam" },
  { km: 32, t: "bis zum Alexanderplatz und zurück" },
  { km: 50, t: "von Spandau bis Potsdam und zurück" },
  { km: 60, t: "von Spandau bis Brandenburg an der Havel" },
  { km: 120, t: "bis Brandenburg an der Havel und zurück" },
  { km: 230, t: "von Spandau bis an die Ostsee" }
];

function rsS() {
  const o = v => v && typeof v === "object" && !Array.isArray(v);
  if (!o(S.rueckschau)) S.rueckschau = {};
  const R = S.rueckschau; if (!o(R.gesehen)) R.gesehen = {}; if (!o(R.weg)) R.weg = {}; if (!o(R.zeig)) R.zeig = {};
  return R;
}
const rsMonatVon = t => String(t || "").slice(0, 7);
function rsVormonat(m) { const j = Number(m.slice(0, 4)), n = Number(m.slice(5)); return n === 1 ? `${j - 1}-12` : `${j}-${String(n - 1).padStart(2, "0")}`; }
function rsMonatName(m) { return MONAT[Number(m.slice(5)) - 1] || ""; }
function rsMonatNameJ(m) { return rsMonatName(m) + (m.slice(0, 4) !== heute().slice(0, 4) ? " " + m.slice(0, 4) : ""); }
const rsIn = (t, m) => typeof t === "string" && t.slice(0, 7) === m;
const rsTageIn = (obj, m) => { let n = 0; if (obj && typeof obj === "object") for (const k in obj) if (rsIn(obj[k], m)) n++; return n; };
const rsZahl = n => fmt(Math.round(n * 10) / 10);

/* ---------- Daten eines Monats (nur lesen) ---------- */
function rsDaten(m) {
  const E = (S.eintraege || []).filter(e => e && rsIn(e.tag, m) && e.notiz !== "App eingerichtet");
  const d = { m, n: E.length, km: 0, gehTage: new Set(), viertel: [0, 0, 0, 0], kraft: 0, keller: 0, flaschen: 0, leseMin: 0, buecher: [],
    tagebuch: new Set(), kochen: 0, gerichte: [], ausfluege: [], erstes: [], ideen: [], karin: 0, funde: 0, sterne: 0, kurse: 0, gegoennt: [], tage: new Set() };
  for (const e of E) {
    const t = tat(e.t); d.tage.add(e.tag);
    if (t.art === "km") { const k = Number(e.km) || 0; d.km += k; d.gehTage.add(e.tag); const tg = Number(e.tag.slice(8)); d.viertel[tg <= 7 ? 0 : tg <= 14 ? 1 : tg <= 21 ? 2 : 3] += k; }
    if (RS_BEWEGUNG.includes(e.t)) { d.kraft++; if (e.t === "krafttraining") d.keller++; }
    if (e.t === "flaschen") d.flaschen++;
    if (t.bild === "eiche" && e.t !== "tagebuch" && e.t !== "buchfertig") d.leseMin += Number(e.min) || 0;
    if (e.t === "buchfertig") d.buecher.push(e.titel || "ein Buch");
    if (e.t === "tagebuch") d.tagebuch.add(e.tag);
    if (e.t === "kochen") d.kochen++;
    if (e.t === "ausflug" && e.titel) d.ausfluege.push(e.titel);
    if (e.t === "erstesmal") d.erstes.push(e.notiz && String(e.notiz).trim() ? String(e.notiz).trim() : "");
    if (e.idee && e.notiz) d.ideen.push(String(e.notiz));
  }
  // Tagebuch auch über „Was war heute schön?“ (S.momente) – nur gezählt, nie gezeigt
  try { for (const k in (S.momente || {})) if (rsIn(k, m) && typeof S.momente[k] === "string" && S.momente[k].trim()) d.tagebuch.add(k); } catch (e) { }
  // Essensplan: vergangene Tage gelten in der App als „gekocht“ (essen.js „Zuletzt gekocht“)
  try {
    const T = (S.essen && S.essen.tage) || {}, h = heute(), seen = new Set();
    for (const k of Object.keys(T).sort()) if (rsIn(k, m) && k <= h) for (const g of T[k] || []) {
      const name = (g && (g.n || ((D.gerichte || []).find(x => x.id === g.g) || {}).name)) || ""; if (!name) continue;
      d.essTage = (d.essTage || 0) + 1; if (!seen.has(name)) { seen.add(name); d.gerichte.push(name); }
    }
  } catch (e) { }
  try { const B = S.brev || {}; for (const st of ["anfang", "fort"]) d.karin += rsTageIn(B[st] && B[st].gelesen, m); if (!B.anfang && S.brevGelesen) d.karin += rsTageIn(S.brevGelesen, m); } catch (e) { }
  try { d.funde = (S.fundstuecke || []).filter(x => x && rsIn(x.tag, m)).length; } catch (e) { } // wie das Fach „Fundstücke“ in der Sammlung
  try { d.sterne = rsTageIn(S.sterne && S.sterne.kennen, m); } catch (e) { }
  try { d.kurse = rsTageIn(S.kurse && S.kurse.chatgpt, m) + rsTageIn(S.kurse && S.kurse.claude, m); } catch (e) { }
  try {
    for (const id in (S.gekauft || {})) if (rsIn(S.gekauft[id], m)) { const x = (D.laden || []).find(y => y.id === id); if (x) d.gegoennt.push(x.name); }
    const B = (S.skins && S.skins.besitz) || {};
    for (const id in B) if (rsIn(B[id], m) && !(S.skins.geschenkt && S.skins.geschenkt[id])) { const x = typeof SKIN_MAP !== "undefined" && SKIN_MAP[id]; if (x && x.name) d.gegoennt.push(x.name); }
    const F = (S.freuden && S.freuden.kaeufe) || []; const fn = F.filter(x => x && rsIn(x.tag, m)).length; if (fn) d.freuden = fn;
  } catch (e) { }
  d.gehTage = d.gehTage.size; d.tagebuch = d.tagebuch.size; d.tage = d.tage.size;
  d.ideen = [...new Set(d.ideen)];
  return d;
}
function rsLohnt(m) { return rsDaten(m).n >= RS_MIN; }

/* ---------- Texte ---------- */
function rsWeg(km) { const w = [...RS_WEGE].reverse().find(z => km >= z.km * .9); return w ? w.t : ""; }
function rsStunden(min) { const h = min / 60; return h < 1 ? `${Math.round(min)} Minuten` : h < 1.75 ? "gut eine Stunde" : `${h < 10 ? (Math.round(h * 2) / 2).toLocaleString("de-DE") : Math.round(h)} Stunden`; }
/* Höchstens vier große Zahlen, feste Reihenfolge – nur, was es gab */
function rsZahlen(d) {
  const z = [];
  if (d.km >= 1) z.push({ k: "km", ic: "schuh", zahl: `${rsZahl(d.km)} km`, wort: "zu Fuß", unter: rsWeg(d.km) ? `etwa ${rsWeg(d.km)}` : `an ${d.gehTage} ${d.gehTage === 1 ? "Tag" : "Tagen"}`, farbe: "var(--moos)" });
  if (d.kraft) z.push({ k: "kraft", ic: d.keller ? "hantel" : "arme", zahl: `${d.kraft}-mal`, wort: d.keller ? "Kraft geübt" : "Sport und Gymnastik", unter: d.keller && d.keller < d.kraft ? `davon ${d.keller}-mal im Keller` : d.flaschen ? `und ${d.flaschen}-mal Flaschen hochgetragen` : "", farbe: "var(--havel)" });
  else if (d.flaschen) z.push({ k: "flaschen", ic: "flasche", zahl: `${d.flaschen}-mal`, wort: "Flaschen hochgetragen", unter: "drei links, drei rechts", farbe: "var(--havel)" });
  if (d.leseMin >= 30 || d.buecher.length) z.push({ k: "lesen", ic: "buch", zahl: d.leseMin >= 60 ? rsStunden(d.leseMin).replace(/^gut eine Stunde$/, "1 Stunde") : d.buecher.length ? `${d.buecher.length}` : rsStunden(d.leseMin), wort: d.leseMin >= 30 ? "gelesen" : (d.buecher.length === 1 ? "Buch ausgelesen" : "Bücher ausgelesen"), unter: d.buecher.length && d.leseMin >= 30 ? `und „${d.buecher[0]}“ ausgelesen` : "", farbe: "var(--ocker)" });
  if (d.tagebuch >= 2) z.push({ k: "tagebuch", ic: "feder", zahl: `${d.tagebuch}`, wort: "Abende mit Tagebuch", unter: "", farbe: "var(--wiese)" });
  if (d.essTage >= 3 || d.kochen >= 3) { const n = Math.max(d.essTage || 0, d.kochen); z.push({ k: "kochen", ic: "topf", zahl: `${n}-mal`, wort: "gut gekocht", unter: "", farbe: "var(--ziegel)" }); }
  return z;
}
/* „Neu dabei“: kleine Erlebnisse als Liste (höchstens 6 Zeilen) */
function rsNeu(d, rest) {
  const l = [], kurz = s => s.length > 38 ? s.slice(0, 36) + "…" : s;
  const hat = k => (rest || []).some(x => x.k === k);
  if (hat("tagebuch")) l.push(["feder", `An ${d.tagebuch} Abenden ins Tagebuch geschrieben`]);
  if (hat("lesen")) l.push(["buch", d.leseMin >= 30 ? `${rsStunden(d.leseMin).replace(/^gut eine/, "Gut eine")} gelesen${d.buecher.length ? ` und „${kurz(d.buecher[0])}“ ausgelesen` : ""}` : `„${kurz(d.buecher[0])}“ ausgelesen`]);
  if (hat("kraft") || hat("flaschen")) l.push([d.keller ? "hantel" : "arme", d.kraft ? `${d.kraft}-mal Sport und Kraft` : `${d.flaschen}-mal Flaschen hochgetragen`]);
  d.ausfluege.slice(0, 2).forEach(t => l.push(["rucksack", `Ausflug: ${kurz(t)}`]));
  d.erstes.slice(0, 2).forEach(t => l.push(["funke", t ? `Zum ersten Mal: ${kurz(t)}` : "Etwas zum ersten Mal gemacht"]));
  if (d.buecher.length && !(d.leseMin >= 30)) { } // steht schon oben
  else if (d.buecher.length > 1) l.push(["buch", `${d.buecher.length} Bücher ausgelesen`]);
  if (d.ideen.length) l.push(["ideen", d.ideen.length === 1 ? `Idee ausprobiert: ${kurz(d.ideen[0])}` : `${d.ideen.length} Ideen ausprobiert`]);
  if (d.karin) l.push(["brief", `${d.karin} ${d.karin === 1 ? "Brief" : "Briefe"} von Karin auf Schwedisch gelesen`]);
  if (d.gerichte.length) l.push(["topf", `Gekocht: ${d.gerichte.slice(0, 2).join(" und ")}${d.gerichte.length > 2 ? " …" : ""}`]);
  if (d.funde) l.push(["stern", `${d.funde} ${d.funde === 1 ? "Fundstück" : "Fundstücke"} gesammelt`]);
  if (d.sterne) l.push(["funke", `${d.sterne} ${d.sterne === 1 ? "Sternbild" : "Sternbilder"} kennengelernt`]);
  if (d.kurse) l.push(["ideen", `${d.kurse} ${d.kurse === 1 ? "Kurs-Lektion" : "Kurs-Lektionen"} gemacht`]);
  if (d.gegoennt.length || d.freuden) l.push(["geschenk", `Gegönnt: ${d.gegoennt.length ? d.gegoennt.slice(0, 2).join(", ") : ""}${d.gegoennt.length > 2 || (d.gegoennt.length && d.freuden) ? " und mehr" : !d.gegoennt.length ? (d.freuden === 1 ? "eine kleine Freude" : `${d.freuden} kleine Freuden`) : ""}`]);
  return l.slice(0, 5);
}
/* Vergleich zum Vormonat: EIN Satz, nur wenn etwas mehr wurde */
function rsMehr(d) {
  const v = rsDaten(rsVormonat(d.m)); if (v.n < RS_MIN) return "";
  const vn = rsMonatName(v.m), k = [];
  if (d.km - v.km >= 3 && d.km >= v.km * 1.1) k.push([(d.km - v.km) / Math.max(v.km, 1), `${rsZahl(d.km - v.km)} km mehr gegangen als im ${vn}.`]);
  if (d.kraft - v.kraft >= 2) k.push([(d.kraft - v.kraft) / Math.max(v.kraft, 1), `${d.kraft - v.kraft}-mal öfter Sport als im ${vn}.`]);
  if (d.tagebuch - v.tagebuch >= 2) k.push([(d.tagebuch - v.tagebuch) / Math.max(v.tagebuch, 1), `${d.tagebuch - v.tagebuch} Tagebuch-Abende mehr als im ${vn}.`]);
  if (d.leseMin - v.leseMin >= 60) k.push([(d.leseMin - v.leseMin) / Math.max(v.leseMin, 1), `${rsStunden(d.leseMin - v.leseMin).replace(/^gut eine Stunde$/, "Eine Stunde")} mehr gelesen als im ${vn}.`]);
  k.sort((a, b) => b[0] - a[0]);
  return k.length ? k[0][1] : "";
}
/* Ein Satz von Hühnchen oder Max, passend zur größten Sache des Monats */
function rsSatz(d, z) {
  const k = z[0] ? z[0].k : "", mn = rsMonatName(d.m), nm = rsMonatName(d.m === heute().slice(0, 7) ? d.m : (() => { const j = Number(d.m.slice(0, 4)), n = Number(d.m.slice(5)); return n === 12 ? `${j + 1}-01` : `${j}-${String(n + 1).padStart(2, "0")}`; })());
  const S1 = {
    km: ["huhn", A(`${rsZahl(d.km)} Kilometer. Wo war es unterwegs am schönsten?`, `${rsZahl(d.km)} Kilometer. Wo war es unterwegs am schönsten?`)],
    kraft: ["huhn", A("Im Keller erzählen sich die Hanteln schon von dir. Welche Übung magst du inzwischen?", "Im Keller erzählen sich die Hanteln schon von Ihnen. Welche Übung mögen Sie inzwischen?")],
    flaschen: ["huhn", A("Drei links, drei rechts, die Treppe rauf. Wie fühlen sich die Arme inzwischen an?", "Drei links, drei rechts, die Treppe rauf. Wie fühlen sich die Arme inzwischen an?")],
    lesen: ["huhn", A("So viele Seiten, und ich kann nicht mal fünf Minuten stillsitzen. Erzählst du mir, wie’s weitergeht?", "So viele Seiten, und ich kann nicht mal fünf Minuten stillsitzen. Erzählen Sie mir, wie’s weitergeht?")],
    tagebuch: ["huhn", `${d.tagebuch} Abende mit Stift und Papier, und ich hab kein einziges Mal reingeguckt. Welcher Abend war der schönste?`],
    kochen: ["huhn", A(`Bis rüber in den Stall hat’s nach ${d.gerichte[0] || "Essen"} gerochen. Was kochst du im ${nm}?`, `Bis rüber in den Stall hat’s nach ${d.gerichte[0] || "Essen"} gerochen. Was kochen Sie im ${nm}?`)]
  };
  const max = ["max", A(`Ich hab mir deinen ${mn} angeguckt und mich tatsächlich richtig mitgefreut. Was davon war dir besonders lieb?`, `Ich hab mir Ihren ${mn} angeguckt und mich tatsächlich richtig mitgefreut. Was davon war Ihnen besonders lieb?`)];
  // jeden zweiten Monat spricht Max (fest je Monat, nicht zufällig bei jedem Öffnen)
  if (!S1[k] || Number(d.m.slice(5)) % 2 === 0 && z.length >= 3) return max;
  return S1[k][0] === "huhn" && !S.huhn ? max : S1[k];
}

/* ---------- Ansicht ---------- */
function rsBalkenHTML(d) {
  const v = d.viertel, gross = Math.max(...v);
  if (d.km < 3 || v.filter(x => x > 0).length < 2) return "";
  const bis = d.m === heute().slice(0, 7) ? Number(heute().slice(8)) : 31;
  const letzt = new Date(Number(d.m.slice(0, 4)), Number(d.m.slice(5)), 0).getDate();
  const L = [["1.", "7."], ["8.", "14."], ["15.", "21."], ["22.", `${letzt}.`]];
  const zeilen = v.map((x, i) => {
    const start = [1, 8, 15, 22][i], jetztW = bis >= 22 ? 3 : bis >= 15 ? 2 : bis >= 8 ? 1 : 0;
    if (start > bis || (d.m === heute().slice(0, 7) && i === jetztW && x === 0)) return ""; // laufende Woche ohne km: noch nichts zeigen
    const w = gross ? Math.max(x > 0 ? 6 : 0, Math.round(x / gross * 100)) : 0;
    return `<div class="rs-bz"><span class="rs-bz-wann">${L[i][0]}–${L[i][1]}</span><span class="rs-bz-spur"><i style="--w:${w}%"></i></span><span class="rs-bz-wert">${x > 0 ? rsZahl(x) + " km" : ""}</span></div>`;
  }).join("");
  return `<div class="rs-balken" role="img" aria-label="${esc("Gegangen je Woche: " + v.map((x, i) => `${L[i][0]} bis ${L[i][1]}: ${rsZahl(x)} km`).join(", "))}"><p class="rs-ueber">Woche für Woche zu Fuß</p><div aria-hidden="true">${zeilen}</div></div>`;
}
function rsInhalt(m) {
  const d = rsDaten(m), alle = rsZahlen(d), z = alle.slice(0, 3), neu = rsNeu(d, alle.slice(3)), mehr = rsMehr(d), [wer, satz] = rsSatz(d, alle);
  const laufend = m === heute().slice(0, 7);
  const monate = rsMonate();
  let h = "";
  const wahl = monate.length > 1 ? `<p class="rs-ueber rs-andere">Andere Monate</p><div class="chips rs-monate" role="group" aria-label="Monat">${monate.map(x => chip(x === m, rsMonatName(x) + (x === heute().slice(0, 7) ? " bisher" : ""), `data-act="rs-monat" data-v="${x}"`)).join("")}</div>` : "";
  h += `<div class="rs-kopf"><h3 class="rs-titel">${A("Dein", "Ihr")} ${esc(rsMonatName(m))}${laufend ? " bisher" : ""}</h3>${d.tage ? `<p class="rs-unter">${A(`An ${d.tage} Tagen hast du etwas eingetragen.`, `An ${d.tage} Tagen haben Sie etwas eingetragen.`)}</p>` : ""}</div>`;
  if (!z.length && !neu.length) return h + wahl + `<p>${A("Sobald du ein paar Sachen einträgst, sammelt sich hier, was im Monat zusammenkommt.", "Sobald Sie ein paar Sachen eintragen, sammelt sich hier, was im Monat zusammenkommt.")}</p>`;
  h += `<div class="rs-zahlen">${z.map((x, i) => `<div class="rs-zahl" style="--rs:${x.farbe};--i:${i}"><span class="rs-z-ic" aria-hidden="true">${ic(x.ic)}</span><span class="rs-z-text"><span class="rs-z-gross">${esc(x.zahl)}</span> <span class="rs-z-wort">${esc(x.wort)}</span>${x.unter ? `<span class="rs-z-unter">${esc(x.unter)}</span>` : ""}</span></div>`).join("")}</div>`;
  h += rsBalkenHTML(d);
  if (mehr) h += `<p class="rs-mehr">${ic("pfeil")}<span>${esc(mehr)}</span></p>`;
  if (neu.length) h += `<p class="rs-ueber">${laufend ? "Bisher dabei" : "Außerdem dabei"}</p><ul class="rs-neu">${neu.map(([i, t]) => `<li>${ic(i)}<span>${esc(t)}</span></li>`).join("")}</ul>`;
  const fig = wer === "huhn" ? huhnSVG({ gr: 58, stimmung: "spricht" }) : (typeof maxSVG === "function" ? maxSVG(58) : "");
  h += `<div class="huhn-karte rs-stimme">${fig}<div class="sprechblase"><span class="wer">${wer === "huhn" ? "Hühnchen" : "Max"}</span>${esc(satz)}</div></div>`;
  h += `<p class="klein rs-privat">${ic("schild")} ${A("Nur für dich. Bleibt auf deinem Handy.", "Nur für Sie. Bleibt auf Ihrem Handy.")}</p>`;
  return h + wahl;
}
/* Monate mit genug Einträgen, neueste zuerst (höchstens 6); der laufende nur ab dem 8. Tag oder wenn er schon lohnt */
function rsMonate() {
  const ms = [...new Set((S.eintraege || []).map(e => e && rsMonatVon(e.tag)).filter(x => /^\d{4}-\d{2}$/.test(x)))].sort().reverse();
  const jetztM = heute().slice(0, 7);
  return ms.filter(m => m <= jetztM && rsLohnt(m)).slice(0, 6);
}
function rsStandardMonat() {
  const l = rsMonate(), jm = heute().slice(0, 7);
  if (Number(heute().slice(8)) <= 7 && l.includes(rsVormonat(jm))) return rsVormonat(jm);
  return l[0] || "";
}
function rsBlattAnim() {
  if (REDUCED()) return;
  const sh = aktuellesSheet(); if (!sh) return;
  const b = sh.querySelector(".rs-balken"), z = sh.querySelector(".rs-zahlen");
  [b, z].forEach(x => { if (x) { x.classList.remove("rs-los"); void x.offsetWidth; x.classList.add("rs-los"); } });
}
function rueckschauSheet(m) {
  RS.monat = m || rsStandardMonat();
  if (!RS.monat) { toast(A("Sobald ein Monat ein paar Einträge hat, steht hier die Rückschau.", "Sobald ein Monat ein paar Einträge hat, steht hier die Rückschau.")); return; }
  const R = rsS(); if (!R.gesehen[RS.monat] && RS.monat !== heute().slice(0, 7)) { R.gesehen[RS.monat] = heute(); speichern(); }
  sheet({ titel: "Rückschau", id: "rueckschau", inhalt: rsInhalt(RS.monat) });
  setTimeout(rsBlattAnim, 30);
}

/* ---------- 1. Heute: „Neu für dich“ an den ersten 7 Tagen des Monats ---------- */
function rsHeuteMonat() {
  if (!S.onboard) return "";
  const h = heute(), vm = rsVormonat(h.slice(0, 7));
  if (Number(h.slice(8)) > 7 || !S.start || S.start.slice(0, 7) > vm) return "";
  const R = rsS(); if (R.gesehen[vm] || R.weg[vm]) return "";
  // Blindtest 3 (29.12.): an zwei Tagen gezeigt und nicht angetippt → still in die Sammlung (Rückschau bleibt dort)
  const z = Array.isArray(R.zeig[vm]) ? R.zeig[vm] : [];
  if (z.filter(t => t !== h).length >= 2) return "";
  return rsLohnt(vm) ? vm : "";
}
/* von neuFuerDichHTML (views.js) gerufen, wenn die Karte wirklich auf „Heute“ steht */
function rsGezeigt(m) {
  const R = rsS(), h = heute(), z = Array.isArray(R.zeig[m]) ? R.zeig[m] : (R.zeig[m] = []);
  if (!z.includes(h)) { z.push(h); speichern(); }
}
function rsHeuteHTML(m) {
  const d = rsDaten(m), z = rsZahlen(d)[0];
  const vor = z ? `${z.zahl} ${z.wort}${z.k === "km" && rsWeg(d.km) ? ` – etwa ${rsWeg(d.km)}` : ""}` : "";
  return `<div class="hinweis rs-nfd" role="note">${S.huhn ? `<span class="nfd-huhn" aria-hidden="true">${huhnSVG({ gr: 40, kopf: true })}</span>` : ""}<p class="rs-nfd-titel">${A("Dein", "Ihr")} ${esc(rsMonatName(m))} in Zahlen</p><p style="margin:0">${`Ich hab mal zusammengetragen, was im ${rsMonatName(m)} alles drinsteckt.`}${vor ? ` <span class="rs-nfd-vor">${esc(vor)}.</span>` : ""}</p><div class="zeile zwischen"><button class="knopf klein zweit" data-act="rs-auf" data-v="${m}">Ansehen</button><button class="knopf klein leise" data-act="rs-weg" data-v="${m}">Später</button></div></div>`;
}
(function () {
  if (typeof neuFuerDichKandidaten !== "function") return;
  const alt = neuFuerDichKandidaten;
  neuFuerDichKandidaten = function (tf) {
    const k = alt.apply(this, arguments);
    try { const m = rsHeuteMonat(); if (m) { k.push({ id: "rs:" + m, html: rsHeuteHTML(m) }); k.sort((a, b) => nfdPrio(a.id) - nfdPrio(b.id)); } } catch (e) { console.warn(e); }
    return k;
  };
})();
(function () {
  if (typeof nfdPrio !== "function") return;
  const alt = nfdPrio;
  nfdPrio = function (id) { return String(id).startsWith("rs:") ? 0.5 : alt(id); }; // gleich nach dem Zettel: kommt nur einmal im Monat
})();

/* ---------- 2. Zuhause › Meine Sammlung: Zeile „Rückschau“ ---------- */
function rsSammlungZeile() {
  const m = rsStandardMonat(); if (!m) return "";
  const laufend = m === heute().slice(0, 7);
  return `<div class="liste rs-sm" style="margin-top:14px">${zeileBtn("kalender" in IC ? "kalender" : "tagebuch", "Rückschau", laufend ? `${A("Dein", "Ihr")} ${rsMonatName(m)} bisher, in Zahlen` : `${A("Dein", "Ihr")} ${rsMonatName(m)} in Zahlen`, `data-act="rs-auf" data-v="${m}"`, "k-bewegung")}</div>`;
}
(function () {
  if (typeof sammlungInhalt !== "function") return;
  const alt = sammlungInhalt;
  sammlungInhalt = function () {
    const html = alt.apply(this, arguments);
    try {
      const z = rsSammlungZeile(); if (!z) return html;
      const i = html.indexOf(`<h3 style="margin-top:18px">Unterwegs</h3>`);
      if (i >= 0) return html.slice(0, i) + z + html.slice(i);
      const j = html.lastIndexOf(`<div class="liste" style="margin-top:14px">`);
      return j >= 0 ? html.slice(0, j) + z + html.slice(j) : html + z;
    } catch (e) { return html; }
  };
})();

(function () {
  if (typeof sammlungKarteHTML !== "function") return;
  const alt = sammlungKarteHTML;
  sammlungKarteHTML = function () {
    const html = alt.apply(this, arguments);
    try { return rsStandardMonat() ? html.replace("Briefe, Andenken, Fundstücke und mehr", "Briefe, Andenken, Fundstücke, Rückschau") : html; } catch (e) { return html; }
  };
})();

/* ---------- Aktionen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "rs-auf") { haptik("auswahl"); const m = d && d.v; if (SHEETS.length && !aktuellesSheet().matches("[data-id=sammlung]")) { alleSheetsZu(); setTimeout(() => rueckschauSheet(m), 260); } else rueckschauSheet(m); if (TAB === "heute") setTimeout(() => render({ halteScroll: true, ohneAnim: true }), 300); return; }
    if (a === "rs-weg") { const m = d && d.v; if (m) { rsS().weg[m] = heute(); speichern(); } haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); toast(A("Liegt unter „Zuhause“ in „Meine Sammlung“.", "Liegt unter „Zuhause“ in „Meine Sammlung“.")); return; }
    if (a === "rs-monat") { RS.monat = (d && d.v) || RS.monat; haptik("auswahl"); sheetInhalt(rsInhalt(RS.monat)); try { imBlattZeigen(aktuellesSheet().querySelector(".rs-kopf"), "start"); } catch (e) { } setTimeout(rsBlattAnim, 30); return; }
    return alt(a, d, el, ev);
  };
})();
