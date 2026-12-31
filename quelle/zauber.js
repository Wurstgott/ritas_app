/* ============================================================
   Zauber (Dezember 2026): kleine Geheimnisse für Neugierige – alles eigen, warm und klar.
   1. Tauschkette: Hühnchen findet einen roten Fäustling; über etwa vier Wochen wollen Figuren aus Ritas Welt das jeweilige Ding
      und geben etwas anderes. Am Ende strickt Greta Hühnchen eine Mütze (Kleiderschrank) und Max schreibt einen Zettel (Kurze Post).
   2. Waldkauz: etwa einmal im Monat, am liebsten abends, sitzt er an Hühnchens Platz und sagt einen Satz (D.zauber.kauz).
   3. Hühnchen merkt ganz leise, dass es in einer App wohnt (D.zauber.meta): höchstens alle 10 Tage ein Satz.
   Regeln: genau eine Stimme am Figuren-Platz – Max-Karten (update2.js), Essensfrage (essen.js) und der Update-Tag gehen vor.
   Höchstens eine Station alle 3–4 Tage, nie am Update-Tag, nie an Tagen mit Max-Karte, Kauz nie am Stationstag.
   Keine Taler. Animation: Kauz dreht einmal den Kopf und zwinkert (1,2 s), bei „ruhig“ nichts.
   Zustand: S.zauber = { tausch: { stufe, ding, zuletzt, weg, verlauf: [{id, tag}], zettel },
                         kauz: { tage: [JJJJ-MM-TT], saetze: [Text], heute, weg }, meta: { zuletzt, gesagt: [Text] } }
   Diese Datei steht in build.py VOR main.js: zauberMigrieren() läuft in migrieren(), die Mütze muss vor skinsMigrieren() bekannt sein.
   ============================================================ */
function zauberS() {
  if (!S.zauber || typeof S.zauber !== "object" || Array.isArray(S.zauber)) S.zauber = {};
  return S.zauber;
}
/* Function-Deklaration ohne const/let dieser Datei: migrieren() ruft sie auf (auch beim Einspielen) – idempotent */
function zauberMigrieren() {
  const Z = zauberS(), obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, TAG = /^\d{4}-\d{2}-\d{2}$/;
  const tag = v => typeof v === "string" && TAG.test(v) ? v : "";
  const T = Z.tausch = obj(Z.tausch);
  T.stufe = Number.isInteger(T.stufe) && T.stufe >= 0 ? T.stufe : 0;
  T.ding = typeof T.ding === "string" ? T.ding : "";
  T.zuletzt = tag(T.zuletzt); T.weg = tag(T.weg); T.zettel = tag(T.zettel);
  T.verlauf = (Array.isArray(T.verlauf) ? T.verlauf : []).filter(x => x && typeof x === "object" && typeof x.id === "string" && TAG.test(x.tag || ""));
  const K = Z.kauz = obj(Z.kauz);
  K.tage = (Array.isArray(K.tage) ? K.tage : []).filter(x => TAG.test(String(x)));
  K.saetze = (Array.isArray(K.saetze) ? K.saetze : []).filter(x => typeof x === "string");
  K.heute = tag(K.heute); K.weg = tag(K.weg);
  const M = Z.meta = obj(Z.meta);
  M.zuletzt = tag(M.zuletzt);
  M.gesagt = (Array.isArray(M.gesagt) ? M.gesagt : []).filter(x => typeof x === "string");
}

/* ---------- Die Mütze am Ende der Kette (Kleiderschrank-Teil wie in skins.js, nicht zu kaufen, erst sichtbar, wenn sie dir gehört) ---------- */
if (typeof D_SKINS !== "undefined" && typeof SKIN_MAP !== "undefined" && !SKIN_MAP["h-tauschmuetze"]) {
  const kopf = (dx, dy) => {
    const v = (x, y) => `${+(x + dx).toFixed(1)} ${+(y + dy).toFixed(1)}`;
    return [SP(`M${v(47, 24)} Q${v(46, 7.4)} ${v(63.4, 6.2)} Q${v(80.6, 7.4)} ${v(80.4, 24)} Q${v(63.4, 19.6)} ${v(47, 24)}Z`, "#C23B33"),
      SL(`M${v(53, 21.6)} Q${v(52.6, 14)} ${v(57, 8.6)} M${v(59.4, 20.4)} Q${v(59.2, 12)} ${v(61, 7)} M${v(66, 20.4)} Q${v(66.6, 12)} ${v(65.6, 7)} M${v(72.6, 21.4)} Q${v(73.6, 14)} ${v(70.4, 8.6)}`, "#A12E28", .9, { op: .8 }),
      SP(`M${v(52, 13)} Q${v(55.4, 8.4)} ${v(61, 7.6)} Q${v(56, 10.4)} ${v(54.4, 15.4)}Z`, "#DE5A4C", { op: .6 }),
      SP(`M${v(45.6, 21)} Q${v(63.4, 16.4)} ${v(81.4, 21)} L${v(81.6, 27)} Q${v(63.4, 22.4)} ${v(45.4, 27)}Z`, "#9E2E28"),
      SL([48.6, 52, 55.4, 58.8, 62.2, 65.6, 69, 72.4, 75.8, 79].map(x => `M${v(x, 20.2 + Math.abs(x - 63.4) * .05)} L${v(x, 25.6 + Math.abs(x - 63.4) * .05)}`).join(" "), "#7E221E", .8, { op: .7 }),
      SC(63.4 + dx, 5 + dy, 4.8, "#E25A4C"), SC(61.8 + dx, 3.6 + dy, 1.6, "#F08A7C"), SC(65.4 + dx, 6.6 + dy, 1.2, "#B8352D", { op: .6 })];
  };
  const s = { id: "h-tauschmuetze", fuer: "huhn", fach: "kopf", geschenk: "tausch", name: "Rote Strickmütze", es: "die Mütze", deckt: "kamm",
    wenn: () => typeof skinHat === "function" && skinHat("h-tauschmuetze"),
    text: "Von Greta gestrickt, aus Karins Wolle, nach sechs Tauschen. Gibt es nur einmal.",
    s: { kopf: kopf(0, 0) }, f: { kopf: kopf(3, 1) }, vbKopf: "38 0 60 60", vbFront: "38 0 60 60" };
  D_SKINS.push(s); SKIN_MAP[s.id] = s;
  if (typeof GESCHENK_WANN === "object") GESCHENK_WANN.tausch = "am Ende der Tauschkette";
}

/* ---------- Der Waldkauz (Papier-Stil wie die Porträts: flache Flächen, keine Konturen) ---------- */
function kauzSVG(gr = 64) {
  return `<svg class="portrait kauz" viewBox="0 0 100 100" style="width:${gr}px;height:${gr}px" aria-hidden="true">
  <circle cx="50" cy="50" r="48" fill="#E2E4EE"/>
  <circle cx="77" cy="22" r="7" fill="#F6EED0"/><circle cx="79.6" cy="20" r="6" fill="#E2E4EE"/>
  <g fill="#F6EED0" opacity=".9"><circle cx="20" cy="26" r=".9"/><circle cx="28" cy="16" r=".6"/><circle cx="84" cy="40" r=".7"/></g>
  <path d="M30 84 Q23 60 33 45 Q41 35 50 35 Q59 35 67 45 Q77 60 70 84Z" fill="#9A6E45"/>
  <path d="M38.6 82 Q34.6 63 42 55 Q50 50.6 58 55 Q65.4 63 61.4 82Z" fill="#DDBE90"/>
  <g stroke="#9A6E45" stroke-width="1.1" stroke-linecap="round" opacity=".75"><path d="M44 60 l1 3 M50 58.6 v3.2 M56 60 l-1 3 M42.4 67 l1 3 M48 66 v3 M53.6 66 v3 M58 67 l-1 3 M45 73.6 v3 M51 73 v3 M56.6 73.6 v3"/></g>
  <path d="M30.4 80 Q25.6 61 35.6 50.4 Q34 66 40.4 82Z" fill="#7E5636"/><path d="M69.6 80 Q74.4 61 64.4 50.4 Q66 66 59.6 82Z" fill="#7E5636"/>
  <g fill="#C9A57A" opacity=".8"><circle cx="31.6" cy="64" r="1"/><circle cx="33.6" cy="71" r="1"/><circle cx="68.4" cy="64" r="1"/><circle cx="66.4" cy="71" r="1"/></g>
  <path d="M4 86.4 Q50 80.6 96 84.6 L96 90.6 Q50 86.4 4 92.6Z" fill="#7A5A3A"/><path d="M78 84.4 Q86 76 92 78 Q86 82 80 85Z" fill="#5D9A50"/>
  <g fill="#E2A93B"><path d="M40 82.4 l-1.6 4 h2.2 l.6 -2 l.6 2 h2.2 l-1.4 -4Z"/><path d="M56.6 82.4 l-1.6 4 h2.2 l.6 -2 l.6 2 h2.2 l-1.4 -4Z"/></g>
  <g class="kz-kopf">
    <path d="M27.4 34 Q27 11.6 50 11.4 Q73 11.6 72.6 34 Q72.4 50.6 50 52.4 Q27.6 50.6 27.4 34Z" fill="#9A6E45"/>
    <g fill="#B88A5A" opacity=".85"><circle cx="38" cy="16.6" r="1"/><circle cx="45" cy="14.6" r=".9"/><circle cx="55" cy="14.6" r=".9"/><circle cx="62" cy="16.6" r="1"/><circle cx="50" cy="16" r=".8"/></g>
    <path d="M50 22.4 Q40.4 15.6 33 23.4 Q27.6 32 33 40.4 Q40.4 47.6 50 43.4 Q59.6 47.6 67 40.4 Q72.4 32 67 23.4 Q59.6 15.6 50 22.4Z" fill="#E8D2A8"/>
    <path d="M36 24.4 Q41.6 21.6 47.4 27 M64 24.4 Q58.4 21.6 52.6 27" stroke="#7E5636" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/>
    <g class="kz-auge"><circle cx="41.4" cy="32.2" r="6" fill="#FFFDF5"/><circle cx="41.8" cy="32.6" r="4.4" fill="#2E241E"/><circle cx="43.2" cy="31" r="1.5" fill="#fff"/><ellipse class="kz-lid kz-lid-l" cx="41.4" cy="32.2" rx="6.4" ry="6.4" fill="#E8D2A8"/></g>
    <g class="kz-auge"><circle cx="58.6" cy="32.2" r="6" fill="#FFFDF5"/><circle cx="58.2" cy="32.6" r="4.4" fill="#2E241E"/><circle cx="59.6" cy="31" r="1.5" fill="#fff"/><ellipse class="kz-lid kz-lid-r" cx="58.6" cy="32.2" rx="6.4" ry="6.4" fill="#E8D2A8"/><path class="kz-zwinker" d="M52.8 32.6 Q58.6 36.6 64.4 32.6" stroke="#5A3E2A" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>
    <path d="M47.8 37.4 Q50 36.2 52.2 37.4 L50 43.4Z" fill="#E2A93B"/>
    <ellipse cx="35.4" cy="41" rx="3" ry="1.7" fill="#E88A78" opacity=".32"/><ellipse cx="64.6" cy="41" rx="3" ry="1.7" fill="#E88A78" opacity=".32"/>
  </g>
</svg>`;
}

/* ---------- Wer spricht? ---------- */
const ZB_WER = { huhn: "Hühnchen", greta: "Greta", jane: "Christiane", pauli: "Pauli", sebastian: "Sebastian", karin: "Karin", max: "Max", kauz: "Der Waldkauz" };
function zbFigur(wer, gr = 64) {
  try {
    if (wer === "kauz") return kauzSVG(gr);
    if (wer === "huhn") return huhnSVG({ gr, stimmung: "spricht" });
    const f = { greta: gretaSVG, jane: janeSVG, pauli: pauliSVG, sebastian: typeof sebastianSVG === "function" ? sebastianSVG : maxSVG, karin: karinKopfSVG, max: maxSVG }[wer];
    return f ? f(gr) : "";
  } catch (e) { return ""; }
}
const ZB_ST = () => (D.zauber && D.zauber.stationen) || [];
const ZB_DING = id => ((D.zauber && D.zauber.dinge) || {})[id] || null;

/* ---------- Planung (reine Regeln, h = Tag, std = Stunde; für Tests auch direkt aufrufbar) ---------- */
function zbAn() { try { return !!S.onboard && S.huhn !== false && !S.eierAus; } catch (e) { return false; } }
/* Frühester Start der Kette: 3 Tage nach der Einrichtung und 2 Tage nach dem Update-Tag */
function zbStartFrueh() {
  let f = tagPlus(S.start || heute(), 3);
  try { const u = S.update2; if (u && Array.isArray(u.tage) && u.tage[0]) { const g = tagPlus(u.tage[0], 2); if (g > f) f = g; } } catch (e) { }
  return f;
}
/* Abstand vor Station i (i ≥ 1): 3 oder 4 Tage, fest pro Spielstand */
const zbAbstand = i => 3 + (hash32(String(S.seed) + "tk" + i) % 2);
/* Welche Station ist an Tag h dran? (null = keine) */
function zbStationAm(h) {
  const T = zauberS().tausch || {}, st = ZB_ST(), i = T.stufe || 0;
  if (i >= st.length) return null;
  if (T.zuletzt === h) return null; // heute schon getauscht
  const ab = i === 0 ? zbStartFrueh() : tagPlus(T.zuletzt || h, zbAbstand(i));
  return h >= ab ? st[i] : null;
}
/* Kauz an Tag h zur Stunde std? Mindestens 21 Tage Abstand, am Tag 2 %, abends (ab 17 Uhr) 9 % – im Mittel etwa einmal im Monat */
function zbKauzAm(h, std) {
  const K = zauberS().kauz || {};
  if (K.heute === h) return true;
  const tage = K.tage || [], letzt = tage[tage.length - 1];
  if (h < tagPlus(S.start || h, 5)) return false;
  if (letzt && h < tagPlus(letzt, 21)) return false;
  const r = hash32(String(S.seed) + "kauz" + h) % 100;
  return r < (std >= 17 || std < 4 ? 9 : 2);
}
/* Darf heute überhaupt jemand an Hühnchens Platz? (Update-Tag, Rundgang, Max-Karten, Essensfrage, Sparflamme gehen vor) */
function zbBlockiert() {
  try {
    if (typeof u2Still === "function" && u2Still()) return true;
    if (typeof u2HeuteRuhig === "function" && u2HeuteRuhig()) return true;
    if (typeof u2Figur === "function" && u2Figur(false)) return true;
    if (typeof esFrageAktiv === "function" && esFrageAktiv()) return true;
    // „Heute nicht“ zur Essensfrage: danach kommt Hühnchens ruhiger Tagessatz zurück, keine neue Bitte (einmal, kurz, dann still)
    if (S.essen && S.essen.frageWeg === heute()) return true;
    if (window.RUNDGANG && RUNDGANG.aktiv) return true;
    if (S.tf && S.tf[heute()] === "D") return true;
  } catch (e) { }
  return false;
}
/* Was gehört heute an den Figuren-Platz? setzen=true: Kauz-Besuch merken (beim Zeigen) */
function zbHeute(setzen) {
  if (!zbAn() || zbBlockiert()) return null;
  const h = heute(), Z = zauberS(), T = Z.tausch, K = Z.kauz;
  // Heute getauscht und noch nicht weggelegt: die Figur bleibt mit ihrem Danke
  // Blindtest 3 (29.12.): das Danke steht nur, solange die App offen ist – nach dem nächsten Öffnen ist der Platz wieder frei
  if (T.zuletzt === h && T.weg !== h && T.verlauf.length && typeof anpSitzung === "function") { const si = anpSitzung(); if (!T.dankSitz) T.dankSitz = si; else if (T.dankSitz !== si) { T.weg = h; T.dankSitz = ""; } }
  if (T.zuletzt === h && T.weg !== h && T.verlauf.length) { const s = ZB_ST().find(x => x.id === T.verlauf[T.verlauf.length - 1].id); if (s) return { art: "tausch", s, fertig: true }; }
  const s = zbStationAm(h);
  if (s && zbStationZeigen(s, h)) return { art: "tausch", s };
  if (T.zuletzt === h) return null;
  if (K.weg === h) return null;
  if (zbKauzAm(h, jetzt().getHours())) {
    if (setzen && K.heute !== h) { K.heute = h; K.tage.push(h); K.saetze.push(zbKauzSatz()); speichern(); }
    return { art: "kauz", satz: K.heute === h ? K.saetze[K.saetze.length - 1] : zbKauzSatz() };
  }
  return null;
}
/* Dosierung (Nachbesserung 31.12.): eine fällige Station steht in der ersten Sitzung des Tages. Nach „Später“ oder beim
   nächsten Öffnen am selben Tag ist der Platz wieder frei. An zwei Tagen gezeigt und nicht getauscht: 4 Tage Pause, dann wieder.
   Die Kette bleibt, wo sie ist; getauscht werden kann jederzeit auch in „Meine Sammlung“ › Tauschkette.
   Zustand: S.zauber.tausch.zeig = { id, tage: [JJJJ-MM-TT], pause, sitz, sitzTag, spaeter } */
function zbZeig(s) {
  const T = zauberS().tausch;
  if (!T.zeig || typeof T.zeig !== "object" || T.zeig.id !== s.id) T.zeig = { id: s.id, tage: [], pause: "", sitz: "", sitzTag: "", spaeter: "" };
  if (!Array.isArray(T.zeig.tage)) T.zeig.tage = [];
  return T.zeig;
}
function zbStationZeigen(s, h) {
  const Zg = zbZeig(s);
  if (Zg.spaeter === h) return false;
  if (Zg.pause && h < Zg.pause) return false;
  if (!Zg.tage.includes(h) && Zg.tage.length >= 2) { Zg.pause = tagPlus(h, 4); Zg.tage = []; speichern(); return false; }
  if (Zg.sitzTag === h && Zg.sitz && typeof anpSitzung === "function" && Zg.sitz !== anpSitzung()) return false;
  return true;
}
function zbStationGezeigt(s, h) {
  const Zg = zbZeig(s); let neu = false;
  if (!Zg.tage.includes(h)) { Zg.tage.push(h); neu = true; }
  if (Zg.sitzTag !== h && typeof anpSitzung === "function") { Zg.sitzTag = h; Zg.sitz = anpSitzung(); neu = true; }
  if (neu) speichern();
}
/* Der nächste Satz: erst alle einmal, dann von vorn (gespeichert wird der Text) */
function zbKauzSatz() {
  const mon = jetzt().getMonth() + 1, K = zauberS().kauz;
  const L = ((D.zauber && D.zauber.kauz) || []).filter(x => typeof x === "string" || (x && (!x.monate || x.monate.includes(mon)))).map(x => typeof x === "string" ? x : x.text).filter(Boolean);
  if (!L.length) return "Huhu.";
  const neu = L.filter(x => !K.saetze.includes(x));
  const pool = neu.length ? neu : L;
  return pool[hash32(String(S.seed) + "ks" + K.saetze.length) % pool.length];
}

/* ---------- Karten ---------- */
function zbKarteHTML(x) {
  if (x.art === "kauz") {
    return `<section class="abschnitt zb-platz"><div class="zb-karte zb-kauz" data-zb="kauz"><span class="zb-fig">${kauzSVG(72)}</span><div class="sprechblase zb-blase"><span class="wer">${ZB_WER.kauz}</span><span class="zb-text">${esc(x.satz)}</span><span class="zb-knoepfe"><button class="knopf klein zweit" data-act="zb-kauz-weg">Huhu zurück</button></span></div></div></section>`;
  }
  const s = x.s, gib = s.will && ZB_DING(s.will), krieg = ZB_DING(s.gibt);
  const tausch = !x.fertig && krieg ? `<span class="zb-ding">${gib ? `Du gibst: ${esc(gib.name)}<br>` : ""}Du bekommst: ${esc(krieg.name)}</span>` : "";
  const knoepfe = x.fertig
    ? `${s.ende && typeof skinHat === "function" && skinHat("h-tauschmuetze") && !(typeof skAn === "function" && skAn("huhn").includes("h-tauschmuetze")) ? `<button class="knopf klein haupt" data-act="zb-muetze">Hühnchen aufsetzen</button>` : ""}<button class="knopf klein leise" data-act="zb-fertig">Fertig</button>`
    : `<button class="knopf klein haupt" data-act="zb-tausch" data-v="${esc(s.id)}">${esc(s.knopf)}</button><button class="knopf klein leise" data-act="zb-spaeter" data-v="${esc(s.id)}">Später</button>`;
  const text = x.fertig ? s.danach : s.sagt;
  return `<section class="abschnitt zb-platz"><div class="zb-karte" data-zb="tausch" data-station="${esc(s.id)}"><span class="zb-fig">${zbFigur(s.wer, 64)}</span><div class="sprechblase zb-blase"><span class="wer">${esc(ZB_WER[s.wer] || "")}</span><span class="zb-text">${esc(text)}</span>${tausch}${x.fertig && krieg ? `<span class="zb-ding">Liegt jetzt in deiner Sammlung: ${esc(krieg.name)}</span>` : ""}<span class="zb-knoepfe">${knoepfe}</span></div></div></section>`;
}
/* an Hühnchens Platz einsetzen (wie update2.js): nur wenn Hühnchens Tagessatz heute dort steht */
function zbEinsetzen(html, karte) {
  const i = html.indexOf('data-act="huhn-tap"'); if (i < 0) return null;
  const a = html.lastIndexOf("<section", i), e = html.indexOf("</section>", i);
  return a >= 0 && e > i ? html.slice(0, a) + karte + html.slice(e + 10) : null;
}
function zbTauschen(id, h = heute()) {
  const Z = zauberS(), T = Z.tausch, st = ZB_ST(), s = st[T.stufe || 0];
  if (!s || s.id !== id) return;
  T.stufe = (T.stufe || 0) + 1; T.ding = s.gibt; T.zuletzt = h; T.weg = ""; T.dankSitz = ""; T.verlauf.push({ id: s.id, tag: h });
  if (s.ende && S.skins && S.skins.besitz && !S.skins.besitz["h-tauschmuetze"]) { S.skins.besitz["h-tauschmuetze"] = h; if (S.skins.geschenkt) S.skins.geschenkt["h-tauschmuetze"] = h; }
  speichern(); haptik("erfolg");
}
/* Max-Zettel nach der Kette: frühestens am Tag nach der Mütze, als Kurze Post, wenn sonst keine Extra-Post wartet */
function zbZettelPruefen() {
  const T = zauberS().tausch, h = heute();
  if (!zbAn() || T.zettel || T.stufe < ZB_ST().length || !T.zuletzt || h <= T.zuletzt) return;
  if (zbBlockiert()) return;
  const x = S.extraPost; if (x && !x.gelesen && x.tag >= h) return;
  S.extraPost = { tag: h, wer: "max", text: (D.zauber && D.zauber.zettel) || "", offen: false };
  T.zettel = h; speichern();
}

/* ---------- Hühnchens leise Sätze (höchstens alle 10 Tage, etwa jeder fünfte mögliche Tag) ---------- */
function zbMetaAm(h) {
  const M = zauberS().meta || {};
  if (M.zuletzt === h) return true;
  if (M.zuletzt && h < tagPlus(M.zuletzt, 10)) return false;
  if (h < tagPlus(S.start || h, 7)) return false;
  return hash32(String(S.seed) + "meta" + h) % 100 < 20;
}
function zbMetaSatz() {
  const L = (D.zauber && D.zauber.meta) || [], M = zauberS().meta;
  const neu = L.filter(x => !M.gesagt.includes(x)), pool = neu.length ? neu : L;
  return pool.length ? pool[hash32(String(S.seed) + "ms" + M.gesagt.length) % pool.length] : "";
}

/* ---------- Sammlung: Fächer „Tauschkette“ und „Begegnungen“ ---------- */
function zbFachHTML() {
  const Z = zauberS(), T = Z.tausch, K = Z.kauz, h = heute(); let f = "";
  if (T.stufe > 0) {
    const d = ZB_DING(T.ding), neu = T.zuletzt === h;
    f += `<button class="c-kasten sm-fach zb-fach" data-act="zb-kette"><span class="zb-fach-bild" aria-hidden="true">${zbDingSVG(T.ding)}</span><span class="c-kasten-name">Tauschkette</span><span class="sm-zahl">${esc(T.stufe >= ZB_ST().length ? "fertig getauscht" : d ? d.name : "")}</span>${neu ? `<span class="ks-marke sm-neu">Neu</span>` : ""}</button>`;
  }
  if (K.tage.length) {
    f += `<button class="c-kasten sm-fach zb-fach" data-act="zb-begegnung"><span class="zb-fach-bild" aria-hidden="true">${kauzSVG(30)}</span><span class="c-kasten-name">Begegnungen</span><span class="sm-zahl">${K.tage.length === 1 ? "einmal der Waldkauz" : K.tage.length + "-mal der Waldkauz"}</span>${K.heute === h ? `<span class="ks-marke sm-neu">Neu</span>` : ""}</button>`;
  }
  return f;
}
/* kleine Bilder der Tauschdinge (flach, Papier-Stil) */
function zbDingSVG(id, gr = 30) {
  const B = {
    faeustling: `<path d="M9 26 L9 14 Q9 6 16 6 Q22 6 22 13 L22 26Z" fill="#C23B33"/><path d="M9 15 Q4 14 4 10 Q4 7 7 7.6 Q9 8 9.6 11" fill="#C23B33"/><path d="M8.6 23 H22.4 V27.4 H8.6Z" fill="#9E2E28"/><path d="M12 10 l2 2 l2 -2 l2 2" stroke="#F3EDE0" stroke-width="1" fill="none"/>`,
    gelee: `<rect x="8" y="11" width="16" height="15" rx="3" fill="#E9A23B"/><path d="M6.6 9.4 Q16 5 25.4 9.4 L24.6 12 Q16 9.4 7.4 12Z" fill="#C8463B"/><rect x="11" y="16" width="10" height="6" rx="1" fill="#FBF6EA"/>`,
    band: `<circle cx="16" cy="16" r="10" fill="#D9AE45"/><circle cx="16" cy="16" r="4" fill="#FBF6EA"/><path d="M24 20 Q28 26 25 29 Q23 25 20 24Z" fill="#C49632"/>`,
    samen: `<path d="M8 7 H24 V26 H8Z" fill="#F3E6C8"/><circle cx="16" cy="14" r="4.4" fill="#E88A2E"/><circle cx="16" cy="14" r="1.8" fill="#B8641E"/><path d="M8 21 H24" stroke="#5D9A50" stroke-width="2"/>`,
    oeffner: `<rect x="13.6" y="12" width="4.8" height="16" rx="2" fill="#7A5A3A"/><circle cx="16" cy="9" r="5" fill="#B8B8B0"/><circle cx="16" cy="9" r="2.2" fill="#E2E4EE"/><path d="M11 6 L7 2 M21 6 L25 2 M9 4 L6 5 M23 4 L26 5" stroke="#7A5A3A" stroke-width="1.4" stroke-linecap="round"/>`,
    wolle: `<circle cx="16" cy="16" r="10" fill="#C23B33"/><path d="M8 12 Q16 9 24 14 M7 17 Q16 14 25 19 M9 22 Q16 19 23 23" stroke="#9E2E28" stroke-width="1.2" fill="none"/><path d="M24 22 Q28 26 26 29" stroke="#C23B33" stroke-width="1.4" fill="none"/>`,
    muetze: `<path d="M6 22 Q5 8 16 7.4 Q27 8 26 22Z" fill="#C23B33"/><path d="M5 19.6 Q16 17 27 19.6 L27 25 Q16 22.4 5 25Z" fill="#9E2E28"/><circle cx="16" cy="6" r="3.6" fill="#E25A4C"/>`
  };
  return `<svg viewBox="0 0 32 32" style="width:${gr}px;height:${gr}px" aria-hidden="true">${B[id] || B.faeustling}</svg>`;
}
function zbKetteSheet() {
  const T = zauberS().tausch, st = ZB_ST(), fertig = T.stufe >= st.length, d = ZB_DING(T.ding);
  let h = fertig
    ? `<p style="margin-top:0">Fertig getauscht. Am Ende hat Greta aus Karins Wolle eine Mütze für Hühnchen gestrickt.</p>`
    : `<div class="bogen zb-jetzt"><span class="zb-jetzt-bild" aria-hidden="true">${zbDingSVG(T.ding, 44)}</span><div><p class="klein" style="margin:0">Liegt gerade bei dir</p><p style="margin:2px 0 0;font-weight:700">${esc(d ? d.name : "")}</p>${d ? `<p class="klein" style="margin:4px 0 0">${esc(d.text)}</p>` : ""}</div></div><p class="klein">Vielleicht kann jemand das gut gebrauchen. Wer, das zeigt sich in ein paar Tagen.</p>`;
  try { const s = !fertig && zbAn() ? zbStationAm(heute()) : null; const gib = s && s.will && ZB_DING(s.will), krieg = s && ZB_DING(s.gibt);
    if (s && s.wer !== "huhn") h += `<div class="zb-karte zb-im-blatt"><span class="zb-fig">${zbFigur(s.wer, 56)}</span><div class="sprechblase zb-blase"><span class="wer">${esc(ZB_WER[s.wer] || "")}</span><span class="zb-text">${esc(s.sagt)}</span>${krieg ? `<span class="zb-ding">${gib ? `Du gibst: ${esc(gib.name)}<br>` : ""}Du bekommst: ${esc(krieg.name)}</span>` : ""}<span class="zb-knoepfe"><button class="knopf klein haupt" data-act="zb-tausch" data-v="${esc(s.id)}">${esc(s.knopf)}</button></span></div></div>`;
    if (s && s.wer !== "huhn") h = h.replace(`<p class="klein">Vielleicht kann jemand das gut gebrauchen. Wer, das zeigt sich in ein paar Tagen.</p>`, ""); } catch (e) { }
  h += `<h3 style="margin-top:16px">Bisher</h3><ol class="zb-verlauf">` + T.verlauf.map(v => { const s = st.find(x => x.id === v.id); if (!s) return ""; const k = ZB_DING(s.gibt);
    return `<li><span class="zb-v-bild" aria-hidden="true">${zbDingSVG(s.gibt, 28)}</span><span><b>${esc(k ? k.name : "")}</b><br><span class="klein">${esc(s.wer === "huhn" ? "Gefunden von Hühnchen" : `Von ${ZB_WER[s.wer] || ""}`)} · ${esc(datumKurz(v.tag))}</span></span></li>`; }).join("") + `</ol>`;
  sheet({ titel: "Tauschkette", id: "zb-kette", inhalt: h });
}
function zbBegegnungSheet() {
  const K = zauberS().kauz;
  const h = `<div class="huhn-karte zb-kauz-kopf"><span class="zb-fig">${kauzSVG(64)}</span><p class="klein" style="margin:0">Der Waldkauz wohnt im Forst und kommt nur ganz selten vorbei. Am ehesten abends.</p></div>
    <ol class="zb-verlauf">${K.tage.map((t, i) => `<li><span><span class="klein">${esc(datumKurz(t))}</span><br>${esc(K.saetze[i] || "Huhu.")}</span></li>`).reverse().join("")}</ol>`;
  sheet({ titel: "Begegnungen", id: "zb-begegnung", inhalt: h });
}
function datumKurz(t) { try { const d = tagDatum(t); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`; } catch (e) { return t; } }

/* ---------- Kauz: einmal den Kopf drehen und zwinkern, wenn die Karte ins Bild kommt ---------- */
let ZB_GEDREHT = "";
function zbArm() {
  const k = document.querySelector("#main .zb-kauz"); if (!k || ZB_GEDREHT === heute()) return;
  if (typeof IntersectionObserver === "undefined") return;
  const io = new IntersectionObserver(es => {
    const e = es[es.length - 1]; if (!e.isIntersecting || e.intersectionRatio < .6) return;
    io.disconnect(); if (ZB_GEDREHT === heute() || document.hidden || !k.isConnected) return;
    ZB_GEDREHT = heute();
    if (REDUCED()) return;
    const f = document.querySelector("#main .zb-kauz .zb-fig"); if (!f) { ZB_GEDREHT = ""; return; } // Karte inzwischen neu aufgebaut: die aktuelle nehmen
    f.classList.add("kz-dreht"); setTimeout(() => f.classList.remove("kz-dreht"), 1300);
  }, { threshold: [0, .6, 1] });
  io.observe(k);
}

/* ---------- Haken ---------- */
(function () {
  const altHeute = viewHeute;
  viewHeute = function () {
    try { zbZettelPruefen(); } catch (e) { } // vor dem Aufbau: der Zettel steht dann gleich als Post auf Heute
    let html = altHeute.apply(this, arguments);
    try {
      if (html.indexOf("es-frage-platz") < 0 && html.indexOf("u2-karte") < 0) {
        const x = zbHeute(false);
        if (x) { const neu = zbEinsetzen(html, zbKarteHTML(x)); if (neu != null) { if (x.art === "kauz") zbHeute(true); if (x.art === "tausch" && !x.fertig) zbStationGezeigt(x.s, heute()); html = neu; } }
      }
    } catch (e) { }
    return html;
  };
  const altSatz = huehnchenSatz;
  huehnchenSatz = function () {
    try {
      const h = heute();
      if (!(S.huhnSagt && S.huhnSagt.tag === h && S.huhnSagt.text) && zbAn() && !zbBlockiert() && !zbHeute(false) && zbMetaAm(h)) {
        const M = zauberS().meta, t = zbMetaSatz();
        if (t) { M.zuletzt = h; M.gesagt.push(t); S.huhnSagt = { tag: h, text: t }; S.huhnZuletzt = [t, ...(S.huhnZuletzt || [])].slice(0, 25); speichern(); return t; }
      }
    } catch (e) { }
    return altSatz.apply(this, arguments);
  };
  const altInhalt = sammlungInhalt;
  sammlungInhalt = function () {
    let h = altInhalt.apply(this, arguments);
    try {
      const f = zbFachHTML(); if (!f) return h;
      const i = h.indexOf('data-act="stufen"'), a = i >= 0 ? h.lastIndexOf("<button", i) : -1;
      if (a >= 0) h = h.slice(0, a) + f + h.slice(a);
    } catch (e) { }
    return h;
  };
  // „Neu“ an der Sammlungs-Karte, wenn heute getauscht wurde oder der Kauz da war
  const altKarte = sammlungKarteHTML;
  sammlungKarteHTML = function () {
    let h = altKarte.apply(this, arguments);
    try { const Z = zauberS(), t = heute(); if ((Z.tausch.zuletzt === t || Z.kauz.heute === t) && h.indexOf("sk-neu") < 0) h = h.replace('<span class="titel">Meine Sammlung</span>', '<span class="ks-marke ort-marke sk-neu">Neu</span><span class="titel">Meine Sammlung</span>'); } catch (e) { }
    return h;
  };
  const altAktion = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "zb-tausch") { zbTauschen(d.v); const sh = aktuellesSheet(); if (sh && sh.dataset.id === "zb-kette") zbKetteSheet(); render({ halteScroll: true, ohneAnim: true }); return; }
    if (a === "zb-spaeter") { const s = ZB_ST().find(x => x.id === d.v); if (s) zbZeig(s).spaeter = heute(); speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true });
      if (zauberS().tausch.stufe > 0) toast("Die Tauschkette wartet in „Meine Sammlung“."); return; }
    if (a === "zb-fertig") { zauberS().tausch.weg = heute(); zauberS().tausch.dankSitz = ""; speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); return; }
    if (a === "zb-muetze") { try { skAnziehen("huhn", "h-tauschmuetze"); speichern(); haptik("erfolg"); } catch (e) { } render({ halteScroll: true, ohneAnim: true }); return; }
    if (a === "zb-kauz-weg") { zauberS().kauz.weg = heute(); speichern(); haptik("auswahl"); render({ halteScroll: true, ohneAnim: true }); return; }
    if (a === "zb-kette") { zbKetteSheet(); haptik("auswahl"); return; }
    if (a === "zb-begegnung") { zbBegegnungSheet(); haptik("auswahl"); return; }
    return altAktion.apply(this, arguments);
  };
  const altRender = render;
  render = function () { const r = altRender.apply(this, arguments); try { zbArm(); } catch (e) { } return r; };
})();
