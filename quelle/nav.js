/* ============================================================
   Navigation (Team NAVIGATION-UND-TALER, 27.12., Max' Entscheidungen Runde 2 Abschnitt D). Drei Reiter bleiben.
   1. Android-Zurück: Auf „Ideen“ und „Zuhause“ führt Zurück zu „Heute“, erst auf „Heute“ darf die App schließen.
      Ein Reiterwechsel weg von „Heute“ legt GENAU EINEN Verlaufseintrag { tab, sheet: 0 } an (Wechsel Ideen ↔ Zuhause
      ersetzt ihn nur). Blätter (core.js, { sheet: n }) und Besuche ({ er: 1 }) liegen darüber und schließen weiterhin zuerst.
      Abgeglichen wird nach jedem render() (fängt auch Stellen, die TAB direkt setzen) – aber erst, wenn der Verlauf ruht
      (keine offenen Blätter, kein Besuch, keine eigene Rückwärtsbewegung von core.js unterwegs) und kein Rundgang läuft.
   2. Tipp auf den aktiven Reiter → sanft nach oben (macht wechsleTab in main.js schon; hier nur abgesichert).
   3. Ideen: schlichte Sprungzeile „Drinnen · Draußen · Angebote“ unter der Überschrift.
   4. Zuhause: Kramladen und Salon als kompakte Reihe kleiner Ladenfronten statt hoher Karten.
   5. Schwarze Meldung (Toast): mit Abstand über der Reiterleiste (aus der echten Leisten-Höhe), bleibt nur stehen,
      solange der Finger auf ihr selbst liegt, und geht weg, sobald Rita ins Bild tippt.
   Geladen nach main.js (wickelt render und zuhauseEinstiege), vor aufgabenuhr.js.
   ============================================================ */

/* ---------- 1. Zurück-Geste ---------- */
let NAV_POP_IGNORE = 0, NAV_SYNC_T = 0;
function navHistTab() { const s = history.state; return (s && typeof s.tab === "string" && !s.sheet && !s.er && !s.rg) ? s.tab : "heute"; }
function navRuht() {
  if (document.getElementById("rundgang")) return false;
  try { if (IGNORE_POP > 0 || HIST_GEPLANT || ER_HIST || HIST_TIEFE > 0 || SHEETS.length) return false; } catch (e) { return false; }
  const s = history.state; if (s && (s.sheet || s.er || s.rg)) return false;
  return true;
}
function navSync(versuch) {
  clearTimeout(NAV_SYNC_T); NAV_SYNC_T = 0;
  if (NAV_POP_IGNORE > 0) { NAV_SYNC_T = setTimeout(() => navSync(0), 120); return; }
  if (!navRuht()) { if ((versuch || 0) < 60) NAV_SYNC_T = setTimeout(() => navSync((versuch || 0) + 1), 160); return; }
  const hat = navHistTab();
  if (TAB === hat) return;
  try {
    if (TAB === "heute") { NAV_POP_IGNORE++; history.back(); setTimeout(() => { if (NAV_POP_IGNORE > 0 && navHistTab() === "heute") NAV_POP_IGNORE = 0; }, 900); }
    else if (hat === "heute") history.pushState({ tab: TAB, sheet: 0 }, "");
    else history.replaceState({ tab: TAB, sheet: 0 }, "");
  } catch (e) { }
}
addEventListener("popstate", () => {
  if (NAV_POP_IGNORE > 0) { NAV_POP_IGNORE--; return; }
  if (document.getElementById("rundgang")) return;
  const s = history.state; if (s && (s.sheet || s.er || s.rg)) return; // Blatt- und Besuchseinträge regelt core.js
  const soll = navHistTab();
  if (soll === TAB || !["heute", "ideen", "lichtung"].includes(soll)) return;
  // Nur ein echtes Zurück vom Reiter-Eintrag auf den Grund-Eintrag schaltet um. Landet eine eigene Bewegung von core.js
  // (Blätter schließen, kurz zuvor gestartet) auf einem veralteten Reiter-Eintrag, wird der Eintrag an TAB angepasst.
  let eigen = false; try { eigen = performance.now() - HIST_LAEUFT < 700; } catch (e) { }
  if (soll !== "heute" || eigen) { navSync(0); return; }
  // ohne neuen Verlaufseintrag umschalten (wie wechsleTab, nur ohne Haptik-Doppel)
  TAB = soll; try { alleSheetsZu(); } catch (e) { }
  $$(".toast").forEach(t => t.remove()); try { $$(".ereignis:not(.weg)").forEach(ereignisWeg); } catch (e) { }
  render(); scrollTo(0, 0);
});
/* Neustart auf einem Reiter-Eintrag (z. B. nach einem Update): die App beginnt auf „Heute“, der Eintrag zählt nicht mehr */
try { if (history.state && history.state.tab && !history.state.sheet) history.replaceState(null, ""); } catch (e) { }
(function () {
  const alt = render;
  render = function () { const r = alt.apply(this, arguments); try { navSync(0); } catch (e) { } return r; };
})();

/* ---------- 3. Ideen: Sprungzeile ---------- */
const NAV_SPRUNG = [["drinnen", "Drinnen", ".c-raster-drinnen"], ["draussen", "Draußen", ".c-raster-draussen"], ["angebote", "Angebote", "#main [data-ziel=angebote], #main [data-act=angebote]"]];
(function () {
  if (typeof viewIdeen !== "function") return;
  const alt = viewIdeen;
  viewIdeen = function () {
    const html = alt.apply(this, arguments);
    try {
      const zeile = `<nav class="nav-sprung" aria-label="Springen zu">${NAV_SPRUNG.map(([id, name], i) => `${i ? `<span class="nav-sprung-punkt" aria-hidden="true">·</span>` : ""}<button class="nav-sprung-k" data-act="nav-sprung" data-v="${id}">${name}</button>`).join("")}</nav>`;
      const i = html.indexOf("</div>", html.indexOf(`class="datum"`)); // Ende der Kopfzeile (gruss)
      const j = i >= 0 ? html.indexOf("</div>", i + 6) : -1;
      return j >= 0 ? html.slice(0, j + 6) + zeile + html.slice(j + 6) : zeile + html;
    } catch (e) { return html; }
  };
})();
function navSpringen(id) {
  const e = NAV_SPRUNG.find(x => x[0] === id); if (!e) return;
  let el = $(e[2]); if (!el && id === "angebote") el = $(".c-raster-draussen");
  if (!el) return;
  const ziel = id === "angebote" ? (el.closest(".c-ang-karte, .kachel, button") || el) : (el.querySelector("h2") || el);
  const y = ziel.getBoundingClientRect().top + scrollY - 14;
  scrollTo({ top: Math.max(0, y), behavior: REDUCED() ? "auto" : "smooth" });
  haptik("auswahl");
  if (!REDUCED()) { ziel.classList.remove("nav-ziel"); void ziel.offsetWidth; ziel.classList.add("nav-ziel"); setTimeout(() => ziel.classList.remove("nav-ziel"), 1400); }
}

/* ---------- 4. Zuhause: Ladenzeile als Reihe kleiner Ladenfronten ---------- */
function navLadenfront(o) {
  return `<button class="nav-laden ${o.k2}" ${o.act} style="--k:${o.k}" aria-label="${esc(o.titel)}: ${esc(o.unter)}">${o.neu ? `<span class="ks-marke nav-laden-marke">Neu</span>` : ""}<span class="nav-laden-bild" aria-hidden="true">${o.bild}</span><span class="nav-laden-name">${esc(o.titel)}</span></button>`;
}
function navLadenReihe() {
  const L = [{ act: `data-act="laden"`, k: "#B5532F", k2: "ort-kram", bild: LADEN_FRONT, titel: "Kramladen", unter: "Bild, Spiele, Lesen, Rezepte, Post aus Halle" }];
  if (typeof SALON_LAEDEN !== "undefined" && typeof SALON_TEILE !== "undefined") {
    const s = SALON_LAEDEN.salon; L.push({ act: `data-act="sa-auf" data-v="salon"`, k: s.markise, k2: "ort-salon", bild: s.front(), titel: s.name, unter: s.unter, neu: SALON_TEILE.some(x => x.ab && x.ab === skMonat() && !skinHat(x.id)) });
  }
  return `<div class="nav-laeden">${L.map(navLadenfront).join("")}</div>`;
}
(function () {
  if (typeof zuhauseEinstiege !== "function") return;
  const alt = zuhauseEinstiege;
  zuhauseEinstiege = function () {
    const html = alt.apply(this, arguments);
    try {
      const a = html.indexOf(`<section class="abschnitt zuhause-ecke ladenzeile">`); if (a < 0) return html;
      const b = html.indexOf(`<div class="ort-liste">`, a), c = html.indexOf(`<p class="ks-naechst`, a); if (b < 0 || c < 0) return html;
      return html.slice(0, b) + navLadenReihe() + html.slice(c);
    } catch (e) { return html; }
  };
})();

/* ---------- 5. Toast: Abstand zur Leiste, nicht hängen bleiben ---------- */
function navToastPlatz() {
  const n = document.querySelector("nav.tabs"); if (!n) return;
  const r = n.getBoundingClientRect(); if (!r.height) return;
  const z = n.querySelector(".fb-tabzeiger"), oben = Math.min(r.top, z ? z.getBoundingClientRect().top : r.top);
  document.documentElement.style.setProperty("--toast-unten", Math.max(76, Math.round(innerHeight - oben + 12)) + "px");
}
(function () {
  const alt = hebeToast;
  hebeToast = function () { try { navToastPlatz(); } catch (e) { } return alt.apply(this, arguments); };
})();
addEventListener("resize", () => { try { navToastPlatz(); } catch (e) { } }, { passive: true });
/* „Finger liegt drauf“ zählt nur auf der Meldung selbst (vorher: irgendwo – z. B. die Lupe im Bild hielt sie ewig fest) */
addEventListener("touchstart", ev => { if (!(ev.target && ev.target.closest && ev.target.closest(".toast"))) setTimeout(() => { beruehrt = false; }, 0); }, { passive: true, capture: true });
/* Tipp ins Bild: die Meldung räumt das Feld */
addEventListener("pointerdown", ev => {
  if (!(ev.target && ev.target.closest && ev.target.closest(".buehne"))) return;
  $$(".toast:not(.weg)").forEach(t => { t.classList.add("weg"); setTimeout(() => t.remove(), 250); });
}, { passive: true, capture: true });

/* ---------- Aktionen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "nav-sprung") { navSpringen(d.v); return; }
    return alt(a, d, el, ev);
  };
})();
