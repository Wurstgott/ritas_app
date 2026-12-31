/* ============================================================
   Neue Kleinigkeiten im Bild „Dein Zuhause“ (Auftrag 27.12., Punkt 11) – Rita hatte alles gefunden.
   - 19 neue Fundstücke (Z3_DINGE), 5 das ganze Jahr, die übrigen zu ihrer Jahreszeit (jetzt: Winter/Jahreswechsel).
     Sie bleiben im Bild, auch wenn sie gefunden sind. Antippen (Fingerkuppe, 44-px-Kreis) → Glanz (0,9 s) + eigene
     kleine Bewegung (≤ 1,2 s) + Sprechblase; beim ersten Mal „Gefunden“, ein Eintrag in „Fundstücke“ und der Zähler.
   - Die ALTEN Fundstücke bleiben sichtbar, reagieren aber nicht mehr: Fundstellen aus zauber2.js (z2StelleBei → null)
     und die alten Lupen-Funde aus scene.js (ENTDECKEN). Die Lupe zeigt jetzt die neuen Dinge (ohne sie zu zählen).
     Orte, Wesen (Rita, Besuch, Hühnchen), Gäste und die Spielereien des Tages bleiben, wie sie sind.
   - Zähler: entdecktZahl()/entdeckFest()/entdecktText() zählen nur noch die neuen (Sammlung, Teilen, Hinweis unterm Bild).
     Der alte Fortschritt bleibt im Spielstand (S.entdeckt, S.zauber2, S.fundstuecke) unverändert.
   - „Was kann ich antippen?“ (wimmelbild.js): Orte und Wesen, dazu ein Tipp-Satz (Feld wo) zu einem versteckten Ding mit einem „?“.
   - Runde 2: kleine Dinge größer gemalt (gr), Trefferkreis 48 px, ein leiser Glanz am ersten Tag (S.zauber3.gesehen), Fundtexte ≤ 2 Sätze.
   Zustand: S.zauber3 = { funde: { id: "JJJJ-MM-TT" } } (core.js frisch()).
   Treffer: ein Ding gewinnt nur bei einem Tipp genau darauf (≤ 22 px); Wesen und Gäste gehen immer vor, ein Funkeln
   des Tages, wenn es näher liegt. Positionen liegen so, dass jedes Ding eine eigene 44-px-Fläche hat (test/zauber3.py).
   Geladen nach wimmelbild.js, vor main.js.
   ============================================================ */
const MD = (m, d) => m * 100 + d; // Monat/Tag als Zahl (1215 = 15.12.)
const z3Zeit = (von, bis) => dt => { const x = MD(dt.getMonth() + 1, dt.getDate()); return von <= bis ? x >= von && x <= bis : x >= von || x <= bis; };
const Z3_DINGE = [
  // ---- das ganze Jahr ----
  { id: "wetterhahn", name: "Wetterhahn", x: 800, y: 436, anim: "wind", gr: 1.5,
    t: "Auf dem Dach des Seitenflügels dreht sich ein kleiner Wetterhahn aus Blech in den Wind. Wohin würde er dich heute schicken?",
    n: "Der Wetterhahn knarzt leise und dreht sich ein Stück weiter, als hätte er dir zugehört.",
    wo: "Eins sitzt auf einem Dach." },
  { id: "drachen", name: "Papierdrachen", x: 652, y: 304, anim: "wind",
    t: "In den Kiefern hinterm Dach hat sich ein Papierdrachen verfangen und raschelt im Wind. Ob er seinen Schwanz aus bunten Schleifen sucht?",
    n: "Der Drachen zuckt an seiner Schnur und wartet vielleicht nur auf den richtigen Wind.",
    wo: "Eins hat sich hinterm Haus in den Kiefern verfangen." },
  { id: "ballon", name: "Roter Luftballon", gr: 1.15, x: 884, y: 236, anim: "huepf",
    t: "In der Kiefer rechts wippt ein roter Luftballon an seiner Schnur. Wem er wohl entwischt ist?",
    n: "Der Ballon nickt dir zu, ganz langsam, im Takt des Windes.",
    wo: "Eins wippt rot in der Kiefer rechts." },
  { id: "nistkasten", name: "Nistkasten", gr: 1.15, x: 96, y: 206, anim: "vogel",
    t: "Aus dem Nistkasten hoch in der Kiefer lugt ein kleiner Kopf und ist sofort wieder weg. Hast du ihn auch gesehen?",
    n: "Drinnen raschelt es, da richtet sich jemand gemütlich ein.",
    wo: "Eins wohnt hoch oben in der Kiefer links." },
  { id: "flugzeug", name: "Flugzeug am Himmel", x: 470, y: 176, anim: "funken",
    t: "Ganz oben zieht ein Flugzeug einen weißen Faden über den Himmel. Wohin würdest du mitfliegen, mit nur einem kleinen Koffer?",
    n: "Der weiße Faden franst schon aus, und irgendwo wird gleich jemand abgeholt.",
    wo: "Eins zieht ganz oben über den Himmel." },
  // ---- Winter und Jahreswechsel ----
  { id: "gebaeck", name: "Blechdose mit Gebäck", gr: 1.5, x: 430, y: 516, mx: -16, my: -2, anim: "duft", zeit: z3Zeit(1115, 115),
    t: "Auf einem Balkon steht eine Blechdose mit Gebäck, der Deckel einen Spalt offen, und Hühnchen passt angeblich nur auf. Riechst du den Zimt bis hier unten?",
    n: "Irgendwo knackt eine Mandel, und Hühnchen schaut sehr unschuldig in die andere Richtung.",
    wo: "Eins steht auf einem Balkon und riecht nach Zimt." },
  { id: "kerzenbogen", name: "Kerzenbogen im Fenster", gr: 1.3, x: 905, y: 505, anim: "flacker", zeit: z3Zeit(1201, 106), leuchtet: true,
    t: "Drüben im Fenster leuchtet ein Kerzenbogen, elektrisch, und flackert trotzdem kurz, wenn du hinschaust. Ob er sich an echte Flammen erinnert?",
    n: "Wieder dieses kleine Flackern, ganz warm. Wer weiß, was in so einem Draht alles wohnt.",
    wo: "Eins leuchtet drüben in einem Fenster." },
  { id: "schornsteinfeger", name: "Schornsteinfeger", x: 442, y: 392, anim: "russ", zeit: z3Zeit(1227, 106),
    t: "Oben auf dem Dach balanciert ein kleiner Schornsteinfeger mit Zylinder und Leiter, der zum neuen Jahr Glück bringen soll. Was wünschst du dir fürs nächste?",
    n: "Er tippt sich an den Zylinder, und ein bisschen Ruß rieselt glitzernd herunter.",
    wo: "Eins balanciert ganz oben auf dem großen Haus." },
  { id: "eiszapfen", name: "Eiszapfen", x: 150, y: 380, anim: "tropfen", gr: 1.5, zeit: z3Zeit(1201, 228),
    t: "An einem kahlen Ast hängen Eiszapfen wie gläserne Flöten, und einer lässt gerade einen Tropfen fallen. Hörst du ihn unten aufschlagen?",
    n: "Wieder ein Tropfen, und für einen Augenblick steckt der ganze Himmel darin.",
    wo: "Eins hängt an einem kahlen Ast links und tropft." },
  // ---- Platz A: Waldrand rechts vorn, je Jahreszeit ein anderes Ding ----
  { id: "schlitten", name: "Alter Schlitten", x: 905, y: 852, gr: 1.4, anim: "flocken", zeit: z3Zeit(1201, 228), // 31.12.: größer und heller – zwischen Farn und Zaunpfosten ging er unter
    t: "Am Waldrand lehnt ein alter Holzschlitten mit blank gefahrenen Kufen. Weißt du noch, wie kalt die Hände damals waren und wie warm der Kakao danach?",
    n: "Ein bisschen Schnee rutscht von der Sitzfläche, als wollte er dir Platz machen.",
    wo: "Eins lehnt rechts vorn am Waldrand." },
  { id: "osterglocken", name: "Osterglocken", x: 905, y: 852, anim: "blatt", zeit: z3Zeit(301, 531),
    t: "Am Waldrand sind Osterglocken aufgegangen und nicken mit ihren gelben Köpfen. Wem nicken sie wohl zu, wenn keiner hinsieht?",
    n: "Eine Hummel brummt hinein und kommt mit gelben Hosen wieder heraus.",
    wo: "Eins nickt gelb rechts vorn am Waldrand." },
  { id: "erdbeeren", name: "Walderdbeeren", x: 905, y: 852, anim: "herz", zeit: z3Zeit(601, 831),
    t: "Unter den Farnen leuchten Walderdbeeren, klein wie Fingerkuppen. Wann hast du zuletzt eine direkt vom Stängel genascht?",
    n: "Sie duften nach Sommerferien, und Hühnchen tut so, als hätte es nicht mitgezählt.",
    wo: "Eins leuchtet rot unter den Farnen rechts vorn." },
  { id: "fliegenpilz", name: "Fliegenpilz", x: 905, y: 852, anim: "funken", zeit: z3Zeit(901, 1130),
    t: "Am Waldrand steht ein Fliegenpilz, rot wie ein Briefkasten, mit weißen Tupfen. Wer da wohl drunter wohnt, wenn es regnet?",
    n: "Ein Käfer klettert auf den Hut und schaut sich die Aussicht an.",
    wo: "Eins steht rot getupft rechts vorn am Waldrand." },
  // ---- Platz B: unter der Kiefer links ----
  { id: "rotkehlchen", name: "Rotkehlchen", gr: 1.15, x: 66, y: 692, anim: "noten", zeit: z3Zeit(1101, 228),
    t: "Auf einem Pfosten am Waldrand plustert sich ein Rotkehlchen auf, die Brust orange wie Glut. Singt es für dich oder gegen die Kälte?",
    n: "Es legt den Kopf schief und schaut dich an, als würdet ihr euch schon lange kennen.",
    wo: "Eins sitzt auf einem Pfosten links am Waldrand." },
  { id: "krokusse", name: "Krokusse", gr: 1.15, x: 66, y: 692, anim: "blatt", zeit: z3Zeit(301, 430),
    t: "Unter der Kiefer haben Krokusse ihre lila Kelche geöffnet, mitten in die erste Sonne. Spürst du, wie die Tage länger werden?",
    n: "Eine Biene landet in einem Kelch und taucht ganz hinein.",
    wo: "Eins blüht lila unter der Kiefer links." },
  { id: "falter", name: "Zitronenfalter", gr: 1.15, x: 66, y: 692, anim: "falter", zeit: z3Zeit(501, 831),
    t: "Ein Zitronenfalter rastet auf einem Halm und klappt die Flügel auf und zu. Flattert er als Nächstes zu dir auf den Balkon?",
    n: "Er bleibt sitzen, als hätte er heute alle Zeit der Welt.",
    wo: "Eins rastet gelb auf einem Halm links." },
  { id: "spinnennetz", name: "Spinnennetz mit Tau", x: 66, y: 692, anim: "glitzer", zeit: z3Zeit(901, 1031),
    t: "Zwischen zwei Halmen hängt ein Spinnennetz voller Tautropfen, jeder ein kleines Licht. Wie lange die Spinne wohl daran gewebt hat?",
    n: "Ein Tropfen rollt den Faden entlang und bleibt in der Mitte hängen.",
    wo: "Eins glitzert zwischen zwei Halmen links." },
  // ---- Platz C: auf der Straße ----
  { id: "eispfuetze", name: "Gefrorene Pfütze", gr: 1.35, x: 296, y: 824, anim: "glitzer", zeit: z3Zeit(1201, 228),
    t: "Auf der Straße ist eine Pfütze zu Eis gefroren, und darin liegt der Himmel wie unter Glas. Würdest du hineinschliddern, nur ein kleines Stück?",
    n: "Unter dem Eis wandert eine Luftblase, wenn man lange genug hinschaut.",
    wo: "Eins liegt auf der Straße und spiegelt den Himmel." },
  { id: "kreidesonne", name: "Kreidesonne", x: 296, y: 824, anim: "strahlen", zeit: z3Zeit(301, 1130),
    t: "Jemand hat mit Kreide eine Sonne auf die Straße gemalt, mit krummen Strahlen. Ob sie die Füße wärmt, wenn man sich mitten hineinstellt?",
    n: "Ein Strahl ist schon verwischt, vielleicht kommt das Kind morgen mit neuer Kreide.",
    wo: "Eins ist mit Kreide auf die Straße gemalt." }
];
const Z3_PX = 24; // Treffer-Radius in Bildschirm-Pixeln (48-px-Kreis; Blindtest 2: vorher 22, die kleinen Dinge waren schwer zu treffen; 26 griff schon auf alte Fundstellen über)

/* ---------- Zustand ---------- */
function z3S() {
  if (!S.zauber3 || typeof S.zauber3 !== "object" || Array.isArray(S.zauber3)) S.zauber3 = { funde: {} };
  if (!S.zauber3.funde || typeof S.zauber3.funde !== "object" || Array.isArray(S.zauber3.funde)) S.zauber3.funde = {};
  return S.zauber3;
}
const z3Gefunden = id => !!z3S().funde[id];
function z3Still() { try { return typeof z2Still === "function" && z2Still(); } catch (e) { return false; } }
/* Was heute im Bild ist (Jahreszeit), unabhängig davon, ob schon gefunden */
function z3Heute(d) { if (!S.onboard || z3Still()) return []; const dt = d || jetzt(); return Z3_DINGE.filter(s => !s.zeit || s.zeit(dt)); }
function z3Zahl() { const F = z3S().funde; return Z3_DINGE.filter(s => F[s.id]).length; }
/* Blindtest 27.12.: überall dieselbe Zählung – was JETZT im Bild ist (Jahreszeit); der Rest kommt später */
function z3JetztZahl() { const H = z3Heute(), F = z3S().funde; return { n: H.filter(s => F[s.id]).length, h: H.length, spaeter: Z3_DINGE.length > H.length }; }

/* ---------- Zeichnen (Szenen-Koordinaten; x, y = Mitte des Dings) ---------- */
function z3Malen(ctx, s, nacht) { // Blindtest 2: kleine Dinge (Wetterhahn, Eiszapfen …) etwas größer gemalt, um ihre Mitte
  if (!s.gr || s.gr === 1) return z3MalenRoh(ctx, s, nacht);
  const x = s.x + (s.mx || 0), y = s.y + (s.my || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s.gr, s.gr); ctx.translate(-x, -y); try { z3MalenRoh(ctx, s, nacht); } finally { ctx.restore(); }
}
function z3MalenRoh(ctx, s, nacht) {
  const x = s.x + (s.mx || 0), y = s.y + (s.my || 0), P = (bau, f, t = 1) => { const p = new Path2D(); bau(p); papier(ctx, p, f, t); return p; };
  const strich = (f, w, bau) => { ctx.strokeStyle = f; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); bau(); ctx.stroke(); };
  switch (s.id) {
    case "wetterhahn": // Stange auf dem Dach, Pfeil mit Hahn
      strich("#4A4A50", 1.6, () => { ctx.moveTo(x, y + 20); ctx.lineTo(x, y - 6); ctx.moveTo(x - 9, y + 4); ctx.lineTo(x + 9, y + 4); });
      ctx.fillStyle = "#4A4A50"; ctx.font = "bold 6px sans-serif"; ctx.fillText("N", x - 2, y - 0);
      P(p => { p.moveTo(x - 12, y - 8); p.lineTo(x + 12, y - 8); p.lineTo(x + 8, y - 11); p.moveTo(x + 12, y - 8); p.lineTo(x + 8, y - 5); }, "#3A3A40", 0); strich("#3A3A40", 1.4, () => { ctx.moveTo(x - 12, y - 8); ctx.lineTo(x + 12, y - 8); });
      P(p => { p.moveTo(x - 7, y - 9); p.quadraticCurveTo(x - 9, y - 18, x - 4, y - 22); p.lineTo(x - 1, y - 26); p.quadraticCurveTo(x + 3, y - 27, x + 4, y - 22); p.lineTo(x + 7, y - 21); p.lineTo(x + 4, y - 19); p.quadraticCurveTo(x + 7, y - 13, x + 3, y - 9); p.closePath(); }, "#B08A4A", 1);
      ctx.fillStyle = "#C8463B"; ctx.beginPath(); ctx.arc(x, y - 27, 2, 0, TAU); ctx.fill(); break;
    case "drachen":
      strich("#5A4A3A", .8, () => { ctx.moveTo(x, y + 14); ctx.quadraticCurveTo(x + 10, y + 26, x + 2, y + 40); });
      P(p => poly(p, [[x, y - 16], [x + 11, y - 2], [x, y + 14], [x - 11, y - 2]], null, 0), "#E2A93B", 1);
      P(p => poly(p, [[x, y - 16], [x + 11, y - 2], [x, y - 2]], null, 0), "#C8463B", 0); P(p => poly(p, [[x, y + 14], [x - 11, y - 2], [x, y - 2]], null, 0), "#3E7FB8", 0);
      strich("rgba(60,40,30,.6)", .6, () => { ctx.moveTo(x, y - 16); ctx.lineTo(x, y + 14); ctx.moveTo(x - 11, y - 2); ctx.lineTo(x + 11, y - 2); }); break;
    case "ballon":
      strich("#5A4A3A", .7, () => { ctx.moveTo(x, y + 12); ctx.quadraticCurveTo(x - 6, y + 22, x + 2, y + 32); });
      P(p => { ellipse(p, x, y, 9, 11); p.moveTo(x - 2, y + 11); p.lineTo(x + 2, y + 11); p.lineTo(x, y + 14); }, "#D33A34", 1.4);
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(x - 3.4, y - 4, 2, 3.4, -.4, 0, TAU); ctx.fill(); break;
    case "nistkasten":
      P(p => rr(p, x - 9, y - 8, 18, 20, 1.5), "#9A6A3E", 1.5); P(p => poly(p, [[x - 12, y - 7], [x, y - 17], [x + 12, y - 7]], null, 0), "#6B4A30", 1);
      ctx.fillStyle = "#2A1E16"; ctx.beginPath(); ctx.arc(x, y + 1, 3.4, 0, TAU); ctx.fill(); strich("#4A3424", 1.2, () => { ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 10); }); break;
    case "flugzeug":
      strich("rgba(255,255,255,.85)", 2.2, () => { ctx.moveTo(x - 10, y + 1); ctx.lineTo(x - 70, y + 14); });
      strich("rgba(255,255,255,.5)", 1.6, () => { ctx.moveTo(x - 10, y + 4); ctx.lineTo(x - 64, y + 17); });
      P(p => { ellipse(p, x, y, 9, 2.4, -.2); poly(p, [[x - 1, y], [x - 6, y + 8], [x - 3, y + 8], [x + 3, y]], null, 0); poly(p, [[x - 7, y + 1], [x - 10, y - 4], [x - 8, y - 4], [x - 5, y]], null, 0); }, "#F4F2EC", .8); break;
    case "gebaeck": // Blechdose, Deckel schräg, Rauten mit weißem Guss
      P(p => rr(p, x - 9, y - 3, 18, 10, 1.5), "#7A2A2E", 1);
      ctx.fillStyle = "#E2C26B"; ctx.fillRect(x - 9, y + 1, 18, 1.4);
      for (const [dx, dy] of [[-5, -4], [0, -5], [5, -4]]) { P(p => poly(p, [[x + dx - 3.4, y + dy + 1], [x + dx, y + dy - 2], [x + dx + 3.4, y + dy + 1], [x + dx, y + dy + 4]], null, 0), "#6B4428", 0);
        ctx.fillStyle = "#F6F1E6"; ctx.beginPath(); ctx.moveTo(x + dx - 3, y + dy + .6); ctx.lineTo(x + dx, y + dy - 1.6); ctx.lineTo(x + dx + 3, y + dy + .6); ctx.lineTo(x + dx, y + dy + 1.4); ctx.fill();
        ctx.fillStyle = "#E8D2A8"; ctx.beginPath(); ctx.ellipse(x + dx, y + dy + .2, 1, .6, 0, 0, TAU); ctx.fill(); }
      P(p => { poly(p, [[x + 6, y - 6], [x + 19, y - 12], [x + 20, y - 10], [x + 7, y - 4]], null, 0); }, "#8A3236", .6); break;
    case "kerzenbogen": { // elektrischer Schwibbogen im Fenster
      const an = true, tags = !(nacht > .15 || LICHT.gold > .3 || jetzt().getHours() >= 15); // 31.12.: elektrisch – leuchtet auch tags (der Tipp sagt „leuchtet“), nur schwächer
      const b = new Path2D(); b.moveTo(x - 12, y + 8); b.arc(x, y + 8, 12, Math.PI, 0); b.lineTo(x + 9.6, y + 8); b.arc(x, y + 8, 9.6, 0, Math.PI, true); b.closePath(); ctx.fillStyle = "#3A2A20"; ctx.fill(b); ctx.fillRect(x - 13.5, y + 8, 27, 2.2);
      for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .5) / 5 * Math.PI, lx = x + Math.cos(a) * 10.8, ly = y + 8 + Math.sin(a) * 10.8; ctx.fillStyle = "#FBF6EA"; ctx.fillRect(lx - .9, ly - 3, 1.8, 4);
        if (an) gluehen(ctx, lx, ly - 4.5, 7, tags ? .55 : .75); ctx.fillStyle = tags ? "#FFCF6A" : "#FFD98A"; ctx.beginPath(); ctx.ellipse(lx, ly - 4.4, 1, 1.6, 0, 0, TAU); ctx.fill(); }
      if (an) gluehen(ctx, x, y, 26, tags ? .22 : .4); break; }
    case "schornsteinfeger": { // auf dem Schornstein: schwarz, Zylinder, Leiter über der Schulter, Bürste
      strich("#8A6A48", 1.4, () => { ctx.moveTo(x + 6, y + 12); ctx.lineTo(x + 14, y - 12); ctx.moveTo(x + 9, y + 12); ctx.lineTo(x + 17, y - 12); for (let k = 0; k < 5; k++) { const t = k / 4; ctx.moveTo(x + 6 + 8 * t, y + 12 - 24 * t); ctx.lineTo(x + 9 + 8 * t, y + 12 - 24 * t); } });
      P(p => { rr(p, x - 4.5, y - 6, 9, 13, 2); rr(p, x - 4, y + 6, 3.4, 8, 1); rr(p, x + .6, y + 6, 3.4, 8, 1); }, "#26262C", 1);
      ctx.fillStyle = "#C8A040"; ctx.fillRect(x - 4.5, y + 2, 9, 1.4);
      P(p => kreis(p, x, y - 10, 3.6), "#F0C9AA", 0);
      P(p => { rr(p, x - 4.2, y - 20, 8.4, 7, 1); rr(p, x - 6, y - 14, 12, 1.8, .8); }, "#1E1E24", 0);
      strich("#26262C", 1, () => { ctx.moveTo(x - 4, y - 3); ctx.lineTo(x - 11, y - 14); }); ctx.fillStyle = "#26262C"; ctx.beginPath(); ctx.arc(x - 11.6, y - 15, 2.6, 0, TAU); ctx.fill(); break; }
    case "eiszapfen":
      for (let i = 0; i < 6; i++) { const ex = x - 15 + i * 6, l = [9, 15, 7, 17, 10, 6][i]; P(p => poly(p, [[ex - 2, y - 8], [ex + 2, y - 8], [ex, y - 8 + l]], null, 0), "#C4DCEE", .5);
        ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(ex - .9, y - 8, .8, l * .5); }
      ctx.fillStyle = "#F4F8FA"; ctx.fillRect(x - 19, y - 10, 38, 2.6); break;
    case "schlitten":
      strich("#5A3A1E", 1.8, () => { ctx.moveTo(x - 14, y + 12); ctx.lineTo(x + 6, y + 12); ctx.quadraticCurveTo(x + 13, y + 12, x + 12, y + 4); });
      P(p => { poly(p, [[x - 12, y - 18], [x + 8, y - 14], [x + 8, y - 10], [x - 12, y - 14]], null, 0); poly(p, [[x - 12, y - 8], [x + 8, y - 4], [x + 8, y], [x - 12, y - 4]], null, 0); }, "#D08C46", 1.2);
      P(p => { rr(p, x - 11, y - 18, 3, 30, 1); rr(p, x + 4, y - 14, 3, 26, 1); }, "#7A4A22", .6);
      ctx.fillStyle = "#C23B33"; ctx.fillRect(x - 3, y - 13.4, 3.4, 9); // rote Kordel ums Brett
      ctx.fillStyle = "rgba(250,250,246,.95)"; ctx.beginPath(); ctx.ellipse(x - 2, y - 16, 9, 2, .2, 0, TAU); ctx.fill(); break;
    case "osterglocken":
      strich("#4F8A3E", 1.4, () => { for (const d of [-7, 0, 7]) { ctx.moveTo(x + d, y + 14); ctx.lineTo(x + d * .7, y - 4); } });
      for (const [d, h] of [[-5, -6], [0, -9], [5, -5]]) { P(p => kreis(p, x + d, y + h, 4.4), "#F2D24A", .6); ctx.fillStyle = "#E89A2E"; ctx.beginPath(); ctx.arc(x + d + 1, y + h + .6, 2, 0, TAU); ctx.fill(); } break;
    case "erdbeeren":
      P(p => { fetzen(p, x, y + 4, 14, 8, mulberry32(9), 11); }, "#4F7A3E", 1);
      for (const [d, h] of [[-6, 2], [2, 6], [7, 0]]) { P(p => { p.moveTo(x + d - 2.6, y + h - 1); p.quadraticCurveTo(x + d, y + h + 5, x + d + 2.6, y + h - 1); p.closePath(); }, "#D8342E", 0); ctx.fillStyle = "#F4E6A0"; ctx.fillRect(x + d - .5, y + h + .4, .8, .8); } break;
    case "fliegenpilz":
      P(p => rr(p, x - 2.6, y - 2, 5.2, 14, 1.6), "#F4EEE0", .8);
      P(p => { p.moveTo(x - 12, y - 1); p.quadraticCurveTo(x - 11, y - 14, x, y - 15); p.quadraticCurveTo(x + 11, y - 14, x + 12, y - 1); p.closePath(); }, "#D33A2E", 1.2);
      ctx.fillStyle = "#FFFDF4"; for (const [a, b, r] of [[-6, -6, 1.6], [0, -11, 1.8], [6, -5, 1.4], [3, -9, 1], [-3, -10, 1]]) { ctx.beginPath(); ctx.arc(x + a, y + b, r, 0, TAU); ctx.fill(); } break;
    case "rotkehlchen":
      P(p => rr(p, x - 3, y - 2, 6, 18, 1), "#7A5A3A", 1); ctx.fillStyle = "rgba(250,250,246,.9)"; ctx.beginPath(); ctx.ellipse(x, y - 2, 4, 1.6, 0, 0, TAU); ctx.fill();
      vogelMalen(ctx, x + 1, y - 8, 1.25, "#7A6A50", "#E07A3A", false); break;
    case "krokusse":
      strich("#4F8A3E", 1.2, () => { for (const d of [-7, -1, 6]) { ctx.moveTo(x + d, y + 12); ctx.lineTo(x + d, y); } });
      for (const [d, h, f] of [[-7, -2, "#8A5ABF"], [-1, -5, "#B08AD8"], [6, -1, "#F4F0E2"]]) { P(p => { p.moveTo(x + d - 3, y + h); p.quadraticCurveTo(x + d - 3, y + h - 7, x + d, y + h - 8); p.quadraticCurveTo(x + d + 3, y + h - 7, x + d + 3, y + h); p.closePath(); }, f, .6); ctx.fillStyle = "#F2C34A"; ctx.fillRect(x + d - .5, y + h - 4, 1, 3); } break;
    case "falter":
      strich("#5F8A4E", 1.1, () => { ctx.moveTo(x - 2, y + 14); ctx.quadraticCurveTo(x, y + 4, x - 1, y - 2); });
      P(p => { ellipse(p, x - 5, y - 6, 5, 6, -.3); ellipse(p, x + 4, y - 7, 5, 6, .3); }, "#F2DE4A", .8);
      ctx.fillStyle = "#E07A3A"; ctx.beginPath(); ctx.arc(x - 5, y - 6, 1, 0, TAU); ctx.arc(x + 4, y - 7, 1, 0, TAU); ctx.fill(); strich("#3A3028", 1, () => { ctx.moveTo(x - 1, y - 1); ctx.lineTo(x - 1, y - 10); }); break;
    case "spinnennetz":
      strich("#5F7A4E", 1.2, () => { ctx.moveTo(x - 13, y + 14); ctx.lineTo(x - 11, y - 14); ctx.moveTo(x + 13, y + 14); ctx.lineTo(x + 11, y - 14); });
      strich("rgba(250,250,250,.85)", .5, () => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); } for (const r of [3.5, 7, 10.5]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } });
      ctx.fillStyle = "rgba(220,240,255,.95)"; for (let i = 0; i < 7; i++) { const a = i * 2.3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * (4 + i), y + Math.sin(a) * (4 + i), .9, 0, TAU); ctx.fill(); } break;
    case "eispfuetze":
      P(p => ellipse(p, x, y, 18, 6, -.05), "#9EC2DC", .8); ctx.strokeStyle = "rgba(70,110,140,.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, 18, 6, -.05, 0, TAU); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(x - 5, y - 1.6, 7, 1.2, -.1, 0, TAU); ctx.fill();
      strich("rgba(255,255,255,.7)", .6, () => { ctx.moveTo(x + 2, y + 3); ctx.lineTo(x + 8, y - 1); ctx.lineTo(x + 12, y + 1); });
      // 31.12. (Max: man sah nicht, dass man draufTippen kann): kleiner Eis-Glanzstern, damit sie als Ding auffällt
      strich("rgba(255,255,255,.95)", 1, () => { ctx.moveTo(x + 9, y - 9); ctx.lineTo(x + 9, y - 1); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 13, y - 5); });
      strich("rgba(255,255,255,.8)", .7, () => { ctx.moveTo(x + 6.5, y - 7.5); ctx.lineTo(x + 11.5, y - 2.5); ctx.moveTo(x + 11.5, y - 7.5); ctx.lineTo(x + 6.5, y - 2.5); }); break;
    case "kreidesonne":
      strich("rgba(250,236,160,.95)", 1.4, () => { ctx.moveTo(x + 8, y); ctx.ellipse(x, y, 8, 4, 0, 0, TAU); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ctx.moveTo(x + Math.cos(a) * 11, y + Math.sin(a) * 5.4); ctx.lineTo(x + Math.cos(a + .15) * 17, y + Math.sin(a + .15) * 8.4); } });
      ctx.fillStyle = "rgba(250,236,160,.95)"; ctx.fillRect(x - 3, y - 1.4, 1.4, 1.2); ctx.fillRect(x + 1.6, y - 1.4, 1.4, 1.2); break;
  }
}
/* Hook: scene.js ruft z2Zeichnen vor dem Hühnchen – die neuen Dinge kommen gleich dahinter (nur im großen Bild) */
(function () {
  if (typeof z2Zeichnen !== "function") return;
  const alt = z2Zeichnen;
  z2Zeichnen = function (ctx, o) {
    alt(ctx, o);
    if (!o || !o.canvas || o.canvas.id !== "bild-gross") return;
    for (const s of z3Heute(o.d)) { try { ctx.save(); if (o.nacht > .3 && !s.leuchtet) ctx.filter = `brightness(${1 - o.nacht * .3})`; z3Malen(ctx, s, o.nacht || 0); ctx.restore(); } catch (e) { ctx.restore(); } }
    z3GlanzPlanen();
  };
})();

/* ---------- Am ersten Tag eines neuen Dings: ein einziger, leiser Glanz (Blindtest 2), nie bei „ruhig“ ----------
   S.zauber3.gesehen[id] = Tag, an dem das Ding zum ersten Mal im Bild war. Glanz nur an diesem Tag und nur einmal je Öffnen der App. */
const Z3_GLANZ = new Set();
let z3GlanzT = 0;
function z3GlanzPlanen() {
  if (z3GlanzT || REDUCED()) return;
  z3GlanzT = setTimeout(() => { z3GlanzT = 0; try { z3Glanz(); } catch (e) { } }, 900);
}
function z3Glanz() {
  if (!FX.geo || REDUCED() || !document.getElementById("bild-gross")) return;
  const Z = z3S(); if (!Z.gesehen || typeof Z.gesehen !== "object" || Array.isArray(Z.gesehen)) Z.gesehen = {};
  const h = heute(); let neu = false;
  const L = z3Heute().filter(s => { if (!Z.gesehen[s.id]) { Z.gesehen[s.id] = h; neu = true; } return Z.gesehen[s.id] === h && !Z.funde[s.id] && !Z3_GLANZ.has(s.id); });
  if (neu) speichern();
  L.forEach((s, i) => { Z3_GLANZ.add(s.id); const P = fxP([s.x + (s.mx || 0), s.y + (s.my || 0)]);
    FX.anim.push({ id: "z3g-" + s.id, t0: performance.now() + i * 140, dauer: 1200, P, mal(g, t, [x, y], k) {
      if (t <= 0 || t >= 1) return; const a = Math.sin(t * Math.PI) * .7; g.save(); g.globalAlpha = a; g.fillStyle = "#FFFFFF";
      stern4(g, x + 6 * k, y - 8 * k, (2 + 3 * a) * k); g.globalAlpha = a * .6; stern4(g, x - 7 * k, y + 2 * k, (1.2 + 1.6 * a) * k); g.restore(); } }); });
  if (L.length) { if (FX.raf) { cancelAnimationFrame(FX.raf); FX.raf = 0; } fxLos(); }
}

/* ---------- Treffer ---------- */
function z3Geschuetzt(x, y) { // Wesen (Rita, Besuch, Hühnchen) und Gäste gehen immer vor
  if ((SZ.regionen || []).some(g => (g.ort === "figuren" || g.ort === "huehnchen") && x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h)) return true;
  return typeof z2GastBei === "function" && !!z2GastBei(x, y);
}
function z3DingBei(x, y) { // Szenen-Koordinaten → Ding oder null
  if (!SZ.sk) return null;
  const R = Z3_PX / SZ.sk; let best = null, bd = 1e9;
  for (const s of z3Heute()) { const d = Math.hypot(x - s.x, y - s.y); if (d <= R && d < bd) { best = s; bd = d; } }
  if (!best || z3Geschuetzt(x, y)) return null;
  // ein Funkeln des Tages, das näher liegt, gewinnt (Spielereien bleiben, wie sie sind)
  if (typeof spieleAktiv === "function") for (const sp of spieleAktiv()) { const a = sp.anker && sp.anker(); if (a && Math.hypot(x - a[0], y - a[1]) < bd && Math.hypot(x - a[0], y - a[1]) * SZ.sk < FUNKEL_TREFFER()) return null; }
  return best;
}

/* ---------- Reaktion: Glanz + kleine Bewegung (≤ 1,2 s) + Sprechblase ---------- */
function z3Anim(s) {
  if (!FX.geo || REDUCED()) return;
  const P = fxP([s.x, s.y]);
  FX.anim.push({ id: "z3-" + s.id, t0: performance.now(), dauer: 1200, P, mal(g, t, [x, y], k) {
    if (t >= 1) return; const a = Math.sin(t * Math.PI), u = t;
    g.save();
    switch (s.anim) {
      case "wind": g.strokeStyle = `rgba(255,255,255,${.85 * a})`; g.lineWidth = 1.4 * k; g.lineCap = "round";
        for (let i = 0; i < 3; i++) { const yy = y - 8 * k + i * 7 * k, xx = x - 22 * k + u * 30 * k; g.beginPath(); g.moveTo(xx - 10 * k, yy); g.quadraticCurveTo(xx, yy - 4 * k, xx + 8 * k, yy); g.stroke(); } break;
      case "huepf": g.fillStyle = `rgba(255,255,255,${.7 * a})`; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + (i - 1) * 6 * k, y - 10 * k - u * 18 * k - i * 3 * k, (1.4 + i * .4) * k, 0, TAU); g.fill(); } break;
      case "vogel": { const v = ein(t, .2, 1); vogelMalen(g, x + v * 26 * k, y - Math.sin(v * Math.PI) * 14 * k - v * 6 * k, .9 * k, "#7A8A9A", "#E8D27A", false, Math.sin(t * 30) * 1.2); g.globalAlpha = 1; break; }
      case "funken": case "glitzer": case "strahlen": for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + u * 1.4, d = (6 + u * 16) * k; g.globalAlpha = a; g.fillStyle = s.anim === "strahlen" ? "#FFE89A" : "#EAF6FF"; stern4(g, x + Math.cos(w) * d, y + Math.sin(w) * d, (1.6 + 2 * a) * k); } break;
      case "duft": g.strokeStyle = `rgba(255,248,232,${.9 * a})`; g.lineWidth = 1.3 * k; g.lineCap = "round";
        for (let i = 0; i < 3; i++) { const xx = x + (i - 1) * 5 * k, y0 = y - 6 * k - u * 16 * k; g.beginPath(); g.moveTo(xx, y0 + 8 * k); g.bezierCurveTo(xx - 4 * k, y0 + 4 * k, xx + 4 * k, y0, xx, y0 - 4 * k); g.stroke(); } break;
      case "flacker": { const f = .45 + .55 * Math.abs(Math.sin(t * 19)) * Math.abs(Math.sin(t * 7)); const gr = g.createRadialGradient(x, y, 0, x, y, 26 * k); gr.addColorStop(0, `rgba(255,220,140,${.75 * f * a + .1})`); gr.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 26 * k, 0, TAU); g.fill(); break; }
      case "russ": for (let i = 0; i < 7; i++) { const xx = x + (i - 3) * 3 * k + Math.sin(i * 3 + u * 6) * 2 * k, yy = y - 2 * k + u * (10 + i * 2) * k; g.globalAlpha = a; g.fillStyle = i % 2 ? "#3A3A40" : "#FFE8A0"; stern4(g, xx, yy, (i % 2 ? 1.2 : 1.8) * k); } break;
      case "tropfen": { const yy = y + 4 * k + ein(t, 0, .7) ** 2 * 26 * k; g.fillStyle = `rgba(220,238,250,${a})`; g.beginPath(); g.ellipse(x + 3 * k, yy, 1.6 * k, 2.4 * k, 0, 0, TAU); g.fill();
        if (t > .7) { g.strokeStyle = `rgba(255,255,255,${(1 - t) * 3})`; g.lineWidth = 1 * k; g.beginPath(); g.ellipse(x + 3 * k, y + 30 * k, (t - .7) * 30 * k, (t - .7) * 8 * k, 0, 0, TAU); g.stroke(); } break; }
      case "flocken": g.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < 7; i++) { const w = -Math.PI / 2 + (i - 3) * .35; g.beginPath(); g.arc(x + Math.cos(w) * u * 20 * k, y - 10 * k + Math.sin(w) * u * 14 * k + u * u * 10 * k, 1.5 * k, 0, TAU); g.fill(); } break;
      case "blatt": case "herz": for (let i = 0; i < 3; i++) { g.globalAlpha = a; if (s.anim === "herz") herzMalen(g, x + (i - 1) * 8 * k, y - 8 * k - u * (14 + i * 4) * k, 3 * k, "#E86A6A"); else { g.fillStyle = "#F2D24A"; g.beginPath(); g.arc(x + (i - 1) * 7 * k + Math.sin(u * 8 + i) * 3 * k, y - 10 * k - u * 14 * k, 1.6 * k, 0, TAU); g.fill(); } } break;
      case "noten": g.fillStyle = `rgba(60,50,40,${a})`; g.strokeStyle = g.fillStyle; g.lineWidth = 1 * k;
        for (let i = 0; i < 2; i++) { const xx = x + 8 * k + i * 8 * k, yy = y - 14 * k - u * 14 * k - i * 5 * k; g.beginPath(); g.ellipse(xx, yy, 2 * k, 1.5 * k, -.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(xx + 1.8 * k, yy); g.lineTo(xx + 1.8 * k, yy - 7 * k); g.stroke(); } break;
      case "falter": { const v = ein(t, .1, 1); g.fillStyle = `rgba(242,222,74,${a})`; const xx = x + v * 24 * k, yy = y - 8 * k - Math.sin(v * 9) * 5 * k - v * 10 * k, f = Math.abs(Math.sin(t * 28));
        g.beginPath(); g.ellipse(xx - 2.4 * k, yy, 2.6 * k * f + .4, 3 * k, 0, 0, TAU); g.ellipse(xx + 2.4 * k, yy, 2.6 * k * f + .4, 3 * k, 0, 0, TAU); g.fill(); break; }
    }
    g.restore();
  } });
  if (FX.raf) { cancelAnimationFrame(FX.raf); FX.raf = 0; } fxLos();
}
function z3Tippen(s) {
  const Z = z3S(), erstes = !Z.funde[s.id];
  if (erstes) { Z.funde[s.id] = heute(); S.fundstuecke = [{ id: "z3-" + s.id, tag: heute(), wer: "", text: s.t }, ...(S.fundstuecke || [])]; speichern(); }
  haptik(erstes ? "erfolg" : "auswahl");
  if (typeof z2Funkeln === "function" && !REDUCED()) z2Funkeln([s.x, s.y]);
  z3Anim(s);
  const zj = z3JetztZahl(), n = zj.n, alle = zj.h;
  const kopf = erstes ? `<span class="wer">Gefunden <span class="z3-zahl">${n} von ${alle}</span></span>` : `<span class="wer">${esc(s.name)}</span>`;
  const text = erstes ? s.t : s.n;
  setTimeout(() => { if (typeof z2Blase === "function") z2Blase([s.x, s.y - 14], kopf + esc(text), (erstes ? `Gefunden, ${n} von ${alle}: ` : s.name + ": ") + text, s.y < 420); }, REDUCED() ? 0 : 380);
  z3ZaehlerAuffrischen();
  if (erstes && alle && n >= alle) z3AlleGefunden(alle);
}
/* ---------- Abschluss (Max 31.12.): alle Dinge der Jahreszeit gefunden ----------
   Einmal je Jahreszeit: +10 Taler, ein Eintrag in den Fundstücken, nach der Fund-Blase ein Satz von Hühnchen (oder Max, wenn Hühnchen aus ist).
   Zustand: S.zauber3.fertig = { "winter-2026": "JJJJ-MM-TT" } (Winter zählt zum Jahr seines Dezembers). */
const Z3_ALLE_TALER = 10;
function z3Jahreszeit(d) {
  const dt = d || jetzt(), m = dt.getMonth() + 1, j = dt.getFullYear();
  if (m === 12 || m <= 2) return { id: "winter-" + (m === 12 ? j : j - 1), name: "Winter" };
  return m <= 5 ? { id: "fruehling-" + j, name: "Frühling" } : m <= 8 ? { id: "sommer-" + j, name: "Sommer" } : { id: "herbst-" + j, name: "Herbst" };
}
function z3AlleGefunden(alle) {
  const Z = z3S(); if (!Z.fertig || typeof Z.fertig !== "object" || Array.isArray(Z.fertig)) Z.fertig = {};
  const jz = z3Jahreszeit(); if (Z.fertig[jz.id]) return;
  Z.fertig[jz.id] = heute();
  const zahl = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"][alle] || String(alle);
  S.taler = (Number(S.taler) || 0) + Z3_ALLE_TALER;
  S.fundstuecke = [{ id: "z3-alle-" + jz.id, tag: heute(), wer: S.huhn !== false ? "huhn" : "", text: `Alle ${jz.name}-Fundstücke gefunden: ${alle} kleine Dinge im Bild. Mit der nächsten Jahreszeit kommt Neues dazu.` }, ...(S.fundstuecke || [])];
  speichern();
  try { if (typeof plaketteMalen === "function" && typeof talerStand === "function") plaketteMalen(talerStand(), true); } catch (e) { }
  const huhn = S.huhn !== false && SZ.anker && SZ.anker.huhn;
  const satz = `Alle ${zahl} gefunden. Welches war dein liebstes?`;
  const unter = `+${Z3_ALLE_TALER} Taler · Steht jetzt in deinen Fundstücken. Mit der nächsten Jahreszeit kommt Neues ins Bild.`;
  setTimeout(() => {
    if (!document.getElementById("bild-gross") || (typeof SHEETS !== "undefined" && SHEETS.length) || typeof z2Blase !== "function") { toast(`${satz}\n+${Z3_ALLE_TALER} Taler`, { erfolg: true, dauer: 6000 }); return; }
    const P = huhn ? SZ.anker.huhn : [500, 300];
    if (huhn && typeof z2Funkeln === "function" && !REDUCED()) z2Funkeln(P); // ein kurzer Glanz am Hühnchen (≤ 1,2 s)
    haptik("erfolg");
    z2Blase(P, `<span class="wer">${huhn ? "Hühnchen" : "Max"}</span>${esc(satz)}<span class="wb-unter">${esc(unter)}</span>`, (huhn ? "Hühnchen: " : "Max: ") + satz + " " + unter, P[1] < 300);
  }, REDUCED() ? 3000 : 5000);
}
// Fenster-Ebene, Capture: läuft vor den Klick-Wächtern auf document (Funkeln, Gäste, Orte) – entscheidet selbst, wer gewinnt
addEventListener("click", ev => {
  const c = ev.target && ev.target.closest ? ev.target.closest("#bild-gross") : null; if (!c || !SZ.sk) return;
  if (typeof LUPE !== "undefined" && LUPE.gezogen) return; // Ziehen/Halten bleibt bei der Lupe
  const r = c.getBoundingClientRect(), s = z3DingBei((ev.clientX - r.left - SZ.ox) / SZ.sk, (ev.clientY - r.top - SZ.oy) / SZ.sk);
  if (!s) return;
  ev.stopImmediatePropagation(); ev.preventDefault(); if (typeof lupeWeg === "function") lupeWeg(); if (typeof wbHilfeWeg === "function") wbHilfeWeg();
  z3Tippen(s);
}, true);

/* ---------- Die alten Fundstücke: sichtbar, aber still ---------- */
z2StelleBei = function () { return null; };           // zauber2.js: Fundstellen reagieren nicht mehr (gezeichnet werden sie weiter)
/* Lupe: zeigt jetzt die neuen Dinge (ohne sie zu zählen); die alten Lupen-Funde schweigen */
function z3Vignette(s) {
  return (g, n) => { vHimmel(g, n, 120); vBoden(g, n ? "#3E4A5E" : "#D8D4C4", 92); g.save(); g.translate(60, 62); g.scale(3, 3); g.translate(-s.x, -s.y); z3Malen(g, s, n ? .6 : 0); g.restore(); };
}
entdeckbar = function () { return z3Heute().map(s => ({ id: "z3-" + s.id, name: s.name, x: s.x, y: s.y, r: 30, text: z3Gefunden(s.id) ? s.name : "Da ist etwas. Tipp kurz drauf!", mal: z3Vignette(s) })); };
(function () { const alt = entdecktMerken; entdecktMerken = function (id) { return typeof id === "string" && id.startsWith("z3-") ? false : alt(id); }; })();
/* Zähler: nur die neuen; der alte Fortschritt bleibt in S.entdeckt/S.zauber2 */
entdeckFest = function () { return Z3_DINGE; };
entdecktZahl = () => z3Zahl();
entdecktText = function () {
  const { n, h, spaeter } = z3JetztZahl();
  if (!h) return z3Still() ? "Ab morgen ist im Bild etwas Neues versteckt." : "";
  return n ? `Neu im Bild: ${n} von ${h} gefunden${spaeter ? ", weitere kommen mit den Jahreszeiten." : n < h ? "." : " – alle beisammen."}` : A("Neu im Bild: kleine Dinge, die vorher nicht da waren. Tipp drauf, wenn du eins entdeckst.", "Neu im Bild: kleine Dinge, die vorher nicht da waren. Tippen Sie drauf, wenn Sie eins entdecken.");
};
function z3ZaehlerHTML() {
  const { n, h } = z3JetztZahl();
  // Blindtest 2: Rita hielt das Funkeln des Tages (Schneemann) für ein neues Ding – der Zähler sagt, was er zählt
  const t = !h ? (z3Still() && S.onboard ? "Ab morgen ist im Bild etwas Neues versteckt." : "") : n >= h ? `Neu im Bild: alle ${h} gefunden. Mit der nächsten Jahreszeit kommen weitere.` : `Neu im Bild: ${n} von ${h} gefunden. Das Funkeln des Tages zählt nicht dazu.`;
  if (!t) return `<span class="z3-zaehler" id="z3-zaehler" hidden></span>`;
  return `<span class="z3-zaehler" id="z3-zaehler">${esc(t)}</span>`;
}
/* Spielerei-Blase (scene.js fxBlase): beim ersten Tipp des Tages ein leiser Satz, dass das Funkeln nicht zu den neuen Dingen zählt */
(function () {
  if (typeof fxBlase !== "function") return;
  const alt = fxBlase;
  fxBlase = function (s, satz, taler) {
    alt(s, satz, taler);
    try { const { n, h } = z3JetztZahl(); if (!taler || !h || n >= h) return;
      const b = FX.cv && FX.cv.parentElement, el = b && b.querySelector(".bild-blase:not(.z2-blase)"); if (!el) return;
      el.insertAdjacentHTML("beforeend", `<span class="wb-unter z3-funkel-unter">Das Funkeln von heute. Die neuen Dinge im Bild zählen extra.</span>`);
      if (el.getBoundingClientRect().top < b.getBoundingClientRect().top + 4 && !el.classList.contains("unten")) { el.classList.add("unten"); const [, y] = fxP(s.anker()); el.style.top = (y + 30) + "px"; }
    } catch (e) { }
  };
})();
function z3ZaehlerAuffrischen() { const el = document.getElementById("z3-zaehler"); if (el) el.outerHTML = z3ZaehlerHTML(); }
/* Das Bild in Worten */
(function () {
  const alt = bildBeschreibung;
  bildBeschreibung = function (M) {
    const z = alt(M);
    try { const F = z3Heute().filter(s => z3Gefunden(s.id)); if (F.length) z.push(`Neu entdeckt: ${F.map(s => s.name).join(", ")}.`); } catch (e) { }
    return z;
  };
})();
