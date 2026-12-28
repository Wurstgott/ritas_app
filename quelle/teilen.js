/* ============================================================
   Nutzung mit Max teilen – freiwillig und durchsichtig.
   Rita sieht vorher genau, was verschickt wird, und schickt es selbst ab (WhatsApp, MAX_WA aus wunsch.js).
   Es gibt keinen Server: Nichts verlässt das Handy ohne ihren Tipp.
   Inhalt: NUR Zahlen und Nutzungsmuster – nie Texte aus Tagebuch, Momenten, Dank, Merkzettel, Liste,
   eigenen Ideen/Tätigkeiten, Notfallplan, keine Telefonnummern, keine Namen von Herzensmenschen, keine Gesichter.
   Alles, was ausgegeben wird, stammt aus Zählern oder aus festen App-Inhalten (Tätigkeits-, Waren-, Outfit-Namen).
   Zustand: S.teilen = { ok: null|true|false, erinnern: true, seit, tage: [..], offen: {sheetId: n}, tabs: {tab: n},
            z: {schluessel: n}, gesendet: [..], kopiert: n, naechste: "JJJJ-MM-TT", neinAb: erstes Nein, gefragt: "JJJJ-MM-TT", nein: n, var: n,
            – seit 11/2026 zusätzlich – wartet: "JJJJ-MM-TT" (WhatsApp geöffnet, Antwort auf die Rückfrage steht aus), versuche: n (WhatsApp geöffnet),
            fehl: n („Hat nicht geklappt“), bestaetigt: "JJJJ-MM-TT" (zuletzt „Ja, abgeschickt“), bitte: ""|"offen"|"spaeter"|"fertig"|"nein"
            (einmalige neue Bitte von Max nach dem Umbau), bitteAb: "JJJJ-MM-TT" (nach „Später“) }
   gesendet[] zählt seit dem Umbau nur noch bestätigte Sendungen (Rückfrage „Ist die Nachricht bei Max angekommen?“).
   Hooks: core.js sheet() → teilenGeoeffnet · scene.js spielAusloesen → teilenZaehl("funkeln") ·
          main.js aktion() default → teilenAktion · views.js Einstellungen → Zeile „Nutzung mit Max teilen“
   ============================================================ */
const TEILEN_JA_TAGE = 28;      // zugestimmt: etwa alle 4 Wochen ein dezenter Hinweis „Neue Übersicht für Max?“
const TEILEN_NEIN_TAGE = 7, TEILEN_NEIN_SPAETER = 14, TEILEN_NEIN_PHASE = 28; // abgelehnt: in den ersten 4 Wochen nach dem ersten Nein wöchentlich, danach alle 14 Tage (Max, endgültig)
const TEILEN_OFFEN_TAGE = 7;    // Blatt ohne Entscheidung geschlossen: in einer Woche nochmal
const TEILEN_URL_MAX = 3000;    // Länge des URL-kodierten Texts; darüber (nur bei sehr langer Notiz) Notfall-Umweg: erst kopieren, dann WhatsApp öffnen
const TEILEN_FREI_MAX = 300;    // freie Notiz an Max
const TEILEN_BITTE_TAGE = 3;    // einmalige Bitte: „Später“ → in drei Tagen nochmal (danach nur noch das normale Schema)
const TEILEN_KENNUNG = "Ritas App – Nutzung";

/* Blätter, deren Öffnen gezählt wird (nur feste Kennungen, nie Inhalte) */
const TEILEN_BLAETTER = {
  "tel-gespraech": "Telefon-Gespräch", brevvan: "Post von Karin", "bv-brief": "Karin-Brief",
  tv: "Film & Fernsehen", lesen: "Lesen", "buch-neu": "Buch eintragen", winter: "Gut durch den Winter", angebote: "Angebote",
  laden: "Kramladen", ware: "Kramladen-Ware", "fh-ware": "Für Hühnchen", "fh-album": "Hühnchen-Album", schrank: "Kleiderschrank",
  goennen: "Gönn-Karten", avatar: "Gesichter basteln", ruhe: "Notfallplan", "ruhe-flow": "Notfallplan-Ablauf", "ruhe-edit": "Notfallplan bearbeiten",
  bildwetter: "Wetter im Bild", wetter: "Wetter", spiel: "Waldpatience", memory: "Memory", bingo: "Forst-Bingo", hilft: "Was hilft",
  eintragen: "Eintragen", ausflug: "Ausflug", "mb-brief": "Brief von Max", "mb-ablage": "Briefe von Max", "kurze-post": "Kurze Post",
  "rb-schoen": "Was war heute schön", "rb-alle": "Tagebuch: alle Tage", tagebuch: "Tagebuch",
  timerneu: "Kleine Uhr", timer: "Kleine Uhr läuft", "bv-quiz": "Schwedisch: Wörter üben", freude: "Kleine Freuden", "hp-pinnwand": "Akte Pinnwand", funde: "Fundstücke", rede: "Redensarten", einst: "Einstellungen",
  helfer: "Technik & Sicherung", wunsch: "Wunsch an Max", eigenes: "Eigene Tätigkeit", tuer: "Ideen-Tür", thema: "Ideen-Thema",
  fenster: "Schaufenster", takt: "Takt", spotify: "Spotify-Info", teilen: "Nutzung teilen",
  sammlung: "Meine Sammlung", stoeber: "Stöberkiste", kurse: "Kurse", kurs: "Kurs", lektion: "Kurs-Lektion", sterne: "Sternbilder", "st-himmel": "Sternbilder: Himmel", "st-finde": "Sternbilder: Finde", "st-wege": "Sternbilder: Wegweiser", "st-weg": "Sternbilder: Lektion", "st-heft": "Sternbilder: Sternenheft", "st-bild": "Sternbild",
  "idee-art": "Idee in der Art", wuerfel: "Ideen-Würfel", ini: "Ich lade ein", "ini-idee": "Ich lade ein: Unternehmung", salon: "Salon", tattoo: "Tattoo-Studio",
  keller: "Fitnessraum", "fit-uebung": "Fitness-Übung"
};
const TEILEN_TABS = { heute: "Heute", ideen: "Ideen", lichtung: "Zuhause" }; // Reiter „Rückblick“ entfällt seit 27.12.

/* Max erklärt es – immer derselbe Kern: nur, was du wie oft benutzt */
const TEILEN_ERINNERN = [
  "Ich bau weiter an deiner App und rate dabei oft ins Blaue. Mit einer kleinen Übersicht – nur, was du wie oft benutzt – müsste ich weniger raten.",
  "Kleine Bitte von mir: Zeig mir ab und zu, welche Teile du benutzt und wie oft. Was du schreibst, bleibt bei dir. Versprochen.",
  "Ich frag nochmal, weil’s mir echt hilft: nur Zahlen, welche Ecken der App du wie oft öffnest. Kein Wort von deinen Einträgen.",
  "Hühnchen meint, ich soll nicht drängeln. Tu ich nicht. Ich frag nur: Darf ich sehen, was du wie oft benutzt? Nichts von dem, was du schreibst.",
  "Wenn ich wüsste, was du gern benutzt und was nie, könnte ich das eine besser und das andere kleiner machen. Mehr steht in der Übersicht nicht drin.",
  "Ehrlich gesagt bau ich manche Sachen, die vielleicht keiner braucht. Eine Übersicht, was du wie oft benutzt, würde mir das sagen. Deine Texte bleiben auf deinem Handy.",
  "Ich bin neugierig, aber nicht auf deine Tagebuchseiten. Nur darauf, welche Teile der App du wie oft öffnest. Du siehst vorher alles.",
  "Kurz und ohne Druck: Eine Übersicht, was du wie oft benutzt, ist für mich wie ein Wegweiser. Du schickst sie selbst ab – oder eben nicht."
];

function teilenS() {
  let T = S.teilen;
  if (!T || typeof T !== "object" || Array.isArray(T)) T = S.teilen = {};
  if (T.ok !== true && T.ok !== false) T.ok = null;
  if (typeof T.erinnern !== "boolean") T.erinnern = true;
  for (const k of ["offen", "tabs", "z"]) if (!T[k] || typeof T[k] !== "object" || Array.isArray(T[k])) T[k] = {};
  for (const k of ["tage", "gesendet"]) if (!Array.isArray(T[k])) T[k] = [];
  for (const k of ["seit", "naechste", "gefragt", "neinAb", "wartet", "bestaetigt", "bitte", "bitteAb"]) if (typeof T[k] !== "string") T[k] = "";
  for (const k of ["kopiert", "nein", "var", "versuche", "fehl"]) if (!Number.isFinite(T[k])) T[k] = 0;
  if (!T.seit) T.seit = heute();
  return T;
}
function tlNeinNaechste() { const T = teilenS(), h = heute(); if (!T.neinAb) T.neinAb = h; return tagPlus(h, tlTage(T.neinAb, h) < TEILEN_NEIN_PHASE ? TEILEN_NEIN_TAGE : TEILEN_NEIN_SPAETER); }
function teilenZaehl(k) { try { const T = teilenS(); T.z[k] = (T.z[k] || 0) + 1; speichern(); } catch (e) { } }
function teilenGeoeffnet(id) { try { if (!TEILEN_BLAETTER[id]) return; const T = teilenS(); T.offen[id] = (T.offen[id] || 0) + 1; } catch (e) { } } // gespeichert wird beim nächsten speichern()
/* Tabs und Plauder-Anrufe mitzählen (nur Kennungen) */
document.addEventListener("click", ev => {
  try {
    const el = ev.target && ev.target.closest && ev.target.closest("[data-tab],[data-act=tel-ruf],[data-act=tel-nochmal],[data-act=timer-start]"); if (!el) return;
    const T = teilenS();
    if (el.dataset.act === "timer-start") { if (!S.timer) T.z.uhr = (T.z.uhr || 0) + 1; speichern(); return; } // Kleine Uhr gestartet (aufgabenuhr.js)
    if (el.dataset.tab && TEILEN_TABS[el.dataset.tab]) T.tabs[el.dataset.tab] = (T.tabs[el.dataset.tab] || 0) + 1;
    else if (el.dataset.wer && /^[a-z]+$/.test(el.dataset.wer)) T.z["tel:" + el.dataset.wer] = (T.z["tel:" + el.dataset.wer] || 0) + 1;
    speichern();
  } catch (e) { }
}, true);

/* ---------- Zahlen sammeln ---------- */
const tlDatum = t => { if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return "–"; const d = tagDatum(t); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`; };
const tlId = s => String(s).toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24);
const tlObj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
const tlN = v => Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : 0;
const tlTagen = n => `an ${n} ${n === 1 ? "Tag" : "Tagen"}`;
function tlTage(von, bis) { return Math.round((tagDatum(bis) - tagDatum(von)) / 864e5); }
/* Tätigkeit → fester App-Name; eigene Tätigkeiten (von Rita benannt) nur als Sammelposten */
function tlTat(id) {
  const eigen = typeof id !== "string" || id.startsWith("eig") || (S.eigeneT || []).some(x => x && x.id === id);
  if (eigen) return { k: "eig", n: "Eigene Tätigkeiten" };
  const t = (D.taetigkeiten || []).find(x => x.id === id);
  if (t) return { k: tlId(id), n: t.kurz || t.name };
  const fest = { ausflug: "Ausflug", planung: "Ausflug geplant" }; return fest[id] ? { k: id, n: fest[id] } : { k: "andere", n: "Andere" };
}
function teilenDaten() {
  const T = teilenS(), h = heute(), E = Array.isArray(S.eintraege) ? S.eintraege : [];
  const start = /^\d{4}-\d{2}-\d{2}$/.test(S.start || "") ? S.start : T.seit;
  const tageIn = n => { const ab = tagPlus(h, -(n - 1)); return new Set(E.filter(e => e.tag >= ab && e.tag <= h).map(e => e.tag)).size; };
  const ab30 = tagPlus(h, -29), kat = {};
  E.forEach(e => { const t = tlTat(e.t); const k = kat[t.k] || (kat[t.k] = { n: t.n, g: 0, m: 0 }); k.g++; if (e.tag >= ab30) k.m++; });
  const kats = Object.entries(kat).sort((a, b) => b[1].g - a[1].g);
  const dunkel = S.theme === "dark" || (S.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  const B = {}; // Bereiche: { label, ja, info, kurz }
  const KL = { mitbringsel: "Mitbringsel", lupe: "Lupe/Funkeln", rundgang: "Rundgang", tv: "TV", winter: "Winter", gesicht: "Gesichter", huhn: "Hühnchen halten", maxbriefe: "Max-Briefe", raetsel: "Rätsel", rede: "Redensarten", ereignisse: "Besuch", buecher: "Bücherregal", tagebuch: "Tagebuch", wetter: "Wetter", akte: "Akte", bingo: "Bingo", dank: "Dankbar", schoen: "Schön-Momente", kramladen: "Kramladen", kleiderschrank: "Kleiderschrank", karin: "Karin", patience: "Patience", anrufe: "Anrufe", goennen: "Gönn-Karten", sammlung: "Sammlung", notfall: "Notfallplan", angebote: "Angebote", memory: "Memory", wunsch: "Wunsch", meintag: "Mein Tag", kurse: "Kurse", sterne: "Sternbilder", ideenart: "Ideen in der Art", initiativ: "Ich lade ein", salon: "Salon", tattoo: "Tattoo", fitness: "Fitnessraum", morgenwahl: "Morgenwahl", kleineuhr: "Kleine Uhr", freuden: "Kleine Freuden", schwedischfort: "Schwedisch-Stufen", woerterueben: "Wörter üben", neuimbild: "Neu im Bild", kalender: "Kalender" };
  const add = (k, label, ja, info, kurz) => { B[k] = { label, kl: KL[k], ja: !!ja, info: info || "", kurz: kurz == null ? (ja ? 1 : 0) : kurz }; };
  const ent = tlObj(S.entdeckt), off = T.offen, z = T.z;
  // Anrufe pro Figur (gezählt) und verschiedene Gespräche – seit 27.12. ohne „Kurz plaudern“, nur noch aus Besuchen, Akte und Fitnessraum
  try {
    const gef = tlObj(S.anrufeGefuehrt), proWer = {};
    let alle = (D.anrufe || []).slice(); try { if (typeof hpAnrufe === "function") alle = alle.concat(hpAnrufe() || []); } catch (x) { }
    for (const id in gef) { const a = alle.find(x => x && x.id === id); const w = a && /^[a-z]+$/.test(a.wer) ? a.wer : "andere"; proWer[w] = proWer[w] || { g: 0, a: 0 }; proWer[w].g++; }
    for (const k in z) if (k.startsWith("tel:")) { const w = k.slice(4); proWer[w] = proWer[w] || { g: 0, a: 0 }; proWer[w].a += tlN(z[k]); }
    const wl = typeof TEL_WER === "object" ? TEL_WER : {};
    const teile = Object.entries(proWer).sort((a, b) => (b[1].a + b[1].g) - (a[1].a + a[1].g)).map(([w, v]) => `${wl[w] || "Andere"} ${v.a}× (${v.g} Gespr.)`);
    add("anrufe", "Anrufe (Besuch, Akte, Keller)", teile.length, teile.join(", "), Object.values(proWer).reduce((s, v) => s + v.a, 0));
    T._tel = Object.entries(proWer).map(([w, v]) => `${tlId(w)}:${v.a}/${v.g}`).join(",");
  } catch (e) { add("anrufe", "Anrufe (Besuch, Akte, Keller)", false); }
  const kv = Object.keys(tlObj(S.brevGelesen)).length; add("karin", "Briefe von Karin", kv || ent.karin, `${kv} gelesen`, kv);
  try {
    const a = S.akte && S.akte.b && S.akte.b[4], kap = (D.hpAkte && D.hpAkte.baende && D.hpAkte.baende[4] && D.hpAkte.baende[4].kapitel) || 37;
    const st = a ? tlN(a.stand) : 0; add("akte", "Akte Feuerkelch", !!S.akte, S.akte ? `Kapitel ${st} von ${kap}` : "", st);
    T._hp = S.akte ? `${st}/${kap}` : "0";
  } catch (e) { add("akte", "Akte Feuerkelch", !!S.akte); }
  if (S.hp && Number.isFinite(S.hp.kapitel)) T._lb = `${tlN(S.hp.band)}.${tlN(S.hp.kapitel)}`;
  add("patience", "Waldpatience", tlN(off.spiel) || (S.spiel && S.spiel.genutzt), `${tlN(off.spiel)}× geöffnet`, tlN(off.spiel));
  // Kramladen: Anzahl und welche Waren (feste Waren-Namen)
  try {
    const gk = Object.keys(tlObj(S.gekauft)).filter(id => id !== "patience"), name = id => ((D.laden || []).find(x => x.id === id) || {}).name;
    const sf = tlObj(S.schaufenster && S.schaufenster.kaeufe), sfn = Object.entries(sf).filter(([, n]) => tlN(n)).map(([id, n]) => { const x = typeof SF !== "undefined" ? SF.find(y => y.id === id) : null; return x ? `${x.name}${tlN(n) > 1 ? " ×" + tlN(n) : ""}` : null; }).filter(Boolean);
    const hv = (S.halle && Array.isArray(S.halle.verlauf)) ? S.halle.verlauf.length : 0;
    const waren = gk.map(name).filter(Boolean).concat(sfn);
    const n = gk.length + Object.values(sf).reduce((s, v) => s + tlN(v), 0);
    add("kramladen", "Kramladen", n || ent.kramladen || off.laden, `${n} ${n === 1 ? "Kauf" : "Käufe"}${waren.length ? ": " + waren.join(", ") : ""}${hv ? ` · Aus Halle eingelöst: ${hv}` : ""}`, n);
    T._ka = gk.map(tlId).concat(Object.keys(sf).map(tlId)).join(",");
  } catch (e) { add("kramladen", "Kramladen", ent.kramladen); }
  try {
    const sk = S.skins || {}, map = typeof SKIN_MAP === "object" ? SKIN_MAP : {}, ge = tlObj(sk.geschenkt);
    const bes = Object.keys(tlObj(sk.besitz)).filter(id => map[id]), gek = bes.filter(id => !ge[id]);
    const anL = f => { const a = sk.an && Array.isArray(sk.an[f]) ? sk.an[f] : sk[f] ? [sk[f]] : []; return a.filter(id => map[id]); };
    const traegt = ["rita", "huhn"].map(f => anL(f).length ? `${f === "rita" ? "Rita" : "Hühnchen"}: ${anL(f).map(id => map[id].name).join(" + ")}` : "").filter(Boolean);
    const schrank = gek.filter(id => !map[id].laden), sa = gek.filter(id => map[id].laden === "salon"), ta = gek.filter(id => map[id].laden === "tattoo");
    add("kleiderschrank", "Kleiderschrank", schrank.length || ent.kleiderschrank || off.schrank, `${schrank.length} gekauft, ${bes.length - gek.length} geschenkt${traegt.length ? " · trägt gerade " + traegt.join(", ") : ""}`, schrank.length);
    add("salon", "Salon Hahnenkamm", sa.length || off.salon, `${sa.length} gekauft · ${tlN(off.salon)}× geöffnet`, sa.length);
    add("tattoo", "Tattoos (im Salon)", ta.length || off.tattoo, `${ta.length} gekauft · ${tlN(off.tattoo)}× geöffnet`, ta.length);
    T._sk = `${schrank.length}/${bes.length}`; T._sa = `${sa.length}/${ta.length}/${anL("rita").length}`;
  } catch (e) { add("kleiderschrank", "Kleiderschrank", ent.kleiderschrank); }
  try {
    const fh = S.fuerHuhn || {}, sum = o => Object.values(tlObj(o)).reduce((s, v) => s + tlN(v), 0), g = sum(fh.gekauft), gg = sum(fh.gegeben);
    add("mitbringsel", "Mitbringsel für Hühnchen", g || off["fh-ware"], `${g} gekauft, ${gg} gegeben, Album: ${Object.keys(tlObj(fh.album)).length}`, g);
    T._fh = `${g}/${gg}`;
  } catch (e) { add("mitbringsel", "Mitbringsel für Hühnchen", false); }
  const gkn = S.goenn && Array.isArray(S.goenn.karten) ? S.goenn.karten.length : 0; add("goennen", "Gönn-Karten", gkn || ent.goennen, `${gkn} gesammelt`, gkn);
  add("sammlung", "Meine Sammlung (Zuhause)", tlN(off.sammlung), `${tlN(off.sammlung)}× geöffnet`, tlN(off.sammlung));
  // 27.12.: Tagesfarben entfallen (jahrfarben.js stillgelegt). Neu: Morgenwahl, Kleine Uhr, Kleine Freuden, Schwedisch-Stufen, neue Fundstücke, Kalender
  try {
    const mw = tlObj(tlObj(S.mw).tage), mwn = Object.keys(mw).length, eig = Object.values(mw).filter(w => w && !(w.e && w.t && w.l && !w.p) && !(!w.e && !w.t && !w.l && w.p)).length;
    add("morgenwahl", "Morgenwahl mit Schaltern", mwn, `${tlTagen(mwn)} gewählt, davon ${eig} selbst zusammengestellt`, eig);
    const uhr = tlN(z.uhr); add("kleineuhr", "Kleine Uhr", uhr || off.timerneu, `${uhr}× gestartet · ${tlN(off.timerneu)}× geöffnet`, uhr);
    const frk = Array.isArray(tlObj(S.freuden).kaeufe) ? S.freuden.kaeufe.length : 0; add("freuden", "Kleine Freuden", frk || off.freude, `${frk} gegönnt`, frk);
    const bv = tlObj(S.brev), bvA = Object.keys(tlObj(tlObj(bv.anfang).gelesen)).length, bvF = Object.keys(tlObj(tlObj(bv.fort).gelesen)).length, bvQ = tlN(tlObj(bv.quiz).runden);
    add("schwedischfort", "Schwedisch Fortgeschritten", bvF || bv.stufe === "fort", `Anfänger ${bvA}, Fortgeschritten ${bvF} gelesen · ${bvQ}× Wörter geübt${bv.stufe === "fort" ? " · Stufe: Fortgeschritten" : ""}`, bvF);
    if (bvQ) add("woerterueben", "Wörter üben (Karin)", bvQ, `${bvQ} Runden`, bvQ);
    const z3 = typeof z3Zahl === "function" ? z3Zahl() : 0, z3g = typeof Z3_DINGE !== "undefined" ? Z3_DINGE.length : 0; add("neuimbild", "Neu im Bild (27.12.)", z3, `${z3} von ${z3g} gefunden`, z3);
    const kal = tlObj(tlObj(S.fitness).kal); add("kalender", "Kraftrunde im Handy-Kalender", !!kal.tag, kal.tag ? `geholt am ${tlDatum(kal.tag)} für ${String(kal.uhrZuletzt || kal.uhr || "").replace(/[^0-9:]/g, "")}` : "", kal.tag ? 1 : 0);
  } catch (e) { }
  const rg = S.rundgang && typeof S.rundgang === "object" ? S.rundgang : null;
  add("rundgang", "Rundgang mit Max", rg && (rg.fertig || rg.gesehen), rg ? (rg.fertig ? "abgeschlossen" : rg.gesehen ? "angefangen, nicht beendet" : "eingeladen, nicht gestartet") : "noch nie", rg && rg.fertig ? 2 : rg && rg.gesehen ? 1 : 0);
  const geu = tlN(S.ruhe && S.ruhe.geuebt); add("notfall", "Notfallplan", geu || ent.notfall || off.ruhe, `geübt: ${geu ? "ja, " + geu + "×" : "nein"} · ${tlN(off.ruhe)}× geöffnet`, geu);
  add("wetter", "Wetter", ent.wetter || off.wetter || off.bildwetter, `Wetter-Blatt ${tlN(off.wetter)}× · Wetter im Bild: ${S.bildWetter && S.bildWetter !== "echt" ? "selbst eingestellt (" + tlId(S.bildWetter) + ")" : "echt"}`, tlN(off.wetter));
  let en = 0, eg = 0; try { en = entdecktZahl(); eg = entdeckFest().length; } catch (e) { }
  const fu = tlN(z.funkeln);
  add("lupe", "Lupe und Funkeln im Bild", (S.halte && S.halte.lupe) || en || fu || ent.bild, `Lupe benutzt: ${S.halte && S.halte.lupe ? "ja" : "nein"} · entdeckt ${en} von ${eg} · Funkeln angetippt ${fu}×`, fu);
  add("tagebuch", "Tagebuch", ent.tagebuch || off["rb-schoen"] || off.tagebuch, `${tlN(off.tagebuch)}× geöffnet`, ent.tagebuch ? 1 : 0);
  add("buecher", "Bücherregal", ent.buecher || off.lesen, `${(S.buecherEigen || []).length} Bücher eingetragen`, (S.buecherEigen || []).length);
  add("tv", "Film & Fernsehen", ent.tv || off.tv, `${tlN(off.tv)}× geöffnet, ${(S.tvMerk || []).length || Object.keys(tlObj(S.tvMerk)).length} gemerkt`, tlN(off.tv));
  add("winter", "Gut durch den Winter", ent.winter || off.winter, `${tlN(off.winter)}× geöffnet`, tlN(off.winter));
  add("angebote", "Angebote", ent.angebote || off.angebote, `${tlN(off.angebote)}× geöffnet`, tlN(off.angebote));
  add("gesicht", "Gesichter basteln", ent.gesicht, `${(S.menschen || []).filter(m => m && m.avatar).length} von ${(S.menschen || []).length} Herzensmenschen mit Gesicht`, (S.menschen || []).filter(m => m && m.avatar).length);
  add("huhn", "Hühnchen festhalten", S.halte && S.halte.huhn, "", S.halte && S.halte.huhn ? 1 : 0);
  const mbn = S.maxBriefe && Array.isArray(S.maxBriefe.archiv) ? S.maxBriefe.archiv.length : 0; add("maxbriefe", "Briefe von Max", mbn, `${mbn} gelesen`, mbn);
  const mem = tlN(S.memory && S.memory.spiele); add("memory", "Memory", mem || off.memory, `${mem} Spiele`, mem);
  const bl = Object.values(tlObj(S.bingo)).reduce((s, b) => s + tlN(b && b.linien), 0), bw = Object.keys(tlObj(S.bingo)).length; add("bingo", "Forst-Bingo", bw || off.bingo, `${bw} Wochen, ${bl} Reihen`, bl);
  const rae = Object.values(tlObj(S.raetsel)).filter(r => r && r.geloest).length; add("raetsel", "Rätsel der Woche", Object.keys(tlObj(S.raetsel)).length, `${rae} gelöst`, rae);
  const red = Object.keys(tlObj(S.rede && S.rede.gesendet)).length; add("rede", "Schwedische Redensarten", red || off.rede, `${red}× an Max geschickt`, red);
  const dk = Object.keys(tlObj(S.dank && S.dank.tage)).length; add("dank", "Dankbar heute", dk, tlTagen(dk), dk);
  const mo = Object.keys(tlObj(S.momente)).length; add("schoen", "Was war heute schön?", mo, tlTagen(mo), mo);
  const er = Object.keys(tlObj(S.ereignisse)).length; add("ereignisse", "Besuch (Ereignisse)", er, `${er} verschiedene erlebt`, er);
  const wu = (S.wuensche || []).length; add("wunsch", "Wunsch an Max", wu || off.wunsch, `${wu} geschickt`, wu);
  try { // Kurse ChatGPT & Claude (kurse.js): nur Anzahl abgehakter Lektionen
    const ku = S.kurse || {}, n = k => Object.values(tlObj(ku[k])).filter(v => typeof v === "string").length, a = n("chatgpt"), c = n("claude");
    add("kurse", "Kurse ChatGPT & Claude", a + c || off.kurse, `ChatGPT ${a} Lektionen, Claude ${c} Lektionen · ${tlN(off.lektion)}× eine Lektion geöffnet`, a + c);
    T._ku = `${a}/${c}`;
  } catch (e) { add("kurse", "Kurse ChatGPT & Claude", false); }
  try { // Sternbilder lernen (sterne.js): nur Zahlen – angeschaut, gefunden, am echten Himmel gesehen, Wegweiser geschafft, Stufe
    const st = tlObj(S.sterne), n = k => Object.keys(tlObj(st[k])).length, ke = n("kennen"), ge = n("gefunden"), ec = n("echt"), we = n("wege");
    add("sterne", "Sternbilder lernen", ke || ge || off.sterne, `${tlN(off.sterne)}× geöffnet, ${ke} angeschaut, ${ge} gefunden, ${ec} echt gesehen, ${we} Wegweiser`, ge);
    T._sn = `${ke}/${ge}/${ec}/${we}/${tlN(st.stufe) || 1}`;
  } catch (e) { add("sterne", "Sternbilder lernen", false); }
  try { // Ideen 2 und „Ich lade ein“ (initiativ.js): nur Zahlen, keine Notizen, keine Namen
    const i2 = tlObj(S.ideen2), art = Object.values(tlObj(i2.art)).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0), gem = Object.keys(tlObj(i2.gemacht)).length, wu = tlN(i2.wuerfel);
    add("ideenart", "Ideen „in der Art“ und Würfel", art || wu || off["idee-art"] || off.wuerfel, `${gem} Ideen gemacht, ${art}× in der Art, ${wu}× gewürfelt`, art + gem);
    const pl = Object.values(tlObj(tlObj(S.initiativ).plaene)), ini = pl.filter(p => p && Object.keys(tlObj(p.haken)).length).length, org = pl.filter(p => p && p.fertig).length, war = pl.filter(p => p && p.war).length;
    add("initiativ", "Ich lade ein", ini || off.ini, `${tlN(off.ini)}× geöffnet, ${ini} angefangen, ${org} ganz organisiert, ${war} stattgefunden`, org);
  } catch (e) { add("initiativ", "Ich lade ein", false); }
  // Mein Tag (meintag.js): nur Zahlen – wie viele Gewohnheiten, wie viele Haken insgesamt; keine Namen
  const mtN = (S.gewohnheiten || []).filter(g => g && !g.aus).length, mtH = Object.values(tlObj(S.gewohnheitHaken)).reduce((s, t) => s + Object.keys(tlObj(t)).length, 0);
  add("meintag", "Mein Tag", mtN || mtH, `${mtN} Gewohnheiten, ${mtH} Haken`, mtH);
  try { // Fitnessraum im Keller (fitness.js): nur Zahlen – Öffnungen, Übungen angesehen, Kümmer-Haken, Trainings, Flaschen-Tage
    const fk = Object.keys(tlObj(S.fitness && S.fitness.k)).length, E0 = Array.isArray(S.eintraege) ? S.eintraege : [], kt = E0.filter(e => e && e.t === "krafttraining").length, fl = E0.filter(e => e && e.t === "flaschen").length;
    add("fitness", "Fitnessraum im Keller", tlN(off.keller) || kt || fl, `${tlN(off.keller)}× geöffnet, ${tlN(off["fit-uebung"])}× eine Übung angesehen · Kümmer-Liste ${fk} von 7 · ${kt} Trainings · Flaschen ${fl}×`, kt + fl);
    T._fit = `${tlN(off.keller)}/${fk}/${kt}/${fl}`;
  } catch (e) { add("fitness", "Fitnessraum im Keller", false); }
  try { // Tagesmodus (essen.js): Tage je Wahl, nur Zahlen. s = Sport obendrauf, p = mit Pausen, a–d = Tagesform (b = alte Mitte ohne Unterscheidung)
    const tf = tlObj(S.tf), tm = tlObj(S.tm), n = { s: 0, p: 0, a: 0, b: 0, c: 0, d: 0 };
    for (const t in tf) { const v = tf[t]; if (v === "B" && tm[t] === "sport") n.s++; else if (v === "B" && tm[t] === "pause") n.p++; else if (/^[ABCD]$/.test(v)) n[v.toLowerCase()]++; }
    T._tm = Object.entries(n).map(([k, v]) => `${k}:${v}`).join(",");
    // Essensplan und Einkauf: geplante Tage, eigene Gerichte, Wochen mit Plan; Einkaufsliste: Einträge (davon frei), abgehakt, erledigte Einkäufe
    const es = tlObj(S.essen), esT = Object.values(tlObj(es.tage)).filter(a => Array.isArray(a) && a.length).length, esG = Array.isArray(es.gemerkt) ? es.gemerkt.length : 0, esW = Object.keys(tlObj(es.lohn)).length;
    const ekL = Array.isArray(tlObj(S.einkauf).liste) ? S.einkauf.liste : [], ekF = ekL.filter(x => x && x.frei).length, ekA = ekL.filter(x => x && x.an).length, ekE = Object.keys(tlObj(tlObj(S.einkauf).lohn)).length;
    add("essensplan", "Essensplan", esT, `${esT} Tage geplant, ${esG} eigene Gerichte, ${esW} Wochen mit Plan${es.an === false ? " (Frage aus)" : ""}`, esT);
    add("einkauf", "Einkaufsliste", ekL.length, `${ekL.length} Sachen (${ekF} frei), ${ekA} abgehakt, ${ekE}× Einkauf erledigt`, ekA);
    T._es = `${esT}/${esG}/${esW}/${ekL.length}/${ekA}/${ekE}`;
  } catch (e) { }
  const zahlen = {
    tschuess: tlN(S.tschuessSiege), daumen: tlN(S.daumen), menschen: (S.menschen || []).length,
    liste: (S.liste || []).length, listeErl: (S.liste || []).filter(x => x && x.erledigt).length,
    vorhaben: (S.missionen && Array.isArray(S.missionen.fertig)) ? S.missionen.fertig.length : 0, plaene: (S.plaene || []).length, eigene: (S.eigeneT || []).filter(x => x && !x.weg).length
  };
  const verdient = tlN(S.taler) + tlN(S.talerAusgegeben);
  return { T, h, start, a30: tageIn(30), a90: tageIn(90), offenTage: T.tage.length, kats, dunkel, B, zahlen, verdient };
}

/* ---------- Text bauen ----------
   Kurz, damit WhatsApp IMMER mit fertigem Text aufgeht (wa.me/…?text=). Wenige lesbare Zeilen für Rita,
   darunter der Block für den Auswerte-Job. Erste Zeile und [RA-NUTZUNG …] bleiben unverändert (Marker!).
   Lesbarer Teil möglichst ohne Umlaute/Sonderzeichen: die zählen URL-kodiert sechs- bis neunfach. */
function teilenText(frei) {
  const d = teilenDaten(), h = d.h, Z = [];
  Z.push(`${TEILEN_KENNUNG} ${tlDatum(h)}`);
  Z.push("Nur Zahlen, wie oft ich was benutze. Nichts von dem, was ich schreibe.");
  const E = d.kats, sum = E.reduce((s, [, v]) => s + v.g, 0);
  Z.push(`${tlAktivText(d)}, ${sum} ${sum === 1 ? "Eintrag" : "Einträge"}`);
  if (E.length) Z.push("Am meisten eingetragen: " + E.slice(0, 3).map(([, v]) => v.n).join(", "));
  const B = Object.values(d.B), ja = B.filter(b => b.ja).length;
  Z.push(`Ausprobiert: ${ja} von ${B.length} Bereichen`);
  const f = tlFrei(frei);
  if (f) Z.push("Noch von mir: " + f);
  Z.push("");
  Z.push(teilenMaschine(d));
  return Z.join("\n");
}
/* „Aktiv an X von 30 Tagen“ – liegt der Start (S.start bzw. erster Eintrag) weniger als 30 Tage zurück:
   „Seit T.M. an X von N Tagen“, N = Tage seit dem Start einschließlich heute (Start 23.10., heute 3.11. → 12). Nur der lesbare Teil. */
function tlAktivText(d) {
  const h = d.h, T = /^\d{4}-\d{2}-\d{2}$/;
  const erster = (Array.isArray(S.eintraege) ? S.eintraege : []).map(e => e && e.tag).filter(t => T.test(t || "") && t <= h).sort()[0];
  const st = [d.start, erster].filter(t => T.test(t || "") && t <= h).sort()[0];
  const n = st ? tlTage(st, h) + 1 : 0;
  if (!st || n > 30) return `Aktiv an ${d.a30} von 30 Tagen`;
  const t = tagDatum(st);
  return `Seit ${t.getDate()}.${t.getMonth() + 1}. an ${Math.min(d.a30, n)} von ${n} ${n === 1 ? "Tag" : "Tagen"}`;
}
const tlFrei = t => String(t || "").trim().slice(0, TEILEN_FREI_MAX);
const tlUrlLaenge = text => encodeURIComponent(text).length;
const tlZuLang = text => tlUrlLaenge(text) > TEILEN_URL_MAX;
/* Maschinenlesbarer Block: kompakt, nur Kennungen und Zahlen */
function teilenMaschine(d) {
  const T = d.T, q = [];
  const kv = (k, v) => { if (v !== "" && v != null) q.push(`${k}=${v}`); };
  kv("v", 1); kv("d", d.h); kv("st", d.start); kv("b", String(BUILD).replace(" ", "T").replace(/[^0-9:T-]/g, "")); kv("sz", tlN(S.size)); kv("th", `${tlId(S.theme)}/${d.dunkel ? "d" : "h"}`); kv("an", S.anrede === "sie" ? "sie" : "du");
  kv("a30", d.a30); kv("a90", d.a90); kv("ot", d.offenTage); if (T.seit !== d.start) kv("ts", T.seit);
  kv("e", d.kats.map(([k, v]) => `${k}:${v.g}${v.m ? "/" + v.m : ""}`).join(","));
  kv("t", Object.entries(T.tabs).filter(([k]) => TEILEN_TABS[k]).map(([k, n]) => `${k}:${tlN(n)}`).join(","));
  kv("o", Object.entries(T.offen).filter(([k]) => TEILEN_BLAETTER[k]).map(([k, n]) => `${k}:${tlN(n)}`).join(","));
  kv("tel", T._tel || ""); kv("hp", T._hp || ""); kv("lb", T._lb || ""); kv("ka", T._ka || ""); kv("sk", T._sk || ""); kv("sa", T._sa || ""); kv("fh", T._fh || ""); kv("ku", T._ku || ""); kv("sn", T._sn || ""); kv("tm", T._tm || ""); kv("es", T._es || ""); kv("fit", T._fit || "");
  kv("u", Object.entries(d.B).filter(([, b]) => b.ja).map(([k, b]) => `${k}:${tlN(b.kurz) || 1}`).join(",")); // fehlt ein Bereich, wurde er nie genutzt
  kv("tl", `${tlN(S.taler)}/${tlN(S.talerAusgegeben)}`); kv("gs", T.gesendet.length);
  return `[RA-NUTZUNG ${q.join(";")}]`;
}

/* ---------- Ansichten ---------- */
let TEILEN_FREI = "", TEILEN_SCHRITT = "";  // Freitext bleibt nur im Speicher, bis das Blatt zu ist
const tlMaxKopf = html => `<div class="max-karte teilen-max"><span class="fig-idle">${maxSVG(56)}</span><div class="bogen post brief" style="flex:1;min-width:0;margin:0">${html}</div></div>`;
function teilenVorschau() { return `<pre class="teilen-vorschau" id="teilen-vorschau" aria-label="So sieht die Nachricht an Max aus">${esc(teilenText(TEILEN_FREI))}</pre>`; }
function teilenInhalt() {
  const T = teilenS(), lang = tlZuLang(teilenText(TEILEN_FREI));
  return tlMaxKopf(`<p style="margin:0">${A("Hilf mir, die App besser zu machen. Ich sehe nur, welche Teile du wie oft benutzt – nichts von dem, was du schreibst.", "Helfen Sie mir, die App besser zu machen. Ich sehe nur, welche Teile Sie wie oft benutzen – nichts von dem, was Sie schreiben.")}</p>`)
    + `<h3 style="margin-top:16px">Das geht an Max</h3>
    <p class="klein" style="margin-top:0">Genau dieser Text, nichts sonst. ${A("Du schickst", "Sie schicken")} ihn selbst ab.</p>
    ${teilenVorschau()}
    <p class="klein teilen-ohne">${ic("schild")}<span>Nicht dabei: Tagebuch, „Was war heute schön?“, Dank-Zeilen, Merkzettel, Liste, eigene Ideen, Notfallplan, Telefonnummern, Namen und Gesichter.</span></p>
    <label class="feld" for="teilen-frei">Was ich Max noch sagen will <span class="klein">(freiwillig)</span></label>
    <textarea id="teilen-frei" class="text" rows="3" maxlength="${TEILEN_FREI_MAX}" data-teilen-frei="1" placeholder="Zum Beispiel: Das Memory spiel ich am liebsten.">${esc(TEILEN_FREI)}</textarea>
    <p class="klein" id="teilen-lang"${lang ? "" : " hidden"}>Der Text ist diesmal sehr lang. Beim Schicken wird er erst kopiert, dann öffnet sich WhatsApp – dort einfügen und senden.</p>
    <h3 style="margin-top:16px">So geht’s</h3>
    ${tlSoGehts("Unten auf „An Max schicken“ tippen. WhatsApp geht auf, der Text steht schon drin.")}
    <h3 style="margin-top:18px">Einstellung</h3>
    ${schalter(T.ok === true, "Nutzung mit Max teilen", `data-act="teilen-um"`, T.ok === true ? "Etwa alle vier Wochen fragt die App, ob eine neue Übersicht rausgehen soll." : "Aus. Schicken geht trotzdem jederzeit hier.")}
    ${T.ok === true ? "" : schalter(T.erinnern !== false, "Erinnerungen an ‚Nutzung teilen‘", `data-act="teilen-erinnern"`, "Max fragt ab und zu nochmal nach.")}
    ${T.gesendet.length ? `<p class="klein">Zuletzt geschickt: ${tlDatum(T.gesendet[T.gesendet.length - 1])}.</p>` : ""}`;
}
function teilenFuss() {
  if (TEILEN_SCHRITT === "kopiert") return `<div class="stapel"><p class="klein teilen-anleitung" style="margin:0"><b>Text ist kopiert.</b> Jetzt WhatsApp öffnen, im Chat mit Max lange ins Textfeld tippen, „Einfügen“ wählen und auf den grünen Pfeil tippen.</p><button class="knopf haupt voll" data-act="teilen-wa">${ic("brief")} WhatsApp öffnen</button><button class="knopf leise" data-act="teilen-kopie">Nochmal kopieren</button></div>`;
  return `<div class="stapel"><button class="knopf haupt voll" data-act="teilen-senden">${ic("brief")} An Max schicken</button><button class="knopf zweit voll" data-act="teilen-kopie">Als Text kopieren</button></div>`;
}
/* Zwei Schritte, immer gleich erklärt */
function tlSoGehts(erst) {
  return `<ol class="teilen-schritte" aria-label="So geht’s"><li>${esc(erst)}</li><li>In WhatsApp unten rechts auf den grünen Pfeil tippen. Fertig.</li></ol>`;
}
function teilenSheet() {
  TEILEN_SCHRITT = "";
  sheet({ titel: "Nutzung mit Max teilen", id: "teilen", inhalt: teilenInhalt(), fuss: teilenFuss(), onclose: () => { TEILEN_FREI = ""; TEILEN_SCHRITT = ""; } });
}
/* Erste Frage (einmal) und Erinnerungen nach „Lieber nicht“ */
let TEILEN_ENTSCHIEDEN = false;
function teilenFrageSheet(erinnerung) {
  const T = teilenS(); TEILEN_ENTSCHIEDEN = false; T.gefragt = heute(); speichern();
  const text = erinnerung ? TEILEN_ERINNERN[T.var % TEILEN_ERINNERN.length]
    : "Ich würd gern sehen, welche Teile du am meisten benutzt, damit ich die App für dich besser machen kann. Nur, was du wie oft öffnest – nichts von dem, was du schreibst.";
  if (erinnerung) { T.var = (T.var + 1) % 1000; speichern(); }
  sheet({ titel: erinnerung ? "Kleine Bitte von Max" : "Eine Frage von Max", id: "teilen-frage",
    inhalt: tlMaxKopf(`<p style="margin:0">${esc(text)}</p><p class="mb-ort" style="margin:8px 0 0;text-align:right">Dein Max</p>`)
      + `<p class="klein" style="margin-top:12px">Geschickt wird nur, wenn ${A("du selbst tippst", "Sie selbst tippen")}. Vorher ${A("siehst du", "sehen Sie")} genau, was drinsteht.</p>`
      + `<div id="teilen-frage-vorschau"></div>`
      + (erinnerung ? `<p class="klein">Diese Erinnerung lässt sich in den Einstellungen ausschalten.</p>` : ""),
    fuss: `<div class="stapel"><button class="knopf haupt voll" data-act="teilen-ja">Ja, gern</button><button class="knopf zweit voll" data-act="teilen-nein">${erinnerung ? "Nicht jetzt" : "Lieber nicht"}</button><button class="knopf leise" data-act="teilen-was">Was genau?</button></div>`,
    onclose: () => { if (!TEILEN_ENTSCHIEDEN) { const t = teilenS(); if (t.ok == null) t.naechste = tagPlus(heute(), TEILEN_OFFEN_TAGE); else if (t.ok === false) t.naechste = tlNeinNaechste(); speichern(); } } });
}

/* Rückfrage nach dem Senden: nachfragen statt annehmen */
let TEILEN_LETZT_FREI = "", TEILEN_RUECK_ENTSCHIEDEN = false;
function teilenRueckInhalt(hilfe) {
  if (!hilfe) return `<p class="teilen-rueck-frage">Ist die Nachricht bei Max angekommen?</p>`
    + `<p class="klein" style="margin-top:8px">In WhatsApp muss man zum Schluss noch auf den grünen Pfeil tippen. Erst dann ist sie unterwegs.</p>`;
  return `<p style="margin-top:0"><b>Kein Problem.</b> So klappt’s:</p>`
    + tlSoGehts("Auf „Nochmal versuchen“ tippen. WhatsApp geht auf, der Text steht schon drin.")
    + `<p class="klein">Steht kein Text da? Dann „Als Text kopieren“ und im Chat mit Max einfügen.</p>`;
}
function teilenRueckfrage() {
  TEILEN_RUECK_ENTSCHIEDEN = false; TEILEN_SCHRITT = ""; TEILEN_FREI = TEILEN_LETZT_FREI;
  sheet({ titel: "Angekommen?", id: "teilen-zurueck", inhalt: teilenRueckInhalt(false),
    fuss: `<div class="stapel"><button class="knopf haupt voll" data-act="teilen-angekommen">Ja, abgeschickt</button><button class="knopf zweit voll" data-act="teilen-nichtgeklappt">Hat nicht geklappt</button></div>`,
    onclose: () => { const T = teilenS(); if (T.wartet) { T.wartet = ""; speichern(); } TEILEN_FREI = ""; TEILEN_SCHRITT = ""; } });
}
/* Einmalige neue Bitte von Max nach dem Umbau (Merker S.teilen.bitte) */
let TEILEN_BITTE_ENTSCHIEDEN = false;
function teilenBitteSheet() {
  const T = teilenS(), zweit = T.bitte === "spaeter"; TEILEN_BITTE_ENTSCHIEDEN = false; T.gefragt = heute(); speichern();
  sheet({ titel: "Kleine Bitte von Max", id: "teilen-bitte",
    inhalt: tlMaxKopf(`<p style="margin:0">Danke, dass du das Schicken ausprobiert hast! Da hat’s gehakt – das lag an der App, nicht an dir. Ich hab’s umgebaut, jetzt geht’s einfacher.</p>`
      + `<p style="margin:8px 0 0">Und auch wenn du die App die letzten Tage wenig benutzt hast: Das hilft mir trotzdem. Gerade das find ich spannend.</p>`
      + `<p class="mb-ort" style="margin:8px 0 0;text-align:right">Dein Max</p>`)
      + `<h3 style="margin-top:16px">So geht’s jetzt</h3>`
      + tlSoGehts("Auf „An Max schicken“ tippen. WhatsApp geht auf, der Text steht schon drin."),
    fuss: `<div class="stapel"><button class="knopf haupt voll" data-act="teilen-bitte-jetzt">Jetzt schicken</button><button class="knopf zweit voll" data-act="teilen-bitte-spaeter">Später</button></div>`,
    onclose: () => { if (!TEILEN_BITTE_ENTSCHIEDEN) tlBitteSpaeter(zweit); } });
}
function tlBitteSpaeter(zweit) { const T = teilenS(); if (zweit) { T.bitte = "fertig"; T.bitteAb = ""; } else { T.bitte = "spaeter"; T.bitteAb = tagPlus(heute(), TEILEN_BITTE_TAGE); } speichern(); }

/* ---------- Aktionen ---------- */
function tlWhatsApp(text) { const u = `https://wa.me/${MAX_WA}${text ? "?text=" + encodeURIComponent(text) : ""}`; try { window.open(u, "_blank"); } catch (e) { location.href = u; } }
function tlGesendet() { const T = teilenS(), h = heute(); if (T.gesendet[T.gesendet.length - 1] !== h) T.gesendet.push(h); T.gesendet = T.gesendet.slice(-24); if (T.ok === true) T.naechste = tagPlus(h, TEILEN_JA_TAGE); speichern(); }
/* WhatsApp ist auf – ob wirklich gesendet wurde, fragt die App beim Zurückkommen (visibilitychange) oder beim nächsten Öffnen heute */
let TEILEN_WEG = false, TEILEN_RUECK_T = 0;
function tlVersuch(frei) { // erst nach sheetZu() aufrufen: das Schließen der Rückfrage räumt „wartet“ ab
  const T = teilenS(); T.wartet = heute(); T.versuche++; speichern(); TEILEN_LETZT_FREI = frei || "";
  TEILEN_WEG = false; const t = TEILEN_RUECK_T = Date.now();
  // WhatsApp ging gar nicht auf (Seite nie verdeckt)? Dann nach ein paar Sekunden trotzdem nachfragen
  setTimeout(() => { if (t === TEILEN_RUECK_T && !TEILEN_WEG && !document.hidden && window.TEILEN_PRUEFEN) TEILEN_PRUEFEN("zurueck"); }, 6000);
}
function teilenAktion(a, d, el) {
  const T = teilenS();
  switch (a) {
    case "teilen-auf": teilenSheet(); return;
    case "teilen-ja": TEILEN_ENTSCHIEDEN = true; T.ok = true; T.neinAb = ""; T.erinnern = true; T.naechste = tagPlus(heute(), TEILEN_JA_TAGE); speichern(); haptik("erfolg");
      sheetZu(); setTimeout(teilenSheet, REDUCED() ? 0 : 240); return; // gleich die Übersicht mit „An Max schicken“
    case "teilen-nein": TEILEN_ENTSCHIEDEN = true; T.ok = false; T.nein++; T.naechste = tlNeinNaechste(); speichern(); haptik("auswahl");
      sheetZu(); toast("Alles klar. Geht jederzeit in den Einstellungen unter „Hilfe und Infos“."); return;
    case "teilen-was": { const v = $("#teilen-frage-vorschau"); if (!v) return; if (v.innerHTML) { v.innerHTML = ""; return; } v.innerHTML = `<h3 style="margin-top:12px">So sähe die Nachricht aus</h3>${teilenVorschau()}<p class="klein teilen-ohne">${ic("schild")}<span>Nicht dabei: Tagebuch, „Was war heute schön?“, Dank-Zeilen, Merkzettel, Liste, eigene Ideen, Notfallplan, Telefonnummern, Namen und Gesichter.</span></p>`; armHaptics(); return; }
    case "teilen-um": T.ok = T.ok === true ? false : true; if (T.ok) { T.neinAb = ""; T.naechste = tagPlus(heute(), TEILEN_JA_TAGE); } else { T.neinAb = ""; T.naechste = tlNeinNaechste(); } speichern(); sheetInhalt(teilenInhalt()); return;
    case "teilen-erinnern": T.erinnern = !T.erinnern; if (T.erinnern && T.ok === false && !T.naechste) T.naechste = tlNeinNaechste(); speichern(); sheetInhalt(aktuellesSheet()?.dataset.id === "einst" ? einstellungenInhalt() : teilenInhalt()); return;
    case "teilen-kopie": kopieren(teilenText(TEILEN_FREI), "Kopiert."); T.kopiert++; speichern(); TEILEN_SCHRITT = "kopiert"; sheetFuss(teilenFuss()); return;
    case "teilen-senden": {
      const text = teilenText(TEILEN_FREI);
      if (tlZuLang(text)) { kopieren(text, "Kopiert."); T.kopiert++; speichern(); TEILEN_SCHRITT = "kopiert"; sheetFuss(teilenFuss()); return; } // Notfall: sehr lange Notiz
      const frei = TEILEN_FREI; sheetZu(); TEILEN_FREI = ""; tlVersuch(frei); tlWhatsApp(text); return;
    }
    case "teilen-wa": { const frei = TEILEN_FREI; sheetZu(); TEILEN_FREI = ""; TEILEN_SCHRITT = ""; tlVersuch(frei); tlWhatsApp(""); return; }
    case "teilen-angekommen": TEILEN_RUECK_ENTSCHIEDEN = true; tlGesendet(); T.bestaetigt = heute(); T.wartet = ""; if (T.bitte === "offen" || T.bitte === "spaeter") T.bitte = "fertig"; TEILEN_LETZT_FREI = ""; speichern(); haptik("erfolg");
      sheetZu(); toast("Danke! Max freut sich.", { erfolg: true }); return;
    case "teilen-nichtgeklappt": TEILEN_RUECK_ENTSCHIEDEN = true; T.fehl++; T.wartet = ""; speichern(); haptik("auswahl");
      sheetInhalt(teilenRueckInhalt(true)); sheetFuss(`<div class="stapel"><button class="knopf haupt voll" data-act="teilen-senden">${ic("brief")} Nochmal versuchen</button><button class="knopf zweit voll" data-act="teilen-kopie">Als Text kopieren</button></div>`); return;
    case "teilen-bitte-jetzt": TEILEN_BITTE_ENTSCHIEDEN = true; T.bitte = "fertig"; T.bitteAb = ""; speichern(); haptik("auswahl");
      sheetZu(); setTimeout(teilenSheet, REDUCED() ? 0 : 240); return;
    case "teilen-bitte-spaeter": { TEILEN_BITTE_ENTSCHIEDEN = true; const zweit = T.bitte === "spaeter"; tlBitteSpaeter(zweit); haptik("auswahl");
      sheetZu(); toast(zweit ? "Alles klar. Geht jederzeit in den Einstellungen unter „Hilfe und Infos“." : "Alles klar. Max fragt in ein paar Tagen nochmal."); return; }
  }
}
document.addEventListener("input", ev => {
  const el = ev.target; if (!el.dataset || !el.dataset.teilenFrei) return;
  TEILEN_FREI = el.value.slice(0, TEILEN_FREI_MAX);
  const p = $("#teilen-vorschau"), t = teilenText(TEILEN_FREI); if (p) p.textContent = t;
  const l = $("#teilen-lang"); if (l) l.hidden = !tlZuLang(t);
});

/* ---------- Einstellungen: eine Zeile ---------- */
function teilenEinstZeile() {
  const T = teilenS(), unter = T.ok === true ? "An – Übersicht ansehen und schicken" : T.ok === false ? "Aus – antippen zum Ansehen" : "Freiwillig: nur, was du wie oft benutzt";
  return zeileBtn("liste", "Nutzung mit Max teilen", unter, `data-act="teilen-auf"`)
    + (T.ok === true ? "" : schalter(T.erinnern !== false, "Erinnerungen an ‚Nutzung teilen‘", `data-act="teilen-erinnern"`, "Max fragt ab und zu nochmal nach."));
}

/* ---------- Wann fragt die App? ----------
   – höchstens einmal am Tag, nie über einem offenen Fenster, nie während des Rundgangs,
   – nicht beim ersten Öffnen, wenn gerade Post oder Besuch da ist: dann erst nach dem ersten Tipp,
   – Erinnerungen (nach Nein) nie gleich beim Öffnen, sondern nach dem ersten Tipp und etwas Zeit. */
(function () {
  const T0 = teilenS(), schonEingerichtet = !!S.onboard, h0 = heute();
  if (T0.tage[T0.tage.length - 1] !== h0) { T0.tage.push(h0); T0.tage = T0.tage.slice(-120); }
  // Einmalige neue Bitte (Umbau 11/2026): nur, wer schon Ja gesagt oder es versucht hat – einmal beim ersten Start entschieden
  if (!T0.bitte) T0.bitte = T0.ok !== false && (T0.ok === true || T0.gesendet.length > 0 || T0.kopiert > 0) ? "offen" : "nein";
  speichern();
  const auto = () => !navigator.webdriver || window.TEILEN_AUTO === true; // Testläufe: nur auf Wunsch
  let getippt = false, fertig = false, t0 = Date.now();
  const frei = () => {
    if (SHEETS.length || $$(".sheet:not(.zu)").length) return false;
    if (window.RUNDGANG && RUNDGANG.aktiv) return false; if ($("#rundgang")) return false;
    if ($(".ereignis:not(.weg)")) return false;
    const rg = S.rundgang; if (rg && rg.eingeladen === heute() && !rg.gesehen && !rg.fertig) return false; // heute lädt Max schon zum Rundgang ein
    return true;
  };
  const postDa = () => !!$("button.umschlag") || !!$(".ereignis:not(.weg)");
  function pruefen(art) {
    if (!auto()) return;
    try {
      const T = teilenS(), h = heute(); if (!S.onboard || !schonEingerichtet) return;
      // Rückfrage nach dem Senden (WhatsApp war offen): beim Zurückkommen oder beim nächsten Öffnen am selben Tag
      if (T.wartet) {
        if (T.wartet !== h) { T.wartet = ""; speichern(); }
        else { if (!frei()) return; fertig = true; teilenRueckfrage(); return; }
      }
      if (fertig || art === "zurueck") return;
      if (T.gefragt === h) { fertig = true; return; } // höchstens einmal am Tag
      if (!frei()) return;
      // Einmalige neue Bitte von Max: erst nach der Morgenfrage, nicht an Sparflamme-Tagen; gilt nicht nach „Lieber nicht“
      if (T.ok !== false && (T.bitte === "offen" || (T.bitte === "spaeter" && T.bitteAb && h >= T.bitteAb))) {
        const tf = (S.tf || {})[h]; if (!tf) return; if (tf === "D") { fertig = true; return; }
        if (art === "start" && postDa()) return; // erst nach dem ersten Tipp
        fertig = true; teilenBitteSheet(); return;
      }
      if (T.ok == null) {
        if (T.naechste && h < T.naechste) { fertig = true; return; }
        if (art === "start" && postDa()) return; // erst nach dem ersten Tipp
        fertig = true; teilenFrageSheet(false); return;
      }
      if (T.ok === false) {
        if (!T.erinnern || (T.naechste && h < T.naechste)) { fertig = true; return; }
        if (art === "start" || !getippt || Date.now() - t0 < 15000 || postDa()) return; // nie gleich beim Öffnen, nie wenn Post oder Besuch wartet
        fertig = true; teilenFrageSheet(true); return;
      }
      if (T.ok === true) {
        if (!T.naechste || h < T.naechste) { fertig = true; return; }
        if (art === "start" && postDa()) return;
        fertig = true; T.gefragt = h; T.naechste = tagPlus(h, TEILEN_JA_TAGE); speichern();
        toast("Neue Übersicht für Max?\nWelche Teile du wie oft benutzt – du siehst vorher alles.", { knopf: { act: "teilen-auf", text: "Ansehen" }, dauer: 12000 });
      }
    } catch (e) { }
  }
  setTimeout(() => pruefen("start"), 4500);
  document.addEventListener("pointerdown", () => { getippt = true; }, true);
  // nach einem Tipp (Fenster zu, Tab gewechselt …) in Ruhe nochmal schauen
  document.addEventListener("click", () => { if (!fertig || teilenS().wartet) setTimeout(() => pruefen("tipp"), 1200); }, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { TEILEN_WEG = true; return; } if (teilenS().wartet) setTimeout(() => pruefen("zurueck"), 700); { const T = teilenS(), h = heute(); if (T.tage[T.tage.length - 1] !== h) { T.tage.push(h); T.tage = T.tage.slice(-120); speichern(); } fertig = false; t0 = Date.now(); getippt = false; setTimeout(() => pruefen("start"), 2500); } });
  window.TEILEN_PRUEFEN = pruefen; // für Tests
})();
