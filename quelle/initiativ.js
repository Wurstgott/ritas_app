/* ============================================================
   Ideen 2 + „Ich lade ein“ (Update 28.11.2026, Team C)
   1. „Hab was in der Art gemacht“: Idee abwandeln, kurze Notiz, zählt wie „Gemacht“ (ein Eintrag, keine Doppelzählung).
      Die Notiz steht danach bei der Idee („Deine Variante: …“), in der Stöberkiste („Deine Varianten“) und im Rückblick
      (Notiz am Eintrag).
   2. Ideen-Würfel: drei Würfel (Was · Woraus · Für wen), D.ideenWuerfel, jede Kombination ergibt Sinn.
   3. „Ich lade ein“: kleine Unternehmungen mit 2–4 Leuten (D.initiativ). „Was zu tun ist“ zum Abhaken, Ort mit tel-Knopf,
      Einladungstext zum Kopieren oder für WhatsApp (Empfänger wählt Rita selbst – keine Nummer im Link).
      Belohnt wird das Organisieren: alle Punkte von „Was zu tun ist“ erledigt → +INI_TALER, einmal je Idee und Wintersaison.
      „Hat stattgefunden“ ist nur ein Vermerk, ohne Taler (Treffen mit Menschen werden nicht belohnt).
   4. „Neu für dich“: einmalige Karte zum Planetarium (Max, 28.11.) mit kleinem Sternenhimmel, der einmal funkelt.
   Zustand (Default in frisch(), Reparatur in ideen2Migrieren(), Hook in migrieren()):
     S.ideen2    = { gemacht: { ideeId: "JJJJ-MM-TT" }, art: { ideeId: [{ tag, notiz, e }] }, wuerfel: Zahl }
     S.initiativ = { plaene: { iniId: { haken: { "0": "JJJJ-MM-TT" }, fertig: "JJJJ-MM-TT", war: "JJJJ-MM-TT" } }, taler: { "iniId:Saison": "JJJJ-MM-TT" } }
   ============================================================ */

/* Läuft in migrieren() (main.js start), also VOR dem Rest dieser Datei: keine const von hier benutzen. */
function ideen2Migrieren() {
  const obj = v => v && typeof v === "object" && !Array.isArray(v), TAG = /^\d{4}-\d{2}-\d{2}$/, ID = /^[A-Za-z0-9:_-]{1,40}$/;
  const tage = o => { const r = {}; if (obj(o)) for (const k in o) if (ID.test(k) && typeof o[k] === "string" && TAG.test(o[k])) r[k] = o[k]; return r; };
  const a = obj(S.ideen2) ? S.ideen2 : {}, art = {};
  if (obj(a.art)) for (const k in a.art) {
    if (!ID.test(k) || !Array.isArray(a.art[k])) continue;
    const l = a.art[k].filter(x => obj(x) && TAG.test(x.tag || "")).map(x => ({ tag: x.tag, notiz: typeof x.notiz === "string" ? x.notiz.slice(0, 200) : "", e: typeof x.e === "string" ? x.e : "" }));
    if (l.length) art[k] = l.slice(0, 20);
  }
  S.ideen2 = { gemacht: tage(a.gemacht), art, wuerfel: Number.isFinite(a.wuerfel) ? Math.max(0, Math.floor(a.wuerfel)) : 0 };
  const b = obj(S.initiativ) ? S.initiativ : {}, plaene = {};
  if (obj(b.plaene)) for (const k in b.plaene) {
    const p = b.plaene[k]; if (!ID.test(k) || !obj(p)) continue;
    const plan = q => { const haken = {}; if (obj(q.haken)) for (const i in q.haken) if (/^\d{1,2}$/.test(i) && TAG.test(q.haken[i] || "")) haken[i] = q.haken[i];
      const r = { haken, fertig: TAG.test(q.fertig || "") ? q.fertig : "", war: TAG.test(q.war || "") ? q.war : "" };
      if (Number.isInteger(q.saison) && q.saison > 2000 && q.saison < 2100) r.saison = q.saison;
      return r; };
    plaene[k] = plan(p);
    if (obj(p.frueher)) plaene[k].frueher = plan(p.frueher); // Plan aus einem früheren Winter (S1): bleibt, wird nur nicht mehr gezeigt
  }
  S.initiativ = { plaene, taler: tage(b.taler) };
  return S.initiativ;
}
function ideen2S() { const I = S.ideen2; return I && I.gemacht && I.art ? I : (ideen2Migrieren(), S.ideen2); }
function iniS() { const I = S.initiativ; return I && I.plaene && I.taler ? I : ideen2Migrieren(); }

const INI_TALER = 3;
/* Leichter Halbsatz für jede Einladung (Lücken-Team A6): so muss niemand erklären, warum er mit Schnupfen absagt.
   Steht vor dem Gruß „Rita“; Rita kann ihn im Textfeld einfach löschen. */
const INI_SCHNUPFEN = "Wer gerade verschnupft ist, kommt einfach beim nächsten Mal mit.";
function iniEinladungText(x) {
  const t = String((x && x.einladung) || "");
  if (!t || /verschnupft/i.test(t)) return t;
  return / Rita$/.test(t) ? t.replace(/ Rita$/, ` ${INI_SCHNUPFEN} Rita`) : `${t} ${INI_SCHNUPFEN}`;
}
/* Planetarium: Verweis auf „Sternbilder lernen“ (sterne.js, Team E) – nur, wenn es die Funktion gibt */
const iniSterneKnopf = () => typeof sterneSheet === "function" ? `<button class="knopf leise voll" style="margin:6px 0" data-act="i2-sterne">${ic("stern")} Vorher Sternbilder üben?</button>` : "";
const ideeVon = id => (D.stattDaddeln || []).find(x => x && x.id === id);

/* ---------- 1. „In der Art gemacht“ ---------- */
function ideeArtFuss(v) {
  return `<button class="knopf leise voll i2-art-knopf" data-act="idee-art" data-id="${esc(v.id)}">${ic("pinsel")} Hab was in der Art gemacht</button>`;
}
/* F1: „Gemacht“ und Varianten gelten nur, solange ihr Eintrag noch da ist (Rückgängig/Löschen). Die Daten bleiben stehen
   (Wiederherstellen bringt sie zurück), sie werden nur beim Anzeigen ausgefiltert. */
function i2Varianten(id) { const l = ideen2S().art[id] || [], ids = new Set((S.eintraege || []).map(e => e && e.id)); return l.filter(x => !x.e || ids.has(x.e)); }
function i2Gemacht(id) {
  const g = ideen2S().gemacht[id]; if (!g) return "";
  const v = ideeVon(id); return (S.eintraege || []).some(e => e && e.tag === g && (e.idee === id || (v && e.notiz === v.titel))) ? g : "";
}
function ideeVarianteHTML(v) {
  const l = i2Varianten(v.id), g = i2Gemacht(v.id);
  let h = "";
  if (v.tel && v.tel.nummer) h += `<div class="stapel" style="margin:10px 0"><a class="knopf zweit voll" href="tel:${esc(v.tel.nummer)}">${ic("telefon")} Anrufen: ${esc(v.tel.text)}</a>${v.tel.wer ? `<p class="klein" style="margin:2px 0 0;text-align:center">${esc(v.tel.wer)}</p>` : ""}</div>`;
  if (v.id === "SD750") h += iniSterneKnopf();
  const mitNotiz = l.filter(x => x.notiz);
  if (mitNotiz.length) h += `<div class="i2-variante">${mitNotiz.slice(0, 3).map(x => `<p><span class="i2-variante-kopf">Deine Variante</span> ${esc(x.notiz)}<span class="i2-variante-tag"> · ${esc(datumLang(x.tag))}</span></p>`).join("")}</div>`;
  const zuletzt = [g, ...l.map(x => x.tag)].filter(Boolean).sort().pop();
  if (zuletzt) h += `<p class="klein i2-zuletzt">${ic("haken")} Zuletzt gemacht: ${esc(datumLang(zuletzt))}</p>`;
  return h;
}
function ideeArtSheet(id) {
  const v = ideeVon(id); if (!v) return;
  sheet({ titel: "In der Art gemacht", id: "idee-art", inhalt: `<p style="margin-top:0">„${esc(v.titel)}“, aber auf deine Art. Das zählt genauso.</p>
    <label class="feld" for="i2-notiz">Was hast du daraus gemacht? <span class="klein">(wenn du magst)</span></label>
    <textarea id="i2-notiz" class="text" maxlength="200" placeholder="Zum Beispiel: Statt Anhängern einen großen Papierbaum mit Brief gebastelt"></textarea>`,
    fuss: `<button class="knopf haupt voll" data-act="idee-art-ok" data-id="${esc(id)}">${ic("haken")} Eintragen</button>` });
}
function ideeArtSpeichern(id) {
  const v = ideeVon(id); if (!v) return;
  const feld = document.getElementById("i2-notiz"), notiz = (feld ? feld.value : "").trim().replace(/\s+/g, " ").slice(0, 200);
  const I = ideen2S(), h = heute(), liste = I.art[id] || (I.art[id] = []);
  const text = `In der Art von „${v.titel}“${notiz ? ": " + notiz : ""}`;
  // Heute schon „Gemacht“ oder „in der Art“ eingetragen? Dann nur die Notiz an diesen Eintrag – kein zweiter Eintrag, keine zweiten Taler
  const heutig = S.eintraege.find(e => e.tag === h && e.idee === id);
  if (heutig) {
    heutig.notiz = text; heutig.art = true;
    const alt = liste.find(x => x.e === heutig.id); if (alt) alt.notiz = notiz; else liste.unshift({ tag: h, notiz, e: heutig.id });
    speichern(); alleSheetsZu(); render({ halteScroll: true, ohneAnim: true }); haptik("erfolg");
    toast(notiz ? `Deine Variante steht jetzt dabei.\n„${notiz}“` : "Steht schon drin – zählt einmal.", { erfolg: true });
    return;
  }
  const t = tat(v.t || "frei");
  const ent = { t: t.id, tag: h, min: v.min || t.std || 10, km: t.art === "km" ? 1 : undefined, draussen: !!t.draussen, mut: false, notiz: text, idee: id, art: true };
  if (t.art === "person") ent.person = "";
  const r = eintragSpeichern(ent);
  if (r) { liste.unshift({ tag: h, notiz, e: r.e.id }); if (liste.length > 20) liste.length = 20; speichern(); }
  nachEintrag(r, `Eingetragen: in der Art von „${v.titel}“.`);
}
/* „Gemacht – eintragen“ (main.js) merkt sich jetzt auch die Idee: für „Zuletzt gemacht“ und gegen Doppelzählung */
function ideeGemachtMerken(id) {
  const v = ideeVon(id); if (!v) return;
  const h = heute(), e = [...S.eintraege].reverse().find(x => x.tag === h && x.notiz === v.titel && !x.idee);
  if (e) e.idee = id;
  ideen2S().gemacht[id] = h; speichern();
}

/* Stöberkiste: „Deine Varianten“ und der Würfel (eingehängt in stoeberkisteSheet, views.js) */
function stoeberZusatz() {
  const I = ideen2S(), l = [];
  for (const id in I.art) { const v = ideeVon(id); if (v) i2Varianten(id).forEach(x => l.push({ v, x })); }
  l.sort((a, b) => (b.x.tag > a.x.tag) - (b.x.tag < a.x.tag));
  let h = `<div class="liste i2-wuerfel-zeile" style="margin-top:14px">${zeileBtn("funke", "Ideen-Würfel", "Drei Würfel, eine Idee zum Basteln", `data-act="i2-wuerfel"`, "k-geist")}</div>`;
  if (l.length) h += `<h3 style="margin-top:18px">Deine Varianten</h3><div class="liste kurz-liste">${l.slice(0, 8).map(({ v, x }) => zeileBtn(katIcon(v.kat, v), v.titel, (x.notiz ? "Deine Variante: " + x.notiz : "In der Art gemacht") + " · " + datumLang(x.tag).replace(/^[^,]*, /, ""), `data-act="idee" data-id="${v.id}"`, "k-geist")).join("")}</div>`;
  return h;
}

/* ---------- 2. Ideen-Würfel ---------- */
let I2_WURF = null;
function i2Wurf(neu) {
  const W = D.ideenWuerfel; if (!W) return null;
  if (!neu && I2_WURF) return I2_WURF;
  const r = () => Math.random(), z = a => a[Math.floor(r() * a.length)];
  const m = jetzt().getMonth() + 1, sz = m === 12 || m <= 2 ? "winter" : m <= 5 ? "fruehling" : m <= 8 ? "sommer" : "herbst";
  const ex = (W.saison && W.saison[sz]) || {}, liste = k => (W[k] || []).concat(ex[k] || []);
  let w; do { w = { was: z(liste("was")), woraus: z(liste("woraus")), fuer: z(liste("fuer")) }; } while (I2_WURF && w.was === I2_WURF.was && w.woraus === I2_WURF.woraus);
  return (I2_WURF = w);
}
function i2WurfText(w) { return `Du könntest ${w.was} ${w.woraus} machen – ${w.fuer}.`; }
function i2WuerfelInhalt(dreht) {
  const w = i2Wurf(false);
  const rad = (k, t, i) => `<span class="i2-rad${dreht ? " dreht" : ""}" style="--i:${i}"><span class="i2-rad-kopf">${k}</span><span class="i2-rad-wert">${esc(t)}</span></span>`;
  return `<p style="margin-top:0">Drei Würfel, eine Idee. Gefällt sie dir nicht, einfach nochmal.</p>
    <div class="i2-raeder" aria-hidden="true">${rad("Was", w.was, 0)}${rad("Woraus", w.woraus, 1)}${rad("Für wen", w.fuer, 2)}</div>
    <p class="i2-wurf" role="status">${esc(i2WurfText(w))}</p>
    <div class="stapel"><button class="knopf zweit voll" data-act="i2-wuerfeln">${ic("funke")} Nochmal würfeln</button>
    <button class="knopf leise voll" data-act="i2-wurf-gemacht">${ic("haken")} Gemacht – eintragen</button></div>`;
}
function i2WuerfelSheet() { i2Wurf(true); sheet({ titel: "Ideen-Würfel", id: "wuerfel", inhalt: i2WuerfelInhalt(false) }); }
function i2Wuerfeln() {
  i2Wurf(true); ideen2S().wuerfel++; speichern(); haptik("auswahl");
  sheetInhalt(i2WuerfelInhalt(!REDUCED()));
  if (!REDUCED()) setTimeout(() => $$(".i2-rad.dreht").forEach(x => x.classList.remove("dreht")), 700);
}
function i2WurfGemacht() {
  const w = i2Wurf(false); if (!w) return;
  const t = tat("handarbeit");
  const r = eintragSpeichern({ t: t.id, tag: heute(), min: 20, draussen: false, mut: false, wuerfel: true, notiz: `Gewürfelt: ${w.was} ${w.woraus}, ${w.fuer}` });
  nachEintrag(r, "Eingetragen: deine Würfel-Idee.");
}

/* S7: Pro Tag bringt nur der erste Würfel-Eintrag Wirkung und Taler (wie die Flaschen in fitness.js) */
(function () {
  if (typeof rechneWirkung !== "function") return;
  const alt = rechneWirkung;
  rechneWirkung = function (e, vorher) { if (e && e.wuerfel && (vorher || []).some(x => x && x.wuerfel)) return 0; return alt(e, vorher); };
})();

/* ---------- 3. „Ich lade ein“ ---------- */
const iniMonat = () => jetzt().getMonth() + 1;
const iniSaison = () => { const d = jetzt(); return d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; }; // Winter 2026/27 = 2026
function iniSichtbar(x) { return x && !x.aus && (!x.monate || x.monate.includes(iniMonat())) && !(x.letzter_termin && x.letzter_termin < heute()); }
function iniListe() { return (D.initiativ || []).filter(iniSichtbar); }
function iniBald() { const m = iniMonat(); return (D.initiativ || []).filter(x => x && !x.aus && x.monate && !x.monate.includes(m) && x.monate.some(n => n > m && n <= m + 4) && !(x.letzter_termin && x.letzter_termin < heute())); }
const iniIdee = id => (D.initiativ || []).find(x => x.id === id);
/* Pläne gelten je Wintersaison (S1): Ein Plan aus einem früheren Winter wird nicht gezeigt; wer neu anfängt, bekommt eine
   leere Liste, der alte Plan wandert nach p.frueher (nichts wird gelöscht). */
const iniSaisonVon = tag => { const [y, m] = String(tag).split("-").map(Number); return m >= 7 ? y : y - 1; };
function iniPlanSaison(p) { if (Number.isInteger(p.saison)) return p.saison; const t = [p.fertig, p.war, ...Object.values(p.haken || {})].filter(Boolean).sort().pop(); return t ? iniSaisonVon(t) : iniSaison(); }
function iniPlanAktuell(id, anlegen) {
  const I = iniS(), leer = () => ({ haken: {}, fertig: "", war: "", saison: iniSaison() });
  let p = I.plaene[id];
  if (p && iniPlanSaison(p) !== iniSaison()) {
    if (!anlegen) return leer();
    const alt = { haken: p.haken || {}, fertig: p.fertig || "", war: p.war || "", saison: iniPlanSaison(p) };
    p = I.plaene[id] = leer(); p.frueher = alt; return p;
  }
  if (!p) { if (!anlegen) return leer(); p = I.plaene[id] = leer(); }
  if (anlegen && !Number.isInteger(p.saison)) p.saison = iniSaison();
  return p;
}
function iniPlan(id) { return iniPlanAktuell(id, false); }
/* Datum kurz, mit Jahr, wenn es nicht aus diesem Jahr ist */
function iniDatum(t) { const d = datumLang(t).replace(/^[^,]*, /, ""); return t.slice(0, 4) === heute().slice(0, 4) ? d : `${d} ${t.slice(0, 4)}`; }
function iniStand(x) {
  const p = iniPlan(x.id), n = x.schritte.filter((_, i) => p.haken[i]).length;
  return { n, g: x.schritte.length, fertig: !!p.fertig && n === x.schritte.length, war: p.war, angefangen: n > 0 };
}
/* Illustration der Kachel: Laterne, drei Becher, Sterne – Kurzschrift wie ICF (f-x / l-x, Dunkelmodus über --i-*) */
const INI_ILL = `<g class="ini-sterne"><path class="y" d="M7 8l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2L4.1 10.2l2-.3Z"/><circle class="y" cx="16" cy="5" r="1.1"/><circle class="y" cx="41" cy="7" r="1.3"/><path class="y" d="M33 3.4l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.3.7.3-1.4-1-1 1.4-.2Z"/></g>
  <path class="-k" stroke-width="1.6" d="M24 3v4"/><path class="H" d="M20.4 9.4h7.2l-1-2.4h-5.2Z"/><rect class="H" x="19" y="9" width="10" height="2.4" rx="1"/>
  <path class="c" d="M19.6 11.4h8.8l1 12.6H18.6Z"/><g class="ini-licht"><ellipse class="y" cx="24" cy="18.6" rx="2.6" ry="3.8"/><ellipse class="Y" cx="24" cy="19.4" rx="1.2" ry="2"/></g>
  <path class="-H" stroke-width="1.4" d="M22 11.6l-.6 12.2M26 11.6l.6 12.2"/><rect class="H" x="17.6" y="23.6" width="12.8" height="2.4" rx="1"/>
  <ellipse class="e" cx="24" cy="44" rx="21" ry="2.6"/>
  <g><path class="r" d="M4.6 31h11l-1.4 12H6Z"/><path class="-r" stroke-width="2" d="M15.2 33.4c2.6 0 3.2 3.6.2 4.2"/><path class="R" d="M4.6 31h11v2H4.6Z"/><path class="-w" stroke-width="1" stroke-linecap="round" d="M8 27c-1-1.4 1-2.2 0-3.8M11.6 27.4c-1-1.4 1-2.2 0-3.8"/></g>
  <g><path class="b" d="M18.6 30h10.8l-1.4 13h-8Z"/><path class="-b" stroke-width="2" d="M29 32.4c2.6 0 3.2 3.6.2 4.2"/><path class="B" d="M18.6 30h10.8v2H18.6Z"/></g>
  <g><path class="g" d="M32.4 31h11l-1.4 12h-8.2Z"/><path class="-g" stroke-width="2" d="M43 33.4c2.6 0 3.2 3.6.2 4.2"/><path class="G" d="M32.4 31h11v2h-11Z"/><path class="-w" stroke-width="1" stroke-linecap="round" d="M36 27c-1-1.4 1-2.2 0-3.8M39.6 27.4c-1-1.4 1-2.2 0-3.8"/></g>`;
function iniKachel() {
  const l = iniListe(); if (!l.length) return "";
  const geplant = l.filter(x => iniStand(x).angefangen && !iniStand(x).war).length;
  // UX C3/D: einheitliche .ort-karte statt Petrol-Schild; die Laterne bleibt als Bild
  return `<section class="abschnitt ini-abschnitt"><button class="kachel breit ort-karte ini-karte" data-act="ini-auf" aria-label="${esc("Ich lade ein: " + l.length + (l.length === 1 ? " kleine Unternehmung" : " kleine Unternehmungen") + (geplant ? ", " + geplant + " in Planung" : ""))}">
    <span class="ort-bild ini-bild" aria-hidden="true"><svg class="ic-f" viewBox="0 0 48 48">${_icfKlassen(INI_ILL)}</svg></span>
    <span class="ort-text"><span class="titel">Ich lade ein</span>
    <span class="unter">Kleine Unternehmungen für 2–4 Leute, meist draußen${geplant ? ` · ${geplant} in Planung` : ""}</span></span>${ic("pfeil", "pfeil")}</button></section>`;
}
/* Kopfbild im Blatt: Laterne mit drei Bechern auf einer Bank im Schnee, Sterne am Abendhimmel (still; die Laterne leuchtet
   beim Öffnen einmal kurz auf, unter „ruhig“ nicht). Steht über dem Text, nie dahinter. */
function iniKopfbild() {
  return `<div class="ini-kopf" aria-hidden="true"><svg class="ic-f ini-kopf-svg" viewBox="-30 -4 108 56" preserveAspectRatio="xMidYMid meet">${_icfKlassen(`
    <g class="ini-himmel"><circle class="y" cx="-20" cy="6" r=".9"/><circle class="y" cx="-8" cy="14" r=".7"/><circle class="y" cx="58" cy="4" r="1"/><circle class="y" cx="70" cy="16" r=".8"/><path class="y" d="M62 9.6l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.3.7.3-1.4-1-1 1.4-.2Z"/><path class="y" d="M-16 22l.5 1.1 1.2.2-.9.8.2 1.2-1-.6-1.1.6.2-1.2-.9-.8 1.2-.2Z"/></g>
    <path class="e" d="M-30 44 Q-10 40 10 43 Q30 46 50 42 Q66 40 78 43 V52 H-30Z"/>
    <g><path class="-H" stroke-width="1.6" d="M-24 46V31M-6 46V31"/><rect class="h" x="-27" y="29" width="24" height="3" rx="1.2"/><rect class="h" x="-27" y="35" width="24" height="3" rx="1.2"/><rect class="H" x="-28" y="38" width="26" height="2.4" rx="1"/></g>
    <g><path class="-H" stroke-width="1.6" d="M54 46V31M72 46V31"/><rect class="h" x="51" y="29" width="24" height="3" rx="1.2"/><rect class="h" x="51" y="35" width="24" height="3" rx="1.2"/><rect class="H" x="50" y="38" width="26" height="2.4" rx="1"/></g>
    ${INI_ILL}`)}</svg></div>`;
}
function iniUebersicht() {
  const l = iniListe(), bald = iniBald();
  const karte = x => { const s = iniStand(x);
    const marke = s.war ? `<span class="ini-marke ini-war">War schön · ${esc(iniDatum(s.war))}</span>` : s.fertig ? `<span class="ini-marke ini-fertig">Alles organisiert</span>` : s.angefangen ? `<span class="ini-marke">In Planung · ${s.n} von ${s.g}</span>` : "";
    return `<button class="liste-zeile ini-zeile c-ton-${x.ton || "moos"}" data-act="ini-idee" data-id="${x.id}">${ic(x.icon || "stern")}<span class="text"><span class="titel">${esc(x.titel)}</span><br><span class="unter">${esc(x.wann)} · ${esc(x.gruppe)} Leute${x.ortTag ? " · " + esc(x.ortTag) : ""}</span>${marke ? `<br>${marke}` : ""}</span>${ic("pfeil", "pfeil")}</button>`; };
  return `${iniKopfbild()}<p style="margin-top:0">Kleine Unternehmungen, die du anstößt – mit zwei, drei Leuten und viel frischer Luft. Zu jeder gibt’s „Was zu tun ist“ und eine fertige Einladung.</p>
    <div class="liste ini-liste">${l.map(karte).join("")}</div>
    ${bald.length ? `<p class="klein" style="margin-top:14px">Bald wieder dran: ${esc(bald.map(x => x.titel).join(", "))}.</p>` : ""}
    <p class="klein" style="margin-top:8px">Ist „Was zu tun ist“ ganz abgehakt, gibt’s ${INI_TALER} Taler fürs Organisieren.</p>`;
}
/* Kleiner Verweis aus anderen Blättern (Winter, Ausflug planen, Sternbilder): „Lieber selbst einladen? → Ich lade ein“.
   Mit id öffnet er gleich diese Unternehmung (z. B. "ini-planetarium"), sofern sie gerade dran ist. */
function iniVerweisHTML(frage, id) {
  const l = iniListe(); if (!l.length) return "";
  const x = id && l.find(y => y.id === id);
  return `<p class="ini-verweis"><button class="link-knopf" ${x ? `data-act="ini-idee" data-id="${esc(x.id)}"` : `data-act="ini-auf"`}>${esc(frage || "Lieber selbst einladen?")} → ${esc(x ? x.titel : "Ich lade ein")}</button></p>`;
}
function iniSheet() {
  sheet({ titel: "Ich lade ein", id: "ini", inhalt: iniUebersicht() });
  if (REDUCED()) return; // ruhig: Laterne steht gleich im Endbild
  const k = aktuellesSheet() && aktuellesSheet().querySelector(".ini-kopf");
  if (k) { setTimeout(() => k.classList.add("spielt"), 250); setTimeout(() => k.classList.remove("spielt"), 1400); }
}
function iniIdeeInhalt(id) {
  const x = iniIdee(id); if (!x) return "";
  const p = iniPlan(id), s = iniStand(x), o = x.ort || {};
  let h = `<div class="ini-fakten"><p><b>Wann:</b> ${esc(x.wann)}</p><p><b>Wie viele:</b> ${esc(x.gruppe)} Leute</p></div>
    <p class="ini-luft">${ic("blatt")}<span>${esc(x.luft)}</span></p>`;
  h += `<h3>Was zu tun ist</h3><div class="ini-schritte">${x.schritte.map((t, i) => { const an = !!p.haken[i];
    return `<button class="ini-schritt${an ? " an" : ""}" data-act="ini-haken" data-id="${x.id}" data-i="${i}" aria-pressed="${an}">${ic(an ? "boxhaken" : "box")}<span>${esc(t)}</span></button>`; }).join("")}</div>
    <p class="klein ini-stand" role="status">${s.fertig ? `Alles organisiert – Hut ab, Gastgeberin.` : `${s.n} von ${s.g} erledigt`}</p>`;
  if (id === "ini-planetarium") h += iniSterneKnopf();
  if (o.name) h += `<h3>Ort</h3><div class="bogen mulde ini-ort"><p style="margin:0;font-weight:700">${esc(o.name)}</p>${o.adresse ? `<p class="klein" style="margin:2px 0 0">${esc(o.adresse)}</p>` : ""}${o.wer ? `<p class="klein" style="margin:2px 0 0">Telefon: ${esc(o.wer)}</p>` : ""}
    ${o.tel || x.quelle ? `<div class="stapel" style="margin-top:10px">${o.tel ? `<a class="knopf zweit voll" href="tel:${esc(o.tel)}">${ic("telefon")} Anrufen: ${esc(o.telText || o.tel)}</a>` : ""}${x.quelle ? `<a class="knopf leise voll" href="${esc(x.quelle)}" target="_blank" rel="noopener">Mehr dazu ↗</a>` : ""}</div>` : ""}</div>`;
  h += `<h3>Einladung</h3><p class="klein" style="margin-top:0">Ändern darfst du alles. Dann kopieren oder direkt in WhatsApp – dort suchst du aus, an wen.</p>
    <textarea id="ini-text" class="text ini-text" rows="4" aria-label="Einladungstext">${esc(iniEinladungText(x))}</textarea>
    <div class="zeile ini-teilen"><button class="knopf zweit" data-act="ini-kopie" data-id="${x.id}">Text kopieren</button><button class="knopf zweit" data-act="ini-wa" data-id="${x.id}">${ic("sprechen")} WhatsApp</button></div>`;
  h += p.war ? `<p class="ini-war-text">${ic("herz")} Hat stattgefunden am ${esc(datumLang(p.war))}. <button class="link-knopf" data-act="ini-war-weg" data-id="${x.id}">Doch nicht</button></p>`
    : `<button class="knopf leise voll" style="margin-top:14px" data-act="ini-war" data-id="${x.id}">Hat stattgefunden</button>`;
  return h;
}
function iniIdeeSheet(id) { const x = iniIdee(id); if (!x) return; sheet({ titel: x.titel, id: "ini-idee", inhalt: iniIdeeInhalt(id), onclose: () => setTimeout(iniAuffrischen, 30) }); }
function iniAuffrischen() {
  const sh = document.querySelector(`#ebene .sheet[data-id="ini"]:not(.zu)`); if (!sh) return;
  const sc = sh.querySelector(".sheet-inhalt"), y = sc.scrollTop; sc.innerHTML = iniUebersicht(); sc.scrollTop = y; armHaptics();
}
function iniInhaltNeu(id) { const ta = document.getElementById("ini-text"), txt = ta ? ta.value : null; sheetInhalt(iniIdeeInhalt(id)); if (txt != null) { const t2 = document.getElementById("ini-text"); if (t2) t2.value = txt; } }
function iniHaken(id, i) {
  const x = iniIdee(id); if (!x || !x.schritte[i]) return;
  const I = iniS(), p = iniPlanAktuell(id, true);
  if (p.haken[i]) { delete p.haken[i]; haptik("auswahl"); speichern(); iniInhaltNeu(id); return; }
  p.haken[i] = heute(); haptik("auswahl");
  const alle = x.schritte.every((_, j) => p.haken[j]);
  let lohn = 0;
  if (alle && !p.fertig) { p.fertig = heute(); const k = `${id}:${iniSaison()}`; if (!I.taler[k]) { I.taler[k] = heute(); S.taler = (Number(S.taler) || 0) + INI_TALER; lohn = INI_TALER; } }
  speichern(); iniInhaltNeu(id);
  if (alle) {
    haptik("erfolg");
    const st = aktuellesSheet() && aktuellesSheet().querySelector(".ini-stand");
    if (st && !REDUCED()) { st.classList.add("ini-glanz"); setTimeout(() => st.classList.remove("ini-glanz"), 1200); }
    toast(`Alles organisiert!${lohn ? ` +${lohn} Taler` : ""}\nHühnchen: „Gastgeberin des Monats. Ich mach schon mal Platz auf der Bank.“`, { erfolg: true });
  }
}
function iniEinladung(id) { const ta = document.getElementById("ini-text"), x = iniIdee(id); return ((ta && ta.value) || (x && iniEinladungText(x)) || "").trim(); }
function iniWhatsApp(id) {
  const t = iniEinladung(id); if (!t) return;
  const u = `https://wa.me/?text=${encodeURIComponent(t)}`; // ohne Nummer: Rita wählt in WhatsApp selbst, an wen
  try { window.open(u, "_blank"); } catch (e) { location.href = u; }
}
function iniWar(id, an) {
  const p = iniPlanAktuell(id, true);
  p.war = an ? heute() : ""; speichern(); haptik("auswahl"); iniInhaltNeu(id);
  if (an) toast("Schön, dass es geklappt hat.");
}

/* ---------- 4. „Neu für dich“: Planetarium (einmalig) ---------- */
(function () {
  if (typeof NFD_ENTDECKEN === "undefined" || NFD_ENTDECKEN.some(x => x.id === "planetarium")) return;
  NFD_ENTDECKEN.unshift({ id: "planetarium",
    frei: () => heute() <= "2027-01-31" && !!ideeVon("SD750") && !i2Gemacht("SD750") && !i2Varianten("SD750").length && !S.eintraege.some(e => e.idee === "SD750"),
    text: () => A("Ins Planetarium? Bis Ende Januar läuft dort die „Sternstunde“: ein Flug durchs Weltall und zurück zum Sternenhimmel über Berlin. Hühnchen hält schon mal nach dem Polarstern Ausschau.", "Ins Planetarium? Bis Ende Januar läuft dort die „Sternstunde“: ein Flug durchs Weltall und zurück zum Sternenhimmel über Berlin."),
    knopf: () => "Shows ansehen" });
  if (typeof ENT_ILL !== "undefined") ENT_ILL.planetarium = `<path class="b" d="M4 30a20 20 0 0 1 40 0Z"/><path class="B" d="M44 30a20 20 0 0 0-8.6-16.4A20 20 0 0 1 40 30Z"/><g class="ent-sterne"><path class="y" d="M14 16l1 2.1 2.3.4-1.7 1.6.4 2.3-2-1.1-2.1 1.1.4-2.3-1.7-1.6 2.3-.4Z"/><path class="y" d="M30 10.4l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.5.8.3-1.6-1.2-1.1 1.7-.2Z"/><circle class="w" cx="22" cy="12" r="1"/><circle class="w" cx="36" cy="20" r="1.1"/><circle class="w" cx="10" cy="25" r=".9"/><circle class="w" cx="25" cy="22" r="1"/></g><path class="-w" stroke-width=".8" stroke-dasharray="1.4 1.6" d="M14 18.4 22 12l8-.6"/><rect class="H" x="2" y="30" width="44" height="4" rx="1.6"/><path class="h" d="M8 34h32l-2 9H10Z"/><rect class="H" x="20" y="36" width="8" height="7" rx="1"/>`;
  if (typeof entdeckenOeffnen === "function") { const alt = entdeckenOeffnen; entdeckenOeffnen = function (id) { if (id === "planetarium") { ideeSheet("SD750"); return; } return alt(id); }; }
})();

/* ---------- Aktionen (in main.js aktion() eingehängt, wie kurse.js) ---------- */
function ideen2Aktion(a, d, el, ev, alt) {
  switch (a) {
    case "idee-art": ideeArtSheet(d.id); return true;
    case "idee-art-ok": ideeArtSpeichern(d.id); return true;
    case "idee-erledigt": { // heute schon (auch „in der Art“) eingetragen? Dann nicht doppelt zählen
      if (S.eintraege.some(e => e.tag === heute() && e.idee === d.id)) { alleSheetsZu(); render({ halteScroll: true, ohneAnim: true }); toast("Steht heute schon drin – zählt einmal."); return true; }
      alt(a, d, el, ev); try { ideeGemachtMerken(d.id); } catch (e) { } return true; }
    case "i2-wuerfel": i2WuerfelSheet(); return true;
    case "i2-sterne": if (typeof sterneSheet === "function") sterneSheet(); return true;
    case "i2-wuerfeln": i2Wuerfeln(); return true;
    case "i2-wurf-gemacht": i2WurfGemacht(); return true;
    case "ini-auf": iniSheet(); return true;
    case "ini-idee": iniIdeeSheet(d.id); return true;
    case "ini-haken": iniHaken(d.id, Number(d.i)); return true;
    case "ini-kopie": { const t = iniEinladung(d.id); if (t) kopieren(t, "Einladung kopiert.\nIn WhatsApp lange ins Schreibfeld tippen und „Einfügen“ wählen."); return true; }
    case "ini-wa": iniWhatsApp(d.id); return true;
    case "ini-war": iniWar(d.id, true); return true;
    case "ini-war-weg": iniWar(d.id, false); return true;
    case "ang-ort": ANG_ORT = d.v || ""; haptik("auswahl"); sheetInhalt(angeboteInhalt()); return true; // Ort-Filter der Angebote (views.js)
  }
  return false;
}
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    try { if (ideen2Aktion(a, d || {}, el, ev, alt)) return; } catch (e) { console.warn(e); return; }
    return alt(a, d, el, ev);
  };
})();

/* iPhone-Haptik für eigene Knöpfe, die nicht in HAPSEL (core.js) stehen: gleiches Muster wie armHaptics() */
function iniHap() {
  if (typeof IOS === "undefined" || !IOS || !S.vib || REDUCED()) return;
  $$(".ini-schritt").forEach(el => {
    if (el.querySelector(":scope>label.hap") || el.closest("a[href]")) return;
    const l = document.createElement("label"); l.className = "hap"; l.setAttribute("aria-hidden", "true");
    l.addEventListener("click", e => { if (e.target === l) e.stopPropagation(); });
    const i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1;
    l.appendChild(i); el.appendChild(l);
  });
}
(function () { if (typeof armHaptics !== "function") return; const alt = armHaptics; armHaptics = function () { const r = alt.apply(this, arguments); try { iniHap(); } catch (e) { } return r; }; })();

/* Kachel „Ich lade ein“: Laterne leuchtet einmal am Tag kurz auf, sobald die Kachel zu ≥ 60 % im Bild ist (wie entAnimArm). */
const INI_ANIM_KEY = "lichtung-ini-anim";
let INI_IO = null, INI_ANIM_TAG = "";
function iniAnimArm() {
  if (INI_IO) { INI_IO.disconnect(); INI_IO = null; }
  const k = document.querySelector("#main .ini-karte"); if (!k || REDUCED() || typeof IntersectionObserver === "undefined") return;
  const h = heute(); let gespielt = INI_ANIM_TAG === h; try { gespielt = gespielt || localStorage.getItem(INI_ANIM_KEY) === h; } catch (e) { }
  if (gespielt) return;
  const io = INI_IO = new IntersectionObserver(es => {
    const e = es[es.length - 1]; if (!e.isIntersecting || e.intersectionRatio < .6) return;
    io.disconnect(); if (INI_IO === io) INI_IO = null;
    if (document.hidden || REDUCED()) return;
    INI_ANIM_TAG = h; try { localStorage.setItem(INI_ANIM_KEY, h); } catch (x) { }
    k.classList.add("spielt");
  }, { threshold: [0, .6, 1] });
  io.observe(k);
}
(function () {
  if (typeof render !== "function") return;
  const alt = render;
  render = function (opt) { const r = alt(opt); try { iniAnimArm(); } catch (e) { } return r; };
})();
