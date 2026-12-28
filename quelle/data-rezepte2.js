/* ============================================================
   Besondere Rezepte (Runde 2, 27.12.): drei Rezepthefte im Kramladen, je drei Sonntags- und Festtagsgerichte.
   Max: „richtig besondere Rezepte, die echt gut zu Rita passen, für Taler zu kaufen“.
   Eigene Rezepte in eigenen Worten nach regionalen Klassikern (Berlin/Brandenburg, Schweden, Feste im Jahr), leicht umgesetzt:
   fettarm, Eiweiß im Blick (etwa 25 g je Portion, beim Nachtisch weniger), Salz sparsam (Brühe höchstens 1 TL, „eine Prise“).
   Lebensmittelsicherheit (immunsupprimiert): Fisch, Fleisch und Eier ganz durchgegart, TK-Kräuter immer mitgekocht (≥ 2 Minuten),
   keine Rohmilch, kein roher oder kalt geräucherter Fisch, kein Alkohol. Stoma: Faseriges klein und weich, ganze Gewürze herausnehmen.
   Steht nach data-essen2.js. Gerichte im Format von data-essen2.js, zusätzlich:
     premium: true · ware: ID des Hefts (sichtbar im Essensplan erst nach dem Kauf: !g.premium || S.gekauft[g.ware || g.id])
     zm: Zutaten mit Mengen (fürs Heft) · herkunft: ein Satz Geschichte
   Laden und Heft-Blatt: rezepte2.js. IDs nie löschen, nur verstecken (aus: true).
   Quellen der Geschichten: berlin.de (Teltower Rübchen, Goethe), Wikipedia „Kalops“ (Cajsa Warg 1755, „collops“),
   whats4eats „hovmästarsås“, Salzburgerland-Magazin „Neunkräutersuppe am Gründonnerstag“.
   ============================================================ */
D.rezeptHefte = [
  { id: "rz-heft-mark", name: "Rezeptheft „Sonntags in der Mark“", kurz: "Sonntags in der Mark", preis: 150,
    text: "Drei Sonntagsessen aus Berlin und Brandenburg, leicht gekocht: Havelzander mit Meerrettichsoße, Teltower Rübchen mit Hähnchen und Königsberger Klopse aus Pute. Nach dem Kauf stehen sie auch im Essensplan.",
    gerichte: ["rz-zander", "rz-teltower", "rz-klopse"] },
  { id: "rz-heft-schweden", name: "Rezeptheft „Schwedische Festtafel“", kurz: "Schwedische Festtafel", preis: 150,
    text: "Drei Gerichte von der schwedischen Festtafel: Fischsuppe mit Safran, Ofenlachs mit Senf-Dill-Soße und Kalops, der Rindertopf mit Piment. Nach dem Kauf stehen sie auch im Essensplan.",
    gerichte: ["rz-fischsuppe", "rz-ofenlachs", "rz-kalops"] },
  { id: "rz-heft-jahr", name: "Rezeptheft „Durchs Jahr“", kurz: "Durchs Jahr", preis: 150,
    text: "Drei Rezepte, die ihre Jahreszeit kennen: grüne Kräutersuppe zu Gründonnerstag, Rhabarberkompott mit Vanillequark und Kürbis-Apfel-Suppe mit Hähnchen. Nach dem Kauf stehen sie auch im Essensplan.",
    gerichte: ["rz-kraeutersuppe", "rz-rhabarber", "rz-kuerbis"] }
];
D.laden.push(...D.rezeptHefte.map(h => ({ id: h.id, gruppe: "Besondere Rezepte", name: h.name, preis: h.preis, text: h.text, icon: "topf" })));

D.gerichte.push(
  /* ---------- Sonntags in der Mark ---------- */
  { id: "rz-zander", premium: true, ware: "rz-heft-mark", name: "Havelzander mit Meerrettichsoße und Petersilienkartoffeln", min: 25, halt: "lang", mark: "gut", kcal: 450, fuer: 1,
    herkunft: "Zander aus Havel und Müggelsee gehört in Berlin seit jeher auf die Sonntagstafel, und der Meerrettich dazu wächst seit Jahrhunderten im Spreewald.",
    z: ["Zanderfilet (TK)", "Kartoffeln", "Meerrettich (Glas)", "Fettarme Milch", "TK-Petersilie", "Zitrone"],
    zm: ["150 g Zanderfilet (TK, am Vortag im Kühlschrank aufgetaut)", "250 g Kartoffeln", "150 ml fettarme Milch", "2 gestrichene TL Speisestärke", "1–2 TL Meerrettich aus dem Glas", "1 TL mittelscharfer Senf", "1 EL TK-Petersilie", "1 TL Öl, Zitrone, Pfeffer, eine Prise Salz"],
    tipp: "Wer Meerrettich nur zart mag, nimmt einen Teelöffel und rührt dafür etwas mehr Senf ein.", so: [
      "250 g Kartoffeln schälen, vierteln und in leicht gesalzenem Wasser etwa 20 Minuten weich kochen.",
      "150 ml fettarme Milch mit 2 gestrichenen TL Stärke verrühren und unter Rühren aufkochen. 1–2 TL Meerrettich und 1 TL Senf einrühren, mit Pfeffer und einem Spritzer Zitrone abschmecken.",
      "Den Zander trocken tupfen und in 1 TL Öl bei mittlerer Hitze auf der Hautseite 4 Minuten braten, wenden und weitere 3–4 Minuten braten, bis er innen weiß ist und sich in Blättchen teilt.",
      "Die Kartoffeln abgießen, 1 EL TK-Petersilie dazugeben und im heißen Topf 2 Minuten schwenken. Alles mit der warmen Soße anrichten."] },
  { id: "rz-teltower", premium: true, ware: "rz-heft-mark", name: "Glasierte Teltower Rübchen mit Hähnchenbrust und Püree", min: 30, halt: "mittel", mark: "gut", kcal: 500, fuer: 1,
    herkunft: "Die kleinen weißen Rübchen aus Teltow, gleich südlich von Berlin, ließ sich schon Goethe jedes Jahr nach Weimar schicken. Ihre Zeit ist Herbst und Winter.",
    z: ["Teltower Rübchen", "Hähnchenbrust", "Kartoffeln", "Fettarme Milch", "Honig", "Gemüsebrühe"],
    zm: ["200 g Teltower Rübchen (oder Mairübchen, außerhalb der Saison Möhren)", "1 Hähnchenbrust (130 g)", "250 g mehligkochende Kartoffeln", "80 ml fettarme Milch", "1 TL Honig", "½ TL Gemüsebrühe", "2 TL Öl, Muskat, Pfeffer"],
    tipp: "Die Rübchen dünn schälen und lieber eine Minute länger schmoren, dann werden sie butterweich.", so: [
      "250 g Kartoffeln schälen, würfeln und etwa 20 Minuten weich kochen. Abgießen, mit 80 ml warmer fettarmer Milch und etwas Muskat zu Püree stampfen.",
      "Die Rübchen schälen und halbieren (größere vierteln). In 1 TL Öl 2 Minuten anbraten, 1 TL Honig darüber, kurz glänzen lassen, dann 100 ml Wasser mit ½ TL Brühe angießen.",
      "Zugedeckt bei kleiner Hitze 12–15 Minuten schmoren, bis sie ganz weich sind. Den Deckel abnehmen und die Flüssigkeit sirupartig einkochen lassen.",
      "Die Hähnchenbrust in 1 TL Öl bei mittlerer Hitze je Seite 5–6 Minuten braten, bis sie innen weiß ist und der Saft klar läuft. In Scheiben schneiden und mit Rübchen und Püree anrichten."] },
  { id: "rz-klopse", premium: true, ware: "rz-heft-mark", name: "Königsberger Klopse aus Pute mit Kapernsoße", min: 30, halt: "frisch", mark: "gut", kcal: 540, fuer: 2,
    herkunft: "Benannt nach Königsberg in Ostpreußen, in Berlin seit über hundert Jahren ein Sonntagsessen. Hier aus magerem Putenhack und mit einer Soße ohne Sahne.",
    z: ["Putenhackfleisch", "Eier", "Semmelbrösel", "Zwiebeln", "Kapern", "Fettarme Milch", "Kartoffeln", "Zitrone", "Lorbeerblatt"],
    zm: ["300 g Putenhackfleisch (für 2 Portionen)", "1 Ei", "2 EL Semmelbrösel", "½ kleine Zwiebel", "1 Lorbeerblatt", "1 TL Gemüsebrühe", "200 ml fettarme Milch", "2 gestrichene TL Speisestärke", "2 TL Kapern", "500 g Kartoffeln", "Zitrone, Pfeffer"],
    tipp: "Die zweite Portion hält im Kühlschrank bis übermorgen. Ganz heiß aufwärmen, bis die Soße blubbert.", so: [
      "500 g Kartoffeln schälen und etwa 20 Minuten weich kochen. Die halbe Zwiebel sehr fein reiben, mit 300 g Putenhack, 1 Ei, 2 EL Semmelbröseln und Pfeffer verkneten und mit nassen Händen 8 Klopse formen.",
      "400 ml Wasser mit 1 TL Brühe und dem Lorbeerblatt aufkochen. Die Klopse hineinlegen und bei kleiner Hitze 12–15 Minuten ziehen lassen, bis sie innen nicht mehr rosa sind. Herausheben, das Lorbeerblatt weg.",
      "200 ml fettarme Milch mit 2 TL Stärke verrühren, in 250 ml von der Brühe gießen und unter Rühren aufkochen. 2 TL Kapern fein hacken, dazugeben, mit Zitronensaft und Pfeffer abschmecken.",
      "Die Klopse 2 Minuten in der Soße heiß werden lassen und mit den Kartoffeln essen."] },

  /* ---------- Schwedische Festtafel ---------- */
  { id: "rz-fischsuppe", premium: true, ware: "rz-heft-schweden", name: "Schwedische Fischsuppe mit Safran", min: 30, halt: "lang", mark: "gut", kcal: 400, fuer: 2,
    herkunft: "In Schweden kommt zu Festtagen gern eine helle Fischsuppe auf den Tisch, gelb vom Safran wie die Lussekatter im Dezember.",
    z: ["Kabeljau oder Seelachs (TK)", "Kartoffeln", "Möhren", "Lauch", "Safran", "Tomatenmark", "Fettarme Milch", "TK-Dill", "Brot"],
    zm: ["300 g Kabeljau- oder Seelachsfilet (TK, für 2 Portionen)", "250 g festkochende Kartoffeln", "1 Möhre", "1 Stück Lauch (nur der helle Teil)", "1 Döschen Safran (0,1 g)", "1 EL Tomatenmark", "1 TL Gemüsebrühe", "150 ml fettarme Milch", "1 EL TK-Dill", "1 TL Öl", "2 Scheiben Brot"],
    tipp: "Den Fisch erst zum Schluss hinein, dann bleibt er saftig und zerfällt nicht.", so: [
      "Kartoffeln und Möhre schälen und klein würfeln, den hellen Lauch in feine Ringe schneiden. In 1 TL Öl 3 Minuten andünsten, 1 EL Tomatenmark kurz mitrösten.",
      "600 ml Wasser, 1 TL Brühe und den Safran dazugeben und zugedeckt 15 Minuten köcheln, bis alles weich ist.",
      "Den Fisch (aufgetaut oder gefroren) in mundgerechte Stücke schneiden, mit 150 ml Milch in die Suppe geben und bei kleiner Hitze 6–8 Minuten ziehen lassen (gefroren 10–12), bis er innen weiß ist und zerfällt.",
      "1 EL TK-Dill einrühren und 2 Minuten mitziehen lassen. Mit Pfeffer abschmecken, je eine Scheibe Brot dazu."] },
  { id: "rz-ofenlachs", premium: true, ware: "rz-heft-schweden", name: "Ofenlachs mit warmer Senf-Dill-Soße und Kartoffeln", min: 15, dauer: 20, dauerWo: "im Ofen", halt: "frisch", mark: "gut", kcal: 500, fuer: 1,
    herkunft: "Die Senf-Dill-Soße heißt in Schweden hovmästarsås, Oberkellnersoße. Sonst gehört sie zum rohen Graved Lachs, hier kommt sie warm zum Lachs aus dem Ofen.",
    z: ["Lachsfilet", "Kartoffeln", "Joghurt 1,5 %", "Süßer Senf", "TK-Dill", "Zitrone"],
    zm: ["125 g Lachsfilet", "250 g Kartoffeln", "100 g Joghurt (1,5 %)", "1 gehäufter TL süßer Senf", "1 TL mittelscharfer Senf", "1 gestrichener TL Speisestärke", "1 EL TK-Dill", "Zitrone, Pfeffer, eine Prise Salz"],
    tipp: "Ein paar Gurkenscheiben, geschält und kurz in der Pfanne erwärmt, passen gut dazu.", so: [
      "Den Ofen auf 180 °C vorheizen (Umluft 160 °C). 250 g Kartoffeln schälen und etwa 20 Minuten kochen.",
      "Den Lachs in eine kleine Form legen, mit Zitrone beträufeln, pfeffern und 15–18 Minuten garen, bis er sich in Lamellen teilen lässt und innen nicht mehr glasig ist.",
      "Für die Soße 100 g Joghurt mit 1 TL Stärke, beiden Senfsorten und 1 EL TK-Dill in einem kleinen Topf verrühren und bei kleiner Hitze unter Rühren 2–3 Minuten heiß werden lassen, nicht kochen.",
      "Lachs, Kartoffeln und Soße zusammen anrichten."] },
  { id: "rz-kalops", premium: true, ware: "rz-heft-schweden", name: "Kalops – schwedischer Rindertopf mit Piment", min: 20, dauer: 90, dauerWo: "im Topf, von allein", halt: "mittel", kcal: 490, fuer: 2,
    herkunft: "Kalops steht schon 1755 im Kochbuch von Cajsa Warg. Der Name kommt vom englischen „collops“, Fleischscheiben, und Piment und Lorbeer geben ihm seinen Duft.",
    z: ["Rindergulasch (mager, aus der Keule)", "Zwiebeln", "Möhren", "Kartoffeln", "Piment", "Lorbeerblatt", "Gemüsebrühe", "Rote Bete (gegart, vakuumverpackt)"],
    zm: ["300 g mageres Rindergulasch aus der Keule (für 2 Portionen)", "1 Zwiebel", "2 Möhren", "1 EL Mehl", "8 Pimentkörner", "2 Lorbeerblätter", "1 TL Gemüsebrühe", "500 g Kartoffeln", "150 g gegarte Rote Bete (vakuumverpackt)", "2 TL Öl, Pfeffer"],
    tipp: "Rotes Fleisch lieber ab und zu. Der zweite Teil schmeckt aufgewärmt am nächsten Tag fast noch besser.", so: [
      "Das Fleisch in kleine Würfel schneiden, Zwiebel fein würfeln, Möhren schälen und in Scheiben schneiden. Piment und Lorbeer in ein Tee-Ei geben.",
      "Das Fleisch in 2 TL Öl portionsweise rundum anbraten, die Zwiebel 2 Minuten mitbraten, 1 EL Mehl darüberstäuben und kurz anschwitzen.",
      "400 ml Wasser mit 1 TL Brühe angießen, Tee-Ei und Möhren dazu. Zugedeckt bei kleiner Hitze 80–90 Minuten schmoren, bis das Fleisch ganz zart ist. Das Tee-Ei herausnehmen.",
      "In der letzten halben Stunde 500 g Kartoffeln kochen. Die Rote Bete in Scheiben schneiden und in einem kleinen Topf mit einem Schluck Wasser 3 Minuten erwärmen. Alles zusammen anrichten."] },

  /* ---------- Durchs Jahr ---------- */
  { id: "rz-kraeutersuppe", premium: true, ware: "rz-heft-jahr", name: "Grüne Kräutersuppe zu Gründonnerstag mit Ei", min: 25, halt: "lang", mark: "gut", kcal: 450, fuer: 1,
    herkunft: "Am Gründonnerstag kommt in vielen Gegenden eine grüne Suppe aus den ersten Kräutern des Jahres auf den Tisch, oft aus neun verschiedenen. Die TK-Mischung macht es das ganze Jahr leicht.",
    z: ["Kartoffeln", "TK-Kräutermischung", "TK-Blattspinat", "Fettarme Milch", "Eier", "Magerquark", "Gemüsebrühe"],
    zm: ["200 g mehligkochende Kartoffeln", "75 g TK-Kräutermischung (z. B. 8 Kräuter)", "50 g TK-Blattspinat, gehackt", "400 ml Wasser", "½ TL Gemüsebrühe", "100 ml fettarme Milch", "50 g Magerquark", "2 Eier", "1 TL Öl, Muskat, Pfeffer"],
    tipp: "Eine Scheibe Vollkornbrot dazu, dann hält die Suppe bis zum Abend.", so: [
      "Die Eier 10 Minuten hart kochen, abschrecken und pellen.",
      "200 g Kartoffeln schälen, klein würfeln und in 1 TL Öl kurz andünsten. 400 ml Wasser und ½ TL Brühe dazu, 15 Minuten weich köcheln.",
      "Kräuter und Spinat gefroren dazugeben und 4 Minuten sprudelnd mitkochen, bis alles richtig heiß ist. 100 ml Milch angießen und die Suppe ganz fein pürieren.",
      "Vom Herd nehmen, 50 g Magerquark einrühren, mit Muskat und Pfeffer abschmecken. Die Eier halbieren und in die Suppe legen."] },
  { id: "rz-rhabarber", premium: true, ware: "rz-heft-jahr", art: "klein", suess: true, name: "Rhabarberkompott mit Vanillequark", min: 15, halt: "mittel", mark: "gut", kcal: 220, fuer: 2,
    herkunft: "Rhabarber ist das erste Obst aus dem Garten, obwohl er eigentlich ein Gemüse ist. In Berliner Kleingärten wird er im Mai geerntet, sonst gibt es ihn tiefgekühlt.",
    z: ["Rhabarber", "Magerquark", "Fettarme Milch", "Zucker", "Vanillezucker", "Speisestärke"],
    zm: ["400 g Rhabarber (oder TK-Rhabarber, für 2 Portionen)", "2 EL Zucker", "50 ml Wasser", "1 TL Speisestärke", "300 g Magerquark", "4 EL fettarme Milch", "1 Päckchen Vanillezucker"],
    tipp: "Ein Teil vom Zucker darf weg, wenn der Rhabarber schön rot ist. Der zweite Teil hält gekühlt zwei Tage.", so: [
      "Den Rhabarber waschen, die Fäden abziehen und in kleine Stücke schneiden.",
      "Mit 2 EL Zucker und 50 ml Wasser aufkochen und 5–6 Minuten köcheln, bis er weich zerfällt (TK-Rhabarber 8 Minuten). 1 TL Stärke in wenig Wasser anrühren, einrühren und einmal aufkochen.",
      "300 g Magerquark mit 4 EL Milch und dem Vanillezucker glatt rühren.",
      "Den Quark auf zwei Schälchen verteilen und das warme Kompott darübergeben."] },
  { id: "rz-kuerbis", premium: true, ware: "rz-heft-jahr", name: "Kürbis-Apfel-Suppe mit Hähnchen", min: 30, halt: "mittel", mark: "gut", kcal: 420, fuer: 2,
    herkunft: "Hokkaido-Kürbis wächst längst auch in Brandenburg. Mit einem säuerlichen Apfel aus Werder an der Havel wird daraus eine Herbstsuppe, die nach Erntedank schmeckt.",
    z: ["Hokkaido-Kürbis", "Äpfel", "Zwiebeln", "Hähnchenbrust", "Fettarme Milch", "Gemüsebrühe", "Majoran"],
    zm: ["600 g Hokkaido-Kürbis (für 2 Portionen)", "1 säuerlicher Apfel", "1 kleine Zwiebel", "250 g Hähnchenbrust", "700 ml Wasser", "1 TL Gemüsebrühe", "100 ml fettarme Milch", "1 TL Öl, Majoran, Muskat, Pfeffer"],
    tipp: "Die Schale vom Hokkaido wird beim Kochen weich und darf mit in den Topf. Wer empfindlich ist, schält ihn trotzdem.", so: [
      "Den Kürbis entkernen und würfeln, Apfel schälen und würfeln, die Zwiebel fein hacken. In 1 TL Öl 3 Minuten andünsten.",
      "700 ml Wasser und 1 TL Brühe dazugeben und zugedeckt 15–20 Minuten köcheln, bis alles weich ist. Mit 100 ml Milch ganz fein pürieren.",
      "Die Hähnchenbrust in kleine Würfel schneiden, in die Suppe geben und bei kleiner Hitze 8–10 Minuten ziehen lassen, bis die Würfel innen weiß sind.",
      "Mit Majoran, Muskat und Pfeffer abschmecken."] }
);
