/* ============================================================
   Update 2.2 (27.12.2026, Ritas zweites Interview): Rundgang mit Max, was neu ist.
   Merker S.update4 = { v: "2.2", rundgang: "offen"|"fertig"|"weg"|"neu", tag, ende }.
   Nur für Bestandsnutzerinnen. Nie zwei Rundgänge am selben Tag: 2.0/2.1 gehen vor; 2.2 frühestens am
   Öffnungstag nach deren Ende. Stille wie bei 2.0/2.1 (u2Still/u2HeuteRuhig werden hier erweitert),
   d. h. am 2.2-Tag keine Besuche, neue Fundstücke im Bild erst ab dem nächsten Tag.
   Hängt sich nur von außen an update2.js an (muss danach geladen werden).
   ============================================================ */
function u4S() { try { const w = S.update4; return w && typeof w === "object" && !Array.isArray(w) ? w : null; } catch (e) { return null; } }
function u4Pruefen() {
  const h = heute();
  let w = u4S();
  if (w && !["offen", "fertig", "weg", "neu"].includes(w.rundgang)) w.rundgang = "fertig";
  if (!w) {
    if (!S.onboard) { S.update4 = { v: "2.2", rundgang: "neu" }; return; }
    const u = u2S(), w3 = u3S();
    // ältere Rundgänge zuerst, und nie am selben Tag
    if (u && u.rundgang === "offen") return;
    if (w3 && w3.rundgang === "offen") return;
    if (u && (u.ende === h || (u.tage && u.tage[0] === h))) return;
    if (w3 && (w3.ende === h || w3.tag === h)) return;
    w = S.update4 = { v: "2.2", rundgang: "offen", tag: h };
  }
  if (w.rundgang === "offen" && w.tag !== h) w.tag = h; // kam nicht dran: Tag rückt mit
}
function u4Heute() { const w = u4S(); return !!(w && w.rundgang !== "neu" && w.tag === heute()); }

/* ---------- Anhängen an update2.js ---------- */
(function () {
  const altVorb = u2Vorbereiten;
  u2Vorbereiten = function () {
    altVorb.apply(this, arguments);
    if (!window._u2Bereit || window._u4Geprueft) return;
    window._u4Geprueft = true;
    try { u4Pruefen(); speichern(); } catch (e) { }
    u2Klassen();
  };
  const altStill = u2Still;
  u2Still = function () {
    if (altStill.apply(this, arguments)) return true;
    if (!u2An() || window._u2Blockiert) return false;
    const w = u4S(); if (w && w.rundgang === "offen") return true;
    return !!(window.RUNDGANG && RUNDGANG.aktiv && RUNDGANG.art === "update4");
  };
  const altRuhig = u2HeuteRuhig;
  u2HeuteRuhig = function () {
    if (altRuhig.apply(this, arguments)) return true;
    return u2An() && u4Heute();
  };
  const altStart = u2Start;
  u2Start = function () {
    // start() läuft vor dieser Datei: den Merker hier anlegen (vor dem ersten neuen Aufbau in altStart)
    if (window._u2Bereit && !window._u4Geprueft) { window._u4Geprueft = true; try { u4Pruefen(); speichern(); } catch (e) { } u2Klassen(); }
    altStart.apply(this, arguments);
    if (!window._u2Bereit) return;
    const u = u2S(), w3 = u3S(), w = u4S();
    if ((u && u.rundgang === "offen") || (w3 && w3.rundgang === "offen") || !w || w.rundgang !== "offen") return;
    if (S.timer) { window._u2Blockiert = true; u2Klassen(); return; }
    let n = 0;
    const versuch = () => {
      const x = u4S(); if (!x || x.rundgang !== "offen") return;
      if (window.RUNDGANG && RUNDGANG.aktiv) return;
      if ((typeof SHEETS !== "undefined" && SHEETS.length) || document.hidden) { if (++n < 20) setTimeout(versuch, 1500); else { window._u2Blockiert = true; u2Klassen(); } return; }
      u4RundgangStarten();
    };
    setTimeout(versuch, REDUCED() ? 500 : 1300);
  };
  const altAktion = aktion;
  aktion = function (a) {
    if (a === "u4-rundgang") { u4RundgangStarten(); return; }
    return altAktion.apply(this, arguments);
  };
  const altEinst = einstellungenInhalt;
  einstellungenInhalt = function () {
    const html = altEinst.apply(this, arguments);
    const knopf = `<button class="rg-einst u2-einst" data-act="u4-rundgang"><span class="rg-einst-bild">${maxSVG(48)}</span><span class="rg-einst-text"><span class="titel">Neu im Winter mit Max</span><span class="unter">Rundgang nochmal ansehen · Dezember 2026</span></span>${ic("pfeil", "rg-einst-pfeil")}</button>`;
    const i = html.indexOf('data-act="u3-rundgang"'), e = i >= 0 ? html.indexOf("</button>", i) : -1;
    return e >= 0 ? html.slice(0, e + 9) + knopf + html.slice(e + 9) : knopf + html;
  };
})();

function u4RundgangStarten() {
  if (!window.RUNDGANG) { const w = u4S(); if (w && w.rundgang === "offen") { w.rundgang = "weg"; speichern(); } u2Klassen(); return; }
  RUNDGANG.start({
    stationen: U4_STATIONEN, art: "update4",
    skipText: "Die Neuigkeiten zeigt Max dir jederzeit wieder: Einstellungen, ganz oben.",
    beiStart: () => { const w = u4S(); if (w) w.gestartet = w.gestartet || heute(); u2Klassen(); },
    beiEnde: wie => { const w = u4S(); if (w && w.rundgang === "offen") { w.rundgang = wie === "fertig" ? "fertig" : "weg"; w.ende = heute(); } u2NachRundgang(); }
  });
  u2Klassen();
}

/* ---------- Die Stationen ---------- */
const U4_NAME = () => { try { return (S && S.name) || "Rita"; } catch (e) { return "Rita"; } };
const U4_KELLER_AUF = () => new Promise(r => { try { if (typeof fitKellerSheet === "function" && !SHEETS.some(s => s.id === "keller")) fitKellerSheet(); } catch (e) { } setTimeout(() => { try { const k = document.querySelector(".sheet:not(.zu) #fk-karte"); if (k && typeof imBlattZeigen === "function") imBlattZeigen(k); } catch (e) { } r(); }, REDUCED() ? 120 : 520); });
const U4_STATIONEN = [
  { id: "u4-hallo", titel: "Neu im Winter", tab: "heute", mitte: true, lacht: true,
    max: () => `Na du! Eigentlich wollten wir ja zusammen im Chamäleon sitzen, und stattdessen lieg ich hier mit Corona rum. Das tut mir echt leid, und ich hoffe ganz doll, dass ich dich nicht angesteckt hab. Dafür hatte ich Zeit, die App nochmal umzubauen, nach allem, was du mir erzählt hast. Ich zeig dir kurz, was neu ist.`,
    huhn: () => U2_HUHN() ? "Ich hab Max die ganze Zeit Tee gebracht." : null },
  { id: "u4-morgen", titel: "Am Morgen", tab: "heute",
    ziel: [["#main .mw-schalter"], ["#main .mw-marken"], ["#main .tm-wahl"]], bereich: el => el.closest(".karte, section, .bogen") || el,
    max: "Morgens kannst du dir deinen Tag jetzt selbst zusammenstellen: Erledigungen, Training, Laufen, Pausen, jedes einzeln. „Bäume ausreißen“ und „Ruhiger Tag“ gibt’s weiterhin. Und falls du dich die nächsten Tage schlapp fühlst: einfach „Ruhiger Tag“, dann lässt dich die App auf jeden Fall in Ruhe.",
    huhn: () => U2_HUHN() ? "Ich bin immer dabei, egal was du anschaltest." : null },
  { id: "u4-fitness", titel: "Fitnessraum", tab: "lichtung",
    vor: U4_KELLER_AUF, nach: () => U3_SHEET_ZU("keller"),
    ziel: [[".sheet:not(.zu) #fk-karte"]],
    max: "Dein Wandsitzen ist jetzt mit drin, so wie du’s mir gezeigt hast, höchstens eine halbe Minute. Sprich das ruhig nochmal mit deiner Ärztin ab, wegen dem Blutdruck. Und wenn du morgens nicht dazu kommst: Hier unten trägst du die Kraftrunde in deinen Handy-Kalender ein, dann erinnert dich dein Handy nachmittags nochmal.",
    huhn: () => U2_HUHN() ? "Ich halt so lange die Wand fest." : null },
  { id: "u4-essen", titel: "Essensplan", tab: "heute",
    ziel: [["#einkauf-heute .es-knopf"], ["[data-act=es-auf]"], ["[data-act=ek-auf]"]], alle: true,
    max: "Wenn du im Essensplan was aussuchst, landen die Zutaten jetzt von selbst auf dem Einkaufszettel. Du streichst nur, was du schon hast. Die grünen Blätter zeigen, was deiner Leber und dem Cholesterin guttut. Und bei Süßem passt jetzt jemand ein bisschen auf dich auf …",
    huhn: () => U2_HUHN() ? "Ich hab ein Auge auf die Keksdose." : null },
  { id: "u4-ideen", titel: "Ideen", tab: "ideen",
    ziel: [["#main .c-fach[data-ziel=tagebuch-auf]"], ["#main [data-ziel=tagebuch-auf]"]],
    max: "Dein Tagebuch wohnt jetzt bei den Ideen. Da gibt’s auch viele neue Sachen zum Malen und Basteln, und bei manchen eine kleine Uhr: fünf oder zehn Minuten, und fürs Anfangen gibt’s schon Taler. Gerade wenn man so unruhig ist, hilft das manchmal ja tatsächlich.",
    huhn: () => U2_HUHN() ? "Bei fünf Minuten sitz ich gern still neben dir." : null },
  { id: "u4-schwedisch", titel: "Post aus Vimmerby", tab: "ideen", ueberspringen: true,
    ziel: [["#main .c-fach[data-ziel=bv-auf]"], ["#main [data-ziel=bv-auf]"]],
    max: "Karin schreibt dir neue Briefe, und es gibt jetzt auch eine Stufe für Fortgeschrittene. Du bist ja schon richtig gut dabei.",
    huhn: () => U2_HUHN() ? "Jag förstår lite svenska." : null },
  { id: "u4-laden", titel: "Kramladen", tab: "lichtung",
    ziel: [["#main [data-act=laden]"]],
    max: "Im Kramladen gibt’s im Regal „Aus Halle“ jetzt auch größere Sachen zum Sparen. Ich koch zum Beispiel für dich, wenn ich das nächste Mal da bin. Und Jade-Schmuck für deinen Avatar gibt’s auch.",
    huhn: () => U2_HUHN() ? "Ich spar schon für eine Tüte Körner." : null },
  { id: "u4-bild", titel: "Dein Zuhause", tab: "lichtung",
    ziel: [["#main [data-act=wb-hilfe]"]], bereich: el => el.closest(".bild-worte") || el,
    max: "Und ab morgen ist in deinem Zuhause-Bild einiges Neues versteckt. Was du schon gefunden hast, bleibt da, aber dann gibt’s wieder was zu entdecken.",
    huhn: () => U2_HUHN() ? "Ich verrat nichts, aber guck morgen mal genau hin." : null },
  { id: "u4-personen", titel: "Personen", tab: "heute", mitte: true,
    max: "Und wenn du jemanden einträgst, kannst du die Person jetzt noch viel genauer gestalten: Mütze, Schal, Brille, Frisur, alles Mögliche.",
    huhn: () => U2_HUHN() ? "Mich musst du nicht gestalten, ich bin schon fertig." : null },
  { id: "u4-ende", titel: "Das war’s", tab: "heute", mitte: true, lacht: "ha",
    max: "Den Rückblick und „Kurz plaudern“ hab ich rausgenommen, damit es übersichtlicher bleibt, so wie du’s wolltest. Danke nochmal für dein super schönes Bild, das kriegt bei mir auf jeden Fall einen richtig guten Platz. Werd bloß nicht krank!",
    huhn: () => U2_HUHN() ? "Gute Besserung, Max!" : null }
];
