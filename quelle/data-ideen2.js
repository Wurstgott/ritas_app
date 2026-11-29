/* ============================================================
   Ideen 2 (Update 28.11.2026, Team C): mehr und kreativere Ideen im Stil „Du könntest …“,
   neue Themen in der Stöberkiste (Draußen & Wald, Zum Verschenken, Mutproben; Tanz gehört zu „Körper & Sinne“),
   der Ideen-Würfel (D.ideenWuerfel) und der Bereich „Ich lade ein“ (D.initiativ, Logik in initiativ.js).
   - IDs SD700–SD750 sind neu; nichts Bestehendes wird gelöscht oder umbenannt.
   - monate: [11, 12, 1, 2] = nur in diesen Monaten im Vorschlag und in der Stöberkiste (Saisonfilter in initiativ.js).
   - D.stattDaddeln ist seit data-hp.js ein Getter (Spoiler-Filter). Darum über den Setter anhängen, nie push().
   Orte, Termine und Nummern: geprüft am 28.11.2026, jeweils mit Quelle (zwei Quellen für jede Telefonnummer).
   ============================================================ */
(() => {
  const W = [11, 12, 1, 2], ADV = [11, 12], SCHNEE = [12, 1, 2];
  const neu = [
    /* ---------- Draußen & Wald ---------- */
    { id: "SD700", titel: "Spurenlesen im Raureif", text: "Du könntest nach einer frostigen Nacht in den Forst gehen und Spuren suchen: Reh, Fuchs, Wildschwein, Amsel. Ein Foto pro Spur, und zu Hause wird gerätselt, wer da unterwegs war.", min: 30, tf: "AB", kat: "Draußen & Wald", haltung: "unterwegs", t: "natur", icon: "lupe", monate: SCHNEE },
    { id: "SD701", titel: "Die Zapfen-Wetterstation", text: "Du könntest einen Kiefernzapfen vom Waldweg mitnehmen und auf den Balkon legen. Bei trockener Luft geht er auf, bei feuchter macht er zu – ein Wetterbericht ganz ohne Strom. Oder: drei Zapfen an drei Plätzen, wer meldet zuerst Regen?", min: 5, tf: "ABC", kat: "Draußen & Wald", haltung: "unterwegs, dann im Sitzen", t: "natur", icon: "blatt" },
    { id: "SD702", titel: "Deine eigene Eislaterne", text: "Du könntest abends eine Schüssel oder einen kleinen Eimer auf den Balkon stellen, dort mit der Gießkanne füllen und einen Becher in die Mitte drücken. Ist alles durchgefroren, kommt ein Teelicht hinein – oder ein LED-Licht. Oder: ein paar Beeren und Tannenspitzen mit einfrieren.", min: 10, tf: "ABC", kat: "Draußen & Wald", haltung: "im Stehen", t: "handarbeit", icon: "kerze", monate: SCHNEE },
    { id: "SD704", titel: "Zehn Minuten nur hören", text: "Du könntest dich im Forst auf eine Bank setzen, die Augen zumachen und zählen, was du hörst: Specht, Krähe, Wind, ein Flugzeug. Wer mehr als zwölf Geräusche schafft, hat Ohren wie ein Luchs.", min: 10, tf: "ABC", kat: "Draußen & Wald", haltung: "im Sitzen, draußen", t: "natur", icon: "bank" },
    { id: "SD705", titel: "Futterstelle mit Strichliste", text: "Du könntest einen Meisenknödel ohne Netz aufhängen oder Haferflocken mit etwas Kokosfett in eine alte Tasse drücken. Dann eine Woche Strichliste: Wer kommt, und wer drängelt?", min: 15, tf: "ABC", kat: "Draußen & Wald", haltung: "im Stehen, dann am Fenster", t: "natur", icon: "vogel", monate: W },
    { id: "SD706", titel: "Moos-Detektivin", text: "Du könntest bei der nächsten Runde fünf verschiedene Moose fotografieren, ohne sie mitzunehmen. Google Lens hilft beim Namen. Im Winter sind sie das Grünste im ganzen Wald.", min: 20, tf: "AB", kat: "Draußen & Wald", haltung: "unterwegs", t: "natur", icon: "blatt" },
    { id: "SD707", titel: "Dein Mondschatten", text: "Du könntest bei Vollmond auf den Balkon gehen und deinen eigenen Schatten suchen. Den gibt es wirklich, am besten in einer klaren Frostnacht. Wer ihn findet, darf einmal winken.", min: 5, tf: "ABCD", kat: "Draußen & Wald", haltung: "im Stehen", t: "licht", icon: "mond" },
    { id: "SD708", titel: "Ein Hühnchen im Schnee", text: "Wenn Schnee liegt, könntest du mit dem Finger ein Hühnchen auf das Balkongeländer malen und es fotografieren, bevor es taut. Oder: einen Schneemann in Tassengröße, Nelken als Augen.", min: 5, tf: "ABC", kat: "Draußen & Wald", haltung: "im Stehen", t: "foto", icon: "kamera", monate: SCHNEE },
    { id: "SD746", titel: "Winterterrasse auf der Bank", text: "Du könntest Thermoskanne, Sitzkissen und zwei Kekse einpacken und eine Bank im Forst zur Winterterrasse erklären. Zehn Minuten sitzen, gucken, trinken, dann warm weiterlaufen.", min: 30, tf: "AB", kat: "Draußen & Wald", haltung: "unterwegs, mit Pause", t: "draussensitzen", icon: "bank", monate: W },
    { id: "SD747", titel: "Lichter zählen in der Dämmerung", text: "Du könntest in der Dämmerung eine Runde durchs Viertel drehen und Fenster mit Lichtern zählen. Extrapunkte für Herrnhuter Sterne, schwedische Lichterbögen und blinkende Rentiere.", min: 30, tf: "AB", kat: "Draußen & Wald", haltung: "unterwegs", t: "gehen", icon: "stern", monate: ADV },

    /* ---------- Kreativ ---------- */
    { id: "SD709", titel: "Ein Stern aus Butterbrottüten", text: "Du könntest sieben Butterbrottüten aufeinanderkleben, oben zackig zuschneiden und auffächern. Heraus kommt ein großer Papierstern, der aussieht wie aus dem Designladen und fast nichts kostet.", min: 25, tf: "ABC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "stern", monate: W, schritte: ["Sieben Butterbrottüten flach hinlegen, Boden nach oben.", "Auf jede Tüte eine Klebelinie als „T“: unten quer, in der Mitte längs.", "Alle sieben genau aufeinanderkleben und kurz beschweren.", "Die offene Seite zackig oder rund zuschneiden, wie du magst.", "Auffächern, erste und letzte Tüte zusammenkleben, Faden durch – fertig."] },
    { id: "SD710", titel: "Fensterbild aus Backpapier", text: "Du könntest mit Buntstiften einen Wintervogel auf Backpapier malen, ausschneiden und ans Fenster kleben. Das Licht scheint durch wie bei einem Kirchenfenster. Oder: ein ganzes Fenster voller Schneeflocken, keine zwei gleich.", min: 20, tf: "ABC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel" },
    { id: "SD711", titel: "Eine Flotte aus Walnüssen", text: "Du könntest Walnüsse knacken, in jede Schalenhälfte einen Klecks Kerzenwachs und ein Papiersegel auf einem Zahnstocher setzen. Eine kleine Flotte für die Fensterbank, die Kerne sind gleich der Proviant.", min: 20, tf: "ABC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel" },
    { id: "SD712", titel: "Mit der falschen Hand", text: "Du könntest deine Kaffeetasse mit der linken Hand zeichnen. Das wird schief und überraschend lebendig. Manche Künstler machen das mit Absicht.", min: 10, tf: "ABC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel" },
    { id: "SD713", titel: "Theater in der Streichholzschachtel", text: "Du könntest eine leere Streichholzschachtel innen bemalen: ein Wohnzimmer für eine Maus, ein Waldstück oder einen Tatort. Zum Aufschieben, wie eine winzige Bühne.", min: 20, tf: "ABC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "pinsel" },
    { id: "SD714", titel: "Krakel-Tausch mit Max", text: "Du könntest Max ein Foto von drei wilden Krakeln schicken und ihn bitten, daraus etwas zu zeichnen. Er schickt dir drei zurück. Wer macht aus dem Gekrakel den besseren Elch?", min: 15, tf: "ABC", kat: "Kreativ", haltung: "im Sitzen", t: "handarbeit", icon: "stift" },

    /* ---------- Schwedisch ---------- */
    { id: "SD715", titel: "„Sankta Lucia“ mitsingen", text: "Am 13. Dezember ist in Schweden Luciatag. Du könntest die erste Strophe von „Sankta Lucia“ auf Schwedisch mitsingen lernen. Die Melodie kennst du bestimmt, sie kommt eigentlich aus Neapel.", min: 15, tf: "ABCD", kat: "Schwedisch", haltung: "im Sitzen", t: "singen", icon: "note", monate: ADV,
      hoeren: [{ text: "„Sankta Lucia“ anhören (YouTube)", url: "https://www.youtube.com/results?search_query=Sankta+Lucia+svenska", spotify: "Sankta Lucia" }] },
    { id: "SD716", titel: "Lussekatter in S-Form", text: "Du könntest zum Luciatag Lussekatter backen, die gelben Safranschnecken, in S-Form mit zwei Rosinen als Augen. Oder schummeln: Hefeteig fertig kaufen und nur noch formen.", min: 45, tf: "AB", kat: "Schwedisch", haltung: "im Stehen", t: "kochen", icon: "kuchen", monate: ADV },
    { id: "SD717", titel: "Fredagsmys, ganz offiziell", text: "„Fredagsmys“ ist der gemütliche Freitagabend der Schweden: Decke, Knabberzeug, etwas Schönes im Fernsehen. Du könntest diesen Freitag einen machen, mit Schild an der Tür.", min: 60, tf: "ABCD", kat: "Schwedisch", haltung: "im Sitzen, im Liegen", t: "goennen", icon: "decke" },
    { id: "SD718", titel: "Der erste Satz, auf Schwedisch", text: "Du könntest den ersten Satz eines Wallander-Krimis im Original suchen (Leseproben gibt es online) und Wort für Wort übersetzen. Danach liest du ihn laut, mit Kommissarsstimme.", min: 15, tf: "ABC", kat: "Schwedisch", haltung: "im Sitzen", t: "gelernt", icon: "sprechen" },
    { id: "SD749", titel: "Fika im Gehen", text: "Du könntest drei schwedische Wörter für unterwegs aussuchen, eine Zimtschnecke einpacken und die Wörter auf der ersten Bank ausprobieren, zum Beispiel „Vilken fin bänk!“ Schwedischer geht ein Spaziergang nicht.", min: 40, tf: "AB", kat: "Schwedisch", haltung: "unterwegs, mit Pause", t: "gehen", icon: "tasse" },

    /* ---------- Krimi ---------- */
    { id: "SD719", titel: "Die Kommissarin aus dem dritten Stock", text: "Du könntest dir eine Ermittlerin für deine Wohnanlage ausdenken. Wie heißt sie, was trinkt sie, welchen kleinen Fall löst sie gerade? Drei Sätze reichen für den Anfang.", min: 15, tf: "ABC", kat: "Krimi", haltung: "im Sitzen", t: "tagebuch", icon: "lupe" },
    { id: "SD720", titel: "Tatort Kuchenteller", text: "Du könntest einen Krimi in fünf Fotos erzählen: Wer hat das letzte Stück Kuchen gegessen? Krümel, Gabel, ein verdächtiges Hühnchen. Die Fotostory bekommt Max, er muss den Täter nennen.", min: 15, tf: "ABC", kat: "Krimi", haltung: "im Stehen", t: "foto", icon: "kamera" },
    { id: "SD721", titel: "Das Phantombild", text: "Du könntest beim nächsten Krimi nach dem ersten Drittel ein Phantombild deiner Hauptverdächtigen zeichnen. Am Ende wird verglichen. Ähnlichkeit egal, Treffer zählt.", min: 10, tf: "ABCD", kat: "Krimi", haltung: "im Sitzen", t: "handarbeit", icon: "lupe" },

    /* ---------- Tanz & Musik ---------- */
    { id: "SD722", titel: "Walzer mit dem Besen", text: "Du könntest beim Aufräumen den Donauwalzer auflegen und den Besen zum Tanzpartner machen. Er führt schlecht, aber er tritt dir nie auf die Füße.", min: 10, tf: "AB", kat: "Tanz", haltung: "im Stehen", t: "sitztanz", icon: "note" },
    { id: "SD723", titel: "Eine Choreografie für Hühnchen", text: "Du könntest Hühnchen einen Tanz auf den Leib schreiben: acht Takte, mit Schrittnamen wie „Körnerpick“ und „Flügelschwung“. Aufschreiben wie für eine Tanzstunde und dann selbst einmal durchtanzen.", min: 20, tf: "ABC", kat: "Tanz", haltung: "im Sitzen, dann im Stehen", t: "sitztanz", icon: "note" },
    { id: "SD724", titel: "ABBA im Sitzen", text: "Du könntest „Dancing Queen“ auflegen und nur mit Armen und Schultern mittanzen. Klingt leicht und ist nach drei Minuten ein echtes Training. Oder: „Mamma Mia“ nur für die Füße.", min: 10, tf: "ABCD", kat: "Tanz", haltung: "im Sitzen", t: "sitztanz", icon: "note" },
    { id: "SD725", titel: "Tango mit Kochlöffel", text: "Du könntest einen Tango von Piazzolla hören und mit dem Kochlöffel dirigieren, als stündest du vor einem Orchester in Buenos Aires. Das hält die Arme schön in Schwung.", min: 10, tf: "ABCD", kat: "Musik", haltung: "im Sitzen", t: "musik", icon: "note" },
    { id: "SD726", titel: "Deine Winterlieder-Hitparade", text: "Du könntest deine fünf liebsten Winterlieder in eine Rangliste bringen, von „Leise rieselt der Schnee“ bis „Let It Snow“. Dann darf Max raten, was auf Platz eins steht.", min: 15, tf: "ABCD", kat: "Musik", haltung: "im Sitzen", t: "musik", icon: "note", monate: W },

    /* ---------- Essen ---------- */
    { id: "SD727", titel: "Bratapfel nach Laune", text: "Du könntest einen Bratapfel machen und die Füllung erfinden: Marzipan und Walnuss, Haferflocken und Honig oder Quark mit Zimt. 25 Minuten im Ofen, und die Wohnung riecht nach Advent.", min: 35, tf: "ABC", kat: "Essen", haltung: "im Stehen, dann warten", t: "kochen", icon: "topf", monate: W },
    { id: "SD728", titel: "Suppe in drei Farben", text: "Du könntest an drei Tagen drei Suppen kochen: orange mit Möhren, grün mit Erbsen, rot mit Roter Bete. So wird die Woche schön bunt.", min: 30, tf: "AB", kat: "Essen", haltung: "im Stehen", t: "kochen", icon: "topf" },
    { id: "SD729", titel: "Lebkuchen mit Gesicht", text: "Du könntest Lebkuchen mit Zuckerguss verzieren und jedem ein Gesicht geben: Max, Christiane, Hühnchen und eine Kommissarin. Die schönsten werden fotografiert, bevor sie gegessen werden.", min: 20, tf: "ABC", kat: "Essen", haltung: "im Sitzen", t: "kochen", icon: "kuchen", monate: ADV },

    /* ---------- Zum Verschenken ---------- */
    { id: "SD730", titel: "Die gespickte Orange", text: "Du könntest eine Orange mit Nelken spicken, in Mustern oder mit einem Anfangsbuchstaben. Sie duftet wochenlang und ist ein Geschenk, das es in keinem Laden gibt.", min: 20, tf: "ABC", kat: "Zum Verschenken", haltung: "im Sitzen", t: "handarbeit", icon: "geschenk", monate: W },
    { id: "SD731", titel: "Ein Glas voller Zettel", text: "Du könntest ein Schraubglas mit gerollten Zetteln füllen: Erinnerungen, Komplimente, kleine Witze. Für Daniel, Christiane oder Max, zum Ziehen, ein Zettel pro Woche.", min: 30, tf: "ABC", kat: "Zum Verschenken", haltung: "im Sitzen", t: "brief", icon: "geschenk" },
    { id: "SD732", titel: "Ein Windlicht im Pullover", text: "Du könntest ein altes Glas in eine Wollsocke oder einen abgeschnittenen Pulloverärmel stecken und ein LED-Teelicht hineinstellen. Fertig ist ein Windlicht im Norwegerpulli.", min: 15, tf: "ABC", kat: "Zum Verschenken", haltung: "im Sitzen", t: "handarbeit", icon: "kerze" },
    { id: "SD733", titel: "Frühling im Tütchen", text: "Du könntest kleine Tütchen aus Zeitungspapier falten, Kräuter- oder Blumensamen hineinfüllen und von Hand beschriften. Ein Frühling zum Verschenken, schon im Winter.", min: 20, tf: "ABC", kat: "Zum Verschenken", haltung: "im Sitzen", t: "handarbeit", icon: "blume" },
    { id: "SD734", titel: "Ein Gutschein, der eingelöst wird", text: "Du könntest einen Gutschein für etwas basteln, das du gut kannst: ein schwedisches Frühstück, eine Krimi-Empfehlung mit Ausleihe, ein Walzer im Wohnzimmer. Mit Ablaufdatum, damit er nicht in der Schublade verschwindet.", min: 20, tf: "ABC", kat: "Zum Verschenken", haltung: "im Sitzen", t: "handarbeit", icon: "geschenk" },
    { id: "SD735", titel: "Das Päckchen mit Rätsel", text: "Du könntest einem Päckchen einen Brief beilegen, der als Rätsel geschrieben ist: Was ist drin? Drei Hinweise, der dritte ist fast schon die Lösung.", min: 15, tf: "ABC", kat: "Zum Verschenken", haltung: "im Sitzen", t: "brief", icon: "brief" },

    /* ---------- Handy ---------- */
    { id: "SD703", titel: "Der Forst in Schwarz-Weiß", text: "Du könntest bei der nächsten Runde nur in Schwarz-Weiß fotografieren, die Handykamera hat dafür einen Filter. Kahle Bäume, Zäune, Schatten: Plötzlich sieht der Forst aus wie der Vorspann eines Schwedenkrimis.", min: 20, tf: "AB", kat: "Handy", haltung: "unterwegs", t: "foto", icon: "kamera", monate: W },
    { id: "SD736", titel: "Ein Foto, fünf Filter", text: "Du könntest ein einziges Foto vom Balkon machen und es mit fünf Filtern bearbeiten. Welcher sieht nach Bullerbü aus, welcher nach Ystad im November?", min: 10, tf: "ABC", kat: "Handy", haltung: "im Sitzen", t: "foto", icon: "handy" },
    { id: "SD737", titel: "Sprachnachricht als Hörspiel", text: "Du könntest Max eine Sprachnachricht schicken, die wie ein Hörspiel klingt: knarrende Tür, Schritte, Löffel klirrt, dann ein Satz mit tiefer Stimme. Er muss erraten, was passiert ist.", min: 10, tf: "ABC", kat: "Handy", haltung: "im Sitzen", t: "brief", icon: "handy" },
    { id: "SD738", titel: "Himmelstheater im Zeitraffer", text: "Du könntest das Handy ans Fenster lehnen und eine halbe Stunde Wolken oder Abendrot im Zeitraffer filmen. Heraus kommen ein paar Sekunden Himmelstheater.", min: 5, tf: "ABCD", kat: "Handy", haltung: "im Sitzen", t: "licht", icon: "handy" },
    { id: "SD739", titel: "Die Wochen-Collage", text: "Du könntest in Google Fotos aus vier Bildern der Woche eine Collage machen (Bilder auswählen, dann „Collage“) und sie sonntags an Max schicken. Diesmal kommt die Wochenpost von dir.", min: 10, tf: "ABC", kat: "Handy", haltung: "im Sitzen", t: "foto", icon: "handy" },

    /* ---------- Kleine Mutproben ---------- */
    { id: "SD740", titel: "Eine Strophe für den Wald", text: "Du könntest im Forst, wenn gerade niemand kommt, eine Strophe laut singen. Bäume klatschen nicht, aber sie buhen auch nicht.", min: 5, tf: "AB", kat: "Mutproben", haltung: "unterwegs", t: "singen", icon: "note" },
    { id: "SD741", titel: "Das Gebäck ohne Namen", text: "Du könntest beim Bäcker etwas bestellen, dessen Namen du nicht kennst, und es draußen auf einer Bank auspacken. Ein Abenteuer für zwei Euro.", min: 15, tf: "AB", kat: "Mutproben", haltung: "unterwegs", t: "erstesmal", icon: "kuchen" },
    { id: "SD742", titel: "Wie heißt der Hund?", text: "Du könntest auf deiner Runde jemanden mit Hund fragen, wie der Hund heißt. Hundeleute erzählen gern, und du hast einen neuen Namen für dein Forst-Alphabet.", min: 5, tf: "AB", kat: "Mutproben", haltung: "unterwegs", t: "nachbar", icon: "sprechen" },
    { id: "SD743", titel: "Ein Gedicht im Hausflur", text: "Du könntest ein kurzes Wintergedicht abschreiben und ohne Namen ans Schwarze Brett hängen. Dann unauffällig beobachten, wer davor stehen bleibt.", min: 10, tf: "ABC", kat: "Mutproben", haltung: "im Sitzen", t: "erstesmal", icon: "feder", monate: W },
    { id: "SD744", titel: "Die Runde andersherum", text: "Du könntest deine Lieblingsrunde einmal genau andersherum gehen. Klingt nach nichts, aber von hinten sieht der Forst ganz anders aus.", min: 30, tf: "AB", kat: "Mutproben", haltung: "unterwegs", t: "gehen", icon: "schuh" },
    { id: "SD745", titel: "Mutprobe gegen Mutprobe", text: "Du könntest Max eine Mutprobe stellen: Bis Sonntag schickt er dir einen Satz auf Schwedisch. Dafür machst du eine, die er aussucht. Handschlag per Sprachnachricht.", min: 5, tf: "ABC", kat: "Mutproben", haltung: "im Sitzen", t: "erstesmal", icon: "funke" },

    /* ---------- Lesen ---------- */
    { id: "SD748", titel: "Rilke unter Tannen", text: "Du könntest ein kurzes Wintergedicht auswendig lernen, etwa Rilkes „Advent“: „Es treibt der Wind im Winterwalde …“. Aufsagen darfst du es draußen, unter echten Tannen.", min: 15, tf: "ABCD", kat: "Lesen", haltung: "im Sitzen, dann unterwegs", t: "gelernt", icon: "feder", monate: ADV },

    /* ---------- Planetarium (Max’ Zusatzwunsch 28.11.) ----------
       Quellen: planetarium.berlin (Adresse, Anfahrt, Telefon 030 421845-10, auch auf /tickets),
       visitberlin.de/de/event/sternstunde (29.11.2026–31.01.2027), berlin.de/en/tickets … jewels-of-the-cosmos (12 € / 8 €, Termine Dez.),
       visitberlin.de/de/event/zeit-im-strom-des-universums-0 (ab 11.12.2026).  */
    { id: "SD750", titel: "Ins Planetarium", text: "Du könntest dir im Zeiss-Großplanetarium den Sternenhimmel zeigen lassen, so klar, wie er über Spandau nie ist. Die Shows sind live moderiert, Fragen sind erlaubt.", min: 60, tf: "AB", kat: "Lernen", haltung: "im Sitzen, unter der Kuppel", t: "kultur", icon: "stern", bis: "2027-01-31",
      schritte: [
        "„Sternstunde“: eine Tour durchs Weltall, live moderiert, am Ende steht der Himmel über Berlin über dir. Läuft vom 29.11.2026 bis 31.01.2027.",
        "„Juwelen des Kosmos“: Bilder der Weltraumteleskope James Webb und Hubble, live erklärt, knapp eine Stunde, 12 € (ermäßigt 8 €).",
        "„Zeit – Im Strom des Universums“: von den ersten Kalendern bis zu Einstein, nächste Termine ab 11.12.2026.",
        "Am besten kurz anrufen und fragen, welche Vorstellung ruhig ist – dann sitzt ihr mit Platz unter der Kuppel.",
        "Anfahrt ab Spandau: S-Bahn bis Westkreuz, dann Ringbahn S41 Richtung Gesundbrunnen bis Prenzlauer Allee. Gut eine Stunde ab dem Rathaus Spandau."
      ],
      links: [{ text: "Programm und Tickets", url: "https://www.planetarium.berlin/" }],
      tel: { nummer: "+493042184510", text: "030 421845-10", wer: "Stiftung Planetarium Berlin" } }
  ];
  const alle = (D.hpIdeenAlle ? D.hpIdeenAlle() : D.stattDaddeln || []);
  const da = new Set(alle.map(x => x && x.id));
  D.stattDaddeln = alle.concat(neu.filter(x => !da.has(x.id)));
})();

/* ---------- Ideen-Würfel: drei Würfel, jede Kombination ergibt Sinn ---------- */
D.ideenWuerfel = {
  /* Max 29.11.: „gerne noch üppiger“. Jede Kombination muss Sinn ergeben: „was“ sind flache, bastelbare Motive,
     „woraus“ Materialien/Techniken, die für jedes Motiv gehen, „fuer“ Menschen oder Orte. Dazu je Jahreszeit eigene Motive. */
  was: ["einen Stern", "einen Wintervogel", "ein Hühnchen", "einen Elch", "ein Herz", "ein Tannenbäumchen", "ein Dala-Pferd", "eine Laterne",
    "eine Eule", "einen Mond", "ein Haus mit erleuchtetem Fenster", "einen Pilz", "ein Eichhörnchen", "eine Kaffeetasse", "eine kleine Krone",
    "einen Fisch", "ein Segelboot", "einen Igel", "ein Kleeblatt", "eine Blume", "einen Schmetterling", "ein Buch", "eine Teekanne",
    "einen Schlüssel", "ein Lebkuchenherz", "eine Wolke mit Regentropfen", "einen Briefumschlag"],
  woraus: ["aus Butterbrottüten", "aus alter Zeitung", "mit Kartoffelstempel", "aus Salzteig", "aus Wollresten", "aus Zweigen und Zapfen vom Waldweg",
    "mit Teefarbe auf Papier", "aus Backpapier", "aus Goldpapier",
    "aus einem alten Kalenderblatt", "aus Tonpapier und Schere", "mit Buntstiften auf einer Karteikarte", "aus gepressten Blättern",
    "aus Pappe vom Teebeutelkarton", "mit Wasserfarben", "aus Stoffresten", "aus Geschenkpapier vom letzten Jahr", "mit Fingerabdrücken und Stempelkissen",
    "aus Kaffeefiltern", "aus Bierdeckeln", "mit Faden genäht auf Karton", "als Scherenschnitt", "aus Knöpfen auf Pappe geklebt",
    "aus Strohhalmen", "mit Kreide auf dunklem Papier", "aus Eierkarton"],
  fuer: ["für Daniels Päckchen", "für Christiane", "für Max", "fürs eigene Fenster", "für die Nachbarin im Flur", "für Hühnchen", "einfach so, für dich",
    "für Greta", "für Pauli", "als Lesezeichen für deinen Krimi", "für den Briefkasten von nebenan", "für den Küchentisch",
    "als Gruß an Sebastian", "für die Haustür", "als Tischkarte beim nächsten Besuch", "für eine Karte nach Schweden", "für den Fitnessraum im Keller",
    "für Karin", "als Überraschung im Treppenhaus", "fürs Tagebuch"],
  saison: {
    winter: { was: ["eine Schneeflocke", "einen Schneemann", "einen Schlitten", "eine Kerze", "eine Mütze mit Bommel", "ein Lucia-Krönchen", "einen Fäustling"] },
    fruehling: { was: ["ein Osterei", "eine Tulpe", "ein Vogelnest", "einen Marienkäfer", "ein Schneeglöckchen"] },
    sommer: { was: ["eine Erdbeere", "eine Sonne", "einen Strohhut", "eine Muschel", "eine Libelle"] },
    herbst: { was: ["ein Ahornblatt", "einen Kürbis", "einen Drachen", "eine Eichel", "einen Regenschirm"] }
  }
};

/* ============================================================
   „Ich lade ein“: kleine Unternehmungen mit 2–4 Leuten, die im Winter gut gehen (vor allem draußen).
   saison: monate (1–12), in denen die Idee erscheint · letzter_termin: danach ausgeblendet (wie bei angebote.json)
   ort.tel nur, wenn in zwei Quellen gleich; quelle = wo es nachzulesen ist.
   ============================================================ */
D.initiativ = [
  { id: "ini-johannesstift", titel: "Weihnachtsmarkt im Johannesstift", icon: "glocke", ton: "falu", gruppe: "2–3", monate: [11],
    wann: "Nur am 1. Advent: So 29.11.2026, 11–18 Uhr", letzter_termin: "2026-11-29",
    luft: "Die Stände stehen draußen zwischen den alten Häusern des Stifts, und es ist nur ein Tag – gleich um die Ecke.",
    schritte: ["Zwei Leute fragen, wer mitkommt", "Uhrzeit abmachen – gleich um 11 ist noch viel Platz", "Treffpunkt: Bushaltestelle Johannesstift (M45, 671)", "Thermobecher und etwas Kleingeld einstecken"],
    ort: { name: "Ev. Johannesstift", adresse: "Schönwalder Allee 26, 13587 Berlin" },
    quelle: "https://www.berlin.de/weihnachtsmarkt/5698904-3496862-weihnachtsmarkt-im-evangelischen-johanne.html",
    einladung: "Hast du Lust, am 1. Advent mit mir über den Weihnachtsmarkt im Johannesstift zu bummeln? Sonntag, 29.11., ab 11 Uhr. Ich freu mich auf Punsch und Kerzen. Rita" },
  { id: "ini-altstadt", titel: "Weihnachtsmarkt in der Altstadt", icon: "stern", ton: "dala", gruppe: "2–4", monate: [11, 12],
    wann: "23.11.–22.12.2026 · So–Do 11–20 Uhr, Fr–Sa 11–22 Uhr", letzter_termin: "2026-12-22",
    luft: "Alles unter freiem Himmel, vom Rathaus bis zur Nikolaikirche. Unter der Woche am frühen Nachmittag ist es am luftigsten.",
    schritte: ["Zwei oder drei Leute fragen", "Einen Wochentag aussuchen, früher Nachmittag", "Treffpunkt abmachen, z. B. vor dem Rathaus Spandau", "Handschuhe, Thermobecher, Kleingeld", "Runde ans Lindenufer gleich mit vorschlagen"],
    ort: { name: "Spandauer Altstadt (Veranstalter: Partner für Spandau)", adresse: "Markt, 13597 Berlin", tel: "+493036757261", telText: "030 3675 7261" },
    quelle: "https://www.berlin.de/land/kalender/index.php?detail=131989",
    einladung: "Wollen wir zusammen über den Weihnachtsmarkt in der Altstadt schlendern? Ich dachte an einen Nachmittag unter der Woche, da ist mehr Platz. Glühwein oder Punsch geht auf mich! Rita" },
  { id: "ini-finkenkrug", titel: "Weihnachtsmarkt an der Finkenkruger Kirche", icon: "glocke", ton: "moos", gruppe: "2–3", monate: [11, 12], ortTag: "Falkensee",
    wann: "So 13.12.2026, 12–18 Uhr", letzter_termin: "2026-12-13",
    luft: "Ein kleiner Markt rund um die Kirche in Falkensee, draußen, mit Kunsthandwerk, Punsch und Bratwurst. Eintritt frei.",
    schritte: ["Leute fragen – wer fährt mit dem Auto?", "Anfahrt in der VBB- oder BVG-App nachsehen", "Uhrzeit abmachen, gern gleich ab 12", "Thermobecher und Kleingeld einstecken"],
    ort: { name: "Finkenkruger Kirche", adresse: "Pfarrer-Voigt-Platz, 14612 Falkensee", tel: "+493322206292", telText: "03322 206292", wer: "Pfarramt" },
    quelle: "https://www.reiseland-brandenburg.de/veranstaltung/havelland/weihnachtsmarkt-um-die-finkenkruger-kirche/",
    einladung: "Kleiner Ausflug nach Falkensee? Am Sonntag, 13.12., ist Weihnachtsmarkt rund um die Finkenkruger Kirche, ganz draußen und gemütlich. Kommst du mit? Rita" },
  { id: "ini-laterne", titel: "Laternenrunde im Forst", icon: "lampe", ton: "petrol", gruppe: "2–3", monate: [11, 12, 1, 2],
    wann: "In der Dämmerung, im Winter ab etwa halb fünf",
    luft: "Frische Waldluft und viel Abstand. Mit Laternen ist eine bekannte Runde wie ein kleines Abenteuer.",
    schritte: ["Ein oder zwei Leute fragen", "Einen trockenen Tag aussuchen", "Eine bekannte, kurze Runde abmachen", "Laterne oder Taschenlampe, Mütze, Handschuhe", "Thermoskanne mit Tee und Becher für hinterher bereitstellen"],
    ort: { name: "Spandauer Forst", adresse: "z. B. ab Bushaltestelle Johannesstift (M45)" },
    einladung: "Kommst du mit auf eine kleine Laternenrunde durch den Forst? Wir gehen in der Dämmerung los, ganz gemütlich, und hinterher gibt’s Tee. Rita" },
  { id: "ini-teufelsbruch", titel: "Thermoskanne zum Teufelsbruch", icon: "tasse", ton: "moos", gruppe: "2–3", monate: [11, 12, 1, 2],
    wann: "Am besten an einem klaren Vormittag",
    luft: "Ein Moor im Spandauer Forst mit Wegen drumherum: Draußen, still, und auf einer Bank schmeckt der Tee doppelt.",
    schritte: ["Leute fragen", "Weg vorher in der Karte ansehen (Niederneuendorfer Allee)", "Thermoskanne vorwärmen und füllen", "Zweiten Becher und Sitzkissen einpacken"],
    ort: { name: "Naturschutzgebiet Teufelsbruch", adresse: "Spandauer Forst, nahe Niederneuendorfer Allee" },
    quelle: "https://de.wikipedia.org/wiki/Spandauer_Forst",
    einladung: "Hast du Lust auf einen Spaziergang zum Teufelsbruch? Ich bringe die Thermoskanne mit, du nur gute Schuhe. Rita" },
  { id: "ini-voegel", titel: "Wintervögel zählen", icon: "vogel", ton: "falu", gruppe: "2–3", monate: [12, 1],
    wann: "Stunde der Wintervögel: 8.–10.01.2027 (Termin bei NABU)", letzter_termin: "2027-01-10",
    luft: "Eine Stunde draußen im Park oder auf einer Bank, mit Fernglas und Strichliste. Jede zählt für sich, am Ende wird verglichen.",
    schritte: ["Den Termin auf der NABU-Seite nachsehen", "Ein oder zwei Leute fragen", "Ort abmachen, z. B. eine Bank am Waldrand", "Strichliste, Stift, Fernglas, Thermoskanne"],
    ort: { name: "NABU – Stunde der Wintervögel" },
    quelle: "https://www.nabu.de/tiere-und-pflanzen/aktionen-und-projekte/stunde-der-wintervoegel/mitmachen/index.html",
    einladung: "Machst du mit bei der Stunde der Wintervögel (8.–10. Januar)? Wir setzen uns eine Stunde mit Tee auf eine Bank und zählen Meisen. Wer mehr sieht, kriegt den letzten Keks. Rita" },
  { id: "ini-punsch", titel: "Punsch im Hof", icon: "tassen", ton: "dala", gruppe: "3–4", monate: [11, 12, 1, 2],
    wann: "Ein Nachmittag, eine halbe Stunde reicht",
    luft: "Alle stehen im Freien, jeder hat seinen eigenen Becher, und nach einer halben Stunde ist es am schönsten.",
    schritte: ["Zwei oder drei Leute aus dem Haus fragen", "Uhrzeit abmachen, am besten vor der Dämmerung", "Punsch kochen und in die Thermoskanne füllen", "Becher, Kekse und eine Lichterkette oder Laterne"],
    ort: { name: "Innenhof oder vor dem Haus" },
    einladung: "Kleiner Punsch im Hof? Ich koche, du bringst nur dich und eine warme Jacke mit. Eine halbe Stunde, ganz unkompliziert. Rita" },
  { id: "ini-sterne", titel: "Sternegucken am Waldrand", icon: "mond", ton: "petrol", gruppe: "2–3", monate: [11, 12, 1, 2],
    wann: "An einem klaren Abend, gern um Neumond",
    luft: "Draußen, dunkel, weit. Mit einer Sternkarten-App findet ihr den Großen Wagen und den Polarstern.",
    schritte: ["Einen klaren Abend abpassen (Wetter-App)", "Ein oder zwei Leute fragen", "Sternkarten-App aufs Handy laden", "Decke oder Sitzkissen, Thermoskanne, Taschenlampe mit Rotlicht oder Tuch drüber"],
    ort: { name: "Waldrand oder offenes Feld in der Nähe" },
    einladung: "Lust auf Sternegucken? Wenn es heute klar wird, gehen wir an den Waldrand und suchen den Polarstern. Tee bring ich mit. Rita" },
  { id: "ini-foto", titel: "Fotospaziergang Altstadt", icon: "kamera", ton: "senf", gruppe: "2–3", monate: [11, 12, 1, 2, 3],
    wann: "Tagsüber, Tourist-Info Mo–Sa 10–17 Uhr",
    luft: "Draußen durch die Gassen, mit einem Thema: Türen, Fenster, Laternen. Jede bringt drei Lieblingsfotos mit nach Hause.",
    schritte: ["Leute fragen und ein Foto-Thema ausmachen", "Treffpunkt: Gotisches Haus, Breite Straße 32", "Stadtplan in der Tourist-Info holen", "Handy aufladen, Handschuhe mit Fingerkuppen"],
    ort: { name: "Tourist-Information im Gotischen Haus", adresse: "Breite Straße 32, 13597 Berlin", tel: "+49303339388", telText: "030 333 93 88" },
    quelle: "https://www.reiseland-brandenburg.de/poi/berlin/gepruefte-touristinformationen-und-info-stellen/tourist-information-berlin-spandau/",
    einladung: "Kommst du mit auf einen Fotospaziergang durch die Altstadt? Thema: Türen und Fenster. Jede macht drei Lieblingsfotos, danach vergleichen wir. Rita" },
  { id: "ini-havel", titel: "Havelufer und Zitadelle", icon: "rucksack", ton: "moos", gruppe: "2–4", monate: [11, 12, 1, 2, 3],
    wann: "Tagsüber; Zitadelle Mo–Mi und Fr–So 10–17, Do 13–20 Uhr; 24./31.12. 10–14 Uhr",
    luft: "Am Wasser entlang und einmal um die Festung herum: viel Himmel, viel Wind, wenig Gedränge.",
    schritte: ["Leute fragen", "Treffpunkt am Lindenufer abmachen", "Runde absprechen: Lindenufer, Juliusturmbrücke, Zitadelle", "Thermoskanne und warme Socken"],
    ort: { name: "Zitadelle Spandau", adresse: "Am Juliusturm 64, 13599 Berlin", tel: "+49303549440", telText: "030 354 944-0" },
    quelle: "https://www.reiseland-brandenburg.de/poi/berlin/historische-baudenkmaeler-und-staetten/zitadelle-spandau/",
    einladung: "Wollen wir an der Havel entlang zur Zitadelle laufen? Viel frische Luft, ein bisschen Geschichte, und unterwegs eine Bank mit Tee. Rita" },
  { id: "ini-togo", titel: "Runde mit Kaffee to go", icon: "tasse", ton: "falu", gruppe: "2", monate: [11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    wann: "Jederzeit, eine Stunde reicht",
    luft: "Kaffee beim Bäcker holen und gleich losgehen. Wer läuft, redet leichter.",
    schritte: ["Eine Person fragen", "Treffpunkt beim Bäcker abmachen", "Eigenen Becher mitnehmen", "Runde mit Bank auf halber Strecke"],
    ort: { name: "Bäcker um die Ecke" },
    einladung: "Kaffee to go und eine Runde laufen? Ich lade dich auf den Kaffee ein, du suchst den Weg aus. Rita" },
  { id: "ini-grill", titel: "Wintergrillen auf dem Balkon", icon: "flamme", ton: "dala", gruppe: "2–3", monate: [12, 1, 2],
    wann: "Ein trockener Nachmittag",
    luft: "Draußen auf dem Balkon, warm eingepackt. Ein Elektrogrill reicht völlig.",
    schritte: ["Hausordnung kurz prüfen", "Ein oder zwei Leute fragen", "Einkaufen: Würstchen, Gemüsespieße, Brot", "Decken, Punsch in der Thermoskanne, Lichterkette"],
    ort: { name: "Dein Balkon" },
    einladung: "Wintergrillen bei mir auf dem Balkon? Mit Decken, Punsch und Würstchen. Klingt verrückt, ist aber herrlich. Rita" },
  { id: "ini-fika", titel: "Fika-Spaziergang", icon: "kuchen", ton: "senf", gruppe: "2–3", monate: [11, 12, 1, 2, 3],
    wann: "Nachmittags, wie es sich für Fika gehört",
    luft: "Schwedische Kaffeepause, aber unterwegs: Zimtschnecken in der Tasche, Kaffee in der Kanne, Pause auf der Bank.",
    schritte: ["Leute fragen", "Zimtschnecken backen oder kaufen", "Thermoskanne Kaffee, Servietten", "Drei schwedische Wörter für unterwegs aussuchen"],
    ort: { name: "Spandauer Forst oder Havelufer" },
    einladung: "Fika im Gehen? Ich bringe Zimtschnecken und Kaffee mit, wir laufen eine Runde und machen auf einer Bank Pause. Rita" },
  { id: "ini-planetarium", titel: "Planetarium zu zweit", icon: "stern", ton: "petrol", gruppe: "2", monate: [11, 12, 1, 2], letzter_termin: "2027-01-31",
    wann: "„Sternstunde“ bis 31.01.2027",
    luft: "Das ist drinnen. Am besten kurz anrufen und fragen, welche Vorstellung ruhig ist – dann sitzt ihr mit Platz unter der Kuppel.",
    schritte: ["Show aussuchen (Programm auf der Seite)", "Begleitung fragen", "Ticket online kaufen oder anrufen", "Anfahrt: S-Bahn bis Westkreuz, Ringbahn S41 bis Prenzlauer Allee"],
    ort: { name: "Zeiss-Großplanetarium", adresse: "Prenzlauer Allee 80, 10405 Berlin", tel: "+493042184510", telText: "030 421845-10" },
    quelle: "https://www.planetarium.berlin/",
    einladung: "Kommst du mit ins Planetarium? Ich hätte große Lust auf die „Sternstunde“, gern unter der Woche. Sterne gucken, ohne zu frieren! Rita" },
  /* Ritas eigenes Beispiel aus dem Interview: kein Programm, nur „wer kommt mit?“ (Lücken-Team A1). Ganzjährig. */
  { id: "ini-italiener", titel: "Beim Italiener – will wer mit?", icon: "topf", ton: "dala", gruppe: "2–4", monate: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    wann: "Früh am Abend, gleich wenn sie aufmachen – dann ist es noch ruhig",
    luft: "Früh hin, Tisch am Fenster oder am Rand. Im Winter sitzt man manchmal sogar draußen unterm Heizpilz – einfach fragen.",
    schritte: ["Beim Lokal anrufen: Tisch am Fenster oder am Rand – oder draußen unterm Heizpilz?", "Zwei, drei Leute fragen, wer mitkommt", "Uhrzeit abmachen, gern gleich zur Öffnung"],
    ort: { name: "Dein Italiener um die Ecke" },
    einladung: "Ich geh Donnerstag früh am Abend zum Italiener um die Ecke. Will wer mit? Nur essen und quatschen, sonst nichts. Rita" },
  /* ---------- Frühjahr (ab März) ---------- */
  { id: "ini-rad", titel: "Radtour an der Havel", icon: "rucksack", ton: "moos", gruppe: "2–3", monate: [4, 5, 6, 7, 8, 9],
    wann: "Ab April, an einem milden Tag",
    luft: "Rad fahren ist von selbst luftig. Am Havelufer gibt es Bänke für die Pause.",
    schritte: ["Leute fragen", "Strecke aussuchen und in Google Maps messen", "Reifen aufpumpen, Licht prüfen", "Proviant und Wasser einpacken"],
    ort: { name: "Havelufer, Spandau" },
    einladung: "Radtour an der Havel? Gemütliches Tempo, mit Picknickpause. Wann hast du Zeit? Rita" },
  { id: "ini-garten", titel: "Pflanztag auf dem Balkon", icon: "blume", ton: "moos", gruppe: "2–3", monate: [3, 4, 5],
    wann: "Nach den Eisheiligen für Empfindliches, Kräuter schon früher",
    luft: "Draußen auf dem Balkon oder im Hof, Hände in der Erde, und jede nimmt einen Ableger mit.",
    schritte: ["Leute fragen", "Töpfe, Samen und Erde in kleinen Säcken besorgen – oder liefern lassen, tragen dürfen die anderen", "Termin an einem trockenen Tag", "Etiketten und Stift für die Töpfe"],
    ort: { name: "Balkon oder Hof" },
    einladung: "Pflanztag bei mir? Wir topfen Kräuter und Blumen ein, jede nimmt etwas mit nach Hause. Kaffee gibt’s auch. Rita" }
];
