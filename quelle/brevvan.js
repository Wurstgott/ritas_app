/* ============================================================
   Brieffreundin Karin aus Vimmerby: kleine Briefwechsel auf Schwedisch.
   Rita wählt vorformulierte Antworten; Übersetzung auf Wunsch.
   Karin schreibt dienstags und freitags; ein verpasster Brief bleibt liegen.
   Gelesene bleiben zum Nochmal-Lesen.
   ============================================================ */
let BV = null;
function karinSVG(gr = 44) { return karinKopfSVG(gr); }
/* ---------- Stufen (27.12.): Anfänger (sv-01 … sv-40) und Fortgeschritten (sv-f01 …, data-brevvan2.js) ----------
   Zustand: S.brev = { stufe: "anfang" | "fort", anfang: { gelesen: {id: tag}, tag: "", gelernt: {id: tag} }, fort: { … }, quiz: { tag: "", runden: 0 } }
   Alte Felder bleiben als Spiegel (alle Stufen zusammen): S.brevGelesen, S.brevGelernt, S.brevTag – andere Teile (Max-Briefe, Teilen) und
   ältere Sicherungen lesen sie weiter. bvS() übernimmt bei jedem Aufruf, was nur im Spiegel steht (z. B. nach dem Einspielen einer alten Sicherung). */
const BV_STUFEN = { anfang: { name: "Anfänger", text: "Kurze Briefe, jeder mit einem Wort des Tages." },
  fort: { name: "Fortgeschritten", text: "Längere Briefe: kleine Lesetexte, Vergangenheit, Gespräche wie im Alltag." } };
const BV_TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
function bvStufeVon(b) { return b && b.stufe === "fort" ? "fort" : "anfang"; }
function bvStufeVonId(id) { const b = (D.brevvan || []).find(x => x.id === id); return b ? bvStufeVon(b) : (/^sv-f/.test(id) ? "fort" : "anfang"); }
function bvS() {
  const o = v => v && typeof v === "object" && !Array.isArray(v), tage = v => { const r = {}; if (o(v)) for (const k of Object.keys(v)) if (typeof v[k] === "string" && BV_TAG_RE.test(v[k])) r[k] = v[k]; return r; };
  const neu = !o(S.brev); if (neu) S.brev = {};
  const K = S.brev;
  if (K.stufe !== "fort") K.stufe = "anfang";
  for (const st of ["anfang", "fort"]) { const L = o(K[st]) ? K[st] : (K[st] = {}); L.gelesen = tage(L.gelesen); L.gelernt = tage(L.gelernt); if (typeof L.tag !== "string" || (L.tag && !BV_TAG_RE.test(L.tag))) L.tag = ""; }
  if (!o(K.quiz)) K.quiz = {}; if (typeof K.quiz.tag !== "string") K.quiz.tag = ""; if (!Number.isFinite(K.quiz.runden)) K.quiz.runden = 0;
  // Wackelwörter (29.12.): falsch beantwortet → kommen zuerst wieder; Zahl = richtige Antworten seitdem, nach 2× richtig raus
  { const w = {}; if (o(K.quiz.wackel)) for (const k of Object.keys(K.quiz.wackel)) { const n = Number(K.quiz.wackel[k]); if (/^[A-Za-z0-9_-]{1,40}$/.test(k) && n >= 0 && n < 2) w[k] = Math.floor(n); } K.quiz.wackel = w; }
  // Spiegel → Stufen (alte Stände, alte Sicherungen); einmalig auch der alte Posttag
  for (const [alt, feld] of [["brevGelesen", "gelesen"], ["brevGelernt", "gelernt"]]) { const a = tage(S[alt]); for (const id of Object.keys(a)) { const L = K[bvStufeVonId(id)][feld]; if (!L[id]) L[id] = a[id]; } }
  if (neu && typeof S.brevTag === "string" && BV_TAG_RE.test(S.brevTag)) K.anfang.tag = S.brevTag;
  // Stufen → Spiegel
  S.brevGelesen = { ...K.anfang.gelesen, ...K.fort.gelesen }; S.brevGelernt = { ...K.anfang.gelernt, ...K.fort.gelernt };
  return K;
}
function bvMigrieren() { if ((D.brevvan || []).length) bvS(); }
function bvStufe() { return bvS().stufe; }
function bvVerfuegbar(st) {
  const K = bvS(); st = st || K.stufe;
  const alle = (D.brevvan || []).filter(b => bvStufeVon(b) === st), gel = K[st].gelesen, m = jetzt().getMonth() + 1;
  return alle.filter(b => !b.monat || b.monat.includes(m)).filter(b => !gel[b.id]);
}
const BV_POSTTAGE = [2, 5]; // Dienstag, Freitag
function bvLetzterPosttag(h) { for (let i = 0; i < 7; i++) { const t = tagPlus(h, -i); if (BV_POSTTAGE.includes(tagDatum(t).getDay())) return t; } return h; }
function bvNaechsterPosttag(h) { for (let i = 1; i <= 7; i++) { const t = tagPlus(h, i); if (BV_POSTTAGE.includes(tagDatum(t).getDay())) return t; } return h; }
// Je Stufe: Der allererste Brief kommt sofort; danach an Posttagen. Nichts verfällt: verpasste Post wartet.
function bvHeuteNeu(st) { const K = bvS(); st = st || K.stufe; if (!bvVerfuegbar(st).length) return false; const t = K[st].tag; if (!t) return true; return t < bvLetzterPosttag(heute()); }
function bvWaehlen() {
  const m = jetzt().getMonth() + 1, v = bvVerfuegbar(); if (!v.length) return null;
  const saison = v.filter(b => b.monat && b.monat.includes(m));
  const pool = saison.length ? saison : v;
  return pool[hash32("bv" + heute() + S.seed) % pool.length];
}
function bvWoerter(st) { const K = bvS(); return (D.brevvan || []).filter(b => bvStufeVon(b) === st && K[st].gelesen[b.id] && b.ord && b.ord.sv); }
function bvUebersichtHTML() {
  const K = bvS(), st = K.stufe, gel = K[st].gelesen, alle = (D.brevvan || []).filter(b => bvStufeVon(b) === st);
  const neu = bvHeuteNeu();
  const archiv = alle.filter(b => gel[b.id]).sort((a, b) => (gel[b.id] || "").localeCompare(gel[a.id] || ""));
  const zahl = x => (D.brevvan || []).filter(b => bvStufeVon(b) === x).length, gelesen = x => Object.keys(K[x].gelesen).filter(id => (D.brevvan || []).some(b => b.id === id)).length;
  const lust = st === "anfang" && gelesen("anfang") >= 10 && !gelesen("fort");
  const woerter = bvWoerter(st);
  return `<div class="bv-kopf">${karinSVG(64)}<div><p style="margin:0;font-weight:700">Karin Sjöberg</p><p class="klein" style="margin:2px 0 0">Brieffreundin in Vimmerby, Småland. Rotes Holzhaus, Katze Sotis, Krimis bis unters Dach.</p><p class="klein" style="margin:4px 0 0;font-style:italic">Karin gibt es nur hier in der App – zum Schwedisch-Auffrischen, ein kleiner Ausflug nach Småland.</p></div></div>
    <div class="chips bv-stufen" role="group" aria-label="Stufe">${["anfang", "fort"].map(x => chip(st === x, `${BV_STUFEN[x].name} · ${gelesen(x)} von ${zahl(x)}`, `data-act="bv-stufe" data-id="${x}"`)).join("")}</div>
    <p class="klein bv-stufe-text">${esc(BV_STUFEN[st].text)}${lust ? ` <span class="bv-lust">Lust auf mehr? Unter „Fortgeschritten“ schreibt Karin längere Briefe.</span>` : ""}</p>
    ${neu ? `<button class="bv-umschlag${st === "fort" ? " fort" : ""}" data-act="bv-neu"><span class="bv-marke">SVERIGE</span><span class="bv-an">Rita<br>Spandauer Forst, Berlin</span><span class="bv-auf">Neuer Brief – aufmachen</span></button>`
      : `<div class="bogen mulde"><p style="margin:0">${alle.length && !bvVerfuegbar().length ? (alle.some(b => b.monat && !gel[b.id]) ? "Für diese Jahreszeit sind alle Briefe gelesen. Ein paar hebt Karin für später auf." : "Alle Briefe dieser Stufe gelesen. Karin schreibt bestimmt bald wieder.") : `Karin schreibt dienstags und freitags. Der nächste Brief kommt am ${WOCHENTAG[tagDatum(bvNaechsterPosttag(heute())).getDay()]}.`}</p></div>`}
    <div style="margin-top:12px">${schalter(!!S.svHilfe, "Übersetzungen gleich zeigen", `data-act="bv-hilfe"`)}</div>
    ${woerter.length >= 3 ? `<button class="knopf zweit voll bv-ueben" data-act="bv-quiz">${ic("funke")} Wörter üben <span class="bv-ueben-n">${Math.min(5, woerter.length)} Fragen</span></button>` : `<p class="klein bv-ueben-bald">Ab drei gelesenen Briefen kannst du hier deine Wörter üben.</p>`}
    ${archiv.length ? `<h3 style="margin-top:18px">Nochmal lesen</h3><div class="liste">${archiv.map(b => zeileBtn("briefkasten", b.thema, b.ord ? `${st === "fort" ? "Zum Merken" : "Wort"}: ${b.ord.sv}` : "", `data-act="bv-lesen" data-id="${b.id}"`, "k-menschen")).join("")}</div>` : ""}
    ${woerter.length ? `<h3 style="margin-top:18px">Meine schwedischen Wörter</h3><ul class="bv-woerter">${woerter.map(b => `<li><span lang="sv" style="font-weight:700">${esc(b.ord.sv)}</span> – ${esc(b.ord.de || "")}</li>`).join("")}</ul>` : ""}`;
}
function bvUebersichtSheet() { sheet({ titel: "Post von Karin", id: "brevvan", inhalt: bvUebersichtHTML() }); }
function bvStarten(b) {
  const neu = { b, knoten: "start", verlauf: [], ende: false };
  // die Übersicht bleibt darunter, Zurück führt wieder zu Karins Briefen
  if (aktuellesSheet()?.dataset.id === "bv-brief") sheetZu(); setTimeout(() => { BV = neu; sheet({ titel: "Brief von Karin", id: "bv-brief", inhalt: "", onclose: () => { if (BV === neu) BV = null; } }); bvKarinSchreibt(b.knoten.start, () => { neu.knoten = "start"; }); }, 240);
}
function bvZeile(z, i) {
  const de = z.de && (S.svHilfe || z.offen) ? `<span class="bv-de">${esc(z.de)}</span>` : "";
  const knopf = z.de && !S.svHilfe ? `<button class="bv-ue" data-act="bv-ue" data-i="${i}" aria-label="Übersetzung">${z.offen ? "ausblenden" : "auf Deutsch"}</button>` : "";
  return z.wer === "karin" ? `<div class="bv-zeile karin"><div class="bv-papier"><span class="bv-sv" lang="sv">${esc(z.sv)}</span>${de}${knopf}</div></div>`
    : `<div class="bv-zeile rita"><div class="bv-papier rita"><span class="bv-sv" lang="sv">${esc(z.sv)}</span>${de}${knopf}</div></div>`;
}
function bvAnsicht() {
  const T = BV, k = T.b.knoten[T.knoten];
  let unten = "";
  if (T.ende) {
    const o = T.b.ord;
    unten = `${o ? `<div class="bv-ord${bvStufeVon(T.b) === "fort" ? " fort" : ""}"><span class="klein" style="font-weight:700">${bvStufeVon(T.b) === "fort" ? "Att komma ihåg · Zum Merken" : "Dagens ord · Wort des Tages"}</span><p class="serif" style="font-size:1.3rem;margin:4px 0 2px" lang="sv">${esc(o.sv)}</p><p style="margin:0">${esc(o.de)}</p>${o.tipp ? `<p class="klein" style="margin:4px 0 0">${esc(o.tipp)}</p>` : ""}</div>` : ""}
      ${o && !bvS()[bvStufeVon(T.b)].gelernt[T.b.id] ? `<button class="knopf klein leise" style="margin-top:8px" data-act="bv-gelernt">${ic("funke")} „Neues gelernt“ eintragen</button>` : ""}
      <div class="stapel" style="margin-top:12px"><button class="knopf zweit voll" data-act="bv-auf">Zu Karins Briefen</button><button class="knopf leise" data-act="sheet-zu">Fertig</button></div>`;
  } else if (k && T.knoten !== "__warte") unten = `<p class="klein" style="margin:10px 0 6px">Deine Antwort:</p><div class="tel-antworten">${k.antworten.map((a, i) => `<button class="knopf zweit voll bv-antwort" data-act="bv-antwort" data-i="${i}"><span lang="sv">${esc(a.text)}</span>${S.svHilfe && a.de ? `<small class="bv-de-k">${esc(a.de)}</small>` : ""}</button>`).join("")}</div>`;
  return `<div class="tel-kopf"><span class="tel-figur fig-idle">${karinSVG(44)}</span><span><span style="font-weight:700">Karin</span><br><span class="klein">${esc(T.b.thema)}</span></span></div><div class="bv-verlauf" id="bv-verlauf">${T.verlauf.map(bvZeile).join("")}</div>${unten}`;
}
function bvZeige() { sheetInhalt(bvAnsicht()); const sc = aktuellesSheet()?.querySelector(".sheet-inhalt"); if (sc) sc.scrollTop = sc.scrollHeight; }
function bvKarinSchreibt(kn, dann) {
  BV.knoten = "__warte"; bvZeige();
  const v = $("#bv-verlauf"); if (v) v.insertAdjacentHTML("beforeend", `<div class="bv-zeile karin"><div class="bv-papier tippt">Karin skriver …</div></div>`);
  const T = BV, mund = an => { const f = aktuellesSheet()?.querySelector(".tel-kopf .tel-figur"); if (f) f.classList.toggle("spricht", an); };
  mund(true);
  setTimeout(() => { if (BV !== T) return; T.verlauf.push({ wer: "karin", sv: kn.sagt, de: kn.de }); if (dann) dann(); bvZeige(); mund(true); setTimeout(() => mund(false), 800); haptik("auswahl"); }, REDUCED() ? 0 : 900);
}
function bvEnde() {
  const K = bvS(), L = K[bvStufeVon(BV.b)], neu = !L.gelesen[BV.b.id];
  if (neu) { L.gelesen[BV.b.id] = heute(); L.tag = heute(); S.brevGelesen[BV.b.id] = heute(); S.brevTag = heute(); }
  speichern();
  const s = BV.b.schluss;
  if (s) bvKarinSchreibt({ sagt: s.sv, de: s.de }, () => { BV.ende = true; });
  else { BV.ende = true; bvZeige(); }
}
function bvAktion(a, d, el) {
  switch (a) {
    case "bv-auf": bvUebersichtSheet(); return true;
    case "bv-stufe": { const K = bvS(), st = d.id === "fort" ? "fort" : "anfang"; if (K.stufe === st) return true; K.stufe = st; speichern(); haptik("auswahl");
      if (aktuellesSheet()?.dataset.id === "brevvan") sheetInhalt(bvUebersichtHTML()); else bvUebersichtSheet();
      sag(`Stufe: ${BV_STUFEN[st].name}.`); if (typeof render === "function") try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { } return true; }
    case "bv-quiz": bvQuizStart(); return true;
    case "bv-q-wahl": bvQuizWahl(Number(d.i)); return true;
    case "bv-q-weiter": bvQuizWeiter(); return true;
    case "bv-q-gelernt": bvQuizGelernt(); return true;
    case "bv-neu": { const b = bvWaehlen(); if (b) bvStarten(b); return true; }
    case "bv-lesen": { const b = (D.brevvan || []).find(x => x.id === d.id); if (b) bvStarten(b); return true; }
    case "bv-gelernt": { if (!BV || !BV.b.ord) return true; bvS()[bvStufeVon(BV.b)].gelernt[BV.b.id] = heute(); S.brevGelernt = S.brevGelernt || {}; S.brevGelernt[BV.b.id] = heute(); const r = eintragSpeichern({ t: "gelernt", tag: heute(), min: 10, notiz: "Schwedisch: " + BV.b.ord.sv }); nachEintrag(r, `Eingetragen: Neues gelernt – ${BV.b.ord.sv}.`); return true; }
    case "bv-hilfe": { S.svHilfe = !S.svHilfe; speichern(); haptik("auswahl"); const z = el && el.closest(".schalter-zeile"); if (z) z.outerHTML = schalter(S.svHilfe, "Übersetzungen gleich zeigen", `data-act="bv-hilfe"`); armHaptics(); return true; }
    case "bv-ue": { const z = BV && BV.verlauf[Number(d.i)]; if (z) { z.offen = !z.offen; bvZeige(); } return true; }
    case "bv-antwort": {
      if (!BV || BV.knoten === "__warte") return true;
      const k = BV.b.knoten[BV.knoten], ant = k && k.antworten[Number(d.i)]; if (!ant) return true;
      BV.verlauf.push({ wer: "rita", sv: ant.text, de: ant.de }); haptik("auswahl");
      if (ant.weiter && BV.b.knoten[ant.weiter]) { const ziel = ant.weiter; bvKarinSchreibt(BV.b.knoten[ziel], () => { BV.knoten = ziel; }); }
      else { BV.knoten = "__ende"; bvZeige(); bvEnde(); }
      return true; }
  }
  return false;
}

/* ---------- Wörter üben (27.12.): bis zu 5 Fragen aus den gelesenen Briefen der Stufe, drei Antworten, Karin kommentiert ----------
   Keine Strafe, kein Zeitdruck. Am Ende einmal am Tag „Neues gelernt“ eintragen (zählt wie jeder Eintrag). */
let BVQ = null;
const BV_Q_LOB = [["Rätt! Snyggt.", "Richtig! Schick."], ["Precis!", "Genau!"], ["Helt rätt!", "Völlig richtig!"], ["Bra, Rita!", "Gut, Rita!"], ["Ja! Sotis applåderar.", "Ja! Sotis applaudiert."]];
function bvMisch(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
function bvQuizStart() {
  const st = bvStufe(), w = bvWoerter(st); if (w.length < 3) return;
  // Wörter, die zuletzt danebengingen, kommen zuerst (höchstens drei), der Rest gemischt
  const wk = bvS().quiz.wackel, zuerst = bvMisch(w.filter(b => b.id in wk)).slice(0, 3), reihe = zuerst.concat(bvMisch(w.filter(b => !zuerst.includes(b))));
  const pool = (D.brevvan || []).filter(b => b.ord && b.ord.de), fragen = reihe.slice(0, 5).map(b => {
    const falsch = bvMisch(pool.filter(x => x.id !== b.id && x.ord.de !== b.ord.de && bvStufeVon(x) === st)).slice(0, 2).map(x => x.ord.de);
    while (falsch.length < 2) { const x = pool[Math.floor(Math.random() * pool.length)]; if (x.id !== b.id && x.ord.de !== b.ord.de && !falsch.includes(x.ord.de)) falsch.push(x.ord.de); }
    const opts = bvMisch([b.ord.de, ...falsch]); return { id: b.id, sv: b.ord.sv, de: b.ord.de, opts, richtig: opts.indexOf(b.ord.de) }; });
  BVQ = { st, fragen, i: 0, punkte: 0, wahl: -1, sitzt: 0 };
  sheet({ titel: "Wörter üben", id: "bv-quiz", inhalt: bvQuizHTML(), onclose: () => { BVQ = null; } });
}
function bvQuizHTML() {
  const Q = BVQ; if (!Q) return "";
  if (Q.i >= Q.fragen.length) {
    const n = Q.fragen.length, gut = Q.punkte >= n - 1, K = bvS(), schon = K.quiz.tag === heute();
    const [sv, de] = Q.sitzt > 1 ? ["Orden från förra gången sitter nu.", "Die Wörter von neulich sitzen jetzt."] : Q.sitzt ? ["Ordet från förra gången sitter nu.", "Das Wort von neulich sitzt jetzt."] : gut ? ["Det sitter! Ska vi fortsätta i morgon?", "Das sitzt! Machen wir morgen weiter?"] : ["Det kommer! Ska vi ta en runda till?", "Das wird! Noch eine Runde?"];
    return `<div class="tel-kopf"><span class="tel-figur fig-idle">${karinSVG(44)}</span><span><span style="font-weight:700">Karin</span><br><span class="klein">${Q.punkte} von ${n} richtig</span></span></div>
      <div class="bv-zeile karin"><div class="bv-papier"><span class="bv-sv" lang="sv">${esc(sv)}</span><span class="bv-de">${esc(de)}</span></div></div>
      <div class="stapel" style="margin-top:14px">${schon ? `<p class="fit-schon klein" style="justify-content:center">${ic("haken")} Heute schon als „Neues gelernt“ eingetragen</p>` : `<button class="knopf haupt voll" data-act="bv-q-gelernt">${ic("funke")} „Neues gelernt“ eintragen</button>`}
      <button class="knopf zweit voll" data-act="bv-quiz">Nochmal üben</button><button class="knopf leise voll" data-act="bv-auf">Zu Karins Briefen</button></div>`;
  }
  const f = Q.fragen[Q.i], fertig = Q.wahl >= 0, richtig = Q.wahl === f.richtig, lob = BV_Q_LOB[(Q.i + Q.punkte) % BV_Q_LOB.length];
  const rueck = !fertig ? "" : richtig ? `<p class="bv-q-rueck gut" role="status"><span lang="sv">${esc(lob[0])}</span> <span class="klein">${esc(lob[1])}</span></p>`
    : `<p class="bv-q-rueck" role="status"><span lang="sv">Nästan!</span> <span class="klein">„${esc(f.sv)}“ heißt: ${esc(f.de)}.</span></p>`;
  return `<p class="klein bv-q-stand">Frage ${Q.i + 1} von ${Q.fragen.length}</p>
    <div class="bv-q-karte"><span class="klein">Was heißt …</span><p class="bv-q-wort" lang="sv">${esc(f.sv)}</p></div>
    <div class="tel-antworten bv-q-opts">${f.opts.map((o, i) => `<button class="knopf zweit voll bv-q-opt${fertig && i === f.richtig ? " richtig" : ""}${fertig && i === Q.wahl && !richtig ? " daneben" : ""}" data-act="bv-q-wahl" data-i="${i}"${fertig ? ` aria-disabled="true"` : ""}>${fertig && i === f.richtig ? ic("haken") + " " : ""}${esc(o)}</button>`).join("")}</div>
    ${rueck}${fertig ? `<button class="knopf haupt voll bv-q-weiter" data-act="bv-q-weiter">${Q.i + 1 < Q.fragen.length ? "Weiter" : "Fertig"}</button>` : ""}`;
}
function bvQuizWahl(i) {
  const Q = BVQ; if (!Q || Q.wahl >= 0 || Q.i >= Q.fragen.length || !(i >= 0)) return;
  Q.wahl = i;
  const f = Q.fragen[Q.i], wk = bvS().quiz.wackel;
  if (i === f.richtig) { Q.punkte++; haptik("erfolg"); if (f.id && f.id in wk) { wk[f.id]++; if (wk[f.id] >= 2) { delete wk[f.id]; Q.sitzt++; } } }
  else { haptik("auswahl"); if (f.id) wk[f.id] = 0; }
  speichern();
  sheetInhalt(bvQuizHTML()); const w = aktuellesSheet()?.querySelector(".bv-q-weiter"); if (w) { imBlattZeigen(w, "nearest"); w.focus({ preventScroll: true }); }
}
function bvQuizWeiter() {
  const Q = BVQ; if (!Q || Q.wahl < 0) return;
  Q.i++; Q.wahl = -1;
  if (Q.i >= Q.fragen.length) { const K = bvS(); K.quiz.runden++; speichern(); }
  sheetInhalt(bvQuizHTML()); const sc = aktuellesSheet()?.querySelector(".sheet-inhalt"); if (sc) sc.scrollTop = 0;
}
function bvQuizGelernt() {
  const K = bvS(); if (K.quiz.tag === heute()) return;
  K.quiz.tag = heute();
  const r = eintragSpeichern({ t: "gelernt", tag: heute(), min: 10, notiz: "Schwedisch: Wörter geübt" });
  nachEintrag(r, "Eingetragen: Neues gelernt – schwedische Wörter.");
}
