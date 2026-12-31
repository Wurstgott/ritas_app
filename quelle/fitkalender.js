/* ============================================================
   Erinnerung außerhalb der App (Rita, Interview 27.12.: „kann man mich am Tag nochmal erinnern … ich muss es ja nicht morgens machen“).
   Web-Push geht ohne Server nicht (GitHub Pages). Deshalb: Knopf „In meinen Kalender“ im Fitnessraum. Er erzeugt eine .ics-Datei
   mit einem Termin „Kleine Kraftrunde“ an ihren Trainingstagen (Gewohnheit bzw. Plan, RRULE WEEKLY;BYDAY – ohne Tage täglich) (15 Min., Erinnerung zur Startzeit, Text mit App-Link). Uhrzeit wählt Rita (Standard 15:00).
   Android/Chrome: Blob-Download „kraftrunde.ics“ (text/calendar) → öffnen → Kalender-App fragt nach.
   iPhone/Safari: dieselbe Datei ohne download-Attribut öffnen → Safari zeigt „Zum Kalender hinzufügen“.
   Update 27.12. (Max: Rita hat Android und Google Kalender, der .ics oft nicht direkt öffnet):
   Hauptknopf „In Google Kalender eintragen“ = Link calendar.google.com/calendar/render?action=TEMPLATE (dates lokal + ctz=Europe/Berlin,
   recur=RRULE:FREQ=WEEKLY;BYDAY=…). Android öffnet die Kalender-App bzw. die Google-Seite mit fertigem Termin, Rita tippt „Speichern“.
   Die Erinnerung nimmt Google aus ihrer Standardbenachrichtigung (wie bei ihren anderen Terminen). Der .ics-Weg bleibt als kleiner Knopf
   „Andere Kalender-App (z. B. Samsung)“. Dazu eine bebilderte Anleitung in drei Schritten und – einmalig ab dem Tag nach dem
   Update-Rundgang 2.2 – Hühnchens Frage auf „Heute“ (fkHinweis*, nur wenn Hühnchens Platz frei ist).
   Zustand: S.fitness.kal = { uhr: "HH:MM", tag: "JJJJ-MM-TT" (zuletzt erstellt), uhrZuletzt: "HH:MM", tageZuletzt, wie: "google"|"ics",
     hinweis: { tag, tag2, spaeter, offen, weg } } – aufgeräumt in fkS().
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
  if (K.wie !== "google" && K.wie !== "ics") delete K.wie;
  if (K.app !== undefined && !["google", "samsung", "anders", "unsicher"].includes(K.app)) delete K.app;
  if (K.frageWie !== undefined && K.frageWie !== "google" && K.frageWie !== "ics") delete K.frageWie;
  if (typeof K.fehl !== "number" || K.fehl < 0) K.fehl = 0;
  if (K.frage !== undefined && (typeof K.frage !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(K.frage))) delete K.frage;
  if (typeof K.tageEigen !== "string" || !/^[0-6]{1,7}$/.test(K.tageEigen)) delete K.tageEigen; // selbst gewählte Tage (sonst die des Plans)
  if (!o(K.probe) || typeof K.probe.ts !== "number") delete K.probe; // Probe-Termin: { ts (Start, ms), wie, antwort: "ja"|"nein" }
  else if (K.probe.antwort !== "ja" && K.probe.antwort !== "nein") delete K.probe.antwort;
  if (!o(K.hinweis)) K.hinweis = {};
  const H = K.hinweis, dt = x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
  ["tag", "tag2", "spaeter", "offen"].forEach(k => { if (k in H && !dt(H[k])) delete H[k]; });
  if ("weg" in H && H.weg !== true) delete H.weg;
  return K;
}
/* Erinnerungstage: selbst gewählt (Ändern), sonst die Trainingstage */
function fkTage() {
  const e = fkS().tageEigen;
  if (e) { const t = [...new Set(e.split("").map(Number))]; return t.length < 7 ? t.sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)) : []; }
  return fkPlanTage();
}
/* Trainingstage (0 = So … 6 = Sa): ihre Gewohnheit „Training im Keller“, sonst die Tage ihres Plans; leer = täglich */
function fkPlanTage() {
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
function fkUhrText(u) { return String(u || "").replace(/^0/, "") + "\u00a0Uhr"; }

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
function fkText(url) {
  const ueb = fkUebungen();
  return `Eine Viertelstunde Kraft, gern zu Hause.${ueb.length ? `\n${ueb.join(", ")}.` : ""}\nRuhig weiteratmen, nicht pressen.\nPlan und Übungen in Ritas App: ${url}`;
}
function fkZeiten(uhr) {
  const tage = fkTage(), start = fkErsterTag(uhr, tage), [h, m] = uhr.split(":").map(Number), ende = new Date(start); ende.setHours(h, m + 15, 0, 0);
  return { tage, start, ende, endUhr: fkZwei(ende.getHours()) + ":" + fkZwei(ende.getMinutes()) };
}
function fkRrule(tage) { return tage.length ? `RRULE:FREQ=WEEKLY;BYDAY=${tage.map(i => FK_BYDAY[i]).join(",")}` : "RRULE:FREQ=DAILY"; }
/* Google-Kalender-Vorlage: lokale Zeiten ohne Z + ctz, Wiederholung über recur (render ist die Form, die auf Android den Termin-Editor erreicht) */
function fkGoogleUrl(uhr) {
  const z = fkZeiten(uhr), url = fkAppUrl();
  const q = [["action", "TEMPLATE"], ["text", "Kleine Kraftrunde"], ["dates", `${fkLokal(z.start, uhr)}/${fkLokal(z.ende, z.endUhr)}`],
    ["ctz", "Europe/Berlin"], ["recur", fkRrule(z.tage)], ["details", fkText(url)], ["crm", "AVAILABLE"]];
  return "https://calendar.google.com/calendar/render?" + q.map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
}
/* Probe: einmaliger Termin, 10 Minuten lang (volle Minute).
   .ics (eigener Alarm zur Startzeit, VALARM PT0M): in gut 5 Minuten.
   Google-Link: Google nimmt Ritas Standardbenachrichtigung (meist 30, manchmal 10 Min. vorher) – ein Termin in 5 Min. klingelt dann nie.
   Deshalb dort in gut 31 Minuten: bei „30 Min. vorher“ meldet sich das Handy nach ein, zwei Minuten, bei „10 Min.“ nach gut 20, spätestens zur Startzeit. */
var FK_PROBE_MIN = { ics: 5, google: 31 };
function fkProbeStart(wie) { const d = new Date(jetzt().getTime() + (FK_PROBE_MIN[wie] || 5) * 60000); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1); return d; }
function fkUm(d) { return `${d.getHours()}:${fkZwei(d.getMinutes())}\u00a0Uhr`; }
var FK_PROBE_TITEL = "Probe: Hühnchen sagt Hallo";
var FK_PROBE_TEXT = "Wenn dein Handy sich jetzt meldet, klappt die Erinnerung. Diesen Probe-Termin kannst du danach löschen.";
function fkProbeGoogleUrl(start) {
  const ende = new Date(start.getTime() + 10 * 60000);
  const q = [["action", "TEMPLATE"], ["text", FK_PROBE_TITEL], ["dates", `${fkUtc(start)}/${fkUtc(ende)}`], ["details", FK_PROBE_TEXT], ["crm", "AVAILABLE"]];
  return "https://calendar.google.com/calendar/render?" + q.map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
}
function fkProbeIcs(start) {
  const ende = new Date(start.getTime() + 10 * 60000);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ritas App//Probe//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:probe-${start.getTime()}@ritas-app`, `DTSTAMP:${fkUtc(new Date())}`, `DTSTART:${fkUtc(start)}`, `DTEND:${fkUtc(ende)}`,
    `SUMMARY:${fkEsc(FK_PROBE_TITEL)}`, `DESCRIPTION:${fkEsc(FK_PROBE_TEXT)}`, "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${fkEsc(FK_PROBE_TITEL)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].map(fkFalte).join("\r\n") + "\r\n";
}
function fkIcs(uhr) {
  const z0 = fkZeiten(uhr), tage = z0.tage, start = z0.start, ende = z0.ende;
  const url = fkAppUrl(), text = fkText(url);
  const z = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ritas App//Kleine Kraftrunde//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", "TZID:Europe/Berlin", "X-LIC-LOCATION:Europe/Berlin",
    "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
    "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:kleine-kraftrunde-${String(S.seed || "rita").replace(/[^0-9a-z]/gi, "")}@ritas-app`,
    `DTSTAMP:${fkUtc(new Date())}`,
    `DTSTART;TZID=Europe/Berlin:${fkLokal(start, uhr)}`,
    `DTEND;TZID=Europe/Berlin:${fkLokal(ende, z0.endUhr)}`,
    fkRrule(tage),
    "SUMMARY:Kleine Kraftrunde",
    `DESCRIPTION:${fkEsc(text)}`,
    `URL:${url}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Kleine Kraftrunde", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"];
  return z.map(fkFalte).join("\r\n") + "\r\n";
}
function fkIstIos() { try { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); } catch (e) { return false; } }
function fkIstSamsung() { try { return /SM-|Samsung/i.test(navigator.userAgent); } catch (e) { return false; } }
function fkDatei(ics, name) {
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" }), url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.rel = "noopener";
  if (fkIstIos()) a.target = "_blank"; else a.download = name; // iPhone: Safari öffnet text/calendar in eigenem Blatt und bietet „Hinzufügen“ an, die App bleibt offen
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function fkHerunterladen() {
  const K = fkS();
  fkDatei(fkIcs(K.uhr), "kraftrunde.ics");
  K.frage = heute(); K.frageWie = "ics"; speichern(); setTimeout(() => { try { fkNeuZeichnen(); } catch (e) { } }, 400);
  toast(fkIstIos() ? `Jetzt „Hinzufügen“ antippen – dann meldet sich dein Kalender ${fkTageText(fkTage())} um ${fkUhrText(K.uhr)}.` : `„kraftrunde.ics“ ist geladen.\nAntippen, Kalender wählen – dann meldet er sich ${fkTageText(fkTage())} um ${fkUhrText(K.uhr)}.`, { erfolg: true, dauer: 6000 });
}

/* Hat nicht geklappt (oder die Probe schwieg): wahrscheinlich der andere Kalender – Weg wechseln, ohne Vorwurf */
function fkFalscherWeg(ausProbe) {
  const K = fkS(), warSamsung = K.app ? (K.app === "samsung" || K.app === "anders") : fkIstSamsung();
  delete K.frage; delete K.frageWie; K.fehl = (K.fehl || 0) + 1;
  K.app = warSamsung ? "google" : "samsung"; K.gewechselt = 1;
  if (ausProbe && K.probe) delete K.probe;
  speichern(); haptik("auswahl"); FK_AENDERN = !!K.tag; fkNeuZeichnen();
  toast(K.fehl >= 2 ? "Das ist knifflig. Max hilft dir gern, der Knopf steht gleich oben." : `Kein Problem, vielleicht ist es der andere Kalender. Probier jetzt den Weg für ${warSamsung ? "Google Kalender" : "Samsung und andere Kalender"}.`, { dauer: 6500 });
  setTimeout(() => { try { const k = aktuellesSheet().querySelector("#fk-karte"); if (k) imBlattZeigen(k); } catch (e) { } }, 80);
}
/* Termin geholt (Google-Link angetippt oder Datei geladen): merken, Hühnchens Frage auf Heute ist damit erledigt */
function fkGeholt(wie) {
  const K = fkS();
  delete K.gewechselt; K.fehl = 0;
  K.tag = heute(); K.uhrZuletzt = K.uhr; K.tageZuletzt = fkTage().join(""); K.wie = wie; speichern(); haptik("erfolg");
  FK_AENDERN = false; fkNeuZeichnen();
}

/* ---------- Skizzen: ein Android-Handy in drei Lagen ---------- */
function fkHandySVG(n) {
  const rahmen = `<rect class="fk-ph-koerper" x="3" y="2" width="54" height="96" rx="10"/><rect class="fk-ph-schirm" x="7" y="10" width="46" height="80" rx="4"/><rect class="fk-ph-kamera" x="26" y="5" width="8" height="2" rx="1"/>`;
  const zeile = (y, w) => `<rect class="fk-ph-zeile" x="12" y="${y}" width="${w}" height="3" rx="1.5"/>`;
  let innen = "";
  if (n === 1) innen = zeile(18, 30) + zeile(25, 22) + zeile(32, 26) + `<rect class="fk-ph-knopf" x="11" y="62" width="38" height="11" rx="5.5"/><circle class="fk-ph-tipp" cx="38" cy="68" r="9"/><circle class="fk-ph-tipp-punkt" cx="38" cy="68" r="2.6"/>`;
  else if (n === 2) innen = `<rect class="fk-ph-leiste" x="7" y="10" width="46" height="13" rx="4"/><rect class="fk-ph-knopf" x="31" y="13" width="19" height="7.5" rx="3.75"/><circle class="fk-ph-tipp" cx="41" cy="17" r="8"/>`
    + `<rect class="fk-ph-titel" x="12" y="30" width="32" height="5" rx="2.5"/>` + zeile(42, 24) + zeile(49, 30) + zeile(56, 20) + zeile(63, 28);
  else innen = zeile(52, 30) + zeile(59, 22) + zeile(66, 26) + `<rect class="fk-ph-meldung" x="9" y="14" width="42" height="18" rx="5"/><path class="fk-ph-glocke" d="M17 27.5h8c-1-1-1.6-2-1.6-4.2 0-2-1.1-3.4-2.4-3.7v-.8a.9.9 0 0 0-1.8 0v.8c-1.3.3-2.4 1.7-2.4 3.7 0 2.2-.6 3.2-1.6 4.2Zm2.6 1a1.6 1.6 0 0 0 2.8 0Z"/><rect class="fk-ph-zeile-hell" x="28" y="19" width="18" height="3" rx="1.5"/><rect class="fk-ph-zeile-hell" x="28" y="25" width="12" height="3" rx="1.5"/>`;
  return `<svg class="fk-handy" viewBox="0 0 60 100" aria-hidden="true" focusable="false">${rahmen}${innen}</svg>`;
}
var FK_AENDERN = false; // „Ändern“ aufgeklappt (nur für diese Sitzung)
var FK_TAG_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function fkTageKurz(t) { return t.length ? fitTageText(t).replace(/, ([^,]*)$/, " und $1") : "jeden Tag"; }
function fkTageAusText(s) { return fkTageKurz(String(s || "").split("").filter(Boolean).map(Number).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))); }
function fkSchritteHTML(tt, uhr, samsung) {
  const s = [
    [1, "Den grünen Knopf unten antippen."],
    samsung ? [2, "Unten erscheint „Öffnen“. Antippen, „Samsung Kalender“ wählen, dann „Speichern“."] : [2, "Dein Kalender geht auf, alles steht schon drin. Oben „Speichern“ tippen."],
    [3, `Fertig. Dein Handy erinnert dich ${tt} um ${uhr}, so wie bei deinen anderen Terminen.`]];
  return `<ol class="fk-schritte">${s.map(([n, t]) => `<li class="fk-schritt"><span class="fk-schritt-bild">${fkHandySVG(n)}</span><span class="fk-schritt-text"><span class="fk-nr" aria-hidden="true">${n}</span>${esc(t)}</span></li>`).join("")}</ol>`;
}
/* Kleine Symbole zum Wiedererkennen (keine Markenlogos, nur die Form) */
function fkAppSVG(art) {
  if (art === "google") return `<svg class="fk-app-bild" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><rect x="4" y="4" width="40" height="40" rx="9" fill="#fff" stroke="#4a7bd6" stroke-width="3"/><rect x="4" y="4" width="40" height="11" rx="9" fill="#4a7bd6"/><rect x="4" y="10" width="40" height="5" fill="#4a7bd6"/><text x="24" y="37" text-anchor="middle" font-family="Familjen Grotesk, sans-serif" font-size="18" font-weight="800" fill="#2f5fb3">31</text></svg>`;
  if (art === "samsung") { let t = 1; try { t = jetzt().getDate(); } catch (e) { } return `<svg class="fk-app-bild" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><rect x="4" y="4" width="40" height="40" rx="12" fill="#fff" stroke="#8a95a8" stroke-width="2.5"/><text x="24" y="33" text-anchor="middle" font-family="Familjen Grotesk, sans-serif" font-size="20" font-weight="800" fill="#3a8a8f">${t}</text></svg>`; }
  return `<svg class="fk-app-bild" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><rect x="6" y="8" width="36" height="34" rx="6" fill="#fff" stroke="currentColor" stroke-width="2.5"/><path d="M6 17h36M15 4v8M33 4v8" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;
}
/* Knöpfe für den einen oder anderen Weg */
function fkGoogleKnopf(haupt) {
  return `<a class="knopf ${haupt ? "haupt voll fk-knopf" : "klein leise fk-weg2"}" href="${esc(fkGoogleUrl(fkS().uhr))}" target="_blank" rel="noopener" data-fk-link="google">${haupt ? ic("glocke") + " In Google Kalender eintragen" : "Lieber Google Kalender"}</a>`;
}
function fkIcsKnopf(haupt) {
  return `<button class="knopf ${haupt ? "haupt voll fk-knopf" : "klein leise fk-weg2"}" data-act="fk-ics">${haupt ? ic("glocke") + " In Samsung Kalender eintragen" : "Andere Kalender-App (z. B. Samsung)"}</button>`;
}
/* Probe: einmal klingeln lassen, dann fragen */
function fkProbeHTML(samsung) {
  const P = fkS().probe, frisch = P && !P.antwort && jetzt().getTime() - P.ts < 24 * 3600000;
  const knopf = samsung ? `<button class="knopf zweit voll fk-probe" data-act="fk-probe">Erst mal ausprobieren</button>`
    : `<a class="knopf zweit voll fk-probe" href="${esc(fkProbeGoogleUrl(fkProbeStart("google")))}" target="_blank" rel="noopener" data-fk-link="probe">Erst mal ausprobieren</a>`;
  let html = `<div class="fk-probe-box"><p class="fk-so">Magst du erst ausprobieren, ob dein Handy sich meldet?</p>
    <p class="klein fk-anleitung">${samsung ? "Ein Probe-Termin in fünf Minuten: „Hühnchen sagt Hallo“. Einmal öffnen, „Samsung Kalender“ wählen und „Speichern“ tippen, dann warten." : "Ein Probe-Termin: „Hühnchen sagt Hallo“. Einmal „Speichern“ tippen, dann meldet sich dein Handy bald. Meist nach ein, zwei Minuten."}</p>${frisch ? "" : knopf}`;
  if (frisch) {
    const um = fkUm(new Date(P.ts));
    html += `<div class="fk-probe-frage" id="fk-probe-frage"><p class="fk-so">Hat dein Handy sich gemeldet?</p><p class="klein fk-anleitung">${P.wie === "google" ? `Meist nach ein, zwei Minuten, je nach Einstellung spätestens um ${esc(um)}.` : `Um ${esc(um)} sollte es so weit sein.`}</p>
      <div class="fk-probe-knoepfe"><button class="knopf klein haupt" data-act="fk-probe-antwort" data-v="ja">${ic("haken")} Ja, super</button><button class="knopf klein zweit" data-act="fk-probe-antwort" data-v="nein">Nein</button></div>
      <button class="knopf klein leise fk-weg2" data-act="fk-probe-neu">Nochmal probieren</button></div>`;
  } else if (P && P.antwort === "ja") html += `<p class="klein fk-schon">${ic("haken")}<span>Die Probe hat geklappt. Jetzt die richtige Erinnerung eintragen.</span></p>`;
  else if (P && P.antwort === "nein") html += `<div class="fk-tipps"><p class="fk-so">Das kriegen wir hin.</p>
    <ul><li>Vielleicht sind im Kalender die Benachrichtigungen aus. Das steht in den Einstellungen deines Kalenders.</li>
    <li>Oder es ist der andere Kalender: <button class="fk-link" data-act="fk-wechsel">Anderen Kalender probieren</button></li>
    <li>Und sonst: Frag Max, der hilft dir.</li></ul>${typeof u2SignalLink === "function" ? `<a class="knopf klein zweit" href="${u2SignalLink()}" target="_blank" rel="noopener">${ic("brief")} Max per Signal fragen</a>` : ""}</div>`;
  return html + `</div>`;
}

/* ---------- Karte im Fitnessraum ---------- */
function fkKarteHTML() {
  const K = fkS(), eigene = !FK_UHREN.includes(K.uhr), tage = fkTage(), tt = fkTageText(tage);
  // Weg nach Ritas eigener Antwort (Chrome verrät das Gerät nicht mehr); ohne Antwort: Erkennung als Vorschlag
  const samsung = K.app ? (K.app === "samsung" || K.app === "anders") : fkIstSamsung();
  const planNeu = K.tag && !K.tageEigen && fkPlanTage().join("") !== K.tageZuletzt;
  const kopf = `<span class="c-kicker">Erinnerung im Handy-Kalender</span>`;
  // Nach dem Google-Link: nachfragen, ob wirklich gespeichert wurde (die App sieht das nicht)
  if (K.frage && !(K.tag && K.tag >= K.frage && !FK_AENDERN)) {
    return `<div class="bogen fk-karte fk-frage-karte" id="fk-karte">${kopf}
      <p class="fk-frage" style="hyphens:manual;-webkit-hyphens:manual">Steht die Kraftrunde jetzt in deinem Kalender?</p>
      <p class="klein">Schau ruhig kurz nach. Wenn ja, erinnert er dich ${esc(fkTageText(tage))} um ${esc(fkUhrText(K.uhr))}.</p>
      <div class="fk-probe-knoepfe"><button class="knopf klein haupt" data-act="fk-gespeichert" data-v="ja">${ic("haken")} Ja, steht drin</button><button class="knopf klein zweit" data-act="fk-gespeichert" data-v="nein">Nein, hat nicht geklappt</button></div>
      <button class="knopf klein leise fk-weg2" data-act="fk-gespeichert" data-v="nochmal">Ich hab noch nicht gespeichert</button></div>`;
  }
  // Eingetragen: kurz zeigen, was drinsteht
  if (K.tag && !FK_AENDERN) {
    return `<div class="bogen fk-karte fk-fertig" id="fk-karte">${kopf}
      <p class="fk-status">${ic("haken")}<span>Eingetragen am ${esc(fkDatum(K.tag))} für ${esc(fkTageAusText(K.tageZuletzt))} um ${esc(fkUhrText(K.uhrZuletzt || K.uhr))}.</span></p>
      ${planNeu ? `<p class="fk-plan-neu">Dein Trainingsplan hat jetzt andere Tage (${esc(fkTageKurz(fkPlanTage()))}). Die Erinnerung im Kalender kennt noch die alten. Magst du sie ändern?</p>` : ""}
      <button class="knopf ${planNeu ? "haupt" : "zweit"} voll" data-act="fk-aendern">Ändern</button>
      <p class="klein fk-anleitung">Steht sie doch nicht im Kalender? Dann „Ändern“ und nochmal eintragen.</p>
      <p class="klein fk-anleitung">Wieder loswerden geht jederzeit: im Kalender den Termin antippen, „Löschen“ und „Alle Termine“.</p></div>`;
  }
  if (!K.app) return `<div class="bogen fk-karte fk-welche" id="fk-karte">${kopf}
    <p class="fk-frage" style="hyphens:manual;-webkit-hyphens:manual">Soll dein Handy dich an die Kleine Kraftrunde erinnern, auch wenn die App zu ist?</p>
    <p class="fk-so">Welcher Kalender ist auf deinem Handy? Schau mal auf das Symbol.</p>
    <div class="fk-app-wahl">
      <button class="fk-app" data-act="fk-app" data-v="google">${fkAppSVG("google")}<span><b>Blaues Quadrat mit einer Zahl</b><span class="klein">Google Kalender</span></span></button>
      <button class="fk-app" data-act="fk-app" data-v="samsung">${fkAppSVG("samsung")}<span><b>Weißes Kalenderblatt mit Datum</b><span class="klein">Samsung Kalender, nur auf Samsung-Handys</span></span></button>
      <button class="fk-app" data-act="fk-app" data-v="anders">${fkAppSVG("anders")}<span><b>Ein anderer Kalender</b><span class="klein">geht auch</span></span></button>
    </div>
    <button class="knopf klein leise fk-weg2" data-act="fk-app" data-v="unsicher">Weiß ich nicht</button></div>`;
  const appZeile = `<p class="klein fk-anleitung fk-app-zeile">${K.gewechselt && !K.tag ? (samsung ? "Jetzt dran: der Weg für Samsung und andere Kalender." : "Jetzt dran: der Weg für Google Kalender.") : K.app === "google" ? "Dein Kalender: Google Kalender." : K.app === "samsung" ? "Dein Kalender: Samsung Kalender." : K.app === "anders" ? "Dein Kalender: ein anderer." : "Welcher Kalender es ist, weißt du nicht? Dann probier den grünen Knopf, und wenn es hakt, den kleinen darunter."} <button class="fk-link" data-act="fk-app" data-v="">Anders wählen</button></p>${K.app === "unsicher" && typeof u2SignalLink === "function" ? `<a class="knopf klein zweit" href="${u2SignalLink()}" target="_blank" rel="noopener">${ic("brief")} Max per Signal fragen</a>` : ""}`;
  const wechselZeile = K.gewechselt && !K.tag ? `<p class="fk-plan-neu">Beim letzten Mal hat es nicht geklappt. Jetzt probieren wir es über ${samsung ? "die Kalender-Datei" : "Google Kalender"}.</p>${K.fehl >= 2 && typeof u2SignalLink === "function" ? `<a class="knopf zweit voll" href="${u2SignalLink()}" target="_blank" rel="noopener">${ic("brief")} Max per Signal fragen</a>` : ""}` : "";
  return `<div class="bogen fk-karte" id="fk-karte">${kopf}
    ${wechselZeile}
    ${appZeile}
    ${FK_AENDERN ? `<p class="fk-plan-neu">Steht die Kraftrunde schon im Kalender? Dann dort erst löschen: antippen, „Löschen“, „Alle Termine“. Danach hier neu eintragen.</p>` : `<p class="fk-frage" style="hyphens:manual;-webkit-hyphens:manual">Soll dein Handy dich an die Kleine Kraftrunde erinnern, auch wenn die App zu ist?</p>`}
    <p class="fk-so">An welchen Tagen?</p>
    <div class="chips fk-tage" role="group" aria-label="Tage der Erinnerung">${[1, 2, 3, 4, 5, 6, 0].map(i => chip(!tage.length || tage.includes(i), FK_TAG_KURZ[i], `data-act="fk-tag" data-t="${i}" aria-label="${FK_TAG_LANG[i]}"`)).join("")}</div>
    <p class="klein fk-anleitung" style="margin:0 0 8px">${K.tageEigen ? "Selbst gewählt." : "Wie dein Trainingsplan."}</p>
    <p class="fk-so">Um wie viel Uhr?</p>
    <div class="chips fk-uhren" role="group" aria-label="Uhrzeit der Erinnerung">${FK_UHREN.map(u => chip(K.uhr === u, fkUhrText(u), `data-act="fk-uhr" data-uhr="${u}"`)).join("")}</div>
    <label class="fk-eigene"><span>Andere Uhrzeit</span><input type="time" class="fk-uhr-feld" value="${eigene ? K.uhr : ""}" step="300" aria-label="Andere Uhrzeit für die Erinnerung"></label>
    ${fkProbeHTML(samsung)}
    <p class="fk-so">So geht’s, eine Minute:</p>
    ${fkSchritteHTML(tt, fkUhrText(K.uhr), samsung)}
    ${samsung ? fkIcsKnopf(true) : fkGoogleKnopf(true)}
    ${navigator.onLine === false && !samsung ? `<p class="fk-plan-neu fk-offline">Gerade ist kein Internet da. Der Google Kalender braucht es kurz, am besten gleich nochmal mit WLAN.</p>` : ""}
    ${samsung ? "" : `<p class="klein fk-anleitung">Fragt das Handy, womit es öffnen soll: „Kalender“ nehmen.</p>`}
    <p class="klein fk-anleitung">Danach kurz in den Kalender schauen: Steht die Kraftrunde auch nächste Woche drin? Wenn nicht, hilft dir Max.</p>
    <div class="fk-anders">${samsung ? fkGoogleKnopf(false) : fkIcsKnopf(false)}
    <p class="klein fk-anleitung">${samsung ? "Öffnet den Google Kalender mit fertigem Termin." : "Lädt die Datei „kraftrunde.ics“. Antippen, deinen Kalender wählen – dann steht sie dort drin."}</p></div>
    ${FK_AENDERN ? `<button class="knopf klein leise fk-weg2" data-act="fk-aendern-zu">Doch nichts ändern</button>` : ""}</div>`;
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
function fkTagUmschalten(i) {
  if (!(i >= 0 && i <= 6)) return;
  const K = fkS(), alt = fkTage(), t = new Set(alt.length ? alt : [0, 1, 2, 3, 4, 5, 6]);
  if (t.has(i)) t.delete(i); else t.add(i);
  if (!t.size) { toast("Ein Tag sollte schon dabei sein."); return; }
  const neu = [...t].sort().join(""), plan = fkPlanTage().slice().sort().join("") || "0123456";
  if (neu === plan) delete K.tageEigen; else K.tageEigen = neu;
  speichern(); haptik("auswahl"); fkNeuZeichnen();
}
function fkProbeGemacht(st, wie) {
  const K = fkS(); K.probe = { ts: st.getTime(), wie }; speichern(); haptik("erfolg");
  const um = fkUm(st);
  toast(wie === "ics" ? `„probe.ics“ antippen, „Samsung Kalender“ wählen, „Speichern“. Um ${um} sollte dein Handy sich melden.` : `Im Kalender „Speichern“ tippen. Meist meldet sich dein Handy nach ein, zwei Minuten, spätestens um ${um}.`, { erfolg: true, dauer: 7000 });
  setTimeout(() => { try { fkNeuZeichnen(); } catch (e) { } }, 400);
}
function fkProbeAntwort(v) {
  const K = fkS(); if (!K.probe) return;
  K.probe.antwort = v === "ja" ? "ja" : "nein"; speichern(); haptik(v === "ja" ? "erfolg" : "auswahl"); fkNeuZeichnen();
  setTimeout(() => { try { const sh = aktuellesSheet(), z = sh && sh.querySelector(v === "ja" ? "#fk-karte .fk-knopf" : "#fk-karte .fk-tipps"); if (z) imBlattZeigen(z, "center"); } catch (e) { } }, 60);
}
function fkZeigen() {
  try {
    if (!SHEETS.some(s => s.id === "keller") && typeof fitKellerSheet === "function") fitKellerSheet();
    setTimeout(() => { try { const sh = aktuellesSheet(), k = sh && sh.querySelector("#fk-karte"); if (!k) return; imBlattZeigen(k);
      if (!REDUCED()) { k.classList.add("fk-leuchtet"); setTimeout(() => k.classList.remove("fk-leuchtet"), 1400); } } catch (e) { } }, REDUCED() ? 120 : 520);
  } catch (e) { console.warn(e); }
}

/* ---------- Hühnchens Frage auf „Heute“ (einmalig, ab dem Tag nach dem Update-Rundgang 2.2) ----------
   Regeln: nie am Update-Tag, nie still/ruhig (u2Still/u2HeuteRuhig), nie neben einer anderen Bitte (Max-Karte, Essensfrage,
   Kursweg, Post von Max, Tauschstation/Kauz) – sie nimmt nur Hühnchens freien Tagessatz-Platz. Weg für immer nach Eintragen oder
   „Nein danke“. „Später“ (oder ohne Antwort): höchstens einmal noch, frühestens 2 Tage danach. „Zeig mir wie“ öffnet die Karte im Fitnessraum. */
function fkHinweisAb() {
  const w = typeof u4S === "function" ? u4S() : null; if (!w) return null;
  if (w.rundgang === "fertig" || w.rundgang === "weg") return w.ende || w.tag || null;
  if (w.rundgang === "neu") return S.start ? tagPlus(S.start, 2) : null; // Neueinrichtung: erst nach ein paar Tagen
  return null;
}
function fkHinweisFaellig() {
  try {
    if (!S.onboard || (typeof u2An === "function" && !u2An())) return false;
    const K = fkS(), H = K.hinweis, h = heute();
    if (K.tag || H.weg) return false;
    const ab = fkHinweisAb(); if (!ab || ab >= h) return false;
    if (H.offen === h) return false; // heute schon „Zeig mir wie“
    if (typeof u2Still === "function" && u2Still()) return false;
    if (typeof u2HeuteRuhig === "function" && u2HeuteRuhig()) return false;
    if (window.RUNDGANG && RUNDGANG.aktiv) return false;
    if (typeof u2Figur === "function" && u2Figur(false)) return false;
    if (typeof esFrageAktiv === "function" && esFrageAktiv()) return false;
    if (S.essen && S.essen.frageWeg === h) return false;
    if (typeof kwHeuteBesetzt === "function" && kwHeuteBesetzt()) return false;
    const tf = S.tf && S.tf[h]; if (tf === "C" || tf === "D") return false; // ruhiger Tag: keine Bitte
    if (H.tag === h || H.tag2 === h) return true;
    if (!H.tag) return true;
    if (!H.tag2 && h >= tagPlus(H.spaeter || H.tag, 2)) return true;
    return false;
  } catch (e) { return false; }
}
function fkHinweisGezeigt() {
  const H = fkS().hinweis, h = heute();
  if (!H.tag) { H.tag = h; speichern(); } else if (H.tag !== h && !H.tag2) { H.tag2 = h; speichern(); }
}
function fkHinweisHTML() {
  return `<section class="abschnitt fk-hinweis-platz"><div class="huhn-karte huhn-heute fk-hinweis">${huhnSVG({ gr: 84, stimmung: "spricht" })}<div class="sprechblase"><span class="wer">Hühnchen</span><span class="fk-hinweis-text">Soll dein Handy dich an die Kraftrunde erinnern? Das geht über deinen Kalender und dauert eine Minute.</span>
    <span class="fk-hinweis-knoepfe"><button class="knopf klein haupt" data-act="fk-hw" data-v="zeig">${ic("glocke")} Zeig mir wie</button>${fkS().hinweis.tag2 ? "" : `<button class="knopf klein leise" data-act="fk-hw" data-v="spaeter">Später</button>`}<button class="knopf klein leise" data-act="fk-hw" data-v="nein">Nein danke</button></span></div></div></section>`;
}
function fkHinweisAntwort(v) {
  const H = fkS().hinweis, h = heute();
  if (v === "nein") { H.weg = true; speichern(); haptik("auswahl"); sag("Gut, dann nicht."); }
  else if (v === "spaeter") { H.spaeter = h; H.offen = h; speichern(); haptik("auswahl"); }
  else { H.offen = h; if (H.tag && H.tag !== h && !H.tag2) H.tag2 = h; speichern(); haptik("auswahl"); }
  try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { }
  if (v === "zeig") fkZeigen();
}
/* Platz für die Frage: Hühnchens freier Tagessatz – oder eine Tauschstation, die ohnehin jeden Tag wartet, bis Rita tauscht
   (sie rückt dann einen Tag weiter; Kauz, Max-Karte, Essensfrage, Kursweg bleiben unangetastet) */
function fkPlatz(html) {
  let i = html.indexOf('data-act="huhn-tap"');
  if (i < 0) {
    try { const x = typeof zbHeute === "function" ? zbHeute(false) : null; if (!x || x.art !== "tausch" || x.fertig) return -1; } catch (e) { return -1; }
    i = html.indexOf('class="abschnitt zb-platz"');
  }
  return i;
}
/* in das fertige Heute-Bild setzen – nur an Hühnchens Platz (dann spricht heute niemand sonst) */
function fkHinweisEinsetzen(html) {
  if (!fkHinweisFaellig()) return html;
  const i = fkPlatz(html); if (i < 0) return html;
  const a = html.lastIndexOf("<section", i), e = html.indexOf("</section>", i); if (a < 0 || e < i) return html;
  fkHinweisGezeigt();
  return html.slice(0, a) + fkHinweisHTML() + html.slice(e + 10);
}

/* ---------- Einhängen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "fk-zeig") { try { const sh = aktuellesSheet(), k = sh && sh.querySelector("#fk-karte"); if (k) imBlattZeigen(k); } catch (e) { } return; }
    if (a === "fk-uhr") { try { fkUhrSetzen(d && d.uhr); } catch (e) { console.warn(e); } return; }
    if (a === "fk-ics") { try { fkHerunterladen(); } catch (e) { console.warn(e); toast("Das hat nicht geklappt – bitte Max Bescheid sagen."); } return; }
    if (a === "fk-hw") { try { fkHinweisAntwort(d && d.v); } catch (e) { console.warn(e); } return; }
    if (a === "fk-tag") { try { fkTagUmschalten(Number(d && d.t)); } catch (e) { console.warn(e); } return; }
    if (a === "fk-aendern" || a === "fk-aendern-zu") { FK_AENDERN = a === "fk-aendern"; haptik("auswahl"); fkNeuZeichnen(); try { const k = aktuellesSheet().querySelector("#fk-karte"); if (k) imBlattZeigen(k, "nearest"); } catch (e) { } return; }
    if (a === "fk-probe") { try { const st = fkProbeStart("ics"); fkDatei(fkProbeIcs(st), "probe.ics"); fkProbeGemacht(st, "ics"); } catch (e) { console.warn(e); } return; }
    if (a === "fk-probe-neu") { const K = fkS(); delete K.probe; speichern(); fkNeuZeichnen(); return; }
    if (a === "fk-app") { const K = fkS(); if (d && d.v) K.app = d.v; else delete K.app; speichern(); haptik("auswahl"); fkNeuZeichnen(); try { const k = aktuellesSheet().querySelector("#fk-karte"); if (k) imBlattZeigen(k, "nearest"); } catch (e) { } return; }
    if (a === "fk-gespeichert" && d && d.v === "nein") { fkFalscherWeg(); return; }
    if (a === "fk-gespeichert" && d && d.v === "nochmal") { const K = fkS(); delete K.frage; speichern(); fkNeuZeichnen(); toast("Dann tipp nochmal auf den grünen Knopf und im Kalender auf „Speichern“.", { dauer: 5000 }); return; }
    if (a === "fk-wechsel") { fkFalscherWeg(true); return; }
    if (a === "fk-gespeichert") { const K = fkS(); const wie = K.frageWie || "google"; delete K.frage; delete K.frageWie; K.fehl = 0; if (d && d.v === "ja") { fkGeholt(wie); toast(`Schön. Dein Handy erinnert dich ${fkTageText(fkTage())} um ${fkUhrText(K.uhr)}.`, { erfolg: true, dauer: 5000 }); } else { speichern(); fkNeuZeichnen(); toast("Kein Problem. Tipp einfach nochmal auf den grünen Knopf und dann im Kalender auf „Speichern“.", { dauer: 6000 }); } return; }
    if (a === "fk-probe-antwort") { try { fkProbeAntwort(d && d.v); } catch (e) { console.warn(e); } return; }
    return alt(a, d, el, ev);
  };
})();
/* Heute-Haken zuletzt anlegen (nach update2/update4 & Co., die beim Laden darumwickeln): so sieht die Prüfung das fertige Bild.
   Der Zeitgeber steht vor dem aus start() (u2Start), läuft also vor dessen neuem Aufbau. */
setTimeout(function () {
  try {
    const altHeute = viewHeute;
    viewHeute = function () { const html = altHeute.apply(this, arguments); try { return fkHinweisEinsetzen(html); } catch (e) { return html; } };
    // „Neu für dich“ schweigt an diesem Tag (eine Bitte am Tag)
    if (typeof neuFuerDichHTML === "function") { const altNfd = neuFuerDichHTML; neuFuerDichHTML = function () { try { if (fkHinweisFaellig()) return ""; } catch (e) { } return altNfd.apply(this, arguments); }; }
    if (fkHinweisFaellig() && typeof TAB !== "undefined" && TAB === "heute" && !(typeof SHEETS !== "undefined" && SHEETS.length)) render({ halteScroll: true, ohneAnim: true });
  } catch (e) { console.warn(e); }
}, 0);
document.addEventListener("click", ev => {
  const a = ev.target && ev.target.closest && ev.target.closest("a[data-fk-link]"); if (!a) return;
  if (a.dataset.fkLink === "probe") { try { const st = fkProbeStart("google"); a.href = fkProbeGoogleUrl(st); fkProbeGemacht(st, "google"); } catch (e) { console.warn(e); } return; }
  try { const K = fkS(); a.href = fkGoogleUrl(K.uhr); K.frage = heute(); K.frageWie = "google"; speichern(); setTimeout(() => { try { fkNeuZeichnen(); } catch (e) { } }, 400); // erst nach dem Öffnen: Nachfrage statt gleich „Eingetragen“
    toast(`Jetzt im Kalender „Speichern“ tippen – dann erinnert er dich ${fkTageText(fkTage())} um ${fkUhrText(K.uhr)}.`, { erfolg: true, dauer: 7000 }); } catch (e) { console.warn(e); }
}, true);
document.addEventListener("change", ev => {
  const f = ev.target && ev.target.closest && ev.target.closest(".fk-uhr-feld"); if (!f) return;
  const u = String(f.value || "").slice(0, 5); if (FK_UHR_RE.test(u)) fkUhrSetzen(u);
});

/* offline/online: Hinweis im Blatt passend halten */
addEventListener("online", () => { try { fkNeuZeichnen(); } catch (e) { } });
addEventListener("offline", () => { try { fkNeuZeichnen(); } catch (e) { } });
