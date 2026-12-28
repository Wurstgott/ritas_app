/* Kleine Überraschungen, zweite Runde: neue Eier, Forst-Bingo, Sonntagsrätsel, Gutscheine */
D.eier2 = [
/* ---------- Eintrags-Trigger ---------- */
{ id: "e2-tanz-mitgezaehlt", wer: "huhn", form: "sprechblase", selten: 0.5, wann: {typ:"eintrag", t:"tanzstunde"},
  text: "Ich hab vom Regal aus mitgezählt. Dein Tanzschüler war zweimal bei vier. Ich sag nichts." },
{ id: "e2-tanzplanen-warteliste", wer: "max", form: "toast", selten: 0.5, wann: {typ:"eintrag", t:"tanzplanen"},
  text: "Du planst die nächste Tanzstunde? Ich trag mich hiermit offiziell auf die Warteliste ein." },
{ id: "e2-kochen-bezirke", wer: "christiane", form: "zettel", selten: 0.5, wann: {typ:"eintrag", t:"kochen"},
  text: "Du hast gekocht? Dann standen wir heute beide am Herd, nur in verschiedenen Bezirken. Was gab’s? Erzähl’s mir am Telefon." },
{ id: "e2-telefon-max-geuebt", wer: "max", form: "toast", selten: 0.5, wann: {typ:"eintrag", t:"telefon", person:"max"},
  text: "Schön telefoniert. Nächstes Mal sag ich zuerst „Ich leg jetzt auf“, das hab ich heimlich vor dem Spiegel geübt." },
{ id: "e2-telefon-christiane-teig", wer: "christiane", form: "toast", selten: 0.6, wann: {typ:"eintrag", t:"telefon", person:"christiane", minMin:45},
  text: "Eine Dreiviertelstunde! Mein Hefeteig ist dabei ganz von allein aufgegangen." },
{ id: "e2-forst-eichhoernchen", wer: "huhn", form: "sprechblase", selten: 0.5, wann: {typ:"eintrag", t:"gehen", minMin:30},
  text: "Eine halbe Stunde Forst. Erzähl, haben die Eichhörnchen nach mir gefragt?" },
{ id: "e2-lesen-hermine", wer: "max", form: "zettel", selten: 0.5, wann: {typ:"eintrag", t:"lesen", minMin:30},
  text: "Lange gelesen? Falls Hermine gerade wieder recht hat: Das hat sie von dir." },
{ id: "e2-hoerbuch-schluss", wer: "huhn", form: "toast", selten: 0.5, wann: {typ:"eintrag", t:"hoerbuch"},
  text: "Ich hab mitgehört. Den Schluss behalt ich für mich. Ich kann schweigen." },
{ id: "e2-besuch-kuchen", wer: "christiane", form: "zettel", selten: 0.5, wann: {typ:"eintrag", t:"besuch"},
  text: "Besuch gehabt? Ruf mich nachher an, ich will alles hören." },
{ id: "e2-pflanzen-streng", wer: "huhn", form: "sprechblase", selten: 0.5, wann: {typ:"eintrag", t:"pflanzen"},
  text: "Du gießt, ich guck streng. So wachsen sie am besten, hab ich selbst bewiesen." },
{ id: "e2-raetsel-20", wer: "huhn", form: "zettel", selten: 1, wann: {typ:"zaehler", t:"raetsel", n:20},
  text: "Zwanzigstes Rätsel. Ich wusste bei keinem die Antwort, hab aber jedes Mal sehr klug geguckt." },
{ id: "e2-brief-briefkasten", wer: "max", form: "brief", selten: 0.5, wann: {typ:"eintrag", t:"brief"},
  text: "Du hast einen Brief geschrieben! Mit Stift, Umschlag und Marke. Falls er an mich geht: Ich steh ab sofort am Briefkasten. Hühnchen sagt, das sieht albern aus." },
{ id: "e2-buch-5", wer: "max", form: "brief", selten: 1, wann: {typ:"zaehler", t:"buchfertig", n:5},
  text: "Fünf Bücher durch, sagt deine App! Das sind bestimmt mehr als bei mir dieses Jahr. Bitte erzähl das nicht in der Binger." },
{ id: "e2-sitztanz-sockel", wer: "huhn", form: "sprechblase", selten: 0.6, wann: {typ:"eintrag", t:"sitztanz"},
  text: "Sitztanz kann ich auch. Ehrlich gesagt kann ich nur Sitztanz." },
{ id: "e2-erinnern-kuchengesicht", wer: "max", form: "brief", selten: 0.5, wann: {typ:"eintrag", t:"erinnern"},
  text: "Du hast in Erinnerungen gekramt. Falls ich darin als Kind mit Kuchen im Gesicht vorkomme: Ich bestreite alles." },

/* ---------- Abhak-Trigger ---------- */
{ id: "e2-hak-arzt", wer: "huhn", form: "toast", selten: 0.4, wann: {typ:"hak", re:"arzt|ärzt|praxis"},
  text: "Erledigt und abgehakt. Der Rest des Tages gehört jetzt offiziell dir." },
{ id: "e2-hak-friseur", wer: "huhn", form: "sprechblase", selten: 0.6, wann: {typ:"hak", re:"friseur|frisör|haare"},
  text: "Neue Frisur? Mein Kamm bleibt leider immer gleich, ich bin also offiziell neidisch." },
{ id: "e2-hak-post", wer: "max", form: "toast", selten: 0.5, wann: {typ:"hak", re:"post|paket|päckchen|briefmarke"},
  text: "Post erledigt! Wenn du schon am Schalter warst: Hast du nach Eulenporto gefragt?" },
{ id: "e2-hak-garten", wer: "christiane", form: "zettel", selten: 0.5, wann: {typ:"hak", re:"garten|balkon|gießen|umtopfen|blumen"},
  text: "Balkon versorgt? Bei mir wächst nur der Hefeteig, der aber sehr zuverlässig." },
{ id: "e2-hak-geschenk", wer: "max", form: "toast", selten: 0.6, wann: {typ:"hak", re:"geschenk|mitbringsel"},
  text: "Geschenk besorgt? Ich frag rein dienstlich, ob es zufällig für mich ist." },
{ id: "e2-hak-rezept", wer: "huhn", form: "toast", selten: 0.5, wann: {typ:"hak", re:"rezept"},
  text: "Rezept erledigt. Ich hab nicht nachgeguckt, welche Sorte, Diskretion ist mein zweiter Vorname." },
{ id: "e2-hak-termin", wer: "huhn", form: "sprechblase", selten: 0.4, wann: {typ:"hak", re:"termin"},
  text: "Termin abgehakt. Ich hätte ihn ja für dich behalten, aber ich hab keinen Kalender." },
{ id: "e2-hak-kaffee", wer: "christiane", form: "toast", selten: 0.5, wann: {typ:"hak", re:"kaffee"},
  text: "Kaffee abgehakt, super. Hast du dich dafür richtig hingesetzt, mit Blick aus dem Fenster?" },
{ id: "e2-hak-einkauf", wer: "huhn", form: "toast", selten: 0.5, wann: {typ:"hak", re:"einkauf|einkaufen|markt"},
  text: "Einkauf erledigt. Für mich war wieder nichts dabei. Ich tu so, als wär’s mir egal." },
{ id: "e2-hak-waesche", wer: "huhn", form: "sprechblase", selten: 0.5, wann: {typ:"hak", re:"wäsche|waschen|bügeln"},
  text: "Wäsche erledigt? Bis aufs Regal riecht’s nach frisch." },

/* ---------- Datum und Monat ---------- */
{ id: "e2-valentin", wer: "max", form: "brief", selten: 0.7, wann: {typ:"datum", md:"02-14"},
  text: "Valentinstag! Hühnchen hat dir eine Karte geschrieben. In Gedanken, mit Herz drauf." },
{ id: "e2-fruehling", wer: "huhn", form: "sprechblase", selten: 0.7, wann: {typ:"datum", md:"03-20"},
  text: "Frühlingsanfang. Ich bin ganz gelb vor Aufregung. Also wie immer, aber diesmal mit Absicht." },
{ id: "e2-tag-des-buches", wer: "max", form: "zettel", selten: 0.8, wann: {typ:"datum", md:"04-23"},
  text: "Heute ist Welttag des Buches. Welches Buch feierst du?" },
{ id: "e2-johanni", wer: "christiane", form: "zettel", selten: 0.7, wann: {typ:"datum", md:"06-24"},
  text: "Johanni: Ab heute ist die Rhabarberzeit offiziell vorbei. Ich hab vorher schnell noch einen Kuchen gerettet." },
{ id: "e2-erntedank", wer: "christiane", form: "brief", selten: 0.7, wann: {typ:"datum", md:"10-05"},
  text: "Erntedank! Ich hab aufgezählt, wofür ich dankbar bin. Du warst ganz vorne dabei 😘" },
{ id: "e2-zeitumstellung", wer: "huhn", form: "toast", selten: 0.3, wann: {typ:"monat", m:10, vorUmstellung: true},
  text: "Diesen Monat wird wieder an der Uhr gedreht. Ich stell mich nicht um. Ich bleib, wie ich bin." },
{ id: "e2-martinstag", wer: "huhn", form: "sprechblase", selten: 0.8, wann: {typ:"datum", md:"11-11"},
  text: "Martinstag. Ich bin heute sehr froh, dass ich keine Gans bin." },
{ id: "e2-advent", wer: "christiane", form: "zettel", selten: 0.8, wann: {typ:"datum", md:"12-01"},
  text: "Die Plätzchenbleche sind aus dem Schrank. Ab jetzt riecht die Binger bis ins Treppenhaus nach Advent." },
{ id: "e2-wintersonne", wer: "max", form: "toast", selten: 0.8, wann: {typ:"datum", md:"12-21"},
  text: "Kürzester Tag des Jahres. Ab morgen wird’s jeden Tag ein bisschen heller, ich hab’s extra bestellt." },
{ id: "e2-erster-schnee", wer: "huhn", form: "sprechblase", selten: 0.3, wann: {typ:"monat", m:1},
  text: "Schnee im Forst! Ich guck von drinnen zu und zähl die Flocken. Bin bei drei." },

/* ---------- Wochentag und Uhrzeit ---------- */
{ id: "e2-mai-sonntag", wer: "max", form: "brief", selten: 0.4, wann: {typ:"wochentag", tag:0, monate:[5]},
  text: "Im Mai gibt’s einen Sonntag für die Mütter. Ich finde, Patentanten haben auch einen verdient. Ich nehm einfach diesen hier. Einspruch zwecklos." },
{ id: "e2-montag", wer: "huhn", form: "sprechblase", selten: 0.3, wann: {typ:"wochentag", tag:1, ab:7, bis:11},
  text: "Montag. Ich hab beschlossen, dass er nett wird, er weiß es bloß noch nicht." },
{ id: "e2-freitag-tschuess", wer: "max", form: "toast", selten: 0.3, wann: {typ:"wochentag", tag:5, ab:15},
  text: "Freitag! Schönen Gruß aus Halle, am Wochenende hätte ich Zeit für ein Telefonat mit sehr langem Tschüss." },
{ id: "e2-samstag-zwei-kuchen", wer: "christiane", form: "zettel", selten: 0.3, wann: {typ:"wochentag", tag:6},
  text: "Samstag ist Vorbereitungstag für Sonntag. Ich steh schon wieder zwischen zwei Kuchen und kann mich nicht entscheiden." },
{ id: "e2-sonntagmittag", wer: "christiane", form: "toast", selten: 0.3, wann: {typ:"wochentag", tag:0, ab:12, bis:15},
  text: "Sonntagmittag in der Binger: Der Braten ruht, Micha nicht." },
{ id: "e2-frueh-wach", wer: "huhn", form: "sprechblase", selten: 0.3, wann: {typ:"uhr", ab:5, bis:7},
  text: "So früh schon auf? Ich tu auch nur so wach." },
{ id: "e2-kaffeezeit", wer: "christiane", form: "toast", selten: 0.3, wann: {typ:"uhr", ab:15, bis:17},
  text: "Drei Uhr, Kaffeezeit. Irgendwo in der Binger wird gerade ein Kuchen angeschnitten, und ich verrat nicht, wo." },
{ id: "e2-noch-wach", wer: "max", form: "zettel", selten: 0.3, wann: {typ:"uhr", ab:21, bis:23},
  text: "Noch wach? Ich ruf lieber nicht aus Halle an, sonst sind wir um Mitternacht noch beim Tschüss." },

/* ---------- Tagesform ---------- */
{ id: "e2-form-a-huhn", wer: "huhn", form: "sprechblase", selten: 0.4, wann: {typ:"tagesform", v:"A"},
  text: "Heute volle Kraft? Ich bin dabei. Vom Zugucken aus." },
{ id: "e2-form-a-max", wer: "max", form: "toast", selten: 0.4, wann: {typ:"tagesform", v:"A"},
  text: "Volle Batterie heute? Dann ruf an, ich trainiere seit Tagen für einen neuen Tschüss-Rekord." },
{ id: "e2-form-b-christiane", wer: "christiane", form: "zettel", selten: 0.4, wann: {typ:"tagesform", v:"B"},
  text: "Ein guter, normaler Tag. Die mag ich am liebsten, so wie Rührkuchen." },
{ id: "e2-form-c-huhn", wer: "huhn", form: "toast", selten: 0.4, wann: {typ:"tagesform", v:"C"},
  text: "Halbe Kraft reicht völlig. Ich steh seit Jahren auf halber Kraft und seh trotzdem gut aus." },
{ id: "e2-form-c-max", wer: "max", form: "zettel", selten: 0.4, wann: {typ:"tagesform", v:"C"},
  text: "Nur ein kleiner Gruß zwischendurch. Ganz ohne Aufgabe, ganz ohne Tschüss-Duell." },
{ id: "e2-form-d-huhn", wer: "huhn", form: "sprechblase", selten: 0.5, wann: {typ:"tagesform", v:"D"},
  text: "Ich bin da. Heute einfach nur da." },
{ id: "e2-form-d-christiane", wer: "christiane", form: "zettel", selten: 0.5, wann: {typ:"tagesform", v:"D"},
  text: "Ich denk an Dich. Hier steht ein Stück Kuchen mit Deinem Namen drauf, für wann immer Du magst 😘" },

/* ---------- Zufall ---------- */
{ id: "e2-zufall-ein-bein", wer: "huhn", form: "sprechblase", selten: 0.1, wann: {typ:"zufall"},
  text: "Ich hab heute geübt, auf einem Bein zu stehen. Klappt. Solange keiner guckt." },
{ id: "e2-zufall-schwein-zustaendig", wer: "huhn", form: "sprechblase", selten: 0.08, wann: {typ:"zufall"},
  text: "Ich hab nachgeguckt, wer hier für die guten Tage zuständig ist. Laut deiner Liste: du." },
{ id: "e2-zufall-ofen-spandau", wer: "huhn", form: "toast", selten: 0.1, wann: {typ:"zufall"},
  text: "Ich hab mich heute mal umgeguckt. Ich bleib hier. Beste Aussicht von ganz Spandau." },
{ id: "e2-zufall-hase-exotisch", wer: "huhn", form: "sprechblase", selten: 0.1, wann: {typ:"zufall"},
  text: "Ich hab überlegt, was an mir am hübschesten ist. Der Kamm. Knapp vor dem Rest." },
{ id: "e2-zufall-max-ohne-grund", wer: "max", form: "brief", selten: 0.08, wann: {typ:"zufall"},
  text: "Ich hab heute an dich gedacht, ganz ohne Grund. Sag Hühnchen, ich kontrolliere beim nächsten Besuch das Regal. Tschüss! Und bevor du antwortest: Ich leg jetzt auf." },
{ id: "e2-zufall-max-rekord", wer: "max", form: "toast", selten: 0.1, wann: {typ:"zufall"},
  text: "Ich glaube, unser längstes Tschüss war länger als manches ganze Telefonat. Schaffen wir das nochmal?" },
{ id: "e2-zufall-christiane-dunkel", wer: "christiane", form: "zettel", selten: 0.1, wann: {typ:"zufall"},
  text: "Beim Backen hab ich an dich gedacht, und der Kuchen ist darüber etwas dunkel geworden. Das bleibt aber unter uns." },
{ id: "e2-zufall-christiane-teig", wer: "christiane", form: "toast", selten: 0.12, wann: {typ:"zufall"},
  text: "Ich hab heute wieder zu viel Teig gemacht. Das passiert mir nur, wenn ich an Besuch denke." },
{ id: "e2-zufall-micha-gruss", wer: "micha", form: "zettel", selten: 0.05, wann: {typ:"zufall"},
  text: "Schönen Gruß aus der Binger. Christiane sagt, ich soll mehr schreiben, aber der Kuchen ist gerade angeschnitten." },
{ id: "e2-zufall-micha-kurz", wer: "micha", form: "toast", selten: 0.05, wann: {typ:"zufall"},
  text: "Gruß von Micha. Mehr steht hier nicht, das reicht ja auch." },
{ id: "e2-licht-christiane-mond", wer: "christiane", form: "zettel", selten: 0.4, wann: {typ:"eintrag", t:"licht"},
  text: "Du hast in den Himmel geguckt? Ich auch, vom Balkon. Der Mond war heute schön. Ruf an, wenn Du magst 😘" },
{ id: "e2-gymnastik-greta", wer: "greta", form: "toast", selten: 0.3, wann: {typ:"eintrag", t:"gymnastik"},
  text: "Gymnastik gemacht?? Wie toll! Ich war heute früh auf der Yogamatte. Das Wackeln zählt auch, oder? 😊" },
{ id: "e2-musik-pauli", wer: "pauli", form: "zettel", selten: 0.4, wann: {typ:"eintrag", t:"musik"},
  text: "yo rita, was hörst du grad? ich hör seit tagen dasselbe lied in dauerschleife, haha <3" }
];

/* Forst-Bingo von Hühnchen */
D.bingo = {
  draussen: [
    // Text allein = ganzjährig; { t, m } = nur in diesen Monaten (1–12), damit kein Feld unerfüllbar ist
    "Specht gehört", "Eichhörnchen gesehen", "Bank mit Aussicht", { t: "Fliegenpilz entdeckt", m: [8, 9, 10, 11] }, { t: "Eichel aufgehoben", m: [9, 10, 11, 12] },
    "Einen Hund begrüßt", "Kiefernduft geschnuppert", { t: "Buntes Blatt gefunden", m: [9, 10, 11] }, "Krähen gezählt", "Weiches Moos angefasst",
    "Sonne im Gesicht", "Jemandem zugenickt", "Pfütze elegant umrundet", { t: "Spinnennetz mit Tau", m: [8, 9, 10] }, { t: "Amsel singen gehört", m: [2, 3, 4, 5, 6, 7] },
    { t: "Kraniche am Himmel", m: [2, 3, 4, 9, 10, 11] }, { t: "Erste Knospe gesehen", m: [2, 3, 4] }, "Kiefernzapfen eingesteckt", "Wolke wie Tier", "Stock wie Zauberstab",
    { t: "Schmetterling gesehen", m: [4, 5, 6, 7, 8, 9] }, { t: "Brombeeren entdeckt", m: [7, 8, 9] }, "Wildschweinspuren gesehen", { t: "Schnee unter Schuhen", m: [12, 1, 2] }, { t: "Raureif auf Gras", m: [11, 12, 1, 2, 3] },
    "Neuen Weg probiert", { t: "Blume am Wegrand", m: [4, 5, 6, 7, 8, 9, 10] }, { t: "Kuckuck gehört", m: [4, 5, 6] }, "Kurz stehen geblieben", "Wasser plätschern gehört"
  ],
  drinnen: [
    "Vogel am Fenster", "Ein Lied mitgesummt", "Tee frisch aufgebrüht", "Fenster kurz geöffnet",
    "Wolken beobachtet", "Eine Pflanze gegossen", "Alten Brief gelesen", "Ein Foto angeschaut",
    "Ein Wort nachgeschlagen", "Rätselwort gefunden", "Kerze angezündet", "Hühnchen abgestaubt",
    "Tanzschritt im Wohnzimmer", "Radio angemacht", "Ein Kapitel gelesen", "Jemanden angerufen"
  ]
};

/* Sonntagsrätsel von Christiane */
D.raetsel = [
  { frage: "Woanders heißt er Berliner oder Krapfen. Wie sagt man in Berlin selbst dazu?", antwort: "Pfannkuchen", tipp: "Zu Silvester ist manchmal einer mit Senf dabei. Ich war’s nicht." },
  { frage: "Hamburg sagt Frikadelle, Bayern sagt Fleischpflanzerl. Was sagt Berlin?", antwort: "Bulette", tipp: "Klingt ein bisschen französisch, schmeckt sehr berlinisch." },
  { frage: "Welcher Teil vom Schwein klingt nach einem Ausrutscher auf dem zugefrorenen See?", antwort: "Eisbein", tipp: "Kommt gern mit Sauerkraut und Erbspüree." },
  { frage: "Kalbsleber mit gebratenen Apfelringen und Zwiebeln. Nach wessen „Art“ ist das?", antwort: "Berliner Art", tipp: "Die Antwort liegt näher, als man denkt. Etwa 15 Kilometer von dir." },
  { frage: "Wie heißt in Berlin das Resteessen aus Bratkartoffeln, Ei und Fleisch, das klingt, als würde es davonhüpfen?", antwort: "Hoppelpoppel", tipp: "Was macht ein Hase beim Hüpfen? Zweimal, mit Reim." },
  { frage: "Wie nennt der Berliner die Steckrübe?", antwort: "Wruke", tipp: "Fünf Buchstaben, fängt mit W an." },
  { frage: "Rohes, gewürztes Schweinehack auf der Schrippe. Wie heißt das in Berlin?", antwort: "Hackepeter", tipp: "Hat einen Vornamen im Namen." },
  { frage: "Welcher Fisch kam in Berlin früher klassisch „grün“ auf den Tisch, mit Dill und Gurkensalat?", antwort: "Aal", tipp: "Lang, glatt, drei Buchstaben." },
  { frage: "Wie nannte man den Ersatzkaffee aus Getreide oder Zichorie?", antwort: "Muckefuck", tipp: "Ein Wort, das man nicht zu laut sagen mag." },
  { frage: "Welche Klopse schwimmen in heller Soße mit Kapern und tragen eine Stadt im Namen?", antwort: "Königsberger Klopse", tipp: "Die Stadt heißt heute Kaliningrad." },
  { frage: "Äpfel von oben, Kartoffeln von unten. Wie heißt das Gericht?", antwort: "Himmel und Erde", tipp: "Denk an oben und unten, ganz wörtlich." },
  { frage: "Hartgekochte Eier in einer hellen Soße mit einer scharfen gelben Zutat. Wie heißt das?", antwort: "Senfeier", tipp: "Die gelbe Zutat steht auch neben jeder Bulette." },
  { frage: "Berliner Weiße trinkt man gern mit Schuss. Welche zwei Farben hat der Schuss klassisch?", antwort: "Rot und Grün", tipp: "Himbeere und Waldmeister." },
  { frage: "Was packt der Berliner in die Brotbüchse, wenn er „belegtes Brot“ meint?", antwort: "Stulle", tipp: "Sechs Buchstaben, fängt an wie „Stuhl“." },
  { frage: "Welcher Kuchen hat mit einer Biene nur den Namen gemeinsam, aber eine Kruste aus Mandeln und Honig?", antwort: "Bienenstich", tipp: "Er sticht nicht, versprochen." },
  { frage: "Welcher Kuchen wird nie gebacken, besteht aus Keksen und Schokolade und hat einen tierischen Namen?", antwort: "Kalter Hund", tipp: "Er bellt nicht und kommt aus dem Kühlschrank." },
  { frage: "Welcher Kuchen wird Schicht für Schicht am drehenden Spieß gebacken und hat Jahresringe?", antwort: "Baumkuchen", tipp: "Er wächst nicht im Spandauer Forst." },
  { frage: "Wie heißt der Teig, der erst im Topf auf dem Herd „abgebrannt“ wird, bevor er in den Ofen kommt?", antwort: "Brandteig", tipp: "Aus ihm werden Windbeutel." },
  { frage: "Was macht man, wenn man einen Teigboden ohne Füllung vorbäckt?", antwort: "Blindbacken", tipp: "Man sieht trotzdem alles. Getrocknete Erbsen helfen." },
  { frage: "Butter schmelzen, Mehl hinein, rühren. Wie heißt diese Grundlage für helle Soßen, bei der keiner ins Schwitzen kommt?", antwort: "Mehlschwitze", tipp: "Die Antwort schwitzt selbst." },
  { frage: "Was bedeutet „al dente“ wörtlich?", antwort: "Für den Zahn", tipp: "Italienisch, und es geht ums Beißen." },
  { frage: "Welches Gewürz ist die getrocknete Blütenknospe eines Baumes und sieht aus wie ein kleiner Nagel?", antwort: "Gewürznelke", tipp: "Steckt gern in Zwiebeln und Lebkuchen." },
  { frage: "Welches Gewürz ist eigentlich Baumrinde, die sich beim Trocknen einrollt?", antwort: "Zimt", tipp: "Riecht nach Advent und Milchreis." },
  { frage: "Welches Gewürz sieht aus wie ein kleiner brauner Stern mit acht Zacken?", antwort: "Sternanis", tipp: "Der Name verrät schon die Hälfte." },
  { frage: "Welches Gewürz stammt aus der Blüte eines Krokus und gehört zu den teuersten der Welt?", antwort: "Safran", tipp: "Er färbt den Kuchen gelb. „Safran macht den Kuchen gehl“, heißt es im Lied." },
  { frage: "Welches Gemüse hat eine dicke Knolle und schmeckt ein bisschen nach Anis?", antwort: "Fenchel", tipp: "Als Tee kennt man ihn auch." },
  { frage: "Was legt man im Spreewald so berühmt in Gläser ein, dass es sogar im Kino vorkam?", antwort: "Gurken", tipp: "„Good Bye, Lenin!“ lässt grüßen." },
  { frage: "Welches muschelförmige Gebäck bringt bei Proust eine ganze Kindheit zurück?", antwort: "Madeleine", tipp: "Ein Frauenname, und man tunkt es in Tee." },
  { frage: "Wie heißt die Currywurst-Erfinderin, die 1949 in Charlottenburg ihre Soße angerührt hat?", antwort: "Herta Heuwer", tipp: "Vorname wie Berlins bekanntester Fußballverein, nur mit einem h weniger." },
  { frage: "Brötchen, Semmel, Weck. Und wie sagt man in Berlin?", antwort: "Schrippe", tipp: "Weil sie oben eingeschnitten, also „geschrippt“ ist." }
];

/* Kleine Überraschungen aus Halle für Taler – bewusst keine gemeinsame Zeit (die gibt’s sowieso, ganz ohne Taler).
   Einzige Ausnahme, von Max selbst gewünscht (27.12.): „Max kocht für dich“ beim nächsten Besuch.
   Preise 27.12. (Team IDEEN): Rita verdient grob 150–250 Taler die Woche (im Mittel ~200) – Max 27.12. „was dazwischen“: Poster 1400 ≈ 7 Wochen
   (ab 1300 Taler zeigt das Regal einen Sparbalken, laden3.js), Kochen 1200 ≈ 6 Wochen, die kleinen Sachen 1½–2½ Wochen. */
D.gutscheine = [
  { id: "g-karte-halle", name: "Postkarte aus Halle", preis: 300, icon: "brief", jedenMonat: true,
    text: "Max schickt dir eine echte Postkarte aus Halle, mit Briefmarke und Klatsch auf der Rückseite. Gibt’s immer wieder, eine im Monat.",
    nachricht: "Lieber Max, ich löse meinen Postkarten-Gutschein ein! Ich guck ab morgen jeden Tag in den Briefkasten. Bitte mit schönem Motiv, Händel geht auch." },
  { id: "g-haendel-huhn", name: "Hühnchen trifft Händel", preis: 400, icon: "stern",
    text: "Max bastelt ein Papier-Hühnchen, hält es auf dem Halleschen Marktplatz neben den Händel und schickt dir das Foto. Ob Händel guckt, ist nicht garantiert.",
    nachricht: "Lieber Max, ich löse meinen Beweisfoto-Gutschein ein! Hühnchen will Händel kennenlernen. Bitte mit Papier-Hühnchen und ohne Ausreden." },
  { id: "g-halloren", name: "Halloren-Kugeln per Post", preis: 600, icon: "geschenk",
    text: "Max schickt dir eine Schachtel Halloren-Kugeln mit der Post, aus Halle, seit 1804. Hühnchen bekommt keine.",
    nachricht: "Lieber Max, ich löse meinen Halloren-Gutschein ein! Ab in die Post damit. Ich zähl nach, ob unterwegs welche verschwunden sind." },
  { id: "g-vorlesen", name: "Max liest dir vor", preis: 350, icon: "kopfhoerer",
    text: "Eine kurze Geschichte als Sprachnachricht, von Max vorgelesen. Zum Anhören auf dem Sofa, mit Tee, und die Versprecher bleiben drin.",
    nachricht: "Lieber Max, ich löse meinen Vorlese-Gutschein ein! Ich hätte gern eine Geschichte als Sprachnachricht. Der Tee steht schon da, du darfst anfangen." },
  { id: "g-raetsel", name: "Ein Rätsel von Max", preis: 450, icon: "raetsel",
    text: "Ein Kreuzworträtsel, das Max selbst baut, über Dinge, die nur ihr beide wisst. Es kommt mit der Post, die Lösung behält er noch eine Weile für sich.",
    nachricht: "Lieber Max, ich löse meinen Rätsel-Gutschein ein! Bau mir ein Kreuzworträtsel, gern knifflig. Der Bleistift ist schon gespitzt." },
  { id: "g-zeichnung", name: "Eine Zeichnung von Max", preis: 500, icon: "pinsel",
    text: "Max zeichnet dir etwas Kleines und schickt es mit der Post: Hühnchen, den Forst oder dich mit Lesebrille. Was es wird, verrät erst der Umschlag.",
    nachricht: "Lieber Max, ich löse meinen Zeichnungs-Gutschein ein! Ich bin gespannt, was du malst. Hühnchen hofft natürlich auf ein Porträt." },
  { id: "g-kochen", name: "Max kocht für dich", preis: 1200, icon: "topf",
    text: "Beim nächsten Besuch steht Max am Herd: ein gesundes Gericht aus deinem Essensplan, das du aussuchst. Der Abwasch gehört diesmal auch ihm.",
    nachricht: "Lieber Max, ich löse meinen Koch-Gutschein ein! Beim nächsten Besuch kochst du für mich. Was es gibt, such ich mir aus meinem Essensplan aus." },
  { id: "g-poster", name: "Dein Zuhause-Bild als Poster im Rahmen", preis: 1400, icon: "lichtung",
    text: "Max lässt dein Bild aus der App drucken und rahmen, so, wie es an dem Tag aussieht: Wald, Haus und alle Wege, die du dir erlaufen hast. Hängt es dann im Flur oder überm Sofa?",
    nachricht: "Lieber Max, ich löse meinen Poster-Gutschein ein! Ich schick dir gleich ein Bildschirmfoto von meinem Zuhause-Bild. Bitte mit schönem Rahmen, der Nagel ist schon in der Wand." },
  /* Max 27.12. (Runde 2, D): Taler werden echt – höchstens einmal im Monat (jedenMonat, laden2.js), danach wieder kaufbar.
     Spendenziel wählt Rita beim Einlösen (talerbild.js, S.talerBild.wahl); der Baum wächst nach dem Einlösen im Bild mit (bis 5). */
  { id: "g-spende", name: "Taler für einen guten Zweck", preis: 2000, icon: "herz", jedenMonat: true,
    text: "Aus deinen Talern werden 10 echte Euro, die Max spendet. Wohin sie gehen, suchst du beim Einlösen aus: Tierheim Spandau, Wald oder Tafel. Das geht einmal im Monat.",
    get nachricht() { const w = (typeof S !== "undefined" && S && S.talerBild && S.talerBild.wahl) || ""; const z = { tierheim: "ans Tierheim Spandau", wald: "in den Wald, für neue Bäume", tafel: "an die Tafel" }[w];
      return `Lieber Max, ich löse meinen Gutschein „Taler für einen guten Zweck“ ein! Die 10 Euro sollen bitte ${z || "dahin, wo du es für richtig hältst"} gehen. Sagst du mir Bescheid, wenn es erledigt ist?`; },
    sperrText: ab => `Diesen Monat ist schon eine Spende unterwegs. Die nächste geht ab ${ab}.`, naechsteText: "Die nächste Spende geht ab dem nächsten Monat." },
  { id: "g-baum", name: "Ein Baum für den Wald", preis: 2000, icon: "blatt", jedenMonat: true,
    text: "Max lässt in deinem Namen ein, zwei Bäume pflanzen, bei einer Stiftung, die Wälder in Deutschland neu aufforstet. In deinem Bild wächst danach auch ein kleiner Baum. Das geht einmal im Monat.",
    nachricht: "Lieber Max, ich löse meinen Baum-Gutschein ein! Lass bitte einen oder zwei Bäume für mich pflanzen. Wo stehen sie dann?",
    sperrText: ab => `Diesen Monat wird schon ein Baum gepflanzt. Der nächste geht ab ${ab}.`, naechsteText: "Im Bild wächst jetzt ein kleiner Baum. Der nächste geht ab dem nächsten Monat." }
];
/* im Kramladen als eigenes Regal „Aus Halle“ */
D.laden = D.laden || [];
for (const g of D.gutscheine) if (!D.laden.some(x => x.id === g.id)) D.laden.push({ id: g.id, name: g.name, preis: g.preis, text: g.text, icon: g.icon, gruppe: "Aus Halle", gutschein: true, jedenMonat: !!g.jedenMonat });
/* Max 27.12.: Süßes als Belohnung passt nicht mehr (Leber, Cholesterin) – Halloren-Kugeln nicht mehr im Regal.
   ID bleibt: schon Gekauftes/Eingelöstes bleibt sichtbar und einlösbar (skins.js kramladenInhalt, alsNaechstes). */
for (const x of D.laden) if (x.id === "g-halloren") x.aus = true;
function ladenWareAus(x) { return !!(x && x.aus && !(S.gekauft || {})[x.id] && !(typeof halleVerlauf === "function" && halleVerlauf(x.id).length)); }
