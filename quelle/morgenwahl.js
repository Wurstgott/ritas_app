/* ============================================================
   Morgenwahl zum Selbst-Zusammenstellen (Ritas Wunsch, Interview 27.12.: „Erledigung, Training, Laufen, Pausen
   einzeln, selbst zusammenstellen“; „Bäume ausreißen“ und „Ruhiger Tag“ bleiben).
   Vier große An/Aus-Schalter: Erledigungen (e), Training (t), Laufen (l), Pausen (p). Dazu zwei schnelle Voreinstellungen,
   die die Schalter passend setzen und gleich übernehmen: „Bäume ausreißen“ (e t l p) und „Ruhiger Tag“ (p).
   Zustand: S.mw = { tage: { "JJJJ-MM-TT": { e, t, l, p } }, zuletzt: { e, t, l, p } } (frisch/migrieren in core.js).
   Was die alten Varianten bewirkten, kommt aus den Schaltern:
     S.tf[tag] (Vorschläge, ✱, Filter, Ablenkung) – A: Bäume ausreißen (e t l, seit 28.12. mit Pausen – Blutdruck/Stoma) · C: weder Erledigungen noch
       Training noch Laufen · sonst B. S.tm[tag] bleibt für B wie bisher: Training oder Laufen → "sport", sonst "pause".
     „sport“-Wirkung (Erinnerung an Training aus „Mein Tag“) kommt von Training/Laufen, die Pause-Idee von Pausen,
     die Abend-Chips (views.js abendkarteHTML → tmAbendExtra) von allen vier Schaltern.
   Alte Spielstände: Tage ohne S.mw werden beim Lesen aus tf/tm abgeleitet (nichts wird umgeschrieben);
   mwMigrieren() repariert nur S.mw und setzt „zuletzt“ einmal aus dem jüngsten Tag.
   essen.js ruft mwVon/mwWahlHTML/mwGewaehltHTML/mwAbendExtra (Delegation am Anfang von tmVon, tmWahlHTML, tmGewaehltHTML,
   tmAbendExtra). Achtung: läuft NACH dem ersten render() – darum nur Funktionen und var.
   ============================================================ */
function MW_TEILE() {
  return [
    { k: "e", name: "Erledigungen", unter: "Einkauf, Bank, Arzt", icon: "tasche" },
    { k: "t", name: "Training", unter: "Kraftrunde, Gymnastik", icon: "arme" },
    { k: "l", name: "Laufen", unter: "eine Runde draußen", icon: "schuh" },
    { k: "p", name: "Pausen", unter: "Tee und Füße hoch", icon: "tasse" }
  ];
}
function MW_VOR() { return { A: { e: 1, t: 1, l: 1, p: 1 }, C: { e: 0, t: 0, l: 0, p: 1 } }; }
var MW_ENTWURF = null; // Schalter vor dem Übernehmen (nicht gespeichert)

function mwSauber(w) { const o = w && typeof w === "object" && !Array.isArray(w) ? w : {}; return { e: o.e ? 1 : 0, t: o.t ? 1 : 0, l: o.l ? 1 : 0, p: o.p ? 1 : 0 }; }
function mwGleich(a, b) { return ["e", "t", "l", "p"].every(k => !!a[k] === !!b[k]); }
function mwS() {
  if (!S.mw || typeof S.mw !== "object" || Array.isArray(S.mw)) S.mw = { tage: {}, zuletzt: null };
  if (!S.mw.tage || typeof S.mw.tage !== "object" || Array.isArray(S.mw.tage)) S.mw.tage = {};
  return S.mw;
}
/* aus einem alten Tag (nur tf/tm) die Schalter ableiten */
function mwAusAlt(tf, tm) {
  if (tf === "A") return { e: 1, t: 1, l: 1, p: 1 }; // seit 28.12.: volle Tage mit Pausen
  if (tf === "B") return tm === "sport" ? { e: 1, t: 1, l: 1, p: 0 } : { e: 1, t: 0, l: 0, p: 1 };
  if (tf === "C" || tf === "D") return { e: 0, t: 0, l: 0, p: 1 };
  return null;
}
function mwMigrieren() {
  const TAG = /^\d{4}-\d{2}-\d{2}$/, M = mwS();
  for (const k of Object.keys(M.tage)) { const v = M.tage[k]; if (!TAG.test(k) || !v || typeof v !== "object" || Array.isArray(v)) delete M.tage[k]; else M.tage[k] = mwSauber(v); }
  if (M.zuletzt && typeof M.zuletzt === "object") M.zuletzt = mwSauber(M.zuletzt);
  else {
    const tage = Object.keys(S.tf || {}).filter(k => TAG.test(k)).sort(), t = tage.pop();
    const w = t ? (M.tage[t] || mwAusAlt(S.tf[t], (S.tm || {})[t])) : null;
    M.zuletzt = w ? mwSauber(w) : null;
  }
  // Heute schon (vor dem Update) gewählt: die Schalter für heute einmal festhalten, damit „Ändern“ richtig vorbelegt ist
  const h = heute(), tf = (S.tf || {})[h];
  if (tf && !M.tage[h]) { const w = mwAusAlt(tf, (S.tm || {})[h]); if (w) M.tage[h] = w; }
}
/* Schalter eines Tages: gespeichert oder aus tf/tm abgeleitet; ohne Tagesform null */
function mwTag(tag = heute()) {
  const tf = (S.tf || {})[tag]; if (!tf) return null;
  const M = S.mw && S.mw.tage && S.mw.tage[tag];
  return M ? mwSauber(M) : mwAusAlt(tf, (S.tm || {})[tag]);
}
function mwTfAus(w) {
  if (!w.e && !w.t && !w.l) return "C";
  if (w.e && w.t && w.l) return "A"; // alles an = Bäume ausreißen, mit oder ohne Pausen
  return "B";
}
function mwListe(w) {
  const n = MW_TEILE().filter(x => w[x.k]).map(x => x.name);
  return n.length > 1 ? n.slice(0, -1).join(", ") + " und " + n[n.length - 1] : n[0] || "";
}
function mwName(tag = heute()) {
  const tf = (S.tf || {})[tag], w = mwTag(tag); if (!tf || !w) return "";
  if (tf === "A") return "Bäume ausreißen";
  if (tf === "C" && mwGleich(w, MW_VOR().C)) return "Ruhiger Tag";
  if (tf === "D") { const f = (D.tagesformen || []).find(x => x.id === "D"); return f ? f.name : "Ruhiger Tag"; }
  return mwListe(w) || "Ganz ohne Plan";
}
/* für essen.js tmVon: dasselbe Format wie D.tagesmodi (id bleibt "sport" | "pause" | "A".."D", damit tmModus() gilt) */
function mwVon(tag = heute()) {
  const tf = (S.tf || {})[tag], w = mwTag(tag); if (!tf || !w) return null;
  const id = tf === "B" ? ((S.tm || {})[tag] || (w.t || w.l ? "sport" : "pause")) : tf;
  const icon = tf === "A" ? "sonne" : tf === "C" || tf === "D" ? "lampe" : w.t ? "arme" : w.l ? "schuh" : w.e ? "tasche" : "tasse";
  const name = mwName(tag);
  return { id, tf, icon, name, kurz: name, mw: w };
}

/* ---------- Morgens: die Schalter ---------- */
/* Trainingstag laut ihrem Plan bzw. ihrer Gewohnheit „Training“ (fitness.js/fitkalender.js); null = kein Plan gewählt, dann zählt „wie zuletzt“ */
function mwTrainingstag(tag = heute()) {
  try {
    if (typeof fkPlanTage !== "function" || typeof fitS !== "function") return null;
    const F = fitS(), g = typeof fitGewohnheit === "function" ? fitGewohnheit() : null;
    if (!F.plan && !g) return null;
    const t = fkPlanTage(); if (!t.length) return null; // täglich: nichts vorgeben
    return t.includes(tagDatum(tag).getDay());
  } catch (e) { return null; }
}
/* Vorbelegung (Gremium + Blindtest 29.12.: „Die Wahl vom Vortag ist morgens noch an, muss ich erst ausmachen“):
   heute schon gewählt → das. Sonst je Schalter nach seiner Art:
     Erledigungen – nur mit Grund (Einkaufstag laut Essensplan oder ein Weg auf der To-do-Liste); gestrige Wege sind erledigt.
     Training     – nach ihrem Trainingsplan; ohne Plan aus (ein Training „wie gestern“ war der häufigste Fehlgriff).
     Laufen, Pausen – wie zuletzt: tägliche Gewohnheiten, die bleiben dürfen (Pausen ohne Vorgeschichte an).
   Jede Vorbelegung mit Grund sagt ihn in der Unterzeile. */
function mwGrundE(tag = heute()) {
  try {
    const ek = mwEinkaufHeute(); if (tag === heute() && ek.tag) return "Heute ist Einkaufstag";
    const n = mwWegeOffen().wege.length; return n ? (n === 1 ? "1 Weg auf der Liste" : n + " Wege auf der Liste") : "";
  } catch (e) { return ""; }
}
function mwEntwurf() {
  if (!MW_ENTWURF) {
    const M = mwS(), h = heute();
    if (M.tage[h]) MW_ENTWURF = mwSauber(M.tage[h]);
    else {
      const z = M.zuletzt ? mwSauber(M.zuletzt) : { e: 0, t: 0, l: 0, p: 1 }, tt = mwTrainingstag(h);
      MW_ENTWURF = { e: mwGrundE(h) ? 1 : 0, t: tt === true ? 1 : 0, l: z.l, p: M.zuletzt ? z.p : 1 };
    }
  }
  return MW_ENTWURF;
}
function mwSchalterHTML(w) {
  const tt = mwTrainingstag() === true;
  return `<div class="mw-schalter" role="group" aria-label="Was gehört heute dazu?">${MW_TEILE().map(x => {
    const an = !!w[x.k];
    if (x.k === "t" && tt) x = Object.assign({}, x, { unter: "Heute ist Trainingstag" });
    if (x.k === "e") { const g = mwGrundE(); if (g) x = Object.assign({}, x, { unter: g }); }
    return `<button class="tf mw-teil${an ? " mw-an" : ""}" aria-pressed="${an}" data-act="mw-teil" data-k="${x.k}" data-fb="auswahl" aria-label="${esc(x.name)}: ${an ? "an" : "aus"}">${ic(x.icon)}<span class="mw-wort"><span class="mw-name">${esc(x.name)}</span><span class="tf-text mw-unter">${esc(x.unter)}</span></span><span class="mw-zu" aria-hidden="true"><span class="schalter${an ? " an" : ""}"></span><span class="mw-anaus">${an ? "An" : "Aus"}</span></span></button>`;
  }).join("")}</div>`;
}
function mwWahlHTML() {
  const w = mwEntwurf(), leer = !w.e && !w.t && !w.l && !w.p;
  return `<div class="tagesform tm-wahl mw-wahl" id="mw-wahl">${mwSchalterHTML(w)}
    <button class="knopf haupt voll mw-los" data-act="mw-los">${ic("haken")} ${leer ? "Heute ganz ohne Plan" : "So wird mein Tag"}</button></div>
    <div class="mw-schnell" role="group" aria-labelledby="mw-schnell-h"><span class="mw-schnell-text" id="mw-schnell-h">Oder mit einem Tipp:</span><span class="mw-schnell-knoepfe"><button class="tm-klein mw-vor" data-act="mw-vor" data-v="A">${ic("sonne")}<span>Bäume ausreißen</span></button><button class="tm-klein mw-vor" data-act="mw-vor" data-v="C">${ic("lampe")}<span>Ruhiger Tag</span></button></span></div>`;
}
/* ---------- Nach der Wahl: Name, kleine Zeichen der Schalter, was es heute bewirkt ----------
   Wirkungs-Prüfung 29.12. (Max: „Verändert das Anklicken wirklich etwas?“): Erledigungen, Training und Laufen ergaben
   vorher dieselben Ideen und dieselbe Seite. Jetzt hat jeder Schalter über den Tag eine eigene, nützliche Zeile –
   aus dem, was es schon gibt (To-do-Liste, Einkaufsliste, Wetter, Fitnessraum, Kleine Uhr), keine neuen Bereiche:
     morgens (bis 12)  e: offene Wege aus der To-do-Liste, Einkaufstag · t: Kraftrunde-Knopf · l: Wetter und Tageslicht · p: Pause-Idee
     mittags (12–17)   e: was noch offen ist · t: „noch offen?“ bzw. „eingetragen“ · l: „noch hell bis …“ · p: Kleine Uhr 5 Min.
     abends (ab 17)    an vollen und gemischten Tagen: „Was davon war heute dabei?“ nur mit den gewählten Teilen (Chips wie die Abendkarte)
   Dazu (views.js): e und l holen Vorhandenes nach vorn (Einkauf und To-do-Liste bzw. „Heute raus?“), Ideen gewichtet nach Schaltern. */
// Achtung: start() läuft vor dieser Datei – daher als Funktion, nicht als var (sonst undefined beim ersten Aufbau)
function MW_WEGE_RE() { return /kauf|bank|arzt|ärzt|rezept|apothek|post|abhol|bring|amt|termin|praxis|friseur|reinigung|bezahl|überweis/i; }
function mwStunde() { return jetzt().getHours(); }
function mwPhase() { const s = mwStunde(); return s >= 17 || s < 4 ? "abend" : s >= 12 ? "mittag" : "morgen"; }
/* offene To-dos für Erledigungen: Wege (Einkauf, Bank, Arzt …) zuerst */
function mwWegeOffen() {
  const L = (S.liste || []).filter(x => x && !x.erledigt && typeof x.text === "string" && x.text.trim());
  const wege = L.filter(x => MW_WEGE_RE().test(x.text));
  return { wege, alle: L, heuteFertig: (S.liste || []).filter(x => x && x.erledigt === heute() && MW_WEGE_RE().test(x.text || "")) };
}
function mwEinkaufHeute() {
  try {
    const n = typeof ekOffen === "function" ? ekOffen().length : 0;
    const r = typeof esNaechsteRunde === "function" ? esNaechsteRunde() : null;
    return { n, tag: !!(r && r.start === heute()) };
  } catch (e) { return { n: 0, tag: false }; }
}
function mwSachen(n) { return n === 1 ? "1 Sache" : n + " Sachen"; }
/* Tageslicht: aus dem Wetter (Sonnenuntergang), sonst grob nach Monat für Berlin */
function mwHellBis(tag = heute()) {
  const W = S.wetter, d = W && Array.isArray(W.tage) ? W.tage.find(x => x && x.t === tag) : null;
  if (d && typeof d.unter === "string" && /T\d\d:\d\d/.test(d.unter)) return d.unter.slice(11, 16);
  return ["16:30", "17:00", "18:00", "20:00", "20:30", "21:30", "21:30", "20:30", "19:30", "18:00", "16:30", "16:00"][tagDatum(tag).getMonth()];
}
/* „Hell bis 15:59“ (aus dem Wetter) oder „Hell bis gegen 16 Uhr“ (grob nach Monat) */
function mwHellText(tag = heute()) {
  const z = mwHellBis(tag), genau = !!(mwWetterHeute(tag) || {}).unter;
  return genau ? `Hell bis ${z}` : `Hell bis gegen ${z.replace(/^0/, "").replace(":00", "").replace(":30", ".30")} Uhr`;
}
/* Mittags: wie lange es noch hell ist, als Zeitspanne (neu gegenüber morgens), dazu das Wetter in zwei Worten */
function mwRestHell(tag = heute()) {
  const z = mwHellBis(tag), [hh, mm] = z.split(":").map(Number), j = jetzt(), rest = hh * 60 + mm - (j.getHours() * 60 + j.getMinutes());
  const d = mwWetterHeute(tag), art = d && typeof wetterArt === "function" ? wetterArt(d.code) : "";
  const wetter = !d ? "" : art === "schnee" ? " Draußen liegt Schnee." : art === "regen" || d.regen >= 60 ? " Schirm mitnehmen." : "";
  const spanne = rest >= 150 ? `Noch gut ${Math.floor(rest / 60) === 2 ? "zwei" : Math.floor(rest / 60) === 3 ? "drei" : Math.floor(rest / 60)} Stunden hell` : rest >= 90 ? "Noch etwa anderthalb Stunden hell" : rest >= 50 ? "Noch etwa eine Stunde hell" : "Nur noch kurz hell";
  return `${spanne}, bis ${z.replace(/^0/, "")} Uhr. Eine Runde?${wetter}`;
}
function mwWetterHeute(tag = heute()) { const W = S.wetter; return W && Array.isArray(W.tage) ? W.tage.find(x => x && x.t === tag) || null : null; }
function mwLaufenSatz(tag = heute()) {
  const d = mwWetterHeute(tag), hell = mwHellText(tag), art = d && typeof wetterArt === "function" ? wetterArt(d.code) : "";
  if (!d) return `Eine Runde, wann es dir passt? ${hell}.`;
  const grad = Number.isFinite(d.max) ? ` bis ${Math.round(d.max)}°` : "";
  if (art === "schnee") return `Draußen Schnee${grad ? "," + grad : ""}. Feste Schuhe? ${hell}.`;
  if (art === "regen" || d.regen >= 60) return `Draußen${grad}, Regen wahrscheinlich. Mit Schirm, oder lieber kurz? ${hell}.`;
  return `Draußen${grad}${d.regen != null && d.regen < 30 ? ", eher trocken" : ""}. ${hell}.`;
}
function mwRundeDa() { return eintraegeAm(heute()).some(e => e.t === "gehen" || e.t === "ausflug" || e.t === "draussensitzen"); }
function mwSportDa() { return eintraegeAm(heute()).some(e => (typeof TM_SPORT_T === "function" ? TM_SPORT_T() : ["krafttraining", "gymnastik"]).includes(e.t)); }
function mwPauseDa() { const ab = new Date(jetzt()); ab.setHours(12, 0, 0, 0); return eintraegeAm(heute()).some(e => e.t === "ruhe" && (e.ts || 0) >= ab.getTime() - (typeof ZEITVERSATZ === "number" ? ZEITVERSATZ : 0)); }
/* Abends: die gewählten Teile als Chips (nur an vollen und gemischten Tagen; ruhige Tage behalten die Abendkarte allein) */
function mwRueckblickIds(tag = heute()) {
  const tf = (S.tf || {})[tag], w = mwTag(tag); if (!w || tf === "C" || tf === "D" || mwPhase() !== "abend") return [];
  const ids = [];
  if (w.e) ids.push("einkauf", "arzt");
  if (w.t) ids.push("krafttraining", "gymnastik");
  if (w.l) ids.push("gehen");
  if (w.p) ids.push("ruhe");
  return ids.filter(id => D.taetigkeiten.some(t => t.id === id));
}
/* Zeilen unter der Wahl: [{ k, text, knopf }] – je eingeschaltetem Teil höchstens eine, nach Tageszeit */
function mwZeilen(tag = heute()) {
  const tf = (S.tf || {})[tag], w = mwTag(tag) || {}, z = [], ph = mwPhase(), TW = typeof TF_WIRKUNG === "object" ? TF_WIRKUNG : {};
  const ruhig = tf === "C" || tf === "D", fit = !!w.t && typeof fitKellerSheet === "function";
  if (w.e) {
    const o = mwWegeOffen(), ek = mwEinkaufHeute(), wege = (o.wege.length ? o.wege : o.alle).slice(0, 2).map(x => x.text.trim());
    const teile = [];
    if (wege.length) teile.push(wege.join(", ") + ((o.wege.length || o.alle.length) > 2 ? " …" : ""));
    if (ek.tag && ek.n) teile.push(`Heute ist Einkaufstag: ${mwSachen(ek.n)} auf der Liste`);
    else if (ek.n) teile.push(`Einkaufsliste: ${mwSachen(ek.n)}`);
    if (ph === "mittag") {
      // Mittags (Blindtest 29.12.: „kaum Unterschied zu morgens“): was schon geschafft ist, was noch offen ist, und ein nützlicher Hinweis
      const fertig = o.heuteFertig.map(x => x.text.trim()), offen = o.wege.map(x => x.text.trim()), m = [];
      if (fertig.length) m.push(`Schon abgehakt: ${fertig.slice(0, 2).join(", ")}${fertig.length > 2 ? " …" : ""}`);
      if (offen.length) m.push(`Noch offen: ${offen.slice(0, 2).join(", ")}${offen.length > 2 ? " …" : ""}`);
      if (ek.n && (ek.tag || !offen.length)) m.push(ek.tag ? `Heute ist Einkaufstag: ${mwSachen(ek.n)} auf der Liste` : `Einkaufsliste: ${mwSachen(ek.n)}`);
      const wt = jetzt().getDay();
      if ((wt === 3 || wt === 5) && offen.some(t => /arzt|ärzt|praxis|rezept|dr\./i.test(t))) m.push(`Viele Praxen haben ${wt === 3 ? "mittwochs" : "freitags"} nachmittags zu. Vorher kurz anrufen?`);
      if (!m.length && !fertig.length) m.push("Liste und Einkauf sind leer");
      if (fertig.length && !offen.length && !ek.n) z.push({ k: "e", text: "Die Wege von der Liste sind abgehakt." });
      else z.push({ k: "e", text: m.map(x => /[?.]$/.test(x) ? x : x + ".").join(" ") });
    }
    else if (teile.length) z.push({ k: "e", text: teile.join(". ") + "." });
    else z.push({ k: "e", text: "Liste und Einkauf sind leer. Was steht an?" });
  }
  if (w.t) {
    if (mwSportDa()) z.push({ k: "t", text: "Training ist eingetragen." });
    else if (ph === "mittag") z.push({ k: "t", text: "Noch offen. Passt eine kleine Runde am Nachmittag?", knopf: fit ? "fit" : "" });
    else if (!fit && typeof tmSportText === "function") z.push({ k: "t", text: tmSportText(tag).replace(/^Obendrauf: /, "") });
  }
  if (w.l) {
    const hell = mwHellBis(tag), spaet = ph !== "morgen" && jetzt().toTimeString().slice(0, 5) >= hell;
    if (mwRundeDa()) z.push({ k: "l", text: "Die Runde ist eingetragen." });
    else if (ph === "mittag") z.push({ k: "l", text: spaet ? "Schon dunkel draußen. Morgen wieder?" : mwRestHell(tag) });
    else z.push({ k: "l", text: mwLaufenSatz(tag) });
  }
  if (w.p) {
    if (ph === "mittag" && !mwPauseDa()) z.push({ k: "p", text: "Zeit für Tee und Füße hoch?", knopf: S.timer ? "" : "pause" });
    else if (ph !== "abend") { const p = (D.pausenIdeen || []).filter(t => w.e || !/Einkauf|Wegen/.test(t)); if (p.length) z.push({ k: "p", text: "Pause-Idee: " + p[hash32("pause" + S.seed + tag) % p.length] }); }
  }
  if (ruhig && TW[tf]) z.push({ k: "r", text: TW[tf] });
  return z;
}
function mwWirkung(tag = heute()) { return mwZeilen(tag).map(x => x.text); } // alter Name (Texte ohne Knöpfe)
function mwGewaehltHTML(tf) {
  const m = mwVon() || { icon: "stern", name: tf, mw: {} }, w = m.mw || {};
  // Training führt in den Fitnessraum (Blindtest 27.12.: die Wahl lief sonst ins Leere)
  const fit = !!w.t && typeof fitKellerSheet === "function" && !mwSportDa();
  // Blindtest 29.12.: Training war als Link unterstrichen, Laufen nicht – jetzt alle gleich (der Weg in den Fitnessraum ist der Knopf darunter)
  const an = MW_TEILE().filter(x => w[x.k]);
  const zeichen = an.length > 1 ? an.map(x => `<span class="mw-marke">${ic(x.icon)}${esc(x.name)}</span>`).join("") : "";
  const rb = mwRueckblickIds(), alle = rb.length ? [] : mwZeilen();
  // Zeilen mit Knopf stehen nur als Knopf da (kürzer bei vielen Schaltern)
  const kn = { fit: alle.some(x => x.knopf === "fit"), pause: alle.some(x => x.knopf === "pause") }, zeilen = alle.filter(x => !x.knopf);
  const viele = ["e", "t", "l", "p"].filter(k => w[k]).length > 1; // mehrere Schalter: Zeilen mit Namen, damit klar ist, was wozu gehört
  const NAME = { e: "Erledigungen", t: "Training", l: "Laufen", p: "Pausen" };
  const text = zeilen.map(x => `<span class="mw-zeile mw-zeile-${x.k}">${viele && NAME[x.k] ? `<span class="mw-zeile-wer">${esc(NAME[x.k])}:</span> ` : ""}${esc(viele && x.k === "p" ? x.text.replace(/^Pause-Idee: /, "") : x.text)}</span>`).join("")
    || (rb.length ? `<span class="mw-zeile">Was davon war heute dabei?</span>` : "");
  // Voreinstellung: ihr Name; selbst zusammengestellt: die eingeschalteten Teile als kleine Zeichen (Name = Liste, nicht doppelt)
  const vor = m.tf === "A" || m.tf === "D" || m.name === "Ruhiger Tag" || !zeichen;
  const titel = vor ? esc(m.name) : `<span class="mw-marken" aria-label="${esc(m.name)}">${zeichen}</span>`;
  let unten = "";
  if (rb.length) { const da = new Set(eintraegeAm(heute()).map(e => e.t)); unten += `<div class="chips mw-rueckblick" role="group" aria-label="Was davon war heute dabei?">${rb.map(id => chip(da.has(id), ({ gymnastik: "Gymnastik", arzt: "Bank oder Arzt" })[id] || tat(id).kurz, da.has(id) ? "disabled" : `data-act="abend" data-t="${id}"`)).join("")}</div>`; }
  else {
    if (fit && mwPhase() !== "abend") unten += `<button class="mw-knopf mw-fit" data-act="fit-auf">${ic("arme")}<span>${kn.fit ? "Kraftrunde noch offen? Übungen ansehen" : "Kleine Kraftrunde: Übungen ansehen"}</span>${ic("pfeil", "icon mw-fit-pfeil")}</button>`;
    if (kn.pause) unten += `<button class="mw-knopf mw-pause" data-act="timer-start" data-t="ruhe" data-min="5" data-name="Pause">${ic("tasse")}<span>Zeit für Tee? Kleine Uhr, 5 Minuten</span>${ic("pfeil", "icon mw-fit-pfeil")}</button>`;
  }
  // mehrere Schalter: die kleinen Zeichen tragen die Symbole, das große Symbol links entfällt (sonst doppelt, Blindtest 29.12.)
  return `<div class="bogen mulde tm-gewaehlt mw-gewaehlt${vor ? "" : " mw-ohne-ic"}">${vor ? ic(m.icon, "icon tm-ic") : ""}<span class="tm-name">${titel}</span><span class="klein tm-text">${text}</span><button class="knopf klein leise tm-aendern" data-act="tf-aendern">Ändern</button>${unten ? `<div class="mw-unten">${unten}</div>` : ""}</div>`;
}
/* Abends passende Chips zum Nachtragen (views.js abendkarteHTML). Stehen sie schon in der Karte oben (mwRueckblickIds), nicht doppelt. */
function mwAbendExtra(tag = heute()) {
  const w = mwTag(tag); if (!w) return [];
  if (mwRueckblickIds(tag).length) return [];
  const ids = [];
  if (w.t) ids.push("gymnastik", "krafttraining");
  if (w.l) ids.push("gehen");
  if (w.e) ids.push("einkauf", "arzt");
  if (w.p) ids.push("ruhe");
  return ids.filter(id => D.taetigkeiten.some(t => t.id === id));
}
/* Heute (views.js): Vorhandenes nach vorn holen – tagsüber, nicht an ruhigen Tagen */
function mwVorne() {
  const tf = (S.tf || {})[heute()], w = mwTag() || {}, ph = mwPhase();
  if (!tf || tf === "C" || tf === "D" || ph === "abend") return { erl: false, raus: false };
  return { erl: !!w.e, raus: !!w.l && !mwRundeDa() };
}
/* Ideen „Jetzt vielleicht“: je eingeschaltetem Teil eine passende Idee nach vorn (eine bleibt Überraschung) */
function mwPasst(k, v) {
  const kat = String(v.kat || ""), t = typeof tat === "function" ? tat(v.t || "frei") : {};
  if (k === "l") return kat === "Draußen & Wald" || !!(t && t.draussen) || /draußen|unterwegs/i.test(v.haltung || "");
  if (k === "t") return /^(Körper|Tanz)$/.test(kat);
  if (k === "p") return /^(Hören|Musik|Lesen|Tee & Wärme|Sinne)$/.test(kat);
  if (k === "e") return /^(Ordnen|Listen|Handy|Gut geschützt|Essen)$/.test(kat);
  return false;
}
/* Blindtest 3 (29.12.): alle drei Plätze passend zur Wahl (reihum je Teil), keine Hausarbeit ohne „Erledigungen“,
   und ab Mittag einmal eine neue Auswahl (ist die Runde schon gelaufen, rückt Laufen nach hinten) */
function mwHausarbeit(v) { return /^(Ordnen|Gut geschützt)$/.test(String(v.kat || "")) || v.t === "ordnung" || /putz|entstaub|aufräum|wisch|staubsaug|fenster putz/i.test((v.titel || "") + " " + (v.text || "")); }
function mwVorschlaege(tf, n, key) {
  const w = mwTag();
  if (!w || tf === "C" || tf === "D") return vorschlaege(tf, n, key);
  const nach = mwPhase() !== "morgen", basis = vorschlaege(tf, 80, key + (nach ? "-n" : ""));
  let ks = ["l", "t", "p", "e"].filter(k => w[k]);
  if (nach && ks.length > 1 && ks.includes("l") && typeof mwRundeDa === "function" && mwRundeDa()) ks = ks.filter(k => k !== "l").concat("l");
  const ok = v => w.e || !mwHausarbeit(v), out = [];
  for (let r = 0; r < n && out.length < n; r++) for (const k of ks) {
    if (out.length >= n) break;
    const v = basis.find(x => !out.includes(x) && ok(x) && mwPasst(k, x)); if (v) out.push(v);
  }
  for (const v of basis) { if (out.length >= n) break; if (!out.includes(v) && ok(v)) out.push(v); }
  return out;
}
/* Hühnchens Satz zur Wahl */
function mwHuhnSatz(w, tf) {
  const v = tf === "A" ? ["Bäume ausreißen? Dann los! Ich feuer dich an."]
    : tf === "C" ? ["Ruhiger Tag. Ich mach’s mir mit dir gemütlich."]
    : w.t ? ["Training steht drin? Ich stell schon mal die Wasserflasche hin.", "Training heute. Ich guck sehr aufmerksam zu."]
    : w.l ? ["Eine Runde laufen? Ich halt hier die Stellung."]
    : w.e && !w.p ? ["Erledigungen ohne Pause? Dann mach ich die Pausen für dich mit."]
    : ["Das Wichtige und Pausen dazwischen. Klingt nach meinem Tagesplan.", "Erst das Wichtige, zwischendurch Tee. Ich halt dir den Platz warm."];
  return v[hash32("mwh" + S.seed + heute()) % v.length];
}

/* ---------- Übernehmen ---------- */
function mwUebernehmen(w, el, ev, alt) {
  const h = heute(), M = mwS(), tf = mwTfAus(w);
  M.tage[h] = mwSauber(w); M.zuletzt = mwSauber(w); MW_ENTWURF = null;
  alt("tf", { v: tf }, el || document.body, ev); // wie bisher: S.tf, Hühnchen, Besuch, Rendern (main.js; essen.js räumt S.tm)
  const T = typeof tmS === "function" ? tmS() : (S.tm = S.tm || {});
  if (tf === "B") T[h] = w.t || w.l ? "sport" : "pause"; else delete T[h];
  if (S.huhn && S.huhnSagt && S.huhnSagt.tag === h) S.huhnSagt.text = mwHuhnSatz(w, tf);
  speichern();
  mwZeigen();
}
/* Rückmeldung sichtbar halten: Die Wahl klappt zur kurzen Zeile zusammen – stand Rita weiter unten (Tipp-Knöpfe),
   lag die Bestätigung sonst über dem Bildschirmrand (Blindtest 28.12.). */
function mwZeigen() {
  setTimeout(() => {
    const g = document.querySelector(".mw-gewaehlt"); if (!g) return;
    const r = g.getBoundingClientRect();
    if (r.top >= 8 && r.bottom <= innerHeight - 100) return;
    const ruhig = typeof REDUCED === "function" ? REDUCED() : false;
    window.scrollTo({ top: Math.max(0, scrollY + r.top - 120), behavior: ruhig ? "auto" : "smooth" });
  }, (typeof REDUCED === "function" && REDUCED() ? 0 : 320) + 80); // main.js zeichnet nach 320 ms neu
}
function mwNeuZeichnen() {
  const alt = document.getElementById("mw-wahl"); if (!alt) { render({ halteScroll: true, ohneAnim: true }); return; }
  const w = mwEntwurf(), box = document.createElement("div"); box.innerHTML = mwWahlHTML();
  const neu = box.querySelector("#mw-wahl"); if (!neu) return;
  const fokus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : "";
  alt.replaceWith(neu);
  if (fokus) { const b = neu.querySelector(`[data-k="${fokus}"]`); if (b) b.focus({ preventScroll: true }); }
  if (typeof armHaptics === "function") armHaptics();
  return w;
}
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "mw-teil") {
      const k = d && d.k; if (!["e", "t", "l", "p"].includes(k)) return;
      const w = mwEntwurf(); w[k] = w[k] ? 0 : 1; haptik("auswahl");
      mwNeuZeichnen();
      const x = MW_TEILE().find(y => y.k === k); if (x) sag(`${x.name}: ${w[k] ? "an" : "aus"}`);
      return;
    }
    if (a === "mw-los") { mwUebernehmen(mwEntwurf(), el, ev, alt); return; }
    if (a === "mw-vor") { const v = MW_VOR()[d && d.v]; if (!v) return; MW_ENTWURF = mwSauber(v); mwUebernehmen(MW_ENTWURF, el, ev, alt); return; }
    if (a === "tf-aendern") { const w = mwTag(); MW_ENTWURF = w ? mwSauber(w) : null; }
    if (a === "tm") { // alter Knopf (z. B. aus einem offenen alten Bild): wie die passenden Schalter
      const w = d && d.m === "sport" ? { e: 1, t: 1, l: 1, p: 0 } : { e: 1, t: 0, l: 0, p: 1 };
      mwUebernehmen(w, el, ev, alt); return;
    }
    if (a === "tf" && d && ["A", "B", "C", "D"].includes(d.v) && !(ev && ev.mwIntern)) {
      // alte „tf“-Knöpfe (z. B. Onboarding nutzt tf-onb, nicht dies): Schalter mitziehen, damit Name und Wirkung stimmen
      const r = alt(a, d, el, ev);
      const h = heute(), M = mwS();
      if (!M.tage[h] || mwTfAus(M.tage[h]) !== d.v) { const w = mwAusAlt(d.v, (S.tm || {})[h]); if (w) { M.tage[h] = w; speichern(); } }
      return r;
    }
    return alt(a, d, el, ev);
  };
})();
