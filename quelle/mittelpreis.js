/* ============================================================
   Mittlere Sparziele (Team MITTLERE SPARZIELE, 29.12.2026; Max: „mehr Optionen im Bereich 400–500 Taler“)
   Zehn neue Dinge zwischen 400 und 500 Talern – alle nur in der App, alle sichtbar, mit Hühnchen-Satz beim Kauf.
   1. Fürs Bild (Kramladen, Regal „Wald & Garten“, normale Kauf-Mechanik kaufen-ja/S.gekauft):
      Lichterkette über der Hecke 400 · Hochbeet mit Kräutern 420 · Blauregen am Haus 450 · Apfelspalier an der Hauswand 480.
      Gezeichnet über tbEbene("haus") (talerbild.js) bzw. ladenDinge (Hochbeet). Nicht antippbar, frei von Orten,
      Fundstücken, Gästen und den anderen Käufen (test/mittelpreis.py). Jahreszeiten: Spalier blüht im April/Mai,
      trägt Äpfel von August bis Oktober; Blauregen blüht im Mai; Hochbeet schläft im Winter unter Tannenzweigen;
      die Lichterkette leuchtet in der Dämmerung.
   2. Kleiderschrank (D_SKINS): Wanderjacke 400 · Wollmantel 450 · Samtkleid 480 (ganze Outfits).
   3. Salon Hahnenkamm: Festfrisur mit Perlennadeln 420.
   4. Paket aus Vimmerby 460 (Regal „Zum Lesen“): ein Sonderbrief von Karin (wie talerbild.js) und dazu
      das Blumentuch aus Vimmerby, das danach im Kleiderschrank hängt (Geschenk-Teil, nicht einzeln käuflich).
   Kein neuer Spielstand: alles steckt in S.gekauft bzw. S.skins.besitz. Geladen nach talerbild.js, vor main.js.
   ============================================================ */

/* ---------- 1. Fürs Bild ---------- */
const MP_WAREN = [
  { id: "mp-lichter", name: "Lichterkette über der Hecke", preis: 400, icon: "lampe",
    text: "Kleine warme Lampen über der Hecke vor dem Haus. Sobald es dämmert, gehen sie an, im Winter schon zum Kaffee. Wer bleibt da wohl auf dem Heimweg stehen?",
    kaufSatz: "Hühnchen wartet schon auf die Dämmerung.",
    satz: () => "Ich hab jede Lampe einmal angeguckt. Wenn es dunkel wird, gucken sie zurück." },
  { id: "mp-hochbeet", name: "Hochbeet mit Kräutern", preis: 420, icon: "blatt",
    text: "Ein Beet auf Hüfthöhe, gleich rechts neben der Quelle. Schnittlauch, Petersilie und Thymian, und bücken muss sich keiner. Im Winter schläft es unter Tannenzweigen. Was würdest du als Erstes ernten?",
    kaufSatz: "Hühnchen bewacht schon den Schnittlauch.",
    satz: () => mpWinter() ? "Das Beet schläft unter Tannenzweigen. Ich halt Wache, bis der Schnittlauch wieder rausguckt." : "Ich pass auf den Schnittlauch auf. Die Petersilie schafft das allein." },
  { id: "mp-blauregen", name: "Blauregen am Haus", preis: 450, icon: "blume",
    text: "Ein Blauregen rankt an der Hauswand hoch bis unter die Balkone. Im Mai hängen lange lila Trauben daran und duften nach Honig. Hörst du die Hummeln?",
    kaufSatz: "Hühnchen horcht schon nach Hummeln.",
    satz: () => mpMonat() === 5 ? "Er blüht! Die Hummeln sind lauter als ich." : mpWinter() ? "Er schläft. Im Mai wird er lila, hat er mir versprochen." : "Jetzt ist er grün. Im Mai wird er lila, hat er mir versprochen." },
  { id: "mp-spalier", name: "Apfelspalier an der Hauswand", preis: 480, icon: "blatt",
    text: "Ein Apfelbaum, flach an der Hauswand gezogen, wie in alten Gärten der Mark. Im Frühling blüht er weiß und rosa, im Spätsommer hängen rote Äpfel daran. Wann pflückst du den ersten?",
    kaufSatz: "Hühnchen hat schon nachgesehen, ob Äpfel dran sind.",
    satz: () => { const m = mpMonat(); return m === 4 || m === 5 ? "Er blüht! Ich riech dran, bis mir schwindelig wird." : m >= 8 && m <= 10 ? "Da hängen Äpfel! Ich guck sie nur an, pflücken darfst du." : m >= 6 && m <= 7 ? "Die Äpfel sind noch klein und grün. Ich hab ihnen Mut gemacht." : "Jetzt schläft er an der Wand. Im April weckt ihn die Sonne."; } }
];
const MP_MAP = Object.fromEntries(MP_WAREN.map(x => [x.id, x]));
const mpMonat = () => jetzt().getMonth() + 1;
const mpWinter = () => { try { return jahreszeit(jetzt()) === "winter"; } catch (e) { return false; } };
const mpHat = id => !!((S.gekauft || {})[id]);

/* Positionen im Bild (Szenen-Koordinaten 1000 × 920, wie scene.js / talerbild.js) */
const MP_POS = {
  lichter: { x0: 338, x1: 694, y: 609 },  // über der Vorgarten-Hecke, rechts vom Wintergarten (der endet bei 328)
  spalier: [520, 612],                     // Wandstück zwischen Treppenhausfenster und Erdgeschossfenster
  blauregen: [611, 612],                   // Wandstück zwischen den beiden rechten Erdgeschossfenstern
  hochbeet: [710, 838]                     // Wiese rechts neben der Quelle, über der Bank (Fest) und links von Baum 0
};
/* Umrisse (für Ring, Tests und blockiert) */
function mpUmriss(id) {
  if (id === "mp-lichter") return [MP_POS.lichter.x0 - 4, MP_POS.lichter.y - 4, MP_POS.lichter.x1 + 4, MP_POS.lichter.y + 10];
  if (id === "mp-spalier") { const [x, y] = MP_POS.spalier; return [x - 25, y - 64, x + 25, y - 8]; }
  if (id === "mp-blauregen") { const [x, y] = MP_POS.blauregen; return [x - 42, y - 70, x + 34, y - 8]; }
  if (id === "mp-hochbeet") { const [x, y] = MP_POS.hochbeet; return [x - 26, y - 26, x + 26, y + 3]; }
  return null;
}

(function () {
  if (typeof D === "undefined") return;
  D.laden = D.laden || [];
  for (const w of MP_WAREN) if (!D.laden.some(x => x.id === w.id)) D.laden.push({ id: w.id, gruppe: "Wald & Garten", name: w.name, preis: w.preis, text: w.text, icon: w.icon, kaufSatz: w.kaufSatz });
})();

/* Waren-Bilder (48er Raster, Farbklassen wie ICF) */
const MP_WARE_QUELLE = {
  "mp-lichter": `<path class="g" d="M4 34c2-5 6-6 8-4 2-4 7-4 9-1 2-3 7-3 9 0 2-3 7-3 9 1 2-2 5-1 6 4v8H4z"/><path class="-H" stroke-width="1.4" d="M4 16q7 8 14 0q7 8 14 0q7 8 14 0"/>${[[7, 19], [11, 21.4], [15, 19], [21, 19], [25, 21.4], [29, 19], [35, 19], [39, 21.4], [43, 19]].map(([x, y], i) => `<circle class="${i % 3 === 1 ? "r" : "y"}" cx="${x}" cy="${y + 2}" r="2.2"/>`).join("")}`,
  "mp-hochbeet": `<path class="h" d="M6 26h36v16H6z"/><path class="H" d="M6 26h36v3H6zM6 34h36v1.6H6zM8 42h3v4H8zM37 42h3v4h-3z"/><path class="g" d="M10 26c0-7 2-10 3-10s2 3 2 10zM18 26c0-9 2-12 3-12s2 3 2 12zM27 26c-1-6 1-9 3-9s3 4 2 9zM34 26c0-7 2-10 3-10s2 3 2 10z"/><circle class="l" cx="20.6" cy="13" r="2"/><circle class="l" cx="13" cy="15" r="1.6"/>`,
  "mp-blauregen": `<path class="-H" stroke-width="2.2" d="M24 44V22c0-6-6-8-12-8M24 22c0-6 6-8 14-8"/><path class="G" d="M8 12a3 2 0 1 0 6 0 3 2 0 1 0-6 0M30 12a3 2 0 1 0 6 0 3 2 0 1 0-6 0M20 16a3 2 0 1 0 6 0 3 2 0 1 0-6 0"/>${[[11, 16], [19, 19], [28, 16], [36, 16]].map(([x, y]) => `<path class="l" d="M${x - 3} ${y}h6l-1.4 5-1.6 6-1.6-6z"/>`).join("")}`,
  "mp-spalier": `<path class="-H" stroke-width="2.4" d="M24 44V8M10 34h28M10 24h28M10 14h28M10 34v-4M38 34v-4M10 24v-4M38 24v-4"/><path class="g" d="M14 12a3 2 0 1 0 6 0 3 2 0 1 0-6 0M28 22a3 2 0 1 0 6 0 3 2 0 1 0-6 0M14 32a3 2 0 1 0 6 0 3 2 0 1 0-6 0"/><circle class="r" cx="31" cy="15.4" r="3"/><circle class="r" cx="15" cy="26.4" r="3"/><circle class="r" cx="33" cy="36.4" r="3"/>`,
  "sv-paket": `<path class="h" d="M6 18h36v24H6z"/><path class="H" d="M6 18h36v4H6z"/><path class="c" d="M21 18h6v24h-6z"/><path class="-r" stroke-width="2" d="M24 18c-6-8-12-6-10-2s10 2 10 2c0 0 8 2 10-2s-4-6-10 2"/><path class="b" d="M30 28h8v8h-8z"/><path class="y" d="M33 28h2v8h-2zM30 31h8v2h-8z"/>`
};
for (const k in MP_WARE_QUELLE) { try { WARE_ICF[k] = _icfKlassen(MP_WARE_QUELLE[k]); } catch (e) { } }
if (typeof WARE_TRENN === "object") { WARE_TRENN.Lichterkette = "Lichter\u00adkette"; WARE_TRENN.Apfelspalier = "Apfel\u00adspalier"; WARE_TRENN.Blauregen = "Blau\u00adregen"; WARE_TRENN.Hauswand = "Haus\u00adwand"; WARE_TRENN.Hochbeet = "Hoch\u00adbeet"; WARE_TRENN.Vimmerby = "Vimmer\u00adby"; WARE_TRENN.Kräutern = "Kräu\u00adtern"; }

/* ---------- Zeichnen ---------- */
const mpP = bau => { const p = new Path2D(); bau(p); return p; };
function mpBlatt(p, x, y, r, rot) { ellipse(p, x, y, r, r * .55, rot); }

/* Lichterkette: Girlanden zwischen kleinen Haken über der Hecke; Birnchen warm, nachts mit Schein */
function mpLichter(ctx, o) {
  const { x0, x1, y } = MP_POS.lichter, nacht = o.nacht || 0, n = 8, w = (x1 - x0) / n, an = nacht > .25 || (o.gold || 0) > .5;
  ctx.save(); ctx.strokeStyle = "#3E3A34"; ctx.lineWidth = .9; ctx.beginPath();
  for (let i = 0; i < n; i++) { const a = x0 + i * w; ctx.moveTo(a, y); ctx.quadraticCurveTo(a + w / 2, y + 12, a + w, y); }
  ctx.stroke();
  const haken = new Path2D(); for (let i = 0; i <= n; i++) rr(haken, x0 + i * w - 1, y - 5, 2, 6, 1); papier(ctx, haken, "#5A4A3A", 0);
  const farben = ["#F6D27A", "#F2B65A", "#FBE7A8"];
  for (let i = 0; i < n; i++) for (let k = 1; k <= 4; k++) {
    const t = k / 5, a = x0 + i * w, bx = a + w * t, by = y + 12 * 2 * t * (1 - t) + 1.6;
    if (an) { ctx.fillStyle = `rgba(255,214,130,${.22 * Math.min(1, nacht + .2)})`; ctx.beginPath(); ctx.arc(bx, by, 6, 0, TAU); ctx.fill(); }
    ctx.fillStyle = an ? "#FFE9A8" : farben[(i + k) % 3]; ctx.beginPath(); ctx.ellipse(bx, by, 1.9, 2.4, 0, 0, TAU); ctx.fill();
    if (!an) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(bx - .9, by - 1.6, .8, 1.2); }
  }
  if (an) gluehen(ctx, (x0 + x1) / 2, y + 6, 120, nacht * .35);
  ctx.restore();
}
/* Apfelspalier: Stamm, drei waagerechte Astpaare an Drähten; Blüten (4–5), Blätter (5–10), Äpfel (8–10) */
function mpSpalier(ctx, o) {
  const [x, y] = MP_POS.spalier, m = o.d.getMonth() + 1, winter = o.saison === "winter" || o.schnee, blatt = m >= 5 && m <= 10 && !winter;
  const ebenen = [y - 14, y - 32, y - 50];
  ctx.save(); ctx.strokeStyle = "rgba(90,80,70,.45)"; ctx.lineWidth = .6; ctx.beginPath(); for (const e of ebenen) { ctx.moveTo(x - 24, e - 1); ctx.lineTo(x + 24, e - 1); } ctx.stroke(); ctx.restore();
  papier(ctx, mpP(p => { poly(p, [[x - 2.4, y + 2], [x - 1.6, y - 58], [x + 1.6, y - 58], [x + 2.4, y + 2]], null, .3);
    for (const e of ebenen) { poly(p, [[x, e - 1.6], [x - 23, e - 1.2], [x - 23.4, e + .4], [x, e + 1.2]], null, .2); poly(p, [[x, e - 1.6], [x + 23, e - 1.2], [x + 23.4, e + .4], [x, e + 1.2]], null, .2); } }), "#6B4A32", 1);
  if (blatt || (m === 4 && !winter)) {
    const gruen = o.saison === "herbst" && m >= 10 ? "#8E8A3E" : "#5E8F4E", b = new Path2D(), r = rnd("mpspalier");
    for (const e of ebenen) for (let i = -5; i <= 5; i++) { if (!i) continue; if (m === 4 && r() < .6) continue; mpBlatt(b, x + i * 4.2, e - 2.4 - (i % 2 ? 0 : 1.2), 2.4, (i < 0 ? -.5 : .5)); }
    papier(ctx, b, gruen, .6);
  }
  if ((m === 4 || m === 5) && !winter) { const r = rnd("mpblueten"); for (const e of ebenen) for (let i = -5; i <= 5; i++) { if (!i || r() < .25) continue; const bx = x + i * 4.2 + (r() - .5) * 2, by = e - 3.4 - r() * 2.4;
    ctx.fillStyle = r() < .4 ? "#F2C6D0" : "#FBF4EE"; ctx.beginPath(); ctx.arc(bx, by, 1.7, 0, TAU); ctx.fill(); ctx.fillStyle = "#F2D24A"; ctx.fillRect(bx - .4, by - .4, .8, .8); } }
  if (m >= 6 && m <= 10 && !winter) { const reif = m >= 8, r = rnd("mpaepfel"), g = reif ? 2.4 : 1.5;
    for (const e of ebenen) for (const i of [-4, -2, 1, 3, 5]) { if (r() < .2) continue; const ax = x + i * 4.2 + (r() - .5), ay = e + 2.6;
      ctx.fillStyle = reif ? (r() < .5 ? "#C8363A" : "#D9503A") : "#9DBA5A"; ctx.beginPath(); ctx.arc(ax, ay, g, 0, TAU); ctx.fill();
      if (reif) { ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(ax - g * .5, ay - g * .6, .8, .8); } } }
  if (winter && o.schnee) for (const e of ebenen) twSchneeKappe(ctx, [[x - 23, e - 1.4], [x + 23, e - 1.4], [x + 21, e - 3], [x - 21, e - 3]]);
}
/* Blauregen: knorriger Stamm hoch zur Gesimskante, dort nach beiden Seiten; Laub (5–10), Blütentrauben (Mai) */
function mpBlauregen(ctx, o) {
  const [x, y] = MP_POS.blauregen, m = o.d.getMonth() + 1, winter = o.saison === "winter" || o.schnee, oben = y - 64;
  ctx.save(); ctx.strokeStyle = "#6E5640"; ctx.lineCap = "round";
  ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.bezierCurveTo(x - 6, y - 18, x + 6, y - 36, x, oben); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 1, y - 6); ctx.bezierCurveTo(x + 7, y - 22, x - 5, y - 44, x + 2, oben + 2); ctx.stroke();
  ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x, oben); ctx.quadraticCurveTo(x - 20, oben - 4, x - 40, oben + 1); ctx.moveTo(x, oben); ctx.quadraticCurveTo(x + 16, oben - 3, x + 32, oben + 2); ctx.stroke();
  // dünne Triebe, die vom Gesims herabhängen und sich einrollen (auch im Winter sichtbar)
  ctx.lineWidth = .7; ctx.strokeStyle = "#7A6248"; ctx.beginPath();
  for (const [dx, l] of [[-34, 9], [-24, 13], [-13, 8], [-5, 11], [9, 10], [19, 13], [28, 8]]) { const sx = x + dx, sy = oben + 1; ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 3, sy + l * .6, sx + 1, sy + l); ctx.quadraticCurveTo(sx - 1.6, sy + l + 1.6, sx - 1.2, sy + l - 1); }
  ctx.stroke();
  ctx.restore();
  if (m >= 5 && m <= 10 && !winter) { const b = new Path2D(), r = rnd("mpregen");
    for (let i = 0; i < 26; i++) { const bx = x - 39 + i * 2.8 + (r() - .5) * 2, by = oben + (r() - .4) * 5; mpBlatt(b, bx, by, 3, r() * 2 - 1); }
    for (const [dx, l] of [[-34, 9], [-24, 13], [-13, 8], [-5, 11], [9, 10], [19, 13], [28, 8]]) { mpBlatt(b, x + dx + 2, oben + l * .5, 2.2, .8); mpBlatt(b, x + dx, oben + l * .9, 2, -.6); }
    for (let i = 0; i < 9; i++) mpBlatt(b, x + (r() - .5) * 9, y - 8 - i * 6, 2.6, r() * 2 - 1);
    papier(ctx, b, m >= 10 ? "#A9A24A" : "#6E9A52", .6); }
  if (m === 5 && !winter) { const r = rnd("mptrauben");
    for (let i = 0; i < 11; i++) { const tx = x - 36 + i * 6.6 + (r() - .5) * 2, ty = oben + 1.6, l = 9 + r() * 6;
      const p = mpP(q => { q.moveTo(tx - 2.4, ty); q.quadraticCurveTo(tx - 2.2, ty + l * .6, tx, ty + l); q.quadraticCurveTo(tx + 2.2, ty + l * .6, tx + 2.4, ty); q.closePath(); });
      papier(ctx, p, i % 3 ? "#9C86C8" : "#B6A2DA", .4); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(tx - 1.2, ty + 1.4, .8, l * .5); } }
  if (winter && o.schnee) twSchneeKappe(ctx, [[x - 40, oben - 1], [x + 32, oben - 1], [x + 30, oben - 3], [x - 38, oben - 3.4]]);
}
/* Hochbeet: Holzkasten auf Füßen, Kräuter je nach Jahreszeit, im Winter Tannenzweige */
function mpHochbeet(ctx, o) {
  const [x, y] = MP_POS.hochbeet, winter = o.saison === "winter" || o.schnee, m = o.d.getMonth() + 1, w = 48, h = 15, l = x - w / 2, top = y - 6 - h;
  papier(ctx, mpP(p => { twR(p, l + 2, y - 7, 3.4, 8); twR(p, l + w - 5.4, y - 7, 3.4, 8); }), "#6B4A32", 1);
  papier(ctx, mpP(p => twR(p, l, top, w, h)), "#A8794A", 1.5, { saum: true });
  ctx.fillStyle = "rgba(80,50,30,.35)"; ctx.fillRect(l, top + 5, w, .9); ctx.fillRect(l, top + 10, w, .9);
  papier(ctx, mpP(p => twR(p, l - 1.4, top - 2, w + 2.8, 3)), "#8C5E36", .8);
  if (winter) {
    papier(ctx, mpP(p => { for (let i = 0; i < 6; i++) fetzen(p, l + 5 + i * 7.6, top - 3, 5.4, 3, rnd("mptanne" + i), 8); }), "#2F5A3E", .8);
    ctx.fillStyle = "#C8363A"; for (const dx of [12, 27, 39]) { ctx.beginPath(); ctx.arc(l + dx, top - 4.6, 1.1, 0, TAU); ctx.fill(); }
    if (o.schnee) twSchneeKappe(ctx, [[l - 1, top - 4], [l + w + 1, top - 4], [l + w - 1, top - 7], [l + 1, top - 7.4]]);
    return;
  }
  const fr = m <= 4, kraut = new Path2D(), r = rnd("mpkraut");
  for (let i = 0; i < 5; i++) { const kx = l + 6 + i * 9, kh = fr ? 4 + r() * 2 : 7 + r() * 4; fetzen(kraut, kx, top - kh * .55, 4.2, kh * .6, r, 9); }
  papier(ctx, kraut, fr ? "#7FA75E" : "#5E8F4E", .6);
  if (!fr) { ctx.fillStyle = "#9C86C8"; for (const dx of [6, 7.6, 5]) { ctx.beginPath(); ctx.arc(l + dx + 1, top - 8.6 + dx * .2, 1.2, 0, TAU); ctx.fill(); } // Schnittlauchblüten
    ctx.fillStyle = "#F4F0E2"; for (const dx of [33, 35]) { ctx.beginPath(); ctx.arc(l + dx, top - 9, .9, 0, TAU); ctx.fill(); } }
}
/* am Haus: nach talerbild (Wintergarten). Reihenfolge: Spalier, Blauregen, Lichterkette (vor der Hecke, ganz vorn) */
(function () {
  if (typeof tbEbene !== "function") return;
  const alt = tbEbene;
  tbEbene = function (name, ctx, o) {
    alt.apply(this, arguments);
    if (name !== "haus" || !S || !S.onboard) return;
    const oo = Object.assign({}, o, { saison: o.saison || jahreszeit(o.d || jetzt()), d: o.d || jetzt() });
    try { if (mpHat("mp-spalier")) mpSpalier(ctx, oo); } catch (e) { }
    try { if (mpHat("mp-blauregen")) mpBlauregen(ctx, oo); } catch (e) { }
    try { if (mpHat("mp-lichter")) mpLichter(ctx, oo); } catch (e) { }
  };
})();
(function () {
  if (typeof ladenDinge !== "function") return;
  const alt = ladenDinge;
  ladenDinge = function (ctx, M, SA, nacht) {
    alt.apply(this, arguments);
    if (!S || !S.onboard || !mpHat("mp-hochbeet")) return;
    const d = jetzt();
    try { mpHochbeet(ctx, { M, SA, nacht, saison: jahreszeit(d), schnee: !!SZ.schnee, d }); } catch (e) { }
  };
})();
/* Rita und Besuch stellen sich nicht aufs Hochbeet */
(function () {
  if (typeof blockiert !== "function") return;
  const alt = blockiert;
  blockiert = function (x, y) {
    try { if (S && S.onboard && mpHat("mp-hochbeet")) { const [a, b, c, e] = mpUmriss("mp-hochbeet"); if (x >= a - 8 && x <= c + 8 && y >= b && y <= e + 8) return true; } } catch (e) { }
    return alt.apply(this, arguments);
  };
})();
/* „Im Bild ansehen“: Ring an der Stelle, Hühnchen sagt etwas dazu */
(function () {
  if (typeof kaufRing !== "function") return;
  const alt = kaufRing;
  kaufRing = function (id) {
    const w = MP_MAP[id], u = w && mpUmriss(id); if (!u) return alt.apply(this, arguments);
    const buehne = $("#buehne-gross"); if (!buehne || typeof SZ === "undefined" || !SZ.sk) return;
    const pos = id === "mp-lichter" ? [(u[0] + u[2]) / 2, u[1] + 6] : [(u[0] + u[2]) / 2, (u[1] + u[3]) / 2];
    const ring = document.createElement("div"); ring.className = "ring";
    ring.style.left = (SZ.ox + pos[0] * SZ.sk) + "px"; ring.style.top = (SZ.oy + pos[1] * SZ.sk) + "px";
    buehne.appendChild(ring); setTimeout(() => ring.remove(), 2500);
    const r = buehne.getBoundingClientRect(); scrollTo({ top: Math.max(0, r.top + scrollY - (innerHeight - r.height) / 2), behavior: REDUCED() ? "auto" : "smooth" });
    const satz = w.satz();
    if (S.huhn && typeof z2Blase === "function") setTimeout(() => { try { z2Blase([pos[0], u[1] - 4], `<span class="wer">Hühnchen</span>${esc(satz)}`, "Hühnchen: " + satz, u[1] < 420); } catch (e) { } }, REDUCED() ? 0 : 650);
  };
})();
/* „Dein Bild in Worten“ (Vorlesen/Liste) */
(function () {
  if (typeof bildBeschreibung !== "function") return;
  const alt = bildBeschreibung;
  bildBeschreibung = function (M) {
    const z = alt.apply(this, arguments);
    try {
      if (!S || !S.onboard) return z;
      const m = mpMonat();
      if (mpHat("mp-spalier")) z.push(m === 4 || m === 5 ? "Das Apfelspalier an der Hauswand blüht weiß und rosa." : m >= 8 && m <= 10 ? "Am Apfelspalier hängen rote Äpfel." : "An der Hauswand wächst ein Apfelspalier.");
      if (mpHat("mp-blauregen")) z.push(m === 5 ? "Der Blauregen am Haus blüht lila." : "Ein Blauregen rankt an der Hauswand.");
      if (mpHat("mp-lichter")) z.push("Über der Hecke hängt eine Lichterkette.");
      if (mpHat("mp-hochbeet")) z.push(mpWinter() ? "Das Hochbeet schläft unter Tannenzweigen." : "Im Hochbeet wachsen Kräuter.");
    } catch (e) { }
    return z;
  };
})();

/* ---------- 2. Kleiderschrank: drei ganze Outfits ---------- */
const MP_TEILE = [
  { id: "r-wanderjacke", fuer: "rita", fach: "ganz", name: "Wanderjacke, tannengrün", preis: 400,
    text: "Leicht, tannengrün, mit Kapuze im Kragen und einem roten Halstuch. Hält Wind und Nieselregen ab, im Forst und an der Havel. Welcher Weg ist heute dran?",
    huhnSatz: "Wenn du wanderst, komm ich mit. Ich hab kurze Beine, wir gehen gemütlich.",
    r: { vorn: [SP("M12.4 100 Q14 79.6 38.6 75.6 L50 80 L61.4 75.6 Q86 79.6 87.6 100Z", "#3E6B4E"),
      SP("M36.4 76.6 Q38 70.6 44 70.4 L50 74 L56 70.4 Q62 70.6 63.6 76.6 Q57 80.6 50 80.4 Q43 80.6 36.4 76.6Z", "#335C42"),
      SP("M43.6 74.2 Q50 78.6 56.4 74.2 L54.6 80.6 Q50 83 45.4 80.6Z", "#C8463B"), SP("M50 79.6 L46.6 88.4 L50 86.4 L53.4 88.4Z", "#B23A30"),
      SL("M50 82 L50 100", "#2A4A36", 1.1), SL("M50 82 L50 100", "#C9CED3", .4, { op: .8 }),
      SP("M21 90 L33 88.6 L33.4 92.6 L21.4 94Z M79 90 L67 88.6 L66.6 92.6 L78.6 94Z", "#335C42"), SL("M27 89.4 L27.2 93.4 M73 89.4 L72.8 93.4", "#2A4A36", .5),
      SL("M18 96 Q34 92.4 44 94 M82 96 Q66 92.4 56 94", "#4E7F5E", .7, { op: .7 })] } },
  { id: "r-wollmantel", fuer: "rita", fach: "ganz", name: "Wollmantel, kamelfarben", preis: 450,
    text: "Ein langer Mantel aus weicher Wolle, kamelfarben, mit breitem Revers und zwei großen Knöpfen. Darin geht man ein bisschen langsamer und guckt mehr. Wohin führst du ihn zuerst aus?",
    huhnSatz: "Den hätt ich auch gern. In klein, mit Löchern für die Flügel.",
    r: { vorn: [SP("M38 74.6 L50 94 L62 74.6Z", "#EFE6D6"), SL("M44 80 L56 80 M45.6 84 L54.4 84 M47.2 88 L52.8 88", "#DCCFB8", .7),
      SP("M11.4 100 Q13 78.6 39 75.2 L50 92 L61 75.2 Q87 78.6 88.6 100Z", "#C49A6C"),
      SP("M41.2 75 Q50 79.6 58.8 75 L57.6 80.4 Q50 84.6 42.4 80.4Z", "#E9DCC6"),
      SP("M39 75.2 L32.6 72.4 L30.2 80.6 L37 84 L33.6 86.4 L47.8 95.2 L50 92Z", "#B38758"), SP("M61 75.2 L67.4 72.4 L69.8 80.6 L63 84 L66.4 86.4 L52.2 95.2 L50 92Z", "#B38758"),
      SL("M37 84 L33.6 86.4 M63 84 L66.4 86.4", "#8E6A44", .6), SL("M39 75.2 L48.6 93.4 M61 75.2 L51.4 93.4", "#8E6A44", .5, { op: .8 }),
      SC(46, 97.6, 1.5, "#5E4630"), SC(54, 97.6, 1.5, "#5E4630"), SC(45.6, 97.2, .5, "#8E6A44"), SC(53.6, 97.2, .5, "#8E6A44"),
      SL("M19 92 Q22 88 26 87.4 M81 92 Q78 88 74 87.4", "#A8805A", .7, { op: .7 })] } },
  { id: "r-samtkleid", fuer: "rita", fach: "ganz", name: "Samtkleid, weinrot", preis: 480,
    text: "Weinroter Samt mit einem kleinen Spitzenkragen. Für Konzerte, Feste und Sonntage, die sich wie einer anfühlen sollen. Wohin gehst du darin?",
    huhnSatz: "Ich hab extra die Federn gekämmt. Jetzt passen wir zusammen.",
    r: { vorn: [SP("M12.6 100 Q14.4 78.4 40 75.4 Q50 80 60 75.4 Q85.6 78.4 87.4 100Z", "#7A1F33"),
      SP("M18 90 Q24 82 34 79.6 Q28 86 26 100 H20Z M82 90 Q76 82 66 79.6 Q72 86 74 100 H80Z", "#94304A", { op: .55 }),
      SP("M39.6 75.6 Q44 82.4 50 82.8 Q56 82.4 60.4 75.6 Q62.4 77 62.6 78.6 Q57 86.6 50 86.8 Q43 86.6 37.4 78.6 Q37.6 77 39.6 75.6Z", "#F6F1E6"),
      ...[39.8, 43.4, 47, 50, 53, 56.6, 60.2].map((x, i) => SC(x, 79 + Math.sin((x - 37.4) / 25.2 * Math.PI) * 6.6, .9, "#E2D8C4")),
      SC(50, 89.6, 1.6, "#E9D9A8", { s: "#B99A4A", w: .4 }), SC(49.6, 89.2, .5, "#FFFFFF", { op: .7 })] } }
];
if (typeof D_SKINS !== "undefined" && typeof SKIN_MAP !== "undefined") for (const s of MP_TEILE) if (!SKIN_MAP[s.id]) { D_SKINS.push(s); SKIN_MAP[s.id] = s; }
if (typeof SK_HALS_DECKT !== "undefined") for (const id of ["r-wanderjacke", "r-wollmantel"]) if (!SK_HALS_DECKT.includes(id)) SK_HALS_DECKT.push(id);

/* ---------- 3. Salon: Festfrisur ---------- */
if (typeof SA_FRISUR === "object") SA_FRISUR.fest = P => ({ ohr: true,
  hinten: `<path d="M30 46 Q27 20 50 17.6 Q73 20 70 46 Z" fill="${P.h}"/><ellipse cx="50" cy="16.4" rx="13.6" ry="8.6" fill="${P.h}"/><path d="M38.4 15.4 Q42 8.6 50 8.4 Q58 8.6 61.6 15.4" stroke="${P.v}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M41 18.6 Q45 12.4 50 12.6 M50 12.6 Q55 12.4 59 18.6" stroke="${avMix(P.h, "#2A1A12", .25)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/>`,
  form: "M31 48 Q28.4 21.6 50 20 Q71.6 21.6 69 48 Q67.6 39 63 34.6 Q59.6 31.4 55 33 Q51.6 29.6 47 31.4 Q42.4 30.2 39.4 33.6 Q33 38 31 48Z",
  deko: `<path d="M36 33 Q39.4 26.4 46 25.6 M47.6 27.4 Q53 23.4 59.6 26.4 M60.6 30 Q65 31.4 66.6 36" stroke="${P.l}" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M41 22.4 Q47 20.2 53 21" stroke="${P.g}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".9"/><path d="M32.4 46 Q30.6 53.4 33.6 60.6" stroke="${P.v}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    ${[[42, 12.6], [50, 9.6], [58, 12.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#F6F1E4" stroke="#C9BFA8" stroke-width=".4"/><circle cx="${x - .6}" cy="${y - .6}" r=".6" fill="#FFFFFF"/>`).join("")}` });
const MP_SALON = { id: "sa-fest", fach: "frisur", frisur: "fest", name: "Festfrisur mit Perlennadeln", preis: 420,
  text: "Hochgesteckt, mit weichen Wellen und drei Perlennadeln. Hält einen ganzen Abend, auch einen Walzer lang. Wer darf sie zuerst sehen?",
  huhnSatz: "Drei Perlennadeln. Ich hab nachgezählt, keine fehlt.",
  fuer: "rita", laden: "salon", plaetze: ["frisur"] };
if (typeof SALON_TEILE !== "undefined" && typeof SKIN_MAP !== "undefined" && !SKIN_MAP[MP_SALON.id]) {
  const i = SALON_TEILE.findIndex(s => s.fach !== "frisur"); SALON_TEILE.splice(i < 0 ? SALON_TEILE.length : i, 0, MP_SALON); D_SKINS.push(MP_SALON); SKIN_MAP[MP_SALON.id] = MP_SALON;
}

/* Hühnchen sagt beim Kauf eines neuen Teils etwas (eine Zeile mehr in der Meldung) */
(function () {
  if (typeof skinKaufen !== "function") return;
  const alt = skinKaufen;
  skinKaufen = function (id) {
    const s = SKIN_MAP[id], satz = s && s.huhnSatz && S.huhn ? s.huhnSatz : "";
    if (!satz || typeof toast !== "function") return alt.apply(this, arguments);
    const t0 = toast;
    toast = function (text, opt) { toast = t0; return t0.call(this, `${text}\nHühnchen: „${satz}“`, opt); };
    try { return alt.apply(this, arguments); } finally { toast = t0; }
  };
})();

/* ---------- 4. Paket aus Vimmerby: Sonderbrief + Blumentuch ---------- */
const MP_TUCH = { id: "r-vimmerbytuch", fuer: "rita", fach: "hals", name: "Blumentuch aus Vimmerby", geschenk: "paket",
  text: "Ein leichtes rotes Tuch mit Blumen wie auf alten Dala-Malereien, vorn locker geknotet. Karin hat es auf dem Markt in Vimmerby gefunden.",
  r: { vorn: [SP("M36.8 73.2 Q50 80.6 63.2 73.2 L64.4 77.8 Q50 85.6 35.6 77.8Z", "#B8333A"),
    SP("M40.6 79 Q50 84.6 59.4 79 L50 95.6Z", "#B8333A"), SP("M45 82.4 Q50 85 55 82.4 L50 92Z", "#A42A32", { op: .55 }),
    SE(50, 82.6, 3.2, 2.4, "#9E2830"), SL("M48.2 84.4 L46.4 89.6 M51.8 84.4 L53.6 89.6", "#9E2830", 1.4),
    ...[[39.6, 76.4, "#F6F1E4"], [44.4, 78.8, "#4A7DB8"], [55.6, 78.8, "#F6F1E4"], [60.4, 76.4, "#4A7DB8"], [46.6, 88, "#F6F1E4"], [53.4, 88, "#4A7DB8"], [50, 92.6, "#F6F1E4"]].flatMap(([x, y, f]) => [SC(x, y, 1.35, f), SC(x, y, .45, "#F2C33A")]),
    SL("M37.6 75.6 Q50 82.6 62.4 75.6", "#E8C56A", .45, { op: .8 })] } };
if (typeof D_SKINS !== "undefined" && typeof SKIN_MAP !== "undefined" && !SKIN_MAP[MP_TUCH.id]) { D_SKINS.push(MP_TUCH); SKIN_MAP[MP_TUCH.id] = MP_TUCH; }
if (typeof GESCHENK_WANN === "object") GESCHENK_WANN.paket = "im Paket aus Vimmerby";

const MP_BRIEF = { id: "sv-paket", sonder: true, preis: 460, name: "Paket aus Vimmerby", kurz: "Ein Tuch mit Blumen und ein Brief über Astrid Lindgrens Heimat.", thema: "Ett paket från Vimmerby",
  ord: { sv: "en sjalett", de: "ein Tuch für Kopf oder Hals", tipp: "Ein leichtes Tuch, oft mit Blumen. Wer es um den Hals knotet, sagt auch einfach „scarf“." },
  knoten: {
    start: { sagt: "Hej Rita! Nu kommer ett paket från Vimmerby. Öppna det försiktigt, det ligger en sjalett i paketet.", de: "Hallo Rita! Jetzt kommt ein Paket aus Vimmerby. Mach es vorsichtig auf, es liegt ein Tuch darin.", antworten: [
      { text: "Vad fint! Var kommer den ifrån?", de: "Wie schön! Woher kommt es?", weiter: "sjal" },
      { text: "Jag öppnar det genast!", de: "Ich mache es sofort auf!", weiter: "sjal" } ] },
    sjal: { sagt: "Jag hittade den på torget i Vimmerby. Blommorna ser ut som på gamla dalmålningar, röda och blå.", de: "Ich habe es auf dem Markt in Vimmerby gefunden. Die Blumen sehen aus wie auf alten Dala-Malereien, rot und blau.", antworten: [
      { text: "Den passar till min blå tröja.", de: "Es passt zu meinem blauen Pullover.", weiter: "astrid" },
      { text: "Tack, Karin!", de: "Danke, Karin!", weiter: "astrid" } ] },
    astrid: { sagt: "Vet du att Astrid Lindgren föddes här i Vimmerby? Gården heter Näs, och hennes barndomshem kan man fortfarande besöka.", de: "Weißt du, dass Astrid Lindgren hier in Vimmerby geboren wurde? Der Hof heißt Näs, und ihr Elternhaus kann man noch heute besuchen.", antworten: [
      { text: "Kommer Pippi härifrån?", de: "Kommt Pippi von hier?", weiter: "pippi" },
      { text: "Och Emil?", de: "Und Michel?", weiter: "emil" } ] },
    pippi: { sagt: "Inte Pippi själv, hon bor ju i Villa Villekulla. Men Astrid lekte här som barn, och mycket av det hamnade i böckerna.", de: "Nicht Pippi selbst, die wohnt ja in der Villa Kunterbunt. Aber Astrid hat hier als Kind gespielt, und vieles davon ist in den Büchern gelandet.", antworten: [
      { text: "Det tror jag gärna.", de: "Das glaub ich gern.", weiter: null },
      { text: "Hühnchen vill också bo i Villa Villekulla.", de: "Hühnchen will auch in der Villa Kunterbunt wohnen.", weiter: null } ] },
    emil: { sagt: "Emil bor i Lönneberga, inte långt härifrån. Han hittar på hyss varje dag, men hjärtat sitter på rätt ställe.", de: "Michel wohnt in Lönneberga, nicht weit von hier. Er stellt jeden Tag Unfug an, aber das Herz sitzt am rechten Fleck.", antworten: [
      { text: "Lite som Hühnchen.", de: "Ein bisschen wie Hühnchen.", weiter: null },
      { text: "Vilken busunge!", de: "Was für ein Lausbub!", weiter: null } ] }
  },
  schluss: { sv: "Bär sjaletten med glädje! /Karin", de: "Trag das Tuch mit Freude! /Karin" } };
if (typeof TW_BRIEFE !== "undefined" && !TW_BRIEF_MAP[MP_BRIEF.id]) { TW_BRIEFE.push(MP_BRIEF); TW_BRIEF_MAP[MP_BRIEF.id] = MP_BRIEF; }
(function () {
  if (typeof D === "undefined" || D.laden.some(x => x.id === MP_BRIEF.id)) return;
  D.laden.push({ id: MP_BRIEF.id, gruppe: "Zum Lesen", name: MP_BRIEF.name, preis: MP_BRIEF.preis, icon: "brief", sonderbrief: true,
    text: "Karin schickt ein Paket: einen langen Brief auf Schwedisch, mit Übersetzung, und ein Tuch mit roten und blauen Blumen. Das Tuch hängt danach in deinem Kleiderschrank.",
    kaufSatz: "Hühnchen hat das Paket schon geschüttelt. Es raschelt.", nachKauf: { text: "Gleich lesen", act: "tw-brief-letzte" } });
})();
function mpTuchGeben() { const id = MP_TUCH.id; if (!S.skins || skinHat(id)) return; S.skins.besitz[id] = heute(); S.skins.geschenkt[id] = heute(); }
function mpTuchNehmen() {
  const id = MP_TUCH.id; if (!S.skins || !S.skins.geschenkt[id]) return;
  delete S.skins.besitz[id]; delete S.skins.geschenkt[id];
  try { if (skAn("rita").includes(id)) skAnSetzen("rita", skAn("rita").filter(x => x !== id)); } catch (e) { }
}
(function () {
  if (typeof nachLadenKauf !== "function") return;
  const alt = nachLadenKauf;
  nachLadenKauf = function (x) { alt.apply(this, arguments); try { if (x && x.id === MP_BRIEF.id) { mpTuchGeben(); speichern(); } } catch (e) { } };
})();
/* Rückgängig nach dem Kauf: das Tuch geht mit zurück. Und: alte Stände mit Paket bekommen das Tuch (falls es fehlt). */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    const r = alt(a, d, el, ev);
    try { if (a === "toast-rueck" && S.gekauft && !S.gekauft[MP_BRIEF.id] && S.skins && S.skins.geschenkt[MP_TUCH.id]) { mpTuchNehmen(); speichern(); try { figurenAktualisieren(); } catch (e) { } } } catch (e) { }
    return r;
  };
})();
(function () {
  if (typeof migrieren !== "function") return;
  const alt = migrieren;
  migrieren = function () { const r = alt.apply(this, arguments); try { if (S && S.gekauft && S.gekauft[MP_BRIEF.id]) mpTuchGeben(); } catch (e) { } return r; };
})();
