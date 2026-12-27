/* ============================================================
   Wimmelbild-Logik „Dein Zuhause“ (29.11.): Was passiert, wenn man ins große Bild tippt?
   Eine Regel für alles, was man sieht:
   ORTE   (Häuser, Balkon-Lichter, Kellerfenster, Leseeiche, Quelle, Wiese, Weg, Hochsitz, Horizont, Glühwürmchen)
          → die getippte Fläche leuchtet kurz auf (0,45 s, „ruhig“: steht still), dann öffnet GENAU ihr Blatt.
   WESEN  (Rita mit Besuch, Hühnchen, Gäste aus zauber2.js) → eine kleine Sprechblase vor Ort, nie ein Blatt.
   FUNKELN (Spielereien des Tages, scene.js) → kleine Szene mit Sprechblase vor Ort (wie bisher).
   KLEINIGKEITEN (27.12.: nur noch die neuen aus zauber3.js; die alten aus zauber2.js/ENTDECKEN sind sichtbar, aber still) → Funkeln + „Gefunden“. Liegt eins in einem Ort, zählt nur ein Tipp
          genau darauf (Fingerkuppe, 44 px); daneben gewinnt der Ort, den man sieht.
   Finger halten oder ziehen → Lupe (scene.js, unverändert). Leere Fläche → nichts.
   Treffer: jede Fläche mindestens 44 × 44 px; liegen zwei übereinander, entscheidet eine feste Rangfolge (WB_PRIO),
   nicht mehr die kleinere Fläche (vorher lagen z. B. die Glühwürmchen über der ganzen Wiese und dem Fuß der Eiche).
   Hilfe: Knopf „Was kann ich antippen?“ unter dem Bild beschriftet einmal alle Orte und Wesen, dazu die neuen Fundstücke
   (gefundene mit Namen, versteckte als „?“), nie die alten. Darunter der Zähler „Neu im Bild: x von y gefunden“.
   Geladen nach zauber2.js/fitness.js (umwickelt bildRegion, ortSheet, z2StelleBei, aktion, bildListeSheet), vor main.js.
   ============================================================ */
// Rangfolge bei Überlappung: das kleine, feste Ziel vor dem großen (Kellerfenster vor Rita, Hühnchen vor Rita, Weg vor dem Rand der Quelle …)
const WB_PRIO = { keller: 93, huehnchen: 92, figuren: 91, hochsitz: 70, horizont: 70, tanz: 60, weg: 52, quelle: 50, eiche: 45, fenster: 30, mutWald: 25, wiese: 20, mut: 10 };
const WB_WESEN = ["figuren", "huehnchen"];
const WB_MIN = 48; // Bildschirm-Pixel (44 + etwas Luft)
const WB = { sperre: 0, hilfeT: 0 };

/* Trefferfläche einer Region (Szenen-Koordinaten), mindestens 44 × 44 px auf dem Bildschirm */
function wbRect(g) {
  const m = WB_MIN / (SZ.sk || 1), w = Math.max(g.w, m), h = Math.max(g.h, m);
  const R = { x: g.x + g.w / 2 - w / 2, y: g.y + g.h / 2 - h / 2, w, h };
  if (g.ort === "mut" && g.x < 100) R.h = g.h + 60; // Glühwürmchen am Waldsaum links: bis in den Wiesenrand, damit die Fläche 44 px hoch wird
  if (g.ort === "keller") { // Kellerfenster über dem Tanzboden: Fläche endet an dessen Oberkante und reicht dafür etwas an der Wand hoch
    const t = (SZ.regionen || []).find(q => q.ort === "tanz" && q.y > g.y && q.y < g.y + g.h && q.x < g.x + g.w && q.x + q.w > g.x);
    if (t) { R.y = Math.min(g.y, t.y - m * .96); R.h = t.y - R.y; } }
  // Tanzboden vorn (ab Stufe 6) liegt eingeklemmt zwischen Kellerfenster und Weg: bleibt so groß, wie er gemalt ist
  // (sein Blatt erreicht man immer auch über die Balkon-Lichter „Musik im Haus“)
  if (g.ort === "tanz" && (SZ.regionen || []).some(q => q.ort === "keller" && q.y < g.y && q.y + q.h > g.y)) return { x: g.x, y: g.y, w: g.w, h: g.h };
  return R;
}
function wbPrio(g) { return g.ort === "mut" && g.x < 100 ? WB_PRIO.mutWald : WB_PRIO[g.ort] != null ? WB_PRIO[g.ort] : 50; }
function wbRegionBei(x, y) {
  const R = SZ.regionen || [], innen = r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const wahl = L => { let best = null, bp = -1, ba = 0; for (const g of L) { const p = wbPrio(g), a = g.w * g.h; if (p > bp || (p === bp && a < ba)) { best = g; bp = p; ba = a; } } return best; };
  // 1. Wer genau auf ein kleines Ziel tippt (Rita, Hühnchen, Kellerfenster, Tanzboden, Hochsitz, Horizont – so groß, wie es gemalt ist), bekommt es
  const klein = wahl(R.filter(g => wbPrio(g) >= 60 && innen(g.ort === "keller" ? wbRect(g) : g))); if (klein) return klein; // Keller: seine Region reicht absichtlich in den Vorgarten
  // 2. Sonst die 44-px-Flächen nach Rangfolge; stehen zwei Wesen dicht beieinander, gewinnt das nähere
  const L = R.filter(g => innen(wbRect(g))), best = wahl(L);
  if (best && wbIstWesen(best)) { const W = L.filter(wbIstWesen); if (W.length > 1) { const ab = g => Math.hypot(Math.max(g.x - x, 0, x - g.x - g.w), Math.max(g.y - y, 0, y - g.y - g.h)); return W.sort((a, b) => ab(a) - ab(b))[0]; } }
  return best;
}
bildRegion = function (canvas, cx, cy) {
  if (!SZ.sk) return null;
  const r = canvas.getBoundingClientRect();
  return wbRegionBei((cx - r.left - SZ.ox) / SZ.sk, (cy - r.top - SZ.oy) / SZ.sk);
};
function wbIstWesen(g) { return !!g && WB_WESEN.includes(g.ort); }
function wbName(g) {
  if (!g) return "";
  if (g.ort === "figuren") return "Du";
  if (g.ort === "huehnchen") return "Hühnchen";
  if (g.ort === "keller") return "Fitnessraum";
  if (g.ort === "hochsitz") return "Der Hochsitz";
  if (g.ort === "horizont") return (g.a && g.a.titel) || "Der Horizont";
  return (D.orte[g.ort] || {}).name || "";
}

/* Fundstücke: in einem Ort nur ein Tipp genau aufs Ding (Radius 22 px = 44 px Kreis), sonst wie bisher.
   Auf Wesen und am Kellerfenster gibt es nie ein Fundstück. */
if (typeof z2StelleBei === "function") (function () {
  const alt = z2StelleBei;
  z2StelleBei = function (x, y) {
    const s = alt(x, y); if (!s) return null;
    const g = wbRegionBei(x, y); if (!g) return s;
    if (wbIstWesen(g) || (SZ.regionen || []).some(q => q.ort === "keller" && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h)) return null;
    return Math.hypot(x - s.x, y - s.y) * SZ.sk <= Math.min(22, Z2_TREFFER_PX()) ? s : null;
  };
})();

/* ---------- Bestätigung: die getippte Fläche leuchtet kurz auf ---------- */
function wbBuehne() { const b = document.getElementById("buehne-gross"), c = b && b.querySelector("#bild-gross"); return b && c ? { b, c } : null; }
function wbPx(g) { // Region in Bildschirm-Pixeln (relativ zur Bühne), auf das Bild beschnitten
  const B = wbBuehne(); if (!B) return null; const W = B.c.clientWidth, H = B.c.clientHeight, r = wbRect(g);
  const x0 = clamp(SZ.ox + r.x * SZ.sk, 3, W - 3), y0 = clamp(SZ.oy + r.y * SZ.sk, 3, H - 3), x1 = clamp(SZ.ox + (r.x + r.w) * SZ.sk, 3, W - 3), y1 = clamp(SZ.oy + (r.y + r.h) * SZ.sk, 3, H - 3);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
function wbLeuchten(g) {
  const B = wbBuehne(), p = wbPx(g); if (!B || !p || p.w < 4 || p.h < 4) return;
  B.b.querySelectorAll(".wb-leuchten").forEach(e => e.remove());
  const el = document.createElement("div"); el.className = "wb-leuchten" + (REDUCED() ? " still" : ""); el.setAttribute("aria-hidden", "true");
  el.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px`;
  B.b.appendChild(el); setTimeout(() => el.remove(), 600);
}
/* ---------- Wesen: kleine Sprechblase vor Ort ---------- */
function wbWesen(g) {
  if (typeof z2Blase !== "function") return;
  haptik("auswahl");
  if (g.ort === "huehnchen") {
    const h = ENTDECKEN.find(e => e.id === "huhn"), n = LICHT.nacht > .3, t = h ? (typeof h.text === "function" ? h.text(n) : h.text) : "Gack.";
    const P = SZ.anker.huhn || [g.x + g.w / 2, g.y];
    z2Blase(P, `<span class="wer">Hühnchen</span>${esc(t)}<span class="wb-unter">Es steht immer dort, wo du zuletzt etwas gemacht hast.</span>`, "Hühnchen: " + t, P[1] < 300);
    return;
  }
  const namen = (g.besuch || []).map(w => (S.menschen.find(m => m.id === w) || { name: "" }).name).filter(Boolean);
  const t = `Das bist du${namen.length ? `, und daneben ${namen.join(" und ")}` : ""}.`;
  z2Blase([g.x + g.w / 2, g.y + 4], `${esc(t)}<span class="wb-unter">Wer mit dir Zeit verbracht hat, steht ein paar Tage mit im Bild.</span>`, t, g.y < 300);
}
(function () {
  const alt = ortSheet;
  ortSheet = function (reg) {
    if (!reg) return;
    const imBild = !!wbBuehne() && (SZ.regionen || []).includes(reg);
    if (imBild) wbHilfeWeg();
    if (wbIstWesen(reg) && imBild) { wbWesen(reg); return; }
    if (!imBild) return alt(reg);
    const jetztMs = Date.now(); if (jetztMs < WB.sperre) return; // Doppeltipp öffnet nicht zwei Blätter
    wbLeuchten(reg);
    if (REDUCED()) return alt(reg);
    WB.sperre = jetztMs + 400;
    setTimeout(() => { if (!SHEETS.length) alt(reg); }, 170);
  };
})();

/* ---------- Hilfe „Was kann ich antippen?“: Orte und Wesen beschriften (nie die Fundstücke) ---------- */
function wbTippPunkt(g) { // Punkt (Szenen-Koordinaten) nahe der Mitte, an dem ein Tipp wirklich dieses Ziel trifft
  const r = wbRect(g), B = wbBuehne(); if (!B) return null; const W = B.c.clientWidth, H = B.c.clientHeight;
  const FXs = typeof spieleAktiv === "function" ? spieleAktiv().map(s => s.anker && s.anker()).filter(Boolean) : [];
  const zx = r.x + r.w / 2, zy = r.y + r.h * (wbIstWesen(g) ? .35 : .5);
  let best = null, bd = 1e9;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
    const x = r.x + r.w * (.05 + .09 * i), y = r.y + r.h * (.05 + .09 * j), sx = SZ.ox + x * SZ.sk, sy = SZ.oy + y * SZ.sk;
    if (sx < 30 || sx > W - 30 || sy < 14 || sy > H - 14) continue;
    if (wbRegionBei(x, y) !== g) continue;
    if (FXs.some(a => Math.hypot(a[0] - x, a[1] - y) * SZ.sk < FUNKEL_TREFFER() + 4)) continue;
    if (typeof z2GastBei === "function" && z2GastBei(x, y)) continue;
    if (typeof z2StelleBei === "function" && z2StelleBei(x, y)) continue;
    if (typeof z3DingBei === "function" && z3DingBei(x, y)) continue; // neue Fundstücke (zauber3.js) behalten ihren Fleck
    const d = Math.hypot(x - zx, y - zy); if (d < bd) { bd = d; best = [x, y]; }
  }
  return best;
}
function wbZiele() {
  const out = [], schon = new Set();
  // Ein Schild je Ort (Horizont: je Ausflug); bei doppelten Flächen (Tanzboden) die größere
  const regs = (SZ.regionen || []).slice().sort((a, b) => b.w * b.h - a.w * a.h);
  for (const g of regs) {
    const key = g.ort === "horizont" ? "h:" + (g.a && g.a.ziel) : g.ort; if (schon.has(key)) continue;
    const name = wbName(g), p = name && wbTippPunkt(g); if (!p) continue;
    schon.add(key); out.push({ g, name, p, wesen: wbIstWesen(g) });
  }
  if (SZ.z2Gast) { const G = Z2_GAESTE.find(x => x.id === SZ.z2Gast.id); if (G) out.push({ name: G.name, p: SZ.z2Gast.mitte, wesen: true }); }
  // Neue Fundstücke (zauber3.js): gefundene mit Namen, noch versteckte als „?“ – die alten Fundstücke nie
  if (typeof z3Heute === "function") for (const d of z3Heute()) { if (typeof z3DingBei === "function" && z3DingBei(d.x, d.y) !== d) continue;
    out.push({ name: z3Gefunden(d.id) ? d.name : "?", p: [d.x, d.y], ding: true, frage: !z3Gefunden(d.id), z3: d }); }
  return out;
}
function wbHilfeWeg() { clearTimeout(WB.hilfeT); document.querySelectorAll(".wb-hilfe").forEach(e => { e.classList.add("weg"); setTimeout(() => e.remove(), REDUCED() ? 0 : 300); }); }
function wbHilfe() {
  const B = wbBuehne(); if (!B || !SZ.sk) return;
  wbHilfeWeg(); B.b.querySelectorAll(".wb-hilfe").forEach(e => e.remove());
  const W = B.c.clientWidth, H = B.c.clientHeight, ziele = wbZiele();
  const lage = document.createElement("div"); lage.className = "wb-hilfe" + (REDUCED() ? " still" : ""); lage.setAttribute("aria-hidden", "true");
  B.b.appendChild(lage);
  // Punkte zuerst (sie liegen fest), dann die Schilder: je Schild der erste freie Platz – über, unter, links, rechts vom Punkt …
  const P = z => [SZ.ox + z.p[0] * SZ.sk, SZ.oy + z.p[1] * SZ.sk];
  const belegt = ziele.map(z => { const [px, py] = P(z); return { x: px - 8, y: py - 8, w: 16, h: 16 }; });
  for (const z of ziele) { if (z.frage) continue; const [px, py] = P(z), pk = document.createElement("span"); pk.className = "wb-punkt"; pk.style.left = px + "px"; pk.style.top = py + "px"; lage.appendChild(pk); }
  // Wesen zuerst (sie stehen eng beieinander), dann die Orte
  for (const z of ziele.slice().sort((a, b) => (b.frage ? 3 : b.wesen ? 2 : b.ding ? 1 : 0) - (a.frage ? 3 : a.wesen ? 2 : a.ding ? 1 : 0))) {
    const el = document.createElement("span"); el.className = "wb-schild" + (z.wesen ? " wesen" : "") + (z.ding ? " ding" : "") + (z.frage ? " frage" : ""); el.textContent = z.name; if (z.frage) el.setAttribute("aria-label", "Hier steckt etwas Neues"); el._ziel = z; lage.appendChild(el);
    const pw = el.offsetWidth, ph = el.offsetHeight, [px, py] = P(z);
    if (z.frage) { const x = clamp(px - pw / 2, 4, W - pw - 4), y = clamp(py - ph / 2, 4, H - ph - 4); belegt.push({ x, y, w: pw, h: ph }); el.style.left = x + "px"; el.style.top = y + "px"; continue; } // „?“ sitzt genau auf dem Ding
    const kand = [[px - pw / 2, py - ph - 9], [px - pw / 2, py + 9], [px - pw - 10, py - ph / 2], [px + 10, py - ph / 2]];
    for (let dy = -150; dy <= 150; dy += 5) for (let dx = -180; dx <= 180; dx += 8) kand.push([px - pw / 2 + dx, py - ph / 2 + dy]); // sonst: nächster freier Platz
    kand.forEach(k => { k[0] = clamp(k[0], 4, W - pw - 4); k[1] = clamp(k[1], 4, H - ph - 4); });
    const nah = ([x, y]) => Math.hypot(clamp(px, x, x + pw) - px, clamp(py, y, y + ph) - py); kand.splice(4, kand.length, ...kand.slice(4).sort((a, b) => nah(a) - nah(b)));
    const frei = ([x, y]) => !belegt.some(b => x < b.x + b.w + 2 && x + pw + 2 > b.x && y < b.y + b.h + 2 && y + ph + 2 > b.y);
    const [x, y] = kand.find(frei) || kand[0];
    belegt.push({ x, y, w: pw, h: ph }); el.style.left = x + "px"; el.style.top = y + "px";
    const qx = clamp(px, x, x + pw), qy = clamp(py, y, y + ph), d = Math.hypot(qx - px, qy - py);
    if (d > 16) { const li = document.createElement("span"); li.className = "wb-linie"; // weiter weg: dünne Linie vom Schild zum Punkt
      li.style.cssText = `left:${px}px;top:${py}px;width:${d}px;transform:rotate(${Math.atan2(qy - py, qx - px)}rad)`; lage.insertBefore(li, lage.firstChild); }
  }
  const fr = ziele.filter(z => z.frage).length, satz = ziele.filter(z => !z.frage).map(z => z.name).join(", ");
  if (typeof sag === "function") sag("Antippen kannst du: " + satz + "." + (fr ? ` Dazu ${fr === 1 ? "steckt ein neues Ding" : "stecken " + fr + " neue Dinge"} im Bild, mit Fragezeichen markiert.` : ""));
  WB.hilfeT = setTimeout(wbHilfeWeg, 6000);
}
// Ein Tipp irgendwohin (auch ins Bild) räumt die Schilder weg; Scrollen auch
document.addEventListener("pointerdown", ev => { if (!document.querySelector(".wb-hilfe") || (ev.target.closest && ev.target.closest("[data-act=wb-hilfe], .wb-schild"))) return; wbHilfeWeg(); }, true);
// Ein Schild antippen = den Ort (bzw. das Wesen) antippen
document.addEventListener("click", ev => {
  const s = ev.target && ev.target.closest ? ev.target.closest(".wb-schild") : null; if (!s || !s._ziel) return;
  ev.stopImmediatePropagation(); ev.preventDefault(); const z = s._ziel; wbHilfeWeg();
  if (z.z3 && typeof z3Tippen === "function") z3Tippen(z.z3); else if (z.g) ortSheet(z.g); else if (SZ.z2Gast && typeof z2GastSagen === "function") z2GastSagen(SZ.z2Gast);
}, true);
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a === "wb-hilfe") { const b = document.getElementById("buehne-gross"); if (b) { const r = b.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 80) b.scrollIntoView({ block: "center", behavior: REDUCED() ? "auto" : "smooth" }); } setTimeout(wbHilfe, 60); return; }
    return alt(a, d, el, ev);
  };
})();
/* Der Knopf unter dem Bild (neben „Das Bild in Worten“) */
function wbHilfeKnopf() { return `<button class="link-knopf" data-act="wb-hilfe">Was kann ich antippen?</button>${typeof z3ZaehlerHTML === "function" && S.onboard ? z3ZaehlerHTML() : ""}`; }

/* ---------- Das Bild in Worten: ein Satz zur Regel ---------- */
(function () {
  if (typeof bildListeSheet !== "function") return;
  const alt = bildListeSheet;
  bildListeSheet = function () {
    alt();
    const sh = typeof aktuellesSheet === "function" && aktuellesSheet(), ul = sh && sh.querySelector("ul"); if (!ul) return;
    const p = document.createElement("p"); p.className = "klein wb-regel";
    p.textContent = A("So geht das Bild: Tippst du auf einen Ort – Haus, Kellerfenster, Eiche, Wiese –, geht genau sein Blatt auf. Tippst du auf dich, Hühnchen oder Besuch, sagen sie kurz etwas. Wo’s funkelt, passiert was. Und ein paar neue kleine Dinge liegen im Bild – tipp genau drauf. Finger halten: Lupe.",
      "So geht das Bild: Tippen Sie auf einen Ort – Haus, Kellerfenster, Eiche, Wiese –, geht genau sein Blatt auf. Tippen Sie auf sich, Hühnchen oder Besuch, sagen sie kurz etwas. Wo’s funkelt, passiert was. Und ein paar neue kleine Dinge liegen im Bild – tippen Sie genau drauf. Finger halten: Lupe.");
    ul.insertAdjacentElement("afterend", p);
  };
})();
