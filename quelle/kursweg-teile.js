/* ============================================================
   Kurs-Weg (kursweg.js): die Abschluss-Geschenke für den Kleiderschrank.
   Muss VOR main.js stehen (wie salon.js/hp.js): skinsMigrieren() läuft beim Start und wirft unbekannte IDs weg.
   Je geschaffter Kurs ein Doktorhut für Hühnchen (ChatGPT nachtblau, Claude rostrot). Nicht kaufbar.
   ============================================================ */
function kwHut(id, kurs, name, band, brett, kante, quaste) {
  return { id, fuer: "huhn", fach: "kopf", geschenk: "kurs-" + kurs, name, es: "den Hut",
    text: kurs === "chatgpt" ? "Für den geschafften Crashkurs ChatGPT. Hühnchen trägt ihn etwas schief. Absichtlich, sagt es." : "Für den geschafften Workshop Claude. Die Quaste wackelt beim Nicken. Hühnchen nickt seitdem öfter.",
    s: { kopf: [SP("M50.6 23 Q64 19.4 77.4 23 L76.6 15.6 Q64 12.6 51.4 15.6Z", band), SL("M50.8 22.8 Q64 19.4 77.2 22.8", kante, .9),
      SP("M40.6 13.4 L63.4 5.6 L87.4 12.6 L64.6 20.4Z", brett), SP("M40.6 13.4 L64.6 20.4 L64.6 21.8 L40.6 14.8Z", kante), SP("M64.6 20.4 L87.4 12.6 L87.4 14 L64.6 21.8Z", kante, { op: .8 }),
      SC(64, 13, 1.7, quaste), SL("M64 13 Q77 14.4 81.4 19.4", quaste, 1.2), SE(81.8, 22.6, 1.7, 3.2, quaste)] },
    f: { kopf: [SP("M53.6 24 Q68 20.4 82.4 24 L81.6 16.6 Q68 13.6 54.4 16.6Z", band), SL("M53.8 23.8 Q68 20.4 82.2 23.8", kante, .9),
      SP("M45 13.8 L68 7.4 L91 13.8 L68 20.2Z", brett), SP("M45 13.8 L68 20.2 L68 21.6 L45 15.2Z", kante), SP("M68 20.2 L91 13.8 L91 15.2 L68 21.6Z", kante, { op: .8 }),
      SC(68, 13.8, 1.7, quaste), SL("M68 13.8 Q82 15 86.4 20.4", quaste, 1.2), SE(86.8, 23.6, 1.7, 3.2, quaste)] },
    hoch: 4, vbKopf: "36 -2 60 60", vbFront: "38 -2 60 60" };
}
var KW_HUETE = { chatgpt: "h-kurshut-blau", claude: "h-kurshut-rost" };
if (typeof D_SKINS !== "undefined" && typeof SKIN_MAP !== "undefined") {
  for (const s of [kwHut("h-kurshut-blau", "chatgpt", "Doktorhut, nachtblau", "#2A3558", "#33406A", "#1C2440", "#E2B13C"),
                   kwHut("h-kurshut-rost", "claude", "Doktorhut, rostrot", "#8E3F2A", "#A84E34", "#6A2E1E", "#F2D27A")])
    if (!SKIN_MAP[s.id]) { D_SKINS.push(s); SKIN_MAP[s.id] = s; }
  if (typeof GESCHENK_WANN === "object") { GESCHENK_WANN["kurs-chatgpt"] = "für den geschafften Crashkurs ChatGPT"; GESCHENK_WANN["kurs-claude"] = "für den geschafften Workshop Claude"; }
}
