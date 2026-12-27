/* ============================================================
   Ideen 3 (Auftrag 27.12.2026, Punkt 7, Team IDEEN): mehr kreative Kleinigkeiten für den Winter, vor allem drinnen –
   malen, schreiben, fotografieren, Natur sammeln, Handarbeit, ein bisschen Ordnung und Stillsitzen.
   Alles mit Dingen, die im Haus sind (Tee, Kaffeefilter, Wollreste, Korken, Zwiebelschalen, alter Kalender).
   - IDs SD900–SD945 sind neu; nichts Bestehendes wird gelöscht oder umbenannt.
   - uhr: true = im Ideen-Blatt gibt es die kleine Uhr (5 / 10 Min., aufgabenuhr.js). Ohne Angabe entscheidet die Tätigkeit.
   - monate wie in data-ideen2.js (Saisonfilter ideeInSaison in views.js).
   - D.stattDaddeln ist seit data-hp.js ein Getter: darum über den Setter anhängen, nie push().
   ============================================================ */
(() => {
  const W = [11, 12, 1, 2], SCHNEE = [12, 1, 2], JW = [12, 1];
  const neu = [
    /* ---------- Malen und Zeichnen ---------- */
    { id: "SD900", titel: "Der Forst in Tee gemalt", text: "Wie sieht der Forst aus, wenn man ihn nur mit Schwarztee malt? Ein kalter Teebeutel ist der Pinsel, und die Kiefern werden sepiabraun wie auf alten Fotos.", min: 15, tf: "BC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel", uhr: true },
    { id: "SD901", titel: "Zehn Minuten für einen Apfel", text: "Was entdeckst du an einem Apfel, wenn du ihn zehn Minuten lang zeichnest? Erst der Umriss, dann der Glanz, zuletzt der kleine Schatten, auf dem er sitzt.", min: 10, tf: "BCD", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "stift", uhr: true },
    { id: "SD902", titel: "Eisblumen abmalen", text: "Hat der Frost heute Nacht ans Fenster gemalt? Mit einem weißen Stift auf dunklem Papier lassen sich die Farne nachzeichnen, bevor die Heizung sie zurückholt.", min: 10, tf: "BC", kat: "Kreativ", haltung: "im Sitzen, am Fenster", t: "handarbeit", icon: "stift", monate: SCHNEE, uhr: true },
    { id: "SD903", titel: "Eine Linie, die nicht abreißt", text: "Kannst du den Blick aus deinem Fenster in einer einzigen Linie zeichnen, ohne den Stift abzusetzen? Dächer, Baum, Laterne, alles hängt an einem Faden.", min: 10, tf: "BC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "stift", uhr: true },
    { id: "SD904", titel: "Ein Fächer aus Winterhimmel", text: "Welche Farbe hat der Himmel heute um vier? Jeden Tag einen Streifen auf eine Karteikarte malen, und nach einer Woche hältst du einen Fächer aus Grau, Rosa und Taubenblau in der Hand.", min: 5, tf: "ABCD", kat: "Kreativ", haltung: "im Sitzen, am Fenster", t: "handarbeit", icon: "pinsel", monate: W, uhr: true },
    { id: "SD905", titel: "Stempel aus Korken", text: "Liegen noch Korken in der Schublade? Ein Sternchen oder ein Herz hineinritzen, in Wasserfarbe tupfen, und Packpapier wird zu Geschenkpapier.", min: 20, tf: "BC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel", uhr: true },
    { id: "SD937", titel: "Schneeflocken aus Kaffeefiltern", text: "Was wird aus einem runden Kaffeefilter, wenn du ihn dreimal faltest und an den Kanten kleine Zacken schneidest? Aufgefaltet hängt eine Schneeflocke am Fenster, und keine gleicht der anderen.", min: 15, tf: "BCD", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "stern", monate: W, uhr: true },
    { id: "SD942", titel: "Ein zweites Hühnchen", text: "Magst du Hühnchen einen Doppelgänger basteln? Eine Papprolle, gelbes Papier, ein roter Kamm aus einem Rest Tonpapier, und schon sitzen zwei auf der Fensterbank und tun wichtig.", min: 20, tf: "BC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel", uhr: true },

    /* ---------- Schreiben ---------- */
    { id: "SD906", titel: "Ein Brief an den Winter", text: "Was würdest du dem Winter schreiben, wenn er Post bekäme? Ein paar Zeilen, gern frech, gern dankbar, und dann ins Buch legen bis zum ersten Krokus.", min: 10, tf: "BCD", kat: "Kreativ", haltung: "im Sitzen", t: "tagebuch", icon: "feder", monate: W, uhr: true },
    { id: "SD907", titel: "Elf Wörter vom Fenster", text: "Magst du ein Elfchen schreiben? Ein Wort, dann zwei, drei, vier und zum Schluss wieder eins: elf Wörter über das, was gerade vor deinem Fenster passiert.", min: 10, tf: "BCD", kat: "Kreativ", haltung: "im Sitzen", t: "tagebuch", icon: "feder", uhr: true },
    { id: "SD908", titel: "Ein Rezept aus dem Kopf", text: "Welches Rezept kennst du nur aus dem Kopf? Aufschreiben, mit allem, was in keinem Kochbuch steht: „eine Handvoll“, „bis es gut riecht“.", min: 15, tf: "BC", kat: "Erinnern", haltung: "im Sitzen", t: "erinnern", icon: "feder", uhr: true },
    { id: "SD909", titel: "Post für dich im Sommer", text: "Was möchtest du dir selbst im Juli erzählen? Eine Postkarte schreiben, „Erst im Sommer öffnen“ draufsetzen und zwischen die Sommersachen im Schrank stecken.", min: 10, tf: "BC", kat: "Kreativ", haltung: "im Sitzen", t: "tagebuch", icon: "brief", monate: W, uhr: true },
    { id: "SD910", titel: "Dein schwedisches Wort des Tages", text: "Welches schwedische Wort passt zu heute, „mysig“, „snö“ oder „fika“? Aufschreiben, ein kleines Bild daneben, und am Ende der Woche liegt ein Wörterbuch nur für dich da.", min: 5, tf: "ABCD", kat: "Schwedisch", haltung: "im Sitzen", t: "gelernt", icon: "sprechen", uhr: true },
    { id: "SD941", titel: "Dein Jahr in zwölf Zetteln", text: "Was war im März, was im August? Für jeden Monat von 2026 einen Zettel mit einer Erinnerung, und alle zusammen in ein Glas, das im neuen Jahr auf dem Regal steht.", min: 20, tf: "BCD", kat: "Erinnern", haltung: "im Sitzen", t: "erinnern", icon: "feder", monate: JW, bis: "2027-01-31", uhr: true },

    /* ---------- Fotografieren ---------- */
    { id: "SD911", titel: "Fünf Fotos in Rot", text: "Was ist in deiner Wohnung alles rot? Fünf Fotos, nur diese eine Farbe: Tasse, Wollknäuel, Apfel, ein Buchrücken, vielleicht Hühnchens Kamm auf einem Bild.", min: 10, tf: "BCD", kat: "Handy", haltung: "im Stehen", t: "foto", icon: "kamera" },
    { id: "SD912", titel: "Das Licht um drei", text: "Wie verändert sich eine Ecke deiner Wohnung, wenn die Wintersonne so tief steht? Eine Woche lang jeden Tag um drei dasselbe Foto, und zum Schluss nebeneinander anschauen.", min: 5, tf: "ABCD", kat: "Handy", haltung: "im Stehen", t: "foto", icon: "kamera", monate: W },
    { id: "SD913", titel: "Ganz nah ran", text: "Wie sieht ein Wollknäuel aus, wenn man ganz nah rangeht? Das Handy bis auf zwei Fingerbreit an Zucker, Pullover oder Raureif halten, und aus der Kleinigkeit wird eine Landschaft.", min: 10, tf: "BC", kat: "Handy", haltung: "im Sitzen", t: "foto", icon: "lupe" },

    /* ---------- Natur sammeln ---------- */
    { id: "SD914", titel: "Ein Wintersträußchen vom Wegrand", text: "Was liegt im Forst am Wegrand und passt in eine Vase? Ein abgebrochener Kiefernzweig, zwei Hagebutten, ein Stück Flechte, zu Hause in ein Marmeladenglas, und der Wald steht auf dem Küchentisch.", min: 30, tf: "AB", kat: "Draußen & Wald", haltung: "unterwegs", t: "natur", icon: "blatt", monate: W },
    { id: "SD915", titel: "Zapfen mit Schneehauben", text: "Bringst du drei Kiefernzapfen vom Spaziergang mit? Die Spitzen mit etwas weißer Farbe betupfen, und sie sehen aus, als hätte es nur auf sie geschneit.", min: 15, tf: "BC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "blatt", monate: W, uhr: true },
    { id: "SD916", titel: "Die Handschrift der Kiefer", text: "Hast du Papier und einen weichen Bleistift dabei? Das Blatt an die Rinde einer Kiefer halten und sanft darüberreiben, dann trägst du die Handschrift des Baumes nach Hause.", min: 10, tf: "AB", kat: "Draußen & Wald", haltung: "unterwegs", t: "natur", icon: "stift" },
    { id: "SD917", titel: "Zweige, die im Januar blühen", text: "Magst du ein paar Forsythien- oder Kirschzweige vom Blumenladen in lauwarmes Wasser stellen? Nach zwei, drei Wochen in der warmen Stube kommen die Blüten, mitten im Winter.", min: 10, tf: "ABC", kat: "Draußen & Wald", haltung: "im Stehen", t: "pflanzen", icon: "blume", monate: [12, 1, 2] },

    /* ---------- Kleine Handarbeiten ---------- */
    { id: "SD918", titel: "Ein Bommel aus Wollresten", text: "Weißt du noch, wie man Bommel macht? Wolle um eine Gabel wickeln, in der Mitte fest abbinden, die Schlaufen aufschneiden, und ein kleiner Bommel liegt da für Mütze, Geschenk oder Hühnchen.", min: 10, tf: "BCD", kat: "Hände", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel", uhr: true },
    { id: "SD919", titel: "Eine Kordel mit den Fingern", text: "Kannst du mit den Fingern stricken? Wolle um vier Finger schlingen, immer die untere Masche über die obere heben, und nach zehn Minuten hängt eine bunte Kordel für ein Päckchen da.", min: 10, tf: "BCD", kat: "Hände", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel", uhr: true },
    { id: "SD920", titel: "Der Knopf, der wartet", text: "Liegt irgendwo ein Knopf, der auf seinen Platz wartet? Zehn Minuten mit Nadel und Faden, und die Strickjacke ist wieder ganz.", min: 10, tf: "BCD", kat: "Hände", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel", uhr: true },
    { id: "SD921", titel: "Ein Duftsäckchen für den Schrank", text: "Wie riecht ein Wäscheschrank nach Orange und Nelke? Getrocknete Orangenschale und ein paar Nelken in ein altes Stofftaschentuch, mit einem Band zubinden, und jeder Pullover kommt duftend heraus.", min: 15, tf: "BCD", kat: "Zum Verschenken", haltung: "im Sitzen", t: "handarbeit", icon: "geschenk", uhr: true },
    { id: "SD922", titel: "Orangenscheiben aus dem Ofen", text: "Magst du eine Orange in dünne Scheiben schneiden und bei 80 Grad zwei, drei Stunden im Ofen trocknen? Ans Fenster gehängt, leuchten sie wie kleine Buntglasscheiben.", min: 15, tf: "BC", kat: "Kreativ", haltung: "im Stehen, dann warten", t: "handarbeit", icon: "sonne", monate: W },
    { id: "SD923", titel: "Ein Kiefernzweig in Salzteig", text: "Wie wäre ein Anhänger mit dem Abdruck eines Kiefernzweigs? Mehl, Salz und Wasser kneten, ausrollen, den Zweig hineindrücken und über Nacht auf der Heizung trocknen lassen.", min: 20, tf: "BC", kat: "Hände", haltung: "im Sitzen", t: "handarbeit", icon: "blatt", uhr: true },
    { id: "SD924", titel: "Kerzenreste in der Teetasse", text: "Wohin mit den Kerzenstummeln aus dem Advent? Im Wasserbad schmelzen, in eine alte Teetasse gießen, einen Docht hineinstellen, und die Tasse leuchtet noch einen ganzen Januar lang.", min: 25, tf: "BC", kat: "Hände", haltung: "im Stehen", t: "handarbeit", icon: "kerze", monate: [12, 1, 2] },
    { id: "SD939", titel: "Gold aus Zwiebelschalen", text: "Was machen Zwiebelschalen in einem Topf mit Wasser? Eine halbe Stunde köcheln, ein altes Baumwolltuch hinein, und es kommt goldgelb heraus wie ein Stück Wintersonne.", min: 30, tf: "BC", kat: "Hände", haltung: "im Stehen", t: "handarbeit", icon: "topf" },
    { id: "SD940", titel: "Lesezeichen aus dem alten Kalender", text: "Was wird aus dem Kalender, wenn das Jahr um ist? Die schönsten Bilder zu Lesezeichen schneiden und hinten einen Satz aus diesem Monat notieren.", min: 15, tf: "BCD", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "lesezeichen", monate: JW, uhr: true },

    /* ---------- Ein bisschen Ordnung, ein bisschen Stille ---------- */
    { id: "SD925", titel: "Eine Schublade, zehn Minuten", text: "Welche Schublade klemmt, weil zu viel drin ist? Zehn Minuten, ein Häufchen zum Behalten, eins zum Weggeben, und die Schublade läuft wieder wie geschmiert.", min: 10, tf: "BC", kat: "Ordnen", haltung: "im Stehen", t: "ordnung", icon: "kiste", uhr: true },
    { id: "SD926", titel: "Fünf Minuten am Fenster", text: "Wie viel passiert vor deinem Fenster in fünf Minuten? Tee in die Hand, Stuhl ans Fenster, und nur schauen: Wolken, Krähen, das Licht auf dem Dach gegenüber.", min: 5, tf: "BCD", kat: "Sinne", haltung: "im Sitzen", t: "ruhe", icon: "tasse", uhr: true },
    { id: "SD927", titel: "Ein Lied von früher, ganz", text: "Welches Lied hast du mit zwanzig rauf und runter gehört? Einmal ganz, mit geschlossenen Augen, ohne nebenbei etwas zu tun.", min: 5, tf: "ABCD", kat: "Musik", haltung: "im Sitzen", t: "musik", icon: "note", uhr: true },
    { id: "SD928", titel: "Ein Monat Handyfotos", text: "Wie viele Fotos vom Oktober sind eigentlich doppelt? Zehn Minuten nur diesen einen Monat durchsehen, Unscharfes löschen, die drei schönsten mit einem Herz markieren.", min: 10, tf: "BCD", kat: "Handy", haltung: "im Sitzen", t: "ordnung", icon: "handy", uhr: true },
    { id: "SD929", titel: "Ein Regalbrett nach Farben", text: "Wie sähe dein Bücherregal aus, nach Farben sortiert? Ein Brett reicht für den Anfang, und beim Umräumen findet sich bestimmt ein Buch, das wieder gelesen werden will.", min: 15, tf: "BC", kat: "Lesen", haltung: "im Stehen", t: "ordnung", icon: "buch", uhr: true },
    { id: "SD930", titel: "Zehn Seiten, dann Tee", text: "Wie wäre es mit einem kleinen Handel: erst zehn Seiten, dann wird der Tee aufgegossen? Die Uhr läuft, das Handy liegt umgedreht daneben.", min: 10, tf: "ABCD", kat: "Lesen", haltung: "im Sitzen", t: "lesen", icon: "buch", uhr: true },

    /* ---------- Essen ---------- */
    { id: "SD931", titel: "Berliner Brot", text: "Wie wäre ein Blech Berliner Brot? In Rauten geschnitten und in der Blechdose verwahrt, wird es mit jedem Tag ein bisschen besser.", min: 45, tf: "AB", kat: "Essen", haltung: "im Stehen", t: "kochen", icon: "kuchen", monate: [11, 12, 1] },
    { id: "SD932", titel: "Apfelchips mit Zimt", text: "Wie wäre eine Dose Apfelchips statt Kekse? Äpfel hauchdünn schneiden, mit Zimt bestäuben und bei 100 Grad zwei Stunden im Ofen trocknen lassen, und die Wohnung riecht dabei nach Bratapfel.", min: 15, tf: "BC", kat: "Essen", haltung: "im Stehen, dann warten", t: "kochen", icon: "topf", monate: W },

    /* ---------- Für andere ---------- */
    { id: "SD934", titel: "Ein Nachmittag nur zu zweit", text: "Gibt es eine Freundin, die gerade ein bisschen zu kurz kommt? Du könntest sie zu einem Nachmittag nur für euch beide einladen, mit Kaffee und ohne Programm, und fragen, wie es ihr wirklich geht.", min: 90, tf: "AB", kat: "Kontakt", haltung: "im Sitzen", t: "besuch", icon: "tassen" },
    { id: "SD935", titel: "Ein Anruf zum Zuhören", text: "Wann hat dir zuletzt jemand eine ganze Weile zugehört? Vielleicht verschenkst du das heute: ein Anruf, bei dem du nur fragst, nachfragst und zuhörst.", min: 20, tf: "ABCD", kat: "Kontakt", haltung: "im Sitzen", t: "telefon", icon: "telefon" },
    { id: "SD936", titel: "Ein Ausflug, den sie aussucht", text: "Magst du jemandem einen gemeinsamen Ausflug schenken, bei dem sie das Ziel bestimmt? Auf eine Karte schreiben: „Ein Tag, du suchst aus, ich komme mit.“", min: 15, tf: "ABC", kat: "Zum Verschenken", haltung: "im Sitzen", t: "brief", icon: "geschenk", uhr: true }
  ];
  const alle = (D.hpIdeenAlle ? D.hpIdeenAlle() : D.stattDaddeln || []);
  const da = new Set(alle.map(x => x && x.id));
  D.stattDaddeln = alle.concat(neu.filter(x => !da.has(x.id)));
  /* Ideen-Würfel: ein paar Wintermotive und Empfänger mehr (jede Kombination ergibt weiter Sinn) */
  const Wu = D.ideenWuerfel;
  if (Wu) {
    const dazu = (l, x) => { if (Array.isArray(l)) x.forEach(v => { if (!l.includes(v)) l.push(v); }); };
    dazu(Wu.woraus, ["aus Kaffeefiltern mit Wasserfarbe", "mit Korkenstempel", "aus einem alten Kalenderblatt mit Faden"]);
    dazu(Wu.fuer, ["für eine Freundin, die mal wieder dran ist", "als Einladung zu einem Nachmittag zu zweit"]);
    if (Wu.saison && Wu.saison.winter) dazu(Wu.saison.winter.was, ["eine Eisblume", "eine Orangenscheibe", "einen Kiefernzapfen"]);
  }
})();
