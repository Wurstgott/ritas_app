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
/* Vorbelegung: heute schon gewählt → das; sonst wie beim letzten Mal, nur Training folgt ihrem Trainingsplan
   (UX-Prüfung 28.12.: „wie zuletzt“ lag beim Training sonst immer einen Tag daneben) */
function mwEntwurf() {
  if (!MW_ENTWURF) {
    const M = mwS(), h = heute();
    MW_ENTWURF = mwSauber(M.tage[h] || M.zuletzt || { e: 1, p: 1 });
    if (!M.tage[h]) { const tt = mwTrainingstag(h); if (tt !== null) MW_ENTWURF.t = tt ? 1 : 0; }
  }
  return MW_ENTWURF;
}
function mwSchalterHTML(w) {
  const tt = mwTrainingstag() === true;
  return `<div class="mw-schalter" role="group" aria-label="Was gehört heute dazu?">${MW_TEILE().map(x => {
    const an = !!w[x.k];
    if (x.k === "t" && tt) x = Object.assign({}, x, { unter: "Heute ist Trainingstag" });
    return `<button class="tf mw-teil${an ? " mw-an" : ""}" aria-pressed="${an}" data-act="mw-teil" data-k="${x.k}" data-fb="auswahl" aria-label="${esc(x.name)}: ${an ? "an" : "aus"}">${ic(x.icon)}<span class="mw-wort"><span class="mw-name">${esc(x.name)}</span><span class="tf-text mw-unter">${esc(x.unter)}</span></span><span class="mw-zu" aria-hidden="true"><span class="schalter${an ? " an" : ""}"></span><span class="mw-anaus">${an ? "An" : "Aus"}</span></span></button>`;
  }).join("")}</div>`;
}
function mwWahlHTML() {
  const w = mwEntwurf(), leer = !w.e && !w.t && !w.l && !w.p;
  return `<div class="tagesform tm-wahl mw-wahl" id="mw-wahl">${mwSchalterHTML(w)}
    <button class="knopf haupt voll mw-los" data-act="mw-los">${ic("haken")} ${leer ? "Heute ganz ohne Plan" : "So wird mein Tag"}</button></div>
    <div class="mw-schnell" role="group" aria-labelledby="mw-schnell-h"><span class="mw-schnell-text" id="mw-schnell-h">Oder mit einem Tipp:</span><span class="mw-schnell-knoepfe"><button class="tm-klein mw-vor" data-act="mw-vor" data-v="A">${ic("sonne")}<span>Bäume ausreißen</span></button><button class="tm-klein mw-vor" data-act="mw-vor" data-v="C">${ic("lampe")}<span>Ruhiger Tag</span></button></span></div>`;
}
/* ---------- Nach der Wahl: Name, kleine Zeichen der Schalter, was es heute bewirkt ---------- */
function mwWirkung(tag = heute()) {
  const tf = (S.tf || {})[tag], w = mwTag(tag) || {}, z = [];
  const TW = typeof TF_WIRKUNG === "object" ? TF_WIRKUNG : {};
  if (tf === "A" && TW.A) z.push(TW.A);
  if (w.t && typeof tmSportText === "function") { const st = tmSportText(tag); if (!(typeof fitKellerSheet === "function" && /^Obendrauf: Gymnastik, Training oder/.test(st))) z.push(st); } // allgemeiner Satz entfällt, die Zeile „Kleine Kraftrunde“ zeigt den Weg
  else if (w.l) z.push("Obendrauf: eine Runde laufen, wann es dir passt.");
  if (w.p) { const p = (D.pausenIdeen || []).filter(t => w.e || !/Einkauf|Wegen/.test(t)); /* ohne Erledigungen keine Idee „nach dem Einkauf“ */ if (p.length) z.push("Pause-Idee: " + p[hash32("pause" + S.seed + tag) % p.length]); }
  if ((tf === "C" || tf === "D") && TW[tf]) z.push(TW[tf]);
  if (!z.length && TW[tf]) z.push(TW[tf]);
  return z.slice(0, 2);
}
function mwGewaehltHTML(tf) {
  const m = mwVon() || { icon: "stern", name: tf, mw: {} }, w = m.mw || {};
  // Training führt in den Fitnessraum (Blindtest 27.12.: die Wahl lief sonst ins Leere)
  const fit = !!w.t && typeof fitKellerSheet === "function";
  const zeichen = MW_TEILE().filter(x => w[x.k]).map(x => x.k === "t" && fit
    ? `<button class="mw-marke mw-marke-knopf" data-act="fit-auf" aria-label="Training: in den Fitnessraum">${ic(x.icon)}${esc(x.name)}</button>`
    : `<span class="mw-marke">${ic(x.icon)}${esc(x.name)}</span>`).join("");
  const text = mwWirkung().map(t => `<span class="mw-zeile">${esc(t)}</span>`).join("");
  // Voreinstellung: ihr Name; selbst zusammengestellt: die eingeschalteten Teile als kleine Zeichen (Name = Liste, nicht doppelt)
  const vor = m.tf === "A" || m.tf === "D" || m.name === "Ruhiger Tag" || !zeichen;
  const titel = vor ? esc(m.name) : `<span class="mw-marken" aria-label="${esc(m.name)}">${zeichen}</span>`;
  return `<div class="bogen mulde tm-gewaehlt mw-gewaehlt">${ic(m.icon, "icon tm-ic")}<span class="tm-name">${titel}</span><span class="klein tm-text">${text}</span><button class="knopf klein leise tm-aendern" data-act="tf-aendern">Ändern</button>${fit ? `<button class="mw-fit" data-act="fit-auf">${ic("arme")}<span>Kleine Kraftrunde · in den Fitnessraum</span>${ic("pfeil", "icon mw-fit-pfeil")}</button>` : ""}</div>`;
}
/* Abends passende Chips zum Nachtragen (views.js abendkarteHTML) */
function mwAbendExtra(tag = heute()) {
  const w = mwTag(tag); if (!w) return [];
  const ids = [];
  if (w.t) ids.push("gymnastik", "krafttraining");
  if (w.l) ids.push("gehen");
  if (w.e) ids.push("einkauf", "arzt");
  if (w.p) ids.push("ruhe");
  return ids.filter(id => D.taetigkeiten.some(t => t.id === id));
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
