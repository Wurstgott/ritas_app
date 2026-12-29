/* ============================================================
   Mein Tag – feste Gewohnheiten (Max 15.11., Ritas Wunsch 03.11.: „Ich mache regelmäßig …“)
   Zustand (Default in frisch(), aufgeräumt in mtMigrieren()):
     S.gewohnheiten    = [{ id, name, icon, tage: [0..6 wie getDay], zeit: "HH:MM" | "", t: Tätigkeit | "", neu, aus? }]
                         Entfernen versteckt nur (aus: true) – alte Haken bleiben gültig (README: IDs nie löschen).
     S.gewohnheitHaken = { "JJJJ-MM-TT": { gid: 1 | Eintrags-id } }
     S.meinTag         = { weg: "" | Tag (Einladung weggetippt), lohn: { "JJJJ-MM-TT": Taler } }
   Verknüpfte Gewohnheit (t gesetzt): Abhaken legt einen Eintrag an (Platzhalter, gw + gwp) wie normales Eintragen.
   Keine doppelte Zählung: Gibt es heute schon einen Eintrag dieser Tätigkeit, zählt der Haken diesen mit;
   trägt Rita danach dasselbe normal ein, ersetzt der echte Eintrag den Platzhalter (Taler werden verrechnet).
   Belohnung: einmal am Tag, wenn alle heutigen Gewohnheiten erledigt sind – 1 Taler (ab 3 Gewohnheiten 2).
   Kein Serien-Zähler, kein „verpasst“, nichts Rotes.
   Achtung: Die Datei wird NACH dem ersten render() ausgewertet (start() läuft am Ende von main.js) –
   deshalb oben nur var, keine const/let, die viewHeute() schon brauchen könnte.
   ============================================================ */
var MT_WT = [["Mo", 1], ["Di", 2], ["Mi", 3], ["Do", 4], ["Fr", 5], ["Sa", 6], ["So", 0]];
var MT_VORSCHLAEGE = [
  { name: "Spazieren", icon: "schuh", t: "gehen" },
  { name: "Gymnastik", icon: "arme", t: "gymnastik" },
  { name: "Tee am Nachmittag", icon: "tasse", t: "getrunken", zeit: "15:30" },
  { name: "Zeitung lesen", icon: "buch", t: "" },
  { name: "Blumen gießen", icon: "blume", t: "pflanzen" },
  { name: "Schwedisch üben", icon: "sprechen", t: "gelernt" }
];
var MT_ICONS = ["schuh", "arme", "ruecken", "atem", "matte", "tasse", "buch", "blume", "sprechen", "note", "feder", "pinsel", "radio", "topf", "sonne", "kerze"];
var MT_ICON_NAMEN = { schuh: "Schuh", arme: "Arme", ruecken: "Rücken", atem: "Atem", matte: "Matte", tasse: "Tasse", buch: "Buch", blume: "Blume", sprechen: "Sprechblase", note: "Note", feder: "Feder", pinsel: "Pinsel", radio: "Radio", topf: "Topf", sonne: "Sonne", kerze: "Kerze" };
var MT_TAT = ["gehen", "gymnastik", "ruecken", "dehnen", "gleichgewicht", "sitztanz", "lesen", "getrunken", "pflanzen", "gelernt", "tagebuch", "musik", "raetsel", "handarbeit"];
var MT_E = null;        // Entwurf im Blatt (null = Übersicht)
var MT_GLANZ = "";      // Tag, an dem der Stern beim nächsten Zeichnen einmal glänzt

function mtMigrieren() {
  const TAG = /^\d{4}-\d{2}-\d{2}$/, ZEIT = /^([01]\d|2[0-3]):[0-5]\d$/, obj = x => x && typeof x === "object" && !Array.isArray(x);
  if (!Array.isArray(S.gewohnheiten)) S.gewohnheiten = [];
  const ids = new Set();
  S.gewohnheiten = S.gewohnheiten.filter(obj).filter(g => (typeof g.id === "string" && g.id) && !ids.has(g.id) && ids.add(g.id));
  S.gewohnheiten.forEach(g => {
    g.name = typeof g.name === "string" && g.name.trim() ? g.name.trim().slice(0, 40) : "Gewohnheit";
    if (typeof g.icon !== "string" || !g.icon) g.icon = "stern";
    const t = Array.isArray(g.tage) ? [...new Set(g.tage.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))] : [];
    g.tage = t.length ? t.sort() : [0, 1, 2, 3, 4, 5, 6];
    if (typeof g.zeit !== "string" || !ZEIT.test(g.zeit)) g.zeit = "";
    if (typeof g.t !== "string") g.t = "";
  });
  if (!obj(S.gewohnheitHaken)) S.gewohnheitHaken = {};
  for (const k of Object.keys(S.gewohnheitHaken)) if (!TAG.test(k) || !obj(S.gewohnheitHaken[k])) delete S.gewohnheitHaken[k];
  if (!obj(S.meinTag)) S.meinTag = { weg: "", lohn: {} };
  if (typeof S.meinTag.weg !== "string") S.meinTag.weg = "";
  if (!obj(S.meinTag.lohn)) S.meinTag.lohn = {};
  // Ort-Fix (15.11.): alte Listenpunkte aus den Angeboten bekommen den Ort nach, solange das Angebot noch bekannt ist
  try { (S.liste || []).forEach(x => { if (x.angebot && !x.ort) { const a = (D.angebote || []).find(y => y.id === x.angebot); if (a) listeAngebotFelder(x, a); } }); } catch (e) { }
  // Titel-Fix (28.11.): „Komm herein · So 29.11.“ → „Komm herein – Adventskonzert … · So 29.11.“ (nur der Name, Datum bleibt)
  try { (S.liste || []).forEach(x => { if (!x.angebot || x.erledigt || typeof x.text !== "string") return; const a = (D.angebote || []).find(y => y.id === x.angebot); if (!a || !/^[„"]/.test(String(a.name).trim()) || !a.name.includes(" – ")) return;
    const alt = a.name.replace(/[„“"]/g, "").split(" – ")[0].trim(); if (x.text.startsWith(alt + " ·") || x.text === alt) { const neu = angebotKurz(a).split(" · ")[0]; x.text = neu + x.text.slice(alt.length); } }); } catch (e) { }
}
/* Felder, die ein Angebot auf die To-do-Liste mitnimmt (main.js angebot-liste) – nur Vorhandenes, alles Text */
function listeAngebotFelder(x, a) {
  const s = v => typeof v === "string" ? v.trim() : "";
  if (s(a.wo)) x.ort = s(a.wo).slice(0, 160);
  const w = typeof angebotWann === "function" ? angebotWann(a) : ""; if (w) x.zeit = w;
  if (typeof telNr === "function" && telNr(a.tel)) x.tel = s(a.tel);
  if (typeof sicher === "function" && sicher(a.quelle)) x.quelle = s(a.quelle);
  return x;
}
/* Ort im Listenpunkt (views.js listeHTML): „📍 Ort“ als kleine Zeile; alte Punkte ohne Ort schauen im Angebot nach */
function listeOrt(x) {
  if (x.ort) return x.ort;
  if (!x.angebot) return "";
  const a = (D.angebote || []).find(y => y.id === x.angebot); return a && typeof a.wo === "string" ? a.wo : "";
}
function listeOrtHTML(x) { const o = listeOrt(x); return o ? `<br><span class="unter liste-ort"><span aria-hidden="true">📍 </span><span class="sr">Ort: </span>${esc(o)}</span>` : ""; }
/* „Liste bearbeiten“: Ort, Anrufen und Quelle unter dem Punkt (in der Abhak-Zeile selbst geht kein Link) */
function listeKontaktHTML(x) {
  const o = listeOrt(x), tel = x.tel && typeof telNr === "function" ? telNr(x.tel) : "", q = x.quelle && typeof sicher === "function" ? sicher(x.quelle) : "";
  if (!o && !tel && !q) return "";
  return `<div class="liste-kontakt">${o ? `<p class="klein" style="margin:0"><span aria-hidden="true">📍 </span>${esc(o)}</p>` : ""}${tel || q ? `<div class="zeile" style="gap:8px;flex-wrap:wrap;margin-top:6px">${tel ? `<a class="knopf klein zweit" style="min-height:44px" href="tel:${esc(tel)}">${ic("telefon")} Anrufen</a>` : ""}${q ? `<a class="knopf klein leise" style="min-height:44px" href="${q}" target="_blank" rel="noopener">Quelle</a>` : ""}</div>` : ""}</div>`;
}

/* ---------- Abfragen ---------- */
function mtAktiv() { return (S.gewohnheiten || []).filter(g => g && !g.aus); }
function mtWt(tag) { return tagDatum(tag).getDay(); }
function mtHeuteFaellig(tag = heute()) {
  const w = mtWt(tag);
  return mtAktiv().filter(g => (g.tage || []).includes(w)).map((g, i) => ({ g, i }))
    .sort((a, b) => (a.g.zeit || "99") < (b.g.zeit || "99") ? -1 : (a.g.zeit || "99") > (b.g.zeit || "99") ? 1 : a.i - b.i).map(x => x.g);
}
function mtHaken(tag = heute(), anlegen) {
  if (!S.gewohnheitHaken || typeof S.gewohnheitHaken !== "object") S.gewohnheitHaken = {};
  if (anlegen && !S.gewohnheitHaken[tag]) S.gewohnheitHaken[tag] = {};
  return S.gewohnheitHaken[tag] || {};
}
function mtAlleFertig(tag = heute()) { const f = mtHeuteFaellig(tag), H = mtHaken(tag); return f.length > 0 && f.every(g => H[g.id]); }
function mtTageText(tage) {
  const t = (tage || []).slice().sort();
  if (t.length === 7) return "täglich";
  if (t.join() === "1,2,3,4,5") return "Mo bis Fr";
  if (t.join() === "0,6") return "am Wochenende";
  return MT_WT.filter(([, n]) => t.includes(n)).map(([k]) => k).join(", ");
}
/* Uhrzeit immer 24 Stunden: „18“, „1800“, „18.00“, „18 Uhr“, „6:30“ → „18:00“ / „06:30“; Unlesbares → "" */
function mtZeitNorm(v) {
  const t = String(v || "").trim().toLowerCase().replace(/\s*uhr$/, "").replace(/[.,h ]/g, ":");
  let m = /^(\d{1,2})(?::(\d{1,2}))?$/.exec(t) || /^(\d{1,2})(\d{2})$/.exec(t); if (!m) return "";
  const h = Number(m[1]), mi = Number(m[2] || 0); if (h > 23 || mi > 59) return "";
  return String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0");
}
var MT_SCHNELL = [["Täglich", [0, 1, 2, 3, 4, 5, 6]], ["Mo–Fr", [1, 2, 3, 4, 5]], ["Mo · Mi · Fr", [1, 3, 5]]];
function mtZeitText(z) { return z ? z.replace(/^0(\d)/, "$1") + " Uhr" : ""; }
function mtLohnSatz() {
  const v = ["Alles abgehakt. Ich hab mitgezählt, ehrlich.", "Fertig für heute. Da kann ich nur nicken.", "Alles erledigt. Jetzt darfst du offiziell die Füße hochlegen.",
    "Alles drin für heute. Ich hätte nicht mal die Hälfte geschafft."];
  return v[hash32("mt" + S.seed + heute()) % v.length];
}

/* ---------- Heute: Block „Mein Tag“ (viewHeute) ---------- */
function meinTagHTML() {
  const h = heute(), alle = mtAktiv();
  if (!alle.length) {
    if (S.meinTag && S.meinTag.weg) return "";
    // Blindtest 3 (29.12.): an zwei Tagen gezeigt und nicht angetippt → zwei Wochen Pause, dann wieder
    {
      const E = S.mtEinl && typeof S.mtEinl === "object" && !Array.isArray(S.mtEinl) ? S.mtEinl : (S.mtEinl = { tage: [] });
      if (!Array.isArray(E.tage)) E.tage = [];
      if (E.pause && E.pause > h) return "";
      if (E.tage.filter(t => t !== h).length >= 2) { E.pause = tagPlus(h, 14); E.tage = []; speichern(); return ""; }
      if (!E.tage.includes(h)) { E.tage.push(h); speichern(); }
    }
    return `<section class="abschnitt mt-abschnitt"><div class="bogen mt-einladung"><div class="mt-einl-kopf">${ic("uhr")}<h3 style="margin:0;flex:1">Mein Tag</h3><button class="knopf klein leise mt-einl-weg" data-act="mt-einladung-weg" aria-label="Hinweis ausblenden">${ic("schliessen")}</button></div>
      <p style="margin:0 0 10px">Was machst du regelmäßig? Spazieren, Gymnastik, Tee am Nachmittag … Hier hakst du’s jeden Tag ab.</p>
      <button class="knopf klein zweit voll" data-act="mt-sheet">${ic("plus")} Feste Gewohnheiten anlegen</button></div></section>`;
  }
  const f = mtHeuteFaellig(h); if (!f.length) return "";
  const H = mtHaken(h), fertig = f.every(g => H[g.id]), lohn = S.meinTag && S.meinTag.lohn && S.meinTag.lohn[h];
  const zeilen = f.map(g => {
    const an = !!H[g.id], unter = [mtZeitText(g.zeit), g.t ? `zählt als „${tat(g.t).kurz}“` : ""].filter(Boolean).join(" · ");
    return `<button class="liste-zeile mt-zeile${an ? " mt-an" : ""}" data-act="mt-hak" data-id="${esc(g.id)}" data-fb="auswahl" aria-pressed="${an}" aria-label="${esc(g.name)}${g.zeit ? ", " + mtZeitText(g.zeit) : ""} – ${an ? "erledigt, antippen zum Zurücknehmen" : "offen, antippen zum Abhaken"}">${ic(an ? "boxhaken" : "box", "icon mt-box")}${ic(g.icon)}<span class="text"><span class="titel">${esc(g.name)}</span>${unter ? `<br><span class="unter">${esc(unter)}</span>` : ""}</span></button>`;
  }).join("");
  const glanz = MT_GLANZ === h && !REDUCED(); if (glanz) MT_GLANZ = "";
  const ende = fertig ? `<div class="mt-fertig" role="status"><span class="mt-stern${glanz ? " mt-glanz" : ""}" aria-hidden="true">${ic("stern")}</span><p style="margin:0">${S.huhn ? `Hühnchen: „${esc(mtLohnSatz())}“` : "Alles für heute erledigt."}${lohn ? ` <span class="mt-taler">+${lohn} Taler</span>` : ""}</p></div>` : "";
  return `<section class="abschnitt mt-abschnitt" id="mein-tag"><div class="zeile zwischen"><h2 style="margin:0">Mein Tag</h2><button class="knopf klein leise" data-act="mt-sheet" aria-label="Gewohnheiten ändern">Ändern</button></div>
    <div class="liste mt-liste" style="margin-top:10px">${zeilen}</div>${ende}</section>`;
}

/* ---------- Abhaken ---------- */
function mtHak(id) {
  const h = heute(), g = mtAktiv().find(x => x.id === id); if (!g) return;
  const H = mtHaken(h, true);
  if (H[id]) { // zurücknehmen: ein vom Haken angelegter Eintrag geht mit, ein normal eingetragener bleibt
    const eid = H[id]; delete H[id];
    const e = typeof eid === "string" && S.eintraege.find(x => x.id === eid);
    if (e && e.gwp && e.gw === id) eintragLoeschen(eid, true);
    speichern(); render({ halteScroll: true, ohneAnim: true }); sag(`${g.name}: zurückgenommen.`); return;
  }
  let r = null;
  if (g.t && D.taetigkeiten.some(t => t.id === g.t)) {
    const schon = S.eintraege.filter(e => e.tag === h && e.t === g.t).pop();
    if (schon) H[id] = schon.id; // heute schon eingetragen: der Haken zählt diesen Eintrag mit, nichts doppelt
    else {
      const t = tat(g.t), ent = { t: t.id, tag: h, draussen: !!t.draussen, mut: false, notiz: g.name, gw: id, gwp: true };
      if (t.art === "km") ent.km = 1; else if (["min", "person"].includes(t.art)) ent.min = t.std || 10;
      if (t.art === "person") ent.person = "";
      r = eintragSpeichern(ent);
      H[id] = r ? r.e.id : 1;
    }
  } else H[id] = 1;
  const lohn = mtLohnPruefen(h);
  speichern();
  if (r) nachEintrag(r, `Abgehakt: ${g.name}.`);
  else render({ halteScroll: true, ohneAnim: true });
  if (lohn) haptik("erfolg");
  sag(lohn ? `${g.name} abgehakt. Alles für heute erledigt, plus ${lohn} Taler.` : `${g.name} abgehakt.`);
}
/* Einmal am Tag: alles erledigt → 1 Taler (ab 3 Gewohnheiten 2). Zurücknehmen nimmt nichts weg, nochmal gibt’s nichts. */
function mtLohnPruefen(h) {
  if (!mtAlleFertig(h) || S.meinTag.lohn[h]) return 0;
  const n = mtHeuteFaellig(h).length >= 3 ? 2 : 1;
  S.meinTag.lohn[h] = n; S.taler += n; MT_GLANZ = h;
  return n;
}

/* ---------- Blatt: anlegen, ändern, entfernen ---------- */
function mtSheet() { MT_E = null; sheet({ titel: "Mein Tag", inhalt: mtInhalt(), fuss: mtFuss(), id: "meintag" }); }
function mtNeuZeichnen() {
  const sh = aktuellesSheet(); if (!sh || sh.dataset.id !== "meintag") return;
  sheetInhalt(mtInhalt()); const f = sh.querySelector(".sheet-fuss"); if (f) f.innerHTML = mtFuss();
  const kopf = sh.querySelector(".sheet-kopf h2"); if (kopf) kopf.textContent = MT_E ? (MT_E.id ? "Gewohnheit ändern" : "Neue Gewohnheit") : "Mein Tag";
  armHaptics();
}
function mtInhalt() {
  if (!MT_E) {
    const a = mtAktiv();
    return `<p style="margin-top:0">Feste Gewohnheiten stehen jeden Tag auf „Heute“ zum Abhaken – nur an den Tagen, die du aussuchst.</p>
      ${a.length ? `<div class="liste">${a.map(g => `<button class="liste-zeile" data-act="mt-bearb" data-id="${esc(g.id)}">${ic(g.icon)}<span class="text"><span class="titel">${esc(g.name)}</span><br><span class="unter">${esc([mtTageText(g.tage), mtZeitText(g.zeit)].filter(Boolean).join(" · "))}</span></span>${ic("pfeil", "pfeil")}</button>`).join("")}</div>` : `<p class="klein">Noch keine. Tipp unten auf „Neue Gewohnheit“.</p>`}`;
  }
  const E0 = MT_E, neu = !E0.id;
  return `${neu ? `<label class="feld">Vorschläge</label><div class="chips">${MT_VORSCHLAEGE.map((v, i) => chip(E0.name === v.name, v.name, `data-act="mt-vorschlag" data-i="${i}"`)).join("")}</div>` : ""}
    <label class="feld" for="mt-name">Name</label><input id="mt-name" class="text" maxlength="40" autocomplete="off" placeholder="z. B. Laufen" value="${esc(E0.name || "")}">
    <label class="feld">Symbol</label><div class="mt-symbole">${MT_ICONS.map(n => `<button class="chip mt-symbol" aria-pressed="${E0.icon === n}" data-act="mt-setz" data-f="icon" data-v="${n}" aria-label="Symbol: ${MT_ICON_NAMEN[n] || n}">${ic(n)}</button>`).join("")}</div>
    <label class="feld">An welchen Tagen?</label><div class="chips mt-schnell" role="group" aria-label="Schnellwahl">${MT_SCHNELL.map(([k, t], i) => chip(E0.tage.slice().sort().join() === t.slice().sort().join(), k, `data-act="mt-tage-schnell" data-i="${i}"`)).join("")}</div>
    <div class="chips mt-tage" role="group" aria-label="Wochentage">${MT_WT.map(([k, n]) => chip(E0.tage.includes(n), k, `data-act="mt-tag" data-v="${n}"`)).join("")}</div>
    <p class="klein" style="margin:6px 0 0">${E0.tage.length ? `Dran: ${esc(mtTageText(E0.tage))}. Antippen wählt einen Tag aus oder wieder ab.` : "Tipp die Tage an, an denen es dran ist. Ohne Auswahl: jeden Tag."}</p>
    <label class="feld" for="mt-zeit">Uhrzeit (wenn du magst)</label><div class="zeile" style="gap:8px"><input id="mt-zeit" class="text" type="text" inputmode="numeric" lang="de" maxlength="8" autocomplete="off" placeholder="z. B. 18:00" value="${esc(E0.zeit || "")}" style="flex:1;min-width:0">${E0.zeit ? `<button class="knopf zweit" data-act="mt-ohnezeit">Ohne</button>` : ""}</div>
    <div class="chips mt-zeiten" role="group" aria-label="Uhrzeit schnell wählen">${["08:00", "10:00", "12:00", "15:00", "17:00", "18:00", "19:00"].map(z => chip(E0.zeit === z, mtZeitText(z), `data-act="mt-zeitwahl" data-v="${z}"`)).join("")}</div>
    <label class="feld">Zählt auch als Eintrag?</label><p class="klein" style="margin:0 0 6px">Dann bringt der Haken Taler wie normales Eintragen. Trägst du dasselbe noch extra ein, zählt es trotzdem nur einmal.</p>
    <div class="chips">${chip(!E0.t, "Nein, nur abhaken", `data-act="mt-setz" data-f="t" data-v=""`)}${MT_TAT.filter(id => D.taetigkeiten.some(t => t.id === id)).map(id => chip(E0.t === id, tat(id).kurz, `data-act="mt-setz" data-f="t" data-v="${id}"`)).join("")}</div>`;
}
function mtFuss() {
  if (!MT_E) return `<button class="knopf haupt voll" data-act="mt-neu">${ic("plus")} Neue Gewohnheit</button>`;
  return `<div class="stapel"><button class="knopf haupt voll" data-act="mt-speichern">${ic("haken")} ${MT_E.id ? "Speichern" : "Anlegen"}</button>${MT_E.id ? `<button class="knopf leise" data-act="mt-entfernen">Entfernen</button>` : `<button class="knopf leise" data-act="mt-zurueck">Zurück</button>`}</div>`;
}
function mtAktion(a, d, el) {
  switch (a) {
    case "mt-sheet": mtSheet(); return true;
    case "mt-einladung-weg": S.meinTag.weg = heute(); speichern(); render({ halteScroll: true, ohneAnim: true }); toast("Ausgeblendet. Unter Einstellungen › Mein Tag geht’s jederzeit.", { dauer: 5000 }); return true;
    case "mt-hak": mtHak(d.id); return true;
    case "mt-neu": MT_E = { name: "", icon: "stern", tage: [], zeit: "", t: "" }; mtNeuZeichnen(); return true; // kein Tag vorgewählt: Antippen wählt aus
    case "mt-bearb": { const g = mtAktiv().find(x => x.id === d.id); if (!g) return true; MT_E = { id: g.id, name: g.name, icon: g.icon, tage: g.tage.slice(), zeit: g.zeit || "", t: g.t || "" }; mtNeuZeichnen(); return true; }
    case "mt-zurueck": MT_E = null; mtNeuZeichnen(); return true;
    case "mt-vorschlag": { const v = MT_VORSCHLAEGE[Number(d.i)]; if (!v || !MT_E) return true; Object.assign(MT_E, { name: v.name, icon: v.icon, t: v.t, zeit: v.zeit || MT_E.zeit || "" }); mtNeuZeichnen(); return true; }
    case "mt-setz": if (MT_E) { MT_E[d.f] = d.v; mtNeuZeichnen(); } return true;
    case "mt-tag": { if (!MT_E) return true; const n = Number(d.v), i = MT_E.tage.indexOf(n);
      if (i >= 0) MT_E.tage.splice(i, 1); else MT_E.tage.push(n);
      MT_E.tage.sort(); mtNeuZeichnen(); return true; }
    case "mt-taeglich": if (MT_E) { MT_E.tage = [0, 1, 2, 3, 4, 5, 6]; mtNeuZeichnen(); } return true;
    case "mt-tage-schnell": { const v = MT_SCHNELL[Number(d.i)]; if (MT_E && v) { MT_E.tage = v[1].slice(); mtNeuZeichnen(); } return true; }
    case "mt-zeitwahl": if (MT_E && mtZeitNorm(d.v)) { const inp = document.getElementById("mt-name"); if (inp) MT_E.name = inp.value; MT_E.zeit = mtZeitNorm(d.v); mtNeuZeichnen(); } return true;
    case "mt-ohnezeit": if (MT_E) { MT_E.zeit = ""; mtNeuZeichnen(); } return true;
    case "mt-speichern": {
      if (!MT_E) return true;
      const inp = document.getElementById("mt-name"); if (inp) MT_E.name = inp.value;
      const z = document.getElementById("mt-zeit"); if (z) MT_E.zeit = mtZeitNorm(z.value);
      const name = (MT_E.name || "").trim().slice(0, 40); if (!name) { if (inp) inp.focus(); toast("Wie soll die Gewohnheit heißen?"); return true; }
      const ohneTag = !MT_E.tage.length; // nichts gewählt: freundlich jeden Tag
      const fertig = { name, icon: MT_E.icon || "stern", tage: ohneTag ? [0, 1, 2, 3, 4, 5, 6] : MT_E.tage.slice().sort(), zeit: MT_E.zeit || "", t: MT_E.t || "" };
      if (MT_E.id) { const g = S.gewohnheiten.find(x => x.id === MT_E.id); if (g) Object.assign(g, fertig); }
      else S.gewohnheiten.push({ id: "g" + Date.now().toString(36), ...fertig, neu: heute() });
      const war = MT_E.id; MT_E = null; speichern(); haptik("erfolg"); mtNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
      if (ohneTag) toast(`${name}: jeden Tag. Ändern geht jederzeit unter „Mein Tag“.`, { dauer: 4000 }); else sag(war ? `${name} geändert.` : `${name} angelegt.`); return true; }
    case "mt-entfernen": {
      const g = MT_E && S.gewohnheiten.find(x => x.id === MT_E.id); if (!g) return true;
      g.aus = true; MT_E = null; speichern(); haptik("auswahl"); mtNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
      toast(`Entfernt: ${g.name}. Die alten Haken bleiben.`, { dauer: 5000 }); return true; }
  }
  return false;
}
document.addEventListener("input", ev => {
  const el = ev.target; if (!MT_E || !el) return;
  if (el.id === "mt-name") MT_E.name = el.value;
  if (el.id === "mt-zeit") MT_E.zeit = el.value;
});
document.addEventListener("change", ev => { const el = ev.target; if (MT_E && el && el.id === "mt-zeit") { const n = document.getElementById("mt-name"); if (n) MT_E.name = n.value; MT_E.zeit = mtZeitNorm(el.value); mtNeuZeichnen(); } });

/* ---------- In die zentralen Wege einhängen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (typeof a === "string" && a.startsWith("mt-")) { try { if (mtAktion(a, d || {}, el)) return; } catch (e) { console.warn(e); return; } }
    return alt(a, d, el, ev);
  };
})();
/* Keine doppelte Zählung: Trägt Rita eine Tätigkeit normal ein, für die heute schon ein Haken-Platzhalter steht,
   ersetzt der echte Eintrag den Platzhalter (dessen Taler werden zurückgebucht), der Haken zeigt auf den neuen. */
(function () {
  const alt = eintragSpeichern;
  eintragSpeichern = function (entwurf, altId) {
    let platz = null, idx = -1;
    if (!altId && entwurf && !entwurf.gw && entwurf.t && entwurf.t !== "abgehakt") {
      const tag = entwurf.tag || heute();
      idx = S.eintraege.findIndex(e => e && e.gwp && e.tag === tag && e.t === entwurf.t);
      if (idx >= 0) { platz = S.eintraege.splice(idx, 1)[0]; S.taler -= (platz.taler || 0); }
    }
    const r = alt(entwurf, altId);
    if (platz) {
      if (!r) { S.eintraege.splice(idx, 0, platz); S.taler += (platz.taler || 0); speichern(); return r; } // Doppelschutz: alles wie vorher
      const H = mtHaken(platz.tag, true); if (H[platz.gw] === platz.id) H[platz.gw] = r.e.id;
      // S4: Platzhalter am echten Eintrag merken – wird der wieder gelöscht (Rückgängig), kommt der Platzhalter samt Taler und Haken zurück
      const kopie = { ...platz }; delete kopie.platz; delete kopie.talerAb; r.e.platz = kopie;
      speichern();
    }
    return r;
  };
  /* Einen vom Haken angelegten Eintrag löschen (Rückgängig, Eintrag-Blatt): der Haken geht mit; Wiederherstellen setzt ihn wieder */
  const loe = eintragLoeschen;
  eintragLoeschen = function (id, still) {
    const e = S.eintraege.find(x => x.id === id);
    if (e && e.gw) { const H = mtHaken(e.tag); if (H[e.gw] === id) delete H[e.gw]; }
    const p = e && e.platz && typeof e.platz === "object" && e.platz.id && e.platz.gw ? e.platz : null;
    const r = loe(id, still);
    if (p && !S.eintraege.some(x => x.id === p.id)) { // S4: Platzhalter, Taler und Haken wie vor dem Ersetzen
      const zurueck = { ...p }; S.eintraege.push(zurueck); S.eintraege.sort((a, b) => a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : a.ts - b.ts);
      S.taler += (zurueck.taler || 0);
      const H = mtHaken(p.tag, true); if (!H[p.gw] || H[p.gw] === id) H[p.gw] = p.id;
      speichern(); render({ halteScroll: true, ohneAnim: true });
    }
    return r;
  };
  const wie = eintragWiederher;
  eintragWiederher = function (id) {
    const e = (S.geloescht || []).find(x => x.id === id);
    if (e && e.gw && mtAktiv().some(g => g.id === e.gw)) { const H = mtHaken(e.tag, true); if (!H[e.gw]) H[e.gw] = id; }
    const p = e && e.platz && e.platz.id ? e.platz : null;
    const r = wie(id);
    if (p) { // S4: der echte Eintrag ist zurück – der Platzhalter geht wieder, der Haken zeigt auf den echten
      const i = S.eintraege.findIndex(x => x.id === p.id && x.gwp);
      if (i >= 0) { const x = S.eintraege.splice(i, 1)[0]; S.taler -= Math.min(S.taler, x.taler || 0); }
      const H = mtHaken(p.tag, true); if (!H[p.gw] || H[p.gw] === p.id) H[p.gw] = id;
      speichern(); render({ halteScroll: true, ohneAnim: true });
    }
    return r;
  };
})();

/* ---------- Einstellungen: eigener Punkt „Mein Tag“ ---------- */
(function () {
  if (typeof einstellungenInhalt !== "function") return;
  const alt = einstellungenInhalt;
  einstellungenInhalt = function () {
    const h = alt(), a = mtAktiv();
    const knopf = `<details class="einst-gruppe" data-einst-gruppe="meintag"><summary>${ic("uhr")}<span class="text"><span class="titel">Mein Tag</span><br><span class="unter">${a.length ? esc(a.map(g => g.name).join(", ")) : "Feste Gewohnheiten zum Abhaken"}</span></span>${ic("pfeil", "pfeil")}</summary><div class="einst-inhalt"><p class="klein" style="margin-top:0">Was du regelmäßig machst, steht auf „Heute“ zum Abhaken.</p><button class="knopf zweit voll" data-act="mt-sheet">${a.length ? "Gewohnheiten ändern" : `${ic("plus")} Gewohnheiten anlegen`}</button></div></details>`;
    const i = h.indexOf(`<details class="einst-gruppe" data-einst-gruppe="menschen"`);
    return i >= 0 ? h.slice(0, i) + knopf + h.slice(i) : h + knopf;
  };
})();

/* ---------- Rückblick „Diese Woche“: eine freundliche Zeile, nur wenn es Haken gibt ---------- */
function mtWocheText(h = heute()) {
  const d = tagDatum(h), mo = tagPlus(h, -((d.getDay() + 6) % 7)), n = {};
  for (let i = 0; i < 7; i++) { const t = tagPlus(mo, i); if (t > h) break; for (const id of Object.keys(mtHaken(t))) n[id] = (n[id] || 0) + 1; }
  const teile = (S.gewohnheiten || []).filter(g => n[g.id]).map(g => `${g.name} an ${n[g.id] === 1 ? "einem Tag" : n[g.id] + " Tagen"}`);
  return teile.length ? "Mein Tag: " + teile.join(" · ") : "";
}
(function () {
  if (typeof rbWocheHTML !== "function") return;
  const alt = rbWocheHTML;
  rbWocheHTML = function () {
    const h = alt(); let z = ""; try { z = mtWocheText(); } catch (e) { }
    if (!z) return h;
    const i = h.lastIndexOf("</section>");
    return i < 0 ? h : h.slice(0, i) + `<p class="wo-zeile mt-woche">${esc(z)}</p>` + h.slice(i);
  };
})();
