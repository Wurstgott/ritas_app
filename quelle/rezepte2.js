/* ============================================================
   Besondere Rezepte im Kramladen (Runde 2, 27.12.) – Daten in data-rezepte2.js.
   - Eigener Reiter „Besondere Rezepte“ im Kramladen (LADEN_TEILE/LADEN_ABT aus skins.js), drei Hefte à 150 Taler.
   - Waren-Blatt zeigt vor dem Kauf, was drinsteht; nach dem Kauf „Rezepte ansehen“ (Heft-Blatt) – auch unter „Gekauft im Kramladen“.
   - Im Essensplan blendet essen.js die Gerichte (premium: true, ware: Heft) erst nach dem Kauf ein.
   - Heft-Blatt: je Rezept Herkunft, Portionen, Zeit, kcal, Marke, Zutaten mit Mengen, „So geht’s“, Tipp.
   Geladen nach laden3.js (braucht skins.js, views.js), vor main.js.
   ============================================================ */
const RZ_HEFT = id => (D.rezeptHefte || []).find(h => h.id === id);
const RZ_GERICHT = id => (D.gerichte || []).find(g => g.id === id);
/* Waren-Bilder (48er Raster, Kurzschrift wie WARE_QUELLE in core.js) */
const RZ_BILD = {
  "rz-heft-mark": `<path class="H" d="M10 7h29a3 3 0 0 1 3 3v33a2 2 0 0 1-2 2H10Z"/><rect class="G" x="7" y="4" width="32" height="39" rx="2.4"/><path class="-c" stroke-width="1.4" d="M11 5v37" opacity=".5"/>
    <path class="c" d="M14 22c4-5 12-6 17-2l5-4v12l-5-4c-5 4-13 3-17-2Z"/><circle class="k" cx="17.4" cy="21.4" r="1.1"/><path class="-G" stroke-width="1.3" d="M21 19.6c1.2 1.4 1.2 3.4 0 4.8M25 19c1.2 1.8 1.2 4.2 0 6"/><path class="c" d="M22 17l4-4 2 4Z"/>
    <rect class="c" x="15" y="31" width="20" height="3" rx="1.5"/><rect class="c" x="18" y="36" width="14" height="2" rx="1" opacity=".75"/>`,
  "rz-heft-schweden": `<path class="H" d="M10 7h29a3 3 0 0 1 3 3v33a2 2 0 0 1-2 2H10Z"/><rect class="B" x="7" y="4" width="32" height="39" rx="2.4"/><path class="y" d="M16 4h5v39h-5zM7 17h32v5H7z"/>
    <path class="w" d="M22 28h15c0 5.4-3.4 8.6-7.5 8.6S22 33.4 22 28Z"/><rect class="w" x="20.6" y="26.6" width="17.8" height="2" rx="1"/><path class="-w" stroke-width="1.4" d="M27 25c-1.2-1.4 1.2-2.4 0-4.4M31.6 25c-1.2-1.4 1.2-2.4 0-4.4"/><path class="Y" d="M26 31h7l-.6 1.6h-5.8Z"/>`,
  "rz-heft-jahr": `<path class="H" d="M10 7h29a3 3 0 0 1 3 3v33a2 2 0 0 1-2 2H10Z"/><rect class="c" x="7" y="4" width="32" height="39" rx="2.4"/><rect class="-e" stroke-width="1.2" x="7" y="4" width="32" height="39" rx="2.4"/>
    <path class="g" d="M13 19c0-5.4 4.4-8.6 9.6-8.6 0 5.4-4.4 8.6-9.6 8.6Z"/><path class="-G" stroke-width="1.2" d="M13.6 18.4l6.4-5.4"/>
    <rect class="r" x="27.4" y="10" width="3.2" height="11" rx="1.6" transform="rotate(14 29 15.5)"/><path class="g" d="M26.4 10.6c2-3.4 6.6-3.4 7.8 0-2.4 1.4-5.6 1.4-7.8 0Z"/>
    <ellipse class="Y" cx="17.6" cy="32" rx="6.4" ry="5.4"/><path class="-H" stroke-width="1" d="M17.6 27v10M13.6 28c-1.2 2.8-1.2 6 0 8M21.6 28c1.2 2.8 1.2 6 0 8"/><path class="G" d="M16.8 26.8c0-2 1-3.2 2.2-3.2v3.2Z"/>
    <ellipse class="w" cx="30.4" cy="32" rx="4.4" ry="5.4"/><ellipse class="-e" stroke-width="1" cx="30.4" cy="32" rx="4.4" ry="5.4"/>`
};
if (typeof WARE_ICF === "object" && typeof _icfKlassen === "function") for (const k in RZ_BILD) WARE_ICF[k] = _icfKlassen(RZ_BILD[k]);

/* Eigener Reiter im Kramladen, vor „Für Hühnchen“ */
if (typeof LADEN_ABT === "object") LADEN_ABT["Besondere Rezepte"] = { id: "rezepte", name: "Besondere Rezepte", icon: "topf" };
if (typeof LADEN_TEILE === "object" && !LADEN_TEILE.some(t => t.id === "rezepte")) {
  const i = LADEN_TEILE.findIndex(t => t.id === "fuerhuhn");
  LADEN_TEILE.splice(i < 0 ? LADEN_TEILE.length : i, 0, { id: "rezepte", name: "Besondere Rezepte", icon: "topf", abt: ["rezepte"] });
}
if (typeof WARE_TRENN === "object") { WARE_TRENN.Festtafel = "Fest\u00adtafel"; WARE_TRENN.Schwedische = "Schwe\u00addische"; }
/* Ein Satz unter dem Regalschild */
(function () {
  if (typeof kramladenInhalt !== "function") return;
  const alt = kramladenInhalt;
  kramladenInhalt = function () {
    const h = alt();
    return h.replace(/(<section class="laden-abt" id="abt-rezepte"><h3 class="abt-schild">[\s\S]*?<\/h3>)/, `$1<p class="klein rz-regal-satz">Sonntags- und Festtagsgerichte, leicht gekocht. Nach dem Kauf liest du sie im Heft und findest sie im Essensplan.</p>`);
  };
})();

/* ---------- Waren-Blatt: was drinsteht; nach dem Kauf öffnen ---------- */
(function () {
  if (typeof wareSheet !== "function") return;
  const alt = wareSheet;
  wareSheet = function (id) {
    alt(id);
    const H = RZ_HEFT(id); if (!H) return;
    const sh = aktuellesSheet(), ziel = sh && sh.querySelector(".sheet-inhalt"); if (!ziel) return;
    const li = H.gerichte.map(RZ_GERICHT).filter(Boolean).map(g => `<li><b>${esc(g.name)}</b><br><span class="klein">${esc(rzMeta(g))}</span></li>`).join("");
    ziel.insertAdjacentHTML("beforeend", `<div class="rz-inhalt"><p class="rz-inhalt-titel">Im Heft</p><ul class="rz-inhalt-liste">${li}</ul></div>`);
  };
})();
(function () {
  if (typeof ladenOeffnen !== "function") return;
  const alt = ladenOeffnen;
  ladenOeffnen = function (id) { return RZ_HEFT(id) ? ` <button class="knopf klein leise" data-act="rz-heft" data-id="${id}">Rezepte ansehen</button>` : alt(id); };
})();
/* „Gekauft im Kramladen“ (Sammlung/Zuhause) */
(function () {
  if (typeof gekaufteInhalteZeilen !== "function") return;
  const alt = gekaufteInhalteZeilen;
  gekaufteInhalteZeilen = function () {
    const G = S.gekauft || {};
    return alt() + (D.rezeptHefte || []).filter(h => G[h.id]).map(h => zeileBtn("topf", `Rezepte: ${h.kurz}`, "", `data-act="rz-heft" data-id="${h.id}"`, "k-schaffen")).join("");
  };
})();

/* ---------- Heft-Blatt ---------- */
function rzMarke(g) { return g.mark === "gut" ? "leicht, passt gut zu Leber und Cholesterin" : g.mark === "selten" ? "lieber ab und zu" : ""; }
function rzMeta(g) {
  const z = [`für ${g.fuer === 1 ? "1 Portion" : g.fuer + " Portionen"}`, `${g.min} Min.${g.dauer ? `, dann ${g.dauer} Min. ${g.dauerWo || "von allein"}` : ""}`, `etwa ${g.kcal} kcal pro Portion`];
  const m = rzMarke(g); if (m) z.push(m);
  return z.join(" · ");
}
function rzHeftHTML(H) {
  const G = H.gerichte.map(RZ_GERICHT).filter(Boolean);
  let h = `<p class="klein rz-heft-satz">${esc(H.text.replace(/ Nach dem Kauf.*$/, ""))}</p>`;
  h += `<p class="klein rz-heft-plan">${ic("topf")} Alle drei stehen jetzt auch im Essensplan zur Auswahl.</p>`;
  for (const g of G) {
    h += `<article class="bogen rz-rezept" id="rz-${g.id}"><h3 class="rz-titel">${esc(g.name)}</h3>
      ${g.herkunft ? `<p class="rz-herkunft">${esc(g.herkunft)}</p>` : ""}
      <p class="klein rz-meta">${esc(rzMeta(g))}</p>
      <p class="rz-zw">Zutaten</p><ul class="rz-zutaten">${(g.zm || g.z || []).map(z => `<li>${esc(z)}</li>`).join("")}</ul>
      <p class="rz-zw">So geht’s</p><ol class="rz-so">${(g.so || []).map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      ${g.tipp ? `<p class="klein rz-tipp"><b>Tipp:</b> ${esc(g.tipp)}</p>` : ""}</article>`;
  }
  h += `<p class="klein rz-sicher">${ic("info")} Fisch, Fleisch und Eier immer ganz durchgaren, Tiefgekühltes mitkochen.</p>`;
  return h;
}
function rzHeftSheet(id) {
  const H = RZ_HEFT(id); if (!H) return;
  if (!(S.gekauft || {})[id]) { if (typeof wareSheet === "function") wareSheet(id); return; }
  const fuss = typeof esSheet === "function" ? `<button class="knopf zweit voll" data-act="rz-plan">${ic("topf")} Zum Essensplan</button>` : "";
  sheet({ titel: H.kurz, id: "rz-heft", inhalt: rzHeftHTML(H), fuss });
}
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "rz-heft") { const offen = aktuellesSheet(); if (offen && offen.dataset.id === "ware") { sheetZu(); setTimeout(() => rzHeftSheet(d.id), 240); } else rzHeftSheet(d.id); return; }
    if (a === "rz-plan") { alleSheetsZu(); setTimeout(() => { try { esSheet(); } catch (e) { } }, 260); return; }
    return alt(a, d, el, ev);
  };
})();
