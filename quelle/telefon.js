/* ============================================================
   Spaß-Telefon: mit Hühnchen, Max oder Christiane plaudern.
   27.12. (Ritas Wunsch): „Kurz plaudern“ ist raus – keine Auswahl mehr (telAuswahlSheet wird nirgends mehr geöffnet,
   „tel-auf“ schließt nur noch), kein „Jemand anderen anrufen“, kein „Nochmal anrufen“ (außer bei Elsbeth, Akte).
   Die Gesprächs-Maschine bleibt: Anrufe aus Besuchen (ereignisse.js „tel:…“), Elsbeth (hp.js) und Sebastian (fitness.js).
   Gespräche aus D.anrufe; noch nicht geführte kommen zuerst.
   Bei Max endet jedes Gespräch im Tschüss-Duell.
   ============================================================ */
const TEL_WER = { huhn: "Hühnchen", max: "Max", jane: "Christiane", greta: "Greta", pauli: "Pauli", micha: "Micha", dani: "Dani", linus: "Linus", elsbeth: "Elsbeth" };
const TEL_REIHE = ["huhn", "max", "jane", "greta", "pauli", "micha", "dani"];
let TEL = null;

function telBild(wer, gr) {
  if (wer === "huhn") return huhnSVG({ gr, kopf: true, stimmung: "spricht" });
  if (wer === "elsbeth" && typeof elsbethSVG === "function") return elsbethSVG(gr); // Akte Feuerkelch (hp.js)
  if (wer === "max") return maxSVG(gr);
  if (wer === "dani" && typeof daniSVG === "function") return daniSVG(gr);
  if (wer === "linus" && typeof linusSVG === "function") return linusSVG(gr);
  return ({ jane: janeSVG, greta: gretaSVG, pauli: pauliSVG, micha: michaSVG }[wer] || janeSVG)(gr);
}
function telAuswahlSheet() {
  const alle = D.anrufe || [], gef = S.anrufeGefuehrt || {};
  const zahl = w => alle.filter(a => a.wer === w).length, neu = w => alle.filter(a => a.wer === w && !gef[a.id]).length;
  // Sauberer Stapel: die Auswahl ersetzt ein laufendes Gespräch (nie zwei Sheets mit zwei „Schließen“)
  while (SHEETS.some(s => s.id === "tel-gespraech")) sheetZu();
  sheet({ titel: "Kurz plaudern", id: "telefon", inhalt: `<div class="tel-kopf">${typeof altesTelefonSVG === "function" ? altesTelefonSVG(64) : ""}<p class="klein" style="margin:0">Nur zum Spaß – niemand wird wirklich angerufen. Wählscheibe drehen musst du auch nicht.</p></div>
    <div class="tel-wahl">${TEL_REIHE.filter(w => (D.anrufe || []).some(a => a.wer === w)).map(w => `<button class="tel-kontakt" data-act="tel-ruf" data-wer="${w}"><span class="tel-rund">${telBild(w, 56)}</span><span class="titel">${TEL_WER[w]}</span><span class="unter">${zahl(w) ? (neu(w) ? "hat was zu erzählen" : "alles schon gehört – nochmal?") : "bald"}</span></button>`).join("")}</div>
` });
}
function telStarten(wer) {
  const alle = (wer === "elsbeth" ? (typeof hpAnrufe === "function" ? hpAnrufe() : []) : (D.anrufe || []).filter(a => a.wer === wer)).filter(a => !a.ab || typeof hpFrei !== "function" || wer === "elsbeth" || hpFrei(a.ab)); if (!alle.length) return; // Harry-Potter-Texte erst ab ihrem Kapitel
  const gef = S.anrufeGefuehrt || {}; const neu = alle.filter(a => !gef[a.id]);
  const pool = neu.length ? neu : alle;
  const g = pool[Math.floor(Math.random() * pool.length)];
  // Das Gespräch ersetzt die Auswahl (kein Stapel aus zwei Sheets); „Andere anrufen“ führt am Ende zurück zur Auswahl
  while (SHEETS.some(s => s.id === "tel-gespraech" || s.id === "telefon")) sheetZu();
  const neuTEL = { g, knoten: "start", verlauf: [], ende: false, duell: null };
  setTimeout(() => { TEL = neuTEL; const ich = neuTEL; sheet({ titel: TEL_WER[wer], id: "tel-gespraech", inhalt: telKlingeln(), onclose: () => { if (TEL === ich) TEL = null; } }); setTimeout(() => { if (TEL === ich && !ich.verlauf.length && ich.knoten === "start") telAbheben(); }, REDUCED() ? 600 : 2400); }, 240);
}
function telKlingeln() {
  return `<div class="tel-klingel">${telBild(TEL.g.wer, 110)}<p class="serif" style="font-size:1.2rem;margin:14px 0 4px">Es klingelt bei ${TEL_WER[TEL.g.wer]} …</p><p class="klein" style="margin:0 0 16px">Tuut … tuut …</p></div>`;
}
function telAbheben() { haptik("erfolg"); TEL.verlauf = []; TEL.knoten = "__warte"; telZeige(); telFigurSagt(TEL.g.knoten.start.sagt, () => { TEL.knoten = "start"; }, TEL.g.knoten.start); }
function telAnsicht() {
  const T = TEL, k = T.g.knoten[T.knoten];
  const bubbles = T.verlauf.map(([w, t, wer]) => `<div class="tel-zeile ${w}${wer && wer !== T.g.wer ? " tel-gast" : ""}">${w === "fig" ? `<span class="tel-mini">${telBild(wer || T.g.wer, 30)}</span>` : ""}<span class="tel-blase">${wer && wer !== T.g.wer ? `<span class="tel-wer">${esc(TEL_WER[wer] || "")}</span>` : ""}${esc(t)}</span></div>`).join("");
  const sp = T.sprecher || T.g.wer;
  let unten = "";
  if (T.duell) unten = telDuellHTML();
  else if (T.ende) unten = `<p class="klein" style="text-align:center;margin:12px 0 4px">Aufgelegt.</p><div class="stapel">${T.g.wer === "elsbeth" ? `<button class="knopf zweit voll" data-act="tel-nochmal" data-wer="${T.g.wer}">Nochmal anrufen</button>` : ""}<button class="knopf zweit voll" data-act="sheet-zu">Fertig</button></div>`;
  else if (k) unten = `<div class="tel-antworten">${k.antworten.map((a, i) => `<button class="knopf zweit voll" data-act="tel-antwort" data-i="${i}">${esc(a.text)}</button>`).join("")}</div>`;
  return `<div class="tel-kopf"><span class="tel-figur fig-idle">${telBild(sp, 44)}</span><span class="klein">${sp !== T.g.wer ? `${esc(TEL_WER[sp] || "")} ist kurz dran` : "im Gespräch"}</span></div><div class="tel-verlauf" id="tel-verlauf">${bubbles}</div>${unten}`;
}
function telZeige() { sheetInhalt(telAnsicht()); const v = $("#tel-verlauf"); const sc = aktuellesSheet()?.querySelector(".sheet-inhalt"); if (sc) sc.scrollTop = sc.scrollHeight; }
function telFigurSagt(text, dann, knoten) {
  // kleine Tipp-Pause, damit es nach Gespräch aussieht. knoten.wer: jemand anderes ist kurz dran (Linus), knoten.lacht: herzhaftes Lachen
  const T = TEL; if (!T) return;
  const wer = (knoten && knoten.wer) || T.g.wer, wechsel = wer !== (T.sprecher || T.g.wer);
  T.sprecher = wer; if (wechsel) telZeige();
  const v = $("#tel-verlauf"); if (v) v.insertAdjacentHTML("beforeend", `<div class="tel-zeile fig tippt"><span class="tel-mini">${telBild(wer, 30)}</span><span class="tel-blase">…</span></div>`);
  telMund(true);
  setTimeout(() => { if (TEL !== T) return; T.verlauf.push(["fig", text, wer]); if (dann) dann(); telZeige(); telMund(true); haptik("auswahl"); clearTimeout(T._mund); T._mund = setTimeout(() => telMund(false), 800);
    if (knoten && knoten.lacht && typeof maxLacht === "function") setTimeout(() => { if (TEL === T) maxLacht(aktuellesSheet()?.querySelector(".tel-kopf .tel-figur")); }, 350); }, REDUCED() ? 0 : 650);
}
/* Beim Sprechen bewegt sich der Mund – auch im Telefon */
function telMund(an) { const f = aktuellesSheet()?.querySelector(".tel-kopf .tel-figur"); if (f) f.classList.toggle("spricht", !!an); }
function telEnde() {
  const T = TEL; S.anrufeGefuehrt = S.anrufeGefuehrt || {}; const neu = !S.anrufeGefuehrt[T.g.id]; S.anrufeGefuehrt[T.g.id] = heute(); speichern();
  if (T.g.schluss) telFigurSagt(T.g.schluss, () => { if (T.g.wer === "max") T.duell = { n: 0, grenze: 2 + Math.floor(Math.random() * 4) }; else T.ende = true; }, { lacht: T.g.schlussLacht });
  else { if (T.g.wer === "max") T.duell = { n: 0, grenze: 2 + Math.floor(Math.random() * 4) }; else T.ende = true; telZeige(); }
}
function telDuellHTML() {
  const d = TEL.duell;
  if (d.fertig) return `<p class="klein" style="text-align:center;margin:12px 0 4px">${d.fertig === "rita" ? "Aufgelegt. Runde an dich!" : "Max hat aufgelegt. Aus Versehen, sagt er. Zählt nicht. Revanche beim nächsten Besuch!"}</p><div class="stapel"><button class="knopf zweit voll" data-act="sheet-zu">Fertig</button></div>`;
  return `<div class="tel-antworten"><button class="knopf zweit voll" data-act="tel-tschuess">Tschüss!</button>${d.n >= 2 ? `<button class="knopf haupt voll" data-act="tel-auflegen">Ich leg jetzt auf. Tschüss!</button>` : ""}</div>`;
}
function telAktion(a, d) {
  switch (a) {
    case "tel-auf": while (SHEETS.some(s => s.id === "tel-gespraech" || s.id === "telefon")) sheetZu(); return true; // Auswahl entfernt (27.12.)
    case "tel-ruf": case "tel-nochmal": telStarten(d.wer); return true;
    case "tel-ab": if (TEL) telAbheben(); return true;
    case "tel-antwort": {
      const k = TEL.g.knoten[TEL.knoten], ant = k && k.antworten[Number(d.i)]; if (!ant) return true;
      TEL.verlauf.push(["rita", ant.text]); haptik("auswahl");
      if (ant.weiter && TEL.g.knoten[ant.weiter]) { TEL.knoten = ant.weiter; const n = TEL.g.knoten[ant.weiter]; TEL.knoten = "__warte"; telZeige(); telFigurSagt(n.sagt, () => { TEL.knoten = ant.weiter; }, n); }
      else { TEL.knoten = "__ende"; telZeige(); telEnde(); }
      return true; }
    case "tel-tschuess": { const du = TEL.duell; du.n++; TEL.verlauf.push(["rita", TSCHUESS[Math.floor(Math.random() * TSCHUESS.length)]]);
      if (du.n >= du.grenze || (du.n >= 2 && Math.random() < .2)) { telZeige(); telFigurSagt("Ich leg jetzt auf. Tschüss!", () => { du.fertig = "max"; }); }
      else { telZeige(); telFigurSagt(TSCHUESS[Math.floor(Math.random() * TSCHUESS.length)]); }
      return true; }
    case "tel-auflegen": TEL.verlauf.push(["rita", "Ich leg jetzt auf. Tschüss!"]); TEL.duell.fertig = "rita"; S.tschuessSiege = (S.tschuessSiege || 0) + 1; speichern(); haptik("erfolg"); telZeige(); return true;
  }
  return false;
}
