/* ============================================================
   Erinnerung außerhalb der App (Rita, Interview 27.12.: „kann man mich am Tag nochmal erinnern … ich muss es ja nicht morgens machen“).
   Web-Push geht ohne Server nicht (GitHub Pages). Deshalb: Knopf „In meinen Kalender“ im Fitnessraum. Er erzeugt eine .ics-Datei
   mit einem Termin „Kleine Kraftrunde“ an ihren Trainingstagen (Gewohnheit bzw. Plan, RRULE WEEKLY;BYDAY – ohne Tage täglich) (15 Min., Erinnerung zur Startzeit, Text mit App-Link). Uhrzeit wählt Rita (Standard 15:00).
   Android/Chrome: Blob-Download „kraftrunde.ics“ (text/calendar) → öffnen → Kalender-App fragt nach.
   iPhone/Safari: dieselbe Datei ohne download-Attribut öffnen → Safari zeigt „Zum Kalender hinzufügen“.
   Zustand: S.fitness.kal = { uhr: "HH:MM", tag: "JJJJ-MM-TT" (zuletzt erstellt), uhrZuletzt: "HH:MM" } – aufgeräumt in fkS().
   Geladen nach fitness.js (nutzt fitS, FIT_UEB, FIT_PLAENE); hängt sich in aktion() ein (Präfix „fk-“).
   ============================================================ */
var FK_APP_URL = "https://wurstgott.github.io/ritas_app/";
var FK_UHR_STD = "15:00";
var FK_UHREN = ["10:30", "15:00", "16:30", "18:00"];
var FK_UHR_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function fkS() {
  const F = fitS(), o = v => v && typeof v === "object" && !Array.isArray(v);
  if (!o(F.kal)) F.kal = {};
  const K = F.kal;
  if (typeof K.uhr !== "string" || !FK_UHR_RE.test(K.uhr)) K.uhr = FK_UHR_STD;
  if (typeof K.tag !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(K.tag)) K.tag = "";
  if (typeof K.uhrZuletzt !== "string" || !FK_UHR_RE.test(K.uhrZuletzt)) K.uhrZuletzt = "";
  if (typeof K.tageZuletzt !== "string" || !/^[0-6]{0,7}$/.test(K.tageZuletzt)) K.tageZuletzt = ""; // Trainingstage beim letzten Holen ("" = täglich/alt)
  return K;
}
/* Trainingstage (0 = So … 6 = Sa): ihre Gewohnheit „Training im Keller“, sonst die Tage ihres Plans; leer = täglich */
function fkTage() {
  try {
    const g = typeof fitGewohnheit === "function" ? fitGewohnheit() : null;
    let t = g && Array.isArray(g.tage) && g.tage.length ? g.tage : (FIT_PLAN_TAGE[fitPlan()] || []);
    t = [...new Set(t.filter(x => Number.isInteger(x) && x >= 0 && x <= 6))];
    return t.length && t.length < 7 ? t.sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)) : [];
  } catch (e) { return []; }
}
var FK_TAG_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
var FK_BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
function fkTageText(t) {
  if (!t.length) return "jeden Tag";
  const n = t.map(i => FK_TAG_LANG[i]);
  return "jeden " + (n.length > 1 ? n.slice(0, -1).join(", ") + " und " + n[n.length - 1] : n[0]);
}
function fkAppUrl() { try { if (/github\.io$/.test(location.hostname)) return location.origin + location.pathname.replace(/[^/]*$/, ""); } catch (e) { } return FK_APP_URL; }
function fkUhrText(u) { return String(u || "").replace(/^0/, "") + " Uhr"; }

/* ---------- ICS (RFC 5545) ---------- */
function fkEsc(t) { return String(t).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
/* Zeilen über 75 Oktette falten (UTF-8, nie mitten in einem Zeichen), Fortsetzung mit Leerzeichen */
function fkFalte(z) {
  const enc = typeof TextEncoder === "function" ? new TextEncoder() : null, len = c => enc ? enc.encode(c).length : (c.charCodeAt(0) > 127 ? 3 : 1);
  const teile = []; let akt = "", n = 0, max = 75;
  for (const c of z) { const l = len(c); if (n + l > max) { teile.push(akt); akt = " "; n = 1; max = 75; } akt += c; n += l; }
  teile.push(akt); return teile.join("\r\n");
}
function fkZwei(n) { return String(n).padStart(2, "0"); }
function fkLokal(d, uhr) { return `${d.getFullYear()}${fkZwei(d.getMonth() + 1)}${fkZwei(d.getDate())}T${uhr.replace(":", "")}00`; }
function fkUtc(d) { return `${d.getUTCFullYear()}${fkZwei(d.getUTCMonth() + 1)}${fkZwei(d.getUTCDate())}T${fkZwei(d.getUTCHours())}${fkZwei(d.getUTCMinutes())}${fkZwei(d.getUTCSeconds())}Z`; }
/* Erster Termin: heute, wenn die Uhrzeit noch kommt, sonst morgen */
function fkErsterTag(uhr, tage) {
  const j = jetzt(), [h, m] = uhr.split(":").map(Number), d = new Date(j.getFullYear(), j.getMonth(), j.getDate());
  if (j.getHours() * 60 + j.getMinutes() >= h * 60 + m) d.setDate(d.getDate() + 1);
  // erster Termin auf einem ihrer Trainingstage (DTSTART zählt sonst selbst als Termin)
  if (tage && tage.length) for (let i = 0; i < 7 && !tage.includes(d.getDay()); i++) d.setDate(d.getDate() + 1);
  return d;
}
function fkUebungen() {
  try { const mein = fitMein(), F = fitS(), ids = mein.length ? mein : (FIT_PLAENE[F.plan || "start"] || FIT_PLAENE.start).ids;
    return ids.filter(u => FIT_UEB[u] && FIT_UEB[u].teil === "kraft").slice(0, 4).map(u => FIT_UEB[u].name); } catch (e) { return []; }
}
function fkIcs(uhr) {
  const tage = fkTage(), start = fkErsterTag(uhr, tage), [h, m] = uhr.split(":").map(Number), ende = new Date(start); ende.setHours(h, m + 15, 0, 0);
  const url = fkAppUrl(), ueb = fkUebungen();
  const text = `Zweiter Anlauf am Tag: eine Viertelstunde Kraft, gern zu Hause.${ueb.length ? `\n${ueb.join(", ")}.` : ""}\nRuhig weiteratmen, nicht pressen.\nPlan und Übungen in Ritas App: ${url}`;
  const z = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ritas App//Kleine Kraftrunde//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", "TZID:Europe/Berlin", "X-LIC-LOCATION:Europe/Berlin",
    "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
    "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:kleine-kraftrunde-${String(S.seed || "rita").replace(/[^0-9a-z]/gi, "")}@ritas-app`,
    `DTSTAMP:${fkUtc(new Date())}`,
    `DTSTART;TZID=Europe/Berlin:${fkLokal(start, uhr)}`,
    `DTEND;TZID=Europe/Berlin:${fkLokal(ende, fkZwei(ende.getHours()) + ":" + fkZwei(ende.getMinutes()))}`,
    tage.length ? `RRULE:FREQ=WEEKLY;BYDAY=${tage.map(i => FK_BYDAY[i]).join(",")}` : "RRULE:FREQ=DAILY",
    "SUMMARY:Kleine Kraftrunde",
    `DESCRIPTION:${fkEsc(text)}`,
    `URL:${url}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Kleine Kraftrunde", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"];
  return z.map(fkFalte).join("\r\n") + "\r\n";
}
function fkIstIos() { try { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); } catch (e) { return false; } }
function fkHerunterladen() {
  const K = fkS(), ics = fkIcs(K.uhr), blob = new Blob([ics], { type: "text/calendar;charset=utf-8" }), url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.rel = "noopener";
  if (fkIstIos()) a.target = "_blank"; else a.download = "kraftrunde.ics"; // iPhone: Safari öffnet text/calendar in eigenem Blatt und bietet „Hinzufügen“ an, die App bleibt offen
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  K.tag = heute(); K.uhrZuletzt = K.uhr; K.tageZuletzt = fkTage().join(""); speichern(); haptik("erfolg");
  fkNeuZeichnen();
  toast(fkIstIos() ? `Jetzt „Hinzufügen“ antippen – dann meldet sich dein Kalender ${fkTageText(fkTage())} um ${fkUhrText(K.uhr)}.` : `„kraftrunde.ics“ ist geladen.\nAntippen, Kalender wählen – dann meldet er sich ${fkTageText(fkTage())} um ${fkUhrText(K.uhr)}.`, { erfolg: true, dauer: 6000 });
}

/* ---------- Karte im Fitnessraum ---------- */
function fkKarteHTML() {
  const K = fkS(), eigene = !FK_UHREN.includes(K.uhr), tage = fkTage(), tt = fkTageText(tage);
  const anders = (K.uhrZuletzt && K.uhrZuletzt !== K.uhr) || (K.tag && K.tageZuletzt !== tage.join(""));
  const schon = K.tag ? `<p class="klein fk-schon">${ic("haken")}<span>Am ${esc(fkDatum(K.tag))} für ${esc(fkUhrText(K.uhrZuletzt || K.uhr))} geholt.${anders ? " Für neue Tage oder eine neue Uhrzeit den alten Termin im Kalender löschen, dann neu holen." : ""}</span></p>` : "";
  return `<div class="bogen fk-karte" id="fk-karte"><span class="c-kicker">Erinnerung im Handy-Kalender</span>
    <p class="fk-frage" style="hyphens:manual;-webkit-hyphens:manual">Soll dein Kalender dich an die kleine Kraftrunde erinnern – ${tage.length ? `an deinen Trainingstagen (${esc(fitTageText(tage).replace(/, ([^,]*)$/, " und $1"))})` : "jeden Tag"}, auch wenn die App zu ist?</p>
    <p class="klein" style="margin:2px 0 6px">Wann passt der zweite Anlauf?</p>
    <div class="chips fk-uhren" role="group" aria-label="Uhrzeit der Erinnerung">${FK_UHREN.map(u => chip(K.uhr === u, fkUhrText(u), `data-act="fk-uhr" data-uhr="${u}"`)).join("")}</div>
    <label class="fk-eigene"><span>Andere Uhrzeit</span><input type="time" class="fk-uhr-feld" value="${eigene ? K.uhr : ""}" step="300" aria-label="Andere Uhrzeit für die Erinnerung"></label>
    <button class="knopf haupt voll fk-knopf" data-act="fk-ics">${ic("glocke")} In meinen Kalender</button>
    <p class="klein fk-anleitung">Das Handy lädt die Datei „kraftrunde.ics“. Antippen, deinen Kalender wählen – dann steht die Kraftrunde ${esc(tt)} um ${esc(fkUhrText(K.uhr))} drin, 15 Minuten, mit Erinnerung.</p>
    <p class="klein fk-anleitung">Wieder loswerden geht jederzeit: im Kalender den Termin antippen, „Löschen“ und „alle Termine“.</p>
    ${schon}</div>`;
}
function fkDatum(t) { try { const d = tagDatum(t); return `${d.getDate()}.${d.getMonth() + 1}.`; } catch (e) { return t; } }
function fkNeuZeichnen() {
  const sh = aktuellesSheet(), k = sh && sh.querySelector("#fk-karte"); if (!k) return;
  k.outerHTML = fkKarteHTML(); armHaptics();
}
function fkUhrSetzen(u) {
  if (!FK_UHR_RE.test(u || "")) return;
  const K = fkS(); K.uhr = u; speichern(); haptik("auswahl"); fkNeuZeichnen(); sag(`Erinnerung um ${fkUhrText(u)}.`);
}

/* ---------- Einhängen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "fk-zeig") { try { const sh = aktuellesSheet(), k = sh && sh.querySelector("#fk-karte"); if (k) imBlattZeigen(k); } catch (e) { } return; }
    if (a === "fk-uhr") { try { fkUhrSetzen(d && d.uhr); } catch (e) { console.warn(e); } return; }
    if (a === "fk-ics") { try { fkHerunterladen(); } catch (e) { console.warn(e); toast("Das hat nicht geklappt – bitte Max Bescheid sagen."); } return; }
    return alt(a, d, el, ev);
  };
})();
document.addEventListener("change", ev => {
  const f = ev.target && ev.target.closest && ev.target.closest(".fk-uhr-feld"); if (!f) return;
  const u = String(f.value || "").slice(0, 5); if (FK_UHR_RE.test(u)) fkUhrSetzen(u);
});
