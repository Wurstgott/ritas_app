/* ============================================================
   Taler-Ausbau (Team NAVIGATION-UND-TALER, 27.12., Max' Entscheidungen Runde 2 Abschnitt D)
   a) Zuhause-Bild: vier größere Anschaffungen im Kramladen-Regal „Fürs Bild“ (Wald & Garten, normale Kauf-Mechanik
      kaufen-ja/S.gekauft): Gartenbank 300, Teich mit Seerose 450, Kleines Gewächshaus 600, Wintergarten am Haus 800.
   b) Hühnchens Stall: im Kramladen-Reiter „Für Hühnchen“ (huhnfutter.js) Stück für Stück einrichten:
      Stall 200 · Sitzstange 80 · Strohnest 80 · Laterne 100 · Blumenkasten 120 · Futterhäuschen 150 (Teile erst nach dem Stall).
      Jedes Teil steht im Bild, Hühnchen sagt etwas dazu (Blatt, Meldung, Sprechblase im Bild).
   c) Karins Sonderbriefe: sechs Extra-Briefe (Schwedisch mit Übersetzung, Format wie data-brevvan2.js) im Regal „Zum Lesen“,
      zum Nachlesen auch in „Post von Karin“. Sie zählen NICHT zu den Stufen-Briefen und verschieben keinen Posttag.
   d) Gutschein „Ein Baum für den Wald“ (data-eier2.js): je eingelöstem Gutschein wächst ein kleiner Baum im Bild (bis 5).
      „Taler für einen guten Zweck“: Rita wählt beim Einlösen Tierheim Spandau, Wald oder Tafel.
   Zeichnen: tbEbene("haus") nach dem Haus (Wintergarten), tbEbene("wiese") vor Quelle/Weiher/Fest (Stall, Gewächshaus, Bäume),
   ladenDinge (scene.js) zeichnet danach Teich und Gartenbank. Ohne Kauf zeichnet nichts davon etwas.
   Die Dinge sind nicht antippbar (keine neuen Trefferflächen) und liegen neben Orten, Wesen und Fundstücken (test/zauber3.py).
   Rita und Besuch stellen sich nicht darauf (blockiert in scene.js wird erweitert).
   Zustand: S.talerBild = { stall: { teil: "JJJJ-MM-TT" }, wahl: "tierheim|wald|tafel", gesagt: {} } (core.js frisch()).
   Geladen nach zauber3.js, vor main.js.
   ============================================================ */

/* ---------- Zustand ---------- */
function twS() {
  const o = v => v && typeof v === "object" && !Array.isArray(v);
  if (!o(S.talerBild)) S.talerBild = {};
  const T = S.talerBild;
  if (!o(T.stall)) T.stall = {};
  for (const k of Object.keys(T.stall)) { if (T.stall[k] === true) T.stall[k] = heute(); if (typeof T.stall[k] !== "string" || !TW_STALL_MAP[k]) delete T.stall[k]; }
  if (!["tierheim", "wald", "tafel"].includes(T.wahl)) T.wahl = "";
  if (!o(T.gesagt)) T.gesagt = {};
  return T;
}
const twHat = id => !!((S.gekauft || {})[id]);
const twStallHat = id => !!(S.talerBild && S.talerBild.stall && S.talerBild.stall[id]);

/* ============================================================
   Daten
   ============================================================ */
const TW_WAREN = [
  { id: "gartenbank", name: "Gartenbank", preis: 300, icon: "bank",
    text: "Eine grüne Bank mit Armlehnen, am Rand der Wiese beim Teichplatz. Wer setzt sich wohl als Erstes dazu?",
    kaufSatz: "Hühnchen hat schon probegesessen." },
  { id: "teich", name: "Teich mit Seerose", preis: 450, icon: "blume",
    text: "Ein kleiner Teich mit Schilf und Seerosen. Im Sommer blühen sie, im Winter liegt Eis darauf. Wer quakt da wohl abends?",
    kaufSatz: "Hühnchen zählt schon die Seerosenblätter." },
  { id: "gewaechshaus", name: "Kleines Gewächshaus", preis: 600, icon: "blatt",
    text: "Ein Glashaus am Waldrand links, für Tomaten, Kräuter und Geranien über den Winter. Was würdest du als Erstes hineinstellen?",
    kaufSatz: "Drinnen riecht es schon nach Tomatenblättern." },
  { id: "wintergarten", name: "Wintergarten am Haus", preis: 800, icon: "lampe",
    text: "Ein Glasanbau unten am Haus, mit Sessel, Lampe und Pflanzen. Abends leuchtet er warm über den Weg. Wer sitzt da wohl mit einem Buch?",
    kaufSatz: "Die Lampe brennt schon, der Sessel ist noch frei." }
];
const TW_STALL = [
  { id: "st-stall", name: "Der Stall", preis: 200,
    text: "Ein kleines Holzhaus mit Rampe, gerade groß genug für ein Huhn aus Ton. Hühnchen wohnt bisher nur auf dem Regal.",
    satz: "Ein eigenes Haus! Danke, Rita. Ich hab die Rampe schon dreimal ausprobiert, sie hält." },
  { id: "st-stange", name: "Sitzstange", preis: 80,
    text: "Eine Stange aus Haselholz vor der Tür. Von da oben sieht man bis zum Parkplatz.",
    satz: "Hier oben bin ich fast so groß wie die Laterne. Guck mal, wie ich sitze." },
  { id: "st-nest", name: "Strohnest", preis: 80,
    text: "Frisches Stroh in der Tür, weich und knisternd. Riechst du den Sommer darin?",
    satz: "Es knistert, wenn ich mich setze. Also setz ich mich ständig." },
  { id: "st-laterne", name: "Stall-Laterne", preis: 100,
    text: "Eine kleine Laterne unterm Dach. Abends leuchtet sie warm über die Wiese.",
    satz: "Jetzt hab ich abends Licht. Ich les dir was vor, wenn du magst." },
  { id: "st-blumen", name: "Blumenkasten", preis: 120,
    text: "Ein Kasten unter dem runden Fenster. Im Sommer blüht er, im Winter steckt Tannengrün mit roten Beeren darin.",
    satz: "Ich gieße mit den Augen, und es klappt erstaunlich gut." },
  { id: "st-futter", name: "Futterhäuschen mit Dach", preis: 150,
    text: "Ein Häuschen auf einem Pfahl neben dem Stall. Die Spatzen kommen zu Besuch, und Hühnchen spielt Gastgeber.",
    satz: "Die Spatzen sagen danke. Ich sag bitte und guck, dass keiner drängelt." }
];
const TW_STALL_MAP = Object.fromEntries(TW_STALL.map(x => [x.id, x]));

/* Karins Sonderbriefe – Format wie data-brevvan2.js. Lieder: nur traditionelle, gemeinfreie Verse
   („Små grodorna“ und „Uti vår hage“ sind Volkslieder; „Nu tändas tusen juleljus“ von Emmy Köhler, 1898, † 1925). */
const TW_BRIEFE = [
  { id: "sv-s1", sonder: true, preis: 150, name: "Sonderbrief: Kleine Frösche", kurz: "Mittsommer und ein altes Lied zum Mitsingen.", thema: "Mittsommer und die kleinen Frösche",
    ord: { sv: "midsommarstången", de: "der Mittsommerbaum", tipp: "Er wird mit Birkenlaub und Blumen geschmückt und am Mittsommerabend aufgestellt." },
    knoten: {
      start: { sagt: "Hej Rita! Ett extrabrev från Småland. Vet du vad vi gör på midsommarafton? Vi dansar runt midsommarstången och hoppar som grodor.", de: "Hallo Rita! Ein Extrabrief aus Småland. Weißt du, was wir am Mittsommerabend machen? Wir tanzen um den Mittsommerbaum und hüpfen wie Frösche.", antworten: [
        { text: "Som grodor? Varför då?", de: "Wie Frösche? Warum denn?", weiter: "visan" },
        { text: "Jag känner till visan!", de: "Ich kenne das Lied!", weiter: "visan" } ] },
      visan: { sagt: "Visan heter ”Små grodorna”. Den är gammal, och ingen vet vem som skrev den: ”Små grodorna, små grodorna är lustiga att se. Ej öron, ej öron, ej svansar hava de.”", de: "Das Lied heißt „Små grodorna“, die kleinen Frösche. Es ist alt, und keiner weiß, wer es geschrieben hat: „Die kleinen Frösche, die kleinen Frösche sind lustig anzusehen. Keine Ohren, keine Ohren, keine Schwänze haben sie.“", antworten: [
        { text: "Och sedan?", de: "Und dann?", weiter: "kvack" },
        { text: "Hoppar du också?", de: "Hüpfst du auch?", weiter: "hoppa" } ] },
      kvack: { sagt: "Sedan sjunger alla ”kou ack ack ack” och hoppar runt stången. Vuxna människor! Barnen skrattar mest.", de: "Dann singen alle „kou ack ack ack“ und hüpfen um den Baum. Erwachsene Menschen! Die Kinder lachen am meisten.", antworten: [
        { text: "Det vill jag se!", de: "Das will ich sehen!", weiter: null },
        { text: "Hühnchen hoppar gärna med.", de: "Hühnchen hüpft gern mit.", weiter: null } ] },
      hoppa: { sagt: "Ja, men bara ett varv. Mina knän tycker att grodorna får hoppa själva.", de: "Ja, aber nur eine Runde. Meine Knie finden, die Frösche dürfen allein hüpfen.", antworten: [
        { text: "Ett varv räcker!", de: "Eine Runde reicht!", weiter: null },
        { text: "Mina knän håller med.", de: "Meine Knie stimmen zu.", weiter: null } ] }
    },
    schluss: { sv: "Glad midsommar, när den kommer! /Karin", de: "Frohen Mittsommer, wenn er kommt! /Karin" } },

  { id: "sv-s2", sonder: true, preis: 150, name: "Sonderbrief: Lucia", kurz: "Lichter im Haar und ein altes Weihnachtslied.", thema: "Lucia und tausend Lichter",
    ord: { sv: "ett ljus", de: "eine Kerze, ein Licht", tipp: "„Ljus“ heißt beides. Darum passt es so gut zu Lucia." },
    knoten: {
      start: { sagt: "Hej Rita! Den 13 december firar vi Lucia. Då går en flicka i vitt med ljus i håret, och alla sjunger.", de: "Hallo Rita! Am 13. Dezember feiern wir Lucia. Dann geht ein Mädchen in Weiß mit Kerzen im Haar, und alle singen.", antworten: [
        { text: "Med riktiga ljus?", de: "Mit echten Kerzen?", weiter: "ljus" },
        { text: "Vad sjunger ni?", de: "Was singt ihr?", weiter: "sang" } ] },
      ljus: { sagt: "Förr var de riktiga. Nu är de oftast elektriska, så att ingen bränner håret.", de: "Früher waren sie echt. Heute sind sie meistens elektrisch, damit sich keiner die Haare ansengt.", antworten: [
        { text: "Klokt!", de: "Klug!", weiter: "sang" },
        { text: "Lite synd ändå.", de: "Ein bisschen schade trotzdem.", weiter: "sang" } ] },
      sang: { sagt: "Min favorit är en gammal julsång av Emmy Köhler: ”Nu tändas tusen juleljus på jordens mörka rund.”", de: "Mein Lieblingslied ist ein altes Weihnachtslied von Emmy Köhler: „Nun leuchten tausend Weihnachtslichter auf dem dunklen Erdenrund.“", antworten: [
        { text: "Så vackert.", de: "So schön.", weiter: "lussekatt" },
        { text: "Sjung den för mig!", de: "Sing es mir vor!", weiter: "lussekatt" } ] },
      lussekatt: { sagt: "Till kaffet äter vi lussekatter, gula av saffran. Sotis vill alltid ha en bit, men hon får bara titta.", de: "Zum Kaffee essen wir Lussekatter, gelb vom Safran. Sotis will immer ein Stück, aber sie darf nur gucken.", antworten: [
        { text: "Stackars Sotis!", de: "Arme Sotis!", weiter: null },
        { text: "Jag tänder ett ljus för dig.", de: "Ich zünde eine Kerze für dich an.", weiter: null } ] }
    },
    schluss: { sv: "Ljusa hälsningar från Vimmerby! /Karin", de: "Helle Grüße aus Vimmerby! /Karin" } },

  { id: "sv-s3", sonder: true, preis: 120, name: "Sonderbrief: Blaubeersuppe", kurz: "Karins Rezept, warm und fast ohne Fett.", thema: "Ein Rezept: Blåbärssoppa",
    ord: { sv: "potatismjöl", de: "Kartoffelstärke", tipp: "Wörtlich „Kartoffelmehl“. In Schweden steht es in jeder Küche, zum Andicken von Suppen und Soßen." },
    knoten: {
      start: { sagt: "Hej Rita! Idag får du ett recept av mig: blåbärssoppa. Den är varm, lätt och nästan helt utan fett.", de: "Hallo Rita! Heute bekommst du ein Rezept von mir: Blaubeersuppe. Sie ist warm, leicht und fast ganz ohne Fett.", antworten: [
        { text: "Vad behöver jag?", de: "Was brauche ich?", weiter: "recept" },
        { text: "Soppa av blåbär?", de: "Suppe aus Blaubeeren?", weiter: "vad" } ] },
      vad: { sagt: "Ja! Man dricker den varm eller kall, ur en kopp. På Vasaloppet får skidåkarna blåbärssoppa.", de: "Ja! Man trinkt sie warm oder kalt, aus einer Tasse. Beim Wasalauf bekommen die Skiläufer Blaubeersuppe.", antworten: [
        { text: "Vad behöver jag?", de: "Was brauche ich?", weiter: "recept" } ] },
      recept: { sagt: "Fyra deciliter blåbär, sex deciliter vatten, en matsked socker och en och en halv matsked potatismjöl.", de: "Vier Deziliter Blaubeeren, sechs Deziliter Wasser, ein Esslöffel Zucker und anderthalb Esslöffel Kartoffelstärke.", antworten: [
        { text: "Och sedan?", de: "Und dann?", weiter: "gor" } ] },
      gor: { sagt: "Koka bär och vatten i fem minuter. Rör ut mjölet i lite kallt vatten och rör ner det. Sedan ska det bara sjuda, inte koka.", de: "Beeren und Wasser fünf Minuten kochen. Die Stärke in etwas kaltem Wasser anrühren und unterrühren. Danach nur noch ziehen lassen, nicht mehr kochen.", antworten: [
        { text: "Det låter enkelt.", de: "Das klingt einfach.", weiter: null },
        { text: "Går det med frysta blåbär?", de: "Geht es mit gefrorenen Blaubeeren?", weiter: "frysta" } ] },
      frysta: { sagt: "Absolut! På vintern tar jag alltid frysta. Skogen sover ju då.", de: "Unbedingt! Im Winter nehme ich immer gefrorene. Der Wald schläft ja dann.", antworten: [
        { text: "Tack för receptet!", de: "Danke fürs Rezept!", weiter: null } ] }
    },
    schluss: { sv: "Smaklig måltid! /Karin", de: "Guten Appetit! /Karin" } },

  { id: "sv-s4", sonder: true, preis: 180, name: "Sonderbrief: Jedermannsrecht", kurz: "Warum in Schweden jeder in den Wald darf.", thema: "Allemansrätten",
    ord: { sv: "allemansrätten", de: "das Jedermannsrecht", tipp: "„Allemans“ heißt „aller Leute“. Das Recht gilt in ganz Schweden, für Einheimische und Gäste." },
    knoten: {
      start: { sagt: "Hej Rita! Vet du vad allemansrätten är? I Sverige får alla gå i skogen och plocka bär och svamp, även på någon annans mark.", de: "Hallo Rita! Weißt du, was das Jedermannsrecht ist? In Schweden darf jeder in den Wald gehen und Beeren und Pilze sammeln, auch auf fremdem Grund.", antworten: [
        { text: "Överallt?", de: "Überall?", weiter: "regler" },
        { text: "Får man tälta också?", de: "Darf man auch zelten?", weiter: "talt" } ] },
      regler: { sagt: "Nästan. Inte nära någons hus, och man får inte störa eller förstöra. ”Inte störa, inte förstöra”, säger vi.", de: "Fast. Nicht nah an jemandes Haus, und man darf nicht stören oder zerstören. „Nicht stören, nicht zerstören“, sagen wir.", antworten: [
        { text: "Det är en bra regel.", de: "Das ist eine gute Regel.", weiter: "svamp" },
        { text: "Gäller det också i Tyskland?", de: "Gilt das auch in Deutschland?", weiter: "tyskland" } ] },
      talt: { sagt: "Ja, en natt på samma ställe går bra, om man är långt från hus. Men jag sover hellre i min säng.", de: "Ja, eine Nacht am selben Ort geht, wenn man weit weg von Häusern ist. Aber ich schlafe lieber in meinem Bett.", antworten: [
        { text: "Jag också!", de: "Ich auch!", weiter: "svamp" } ] },
      tyskland: { sagt: "Det vet jag inte så mycket om. Men lite bär och svamp till sig själv får man väl plocka där också?", de: "Darüber weiß ich nicht so viel. Aber ein paar Beeren und Pilze für sich selbst darf man dort doch wohl auch sammeln?", antworten: [
        { text: "Ja, lite till mig själv.", de: "Ja, ein bisschen für mich selbst.", weiter: "svamp" } ] },
      svamp: { sagt: "Mina favoriter är kantareller. Jag har ett hemligt ställe, men det berättar jag inte ens för Sotis.", de: "Meine liebsten sind Pfifferlinge. Ich habe eine geheime Stelle, aber die verrate ich nicht mal Sotis.", antworten: [
        { text: "Inte ens för mig?", de: "Nicht mal mir?", weiter: null },
        { text: "Kantareller är guld.", de: "Pfifferlinge sind Gold.", weiter: null } ] }
    },
    schluss: { sv: "Hälsningar från skogen! /Karin", de: "Grüße aus dem Wald! /Karin" } },

  { id: "sv-s5", sonder: true, preis: 120, name: "Sonderbrief: Erbsensuppe", kurz: "Warum Schweden donnerstags Erbsensuppe essen.", thema: "Ärtsoppa på torsdag",
    ord: { sv: "ärtsoppa", de: "Erbsensuppe", tipp: "Aus „gula ärtor“, gelben Erbsen. Dazu gehört ein Klecks Senf." },
    knoten: {
      start: { sagt: "Hej Rita! Visste du att många svenskar äter ärtsoppa på torsdagar? Så har det varit i hundratals år.", de: "Hallo Rita! Wusstest du, dass viele Schweden donnerstags Erbsensuppe essen? Das ist seit Hunderten von Jahren so.", antworten: [
        { text: "Varför just torsdag?", de: "Warum gerade donnerstags?", weiter: "fredag" },
        { text: "Hur lagar du den?", de: "Wie kochst du sie?", weiter: "recept" } ] },
      fredag: { sagt: "Förr fastade man på fredagen. Därför åt man sig mätt på torsdagen, med något varmt och mättande.", de: "Früher fastete man am Freitag. Darum aß man sich am Donnerstag satt, mit etwas Warmem, Sättigendem.", antworten: [
        { text: "Klokt tänkt.", de: "Klug gedacht.", weiter: "recept" } ] },
      recept: { sagt: "Lägg gula ärtor i blöt över natten och koka dem sedan med lök, timjan och lite mejram. Fläsket hoppar jag över.", de: "Gelbe Erbsen über Nacht einweichen und dann mit Zwiebel, Thymian und etwas Majoran kochen. Den Speck lasse ich weg.", antworten: [
        { text: "Utan fläsk? Smakar det?", de: "Ohne Speck? Schmeckt das?", weiter: "senap" },
        { text: "Låter gott och lätt.", de: "Klingt lecker und leicht.", weiter: "senap" } ] },
      senap: { sagt: "Ja! Med en klick senap blir den perfekt. Och mycket protein har den också.", de: "Ja! Mit einem Klecks Senf wird sie perfekt. Und viel Eiweiß hat sie auch.", antworten: [
        { text: "Jag provar på torsdag.", de: "Ich probier’s am Donnerstag.", weiter: null },
        { text: "Och pannkakorna?", de: "Und die Pfannkuchen?", weiter: "pann" } ] },
      pann: { sagt: "Dem äter jag bara ibland, med lingon. Soppan är huvudsaken.", de: "Die esse ich nur manchmal, mit Preiselbeeren. Die Suppe ist die Hauptsache.", antworten: [
        { text: "Soppan räcker gott.", de: "Die Suppe reicht völlig.", weiter: null } ] }
    },
    schluss: { sv: "Hälsningar från köket! /Karin", de: "Grüße aus der Küche! /Karin" } },

  { id: "sv-s6", sonder: true, preis: 200, name: "Sonderbrief: Ein Lied aus Gotland", kurz: "Ein Volkslied voller Blumen und Kräuter.", thema: "Uti vår hage",
    ord: { sv: "en hage", de: "eine Weide, eine eingezäunte Wiese", tipp: "Im Lied heißt es „uti vår hage“. „Uti“ ist ein altes Wort für „i“, in." },
    knoten: {
      start: { sagt: "Hej Rita! Jag har sjungit hela morgonen i trädgården. En gammal folkvisa från Gotland, den heter ”Uti vår hage”.", de: "Hallo Rita! Ich habe den ganzen Morgen im Garten gesungen. Ein altes Volkslied aus Gotland, es heißt „Uti vår hage“, auf unserer Weide.", antworten: [
        { text: "Hur går den?", de: "Wie geht es?", weiter: "vers" },
        { text: "Sjung för mig!", de: "Sing mir vor!", weiter: "vers" } ] },
      vers: { sagt: "”Uti vår hage där växa blå bär. Kom hjärtans fröjd! Vill du mig något, så träffas vi där.”", de: "„Auf unserer Weide, da wachsen Blaubeeren. Komm, Herzensfreude! Willst du etwas von mir, dann treffen wir uns dort.“", antworten: [
        { text: "Och sedan?", de: "Und dann?", weiter: "blommor" },
        { text: "Vad betyder hjärtans fröjd?", de: "Was heißt „hjärtans fröjd“?", weiter: "frojd" } ] },
      frojd: { sagt: "Ungefär ”hjärtats glädje”. Så kallar man den man tycker om.", de: "Ungefähr „Freude des Herzens“. So nennt man jemanden, den man gern hat.", antworten: [
        { text: "Och sedan?", de: "Und dann?", weiter: "blommor" } ] },
      blommor: { sagt: "”Kom liljor och akvileja, kom rosor och salivia! Kom ljuva krusmynta, kom hjärtans fröjd!” Det är nästan en hel trädgård i en sång.", de: "„Kommt, Lilien und Akelei, kommt, Rosen und Salbei! Komm, süße Krauseminze, komm, Herzensfreude!“ Das ist fast ein ganzer Garten in einem Lied.", antworten: [
        { text: "Vilken fin trädgård.", de: "Was für ein schöner Garten.", weiter: null },
        { text: "Salvia doftar så gott.", de: "Salbei duftet so gut.", weiter: null } ] }
    },
    schluss: { sv: "Sjungande hälsningar! /Karin", de: "Singende Grüße! /Karin" } }
];
const TW_BRIEF_MAP = Object.fromEntries(TW_BRIEFE.map(b => [b.id, b]));

/* ---------- in den Kramladen (IDs nie löschen, nur verstecken) ---------- */
(function () {
  if (typeof D === "undefined") return;
  D.laden = D.laden || [];
  for (const w of TW_WAREN) if (!D.laden.some(x => x.id === w.id)) D.laden.push({ id: w.id, gruppe: "Wald & Garten", name: w.name, preis: w.preis, text: w.text, icon: w.icon, kaufSatz: w.kaufSatz });
  for (const b of TW_BRIEFE) if (!D.laden.some(x => x.id === b.id)) D.laden.push({ id: b.id, gruppe: "Zum Lesen", name: b.name, preis: b.preis, icon: "brief", sonderbrief: true,
    text: `Ein Extrabrief von Karin: ${b.kurz} Auf Schwedisch, mit Übersetzung, und du antwortest wie bei ihren anderen Briefen.`,
    kaufSatz: "Liegt bereit, zum Lesen und Nochmal-Lesen.", nachKauf: { text: "Gleich lesen", act: "tw-brief-letzte" } });
})();
/* Waren-Bilder (48er Raster, Farbklassen wie ICF in core.js) */
const TW_WARE_QUELLE = {
  gartenbank: `<path class="G" d="M7 30h34v4H7zM9 34h3v9H9zM36 34h3v9h-3z"/><path class="g" d="M8 14h32v4H8zM8 20h32v4H8zM9 12h3v18H9zM36 12h3v18h-3z"/><path class="G" d="M4 27h8v3H4zM36 27h8v3h-8z"/><path class="r" d="M16 26h14v4H16z"/>`,
  teich: `<ellipse class="b" cx="24" cy="32" rx="21" ry="9"/><ellipse class="B" cx="24" cy="33" rx="16" ry="6" opacity=".35"/><path class="g" d="M14 31a5 2.6 0 1 0 9 0l-4.5 0z"/><path class="G" d="M29 35a4.6 2.4 0 1 0 8 0l-4 0z"/><path class="p" d="M17 29l1.6-3 1.4 2.6 1.6-2.6 1.4 3z"/><path class="-H" stroke-width="1.6" d="M40 31V12M43 32V16M37 31V18"/><path class="H" d="M38.6 12h2.8v7h-2.8zM41.6 16h2.8v6h-2.8z"/>`,
  gewaechshaus: `<path class="c" d="M8 22h32v20H8z" opacity=".75"/><path class="c" d="M6 22L24 8l18 14z" opacity=".9"/><path class="-G" stroke-width="2" d="M8 22h32M8 42h32M8 22v20M40 22v20M24 8v34M16 22v20M32 22v20M6 22L24 8l18 14"/><path class="g" d="M11 42c0-6 4-8 4-8s4 2 3 8zM28 42c0-5 3-7 3-7s4 2 4 7z"/><circle class="r" cx="14" cy="37" r="1.6"/><circle class="r" cx="33" cy="38" r="1.6"/>`,
  wintergarten: `<path class="h" d="M4 14h40v30H4z"/><path class="c" d="M8 20h32v18H8z" opacity=".8"/><path class="y" d="M10 22h28v14H10z" opacity=".55"/><path class="-w" stroke-width="2" d="M8 20h32v18H8zM18.7 20v18M29.3 20v18M8 29h32"/><path class="e" d="M6 38h36v6H6z"/><path class="r" d="M14 30h6v6h-6z"/><path class="g" d="M31 36c0-6 3-8 3-8s4 2 3 8z"/><path class="H" d="M2 14l22-8 22 8z"/>`,
  "st-stall": `<path class="h" d="M12 18h24v20H12z"/><path class="R" d="M8 19L24 6l16 13z"/><path class="k" d="M20 38V28a4 4 0 0 1 8 0v10z"/><path class="H" d="M14 38h3v6h-3zM31 38h3v6h-3zM28 37l12 7h-4l-9-5z"/>`,
  "st-stange": `<path class="H" d="M10 18h3v26h-3zM35 18h3v26h-3z"/><path class="h" d="M6 20h36v4H6z"/><circle class="y" cx="24" cy="15" r="5"/><path class="r" d="M22 9l2-3 2 3z"/>`,
  "st-nest": `<ellipse class="Y" cx="24" cy="33" rx="18" ry="8"/><path class="-y" stroke-width="2" d="M8 31c6-4 10 2 16-2s10 2 16-1M10 36c5-3 9 1 14-1s9 1 14-1M14 27l3 5M30 26l-2 6M22 25l1 6"/><ellipse class="w" cx="24" cy="30" rx="4" ry="3"/>`,
  "st-laterne": `<path class="-k" stroke-width="2" d="M24 4v6"/><path class="k" d="M17 12h14l-2 4H19z"/><path class="y" d="M19 16h10v16H19z"/><path class="-k" stroke-width="1.6" d="M19 16h10v16H19zM24 16v16"/><path class="k" d="M17 32h14v3H17z"/>`,
  "st-blumen": `<path class="h" d="M8 28h32v12H8z"/><path class="H" d="M8 28h32v3H8z"/><path class="g" d="M12 28c0-6 2-9 3-9s2 3 2 9zM22 28c0-7 2-10 3-10s2 3 2 10zM32 28c0-6 2-9 3-9s2 3 2 9z"/><circle class="r" cx="15" cy="17" r="3"/><circle class="w" cx="25" cy="15" r="3"/><circle class="p" cx="35" cy="17" r="3"/>`,
  "st-futter": `<path class="H" d="M23 22h3v22h-3z"/><path class="h" d="M12 20h24v4H12z"/><path class="R" d="M9 16L24 6l15 10z"/><path class="H" d="M14 16h3v4h-3zM31 16h3v4h-3z"/><circle class="Y" cx="20" cy="19" r="1.4"/><circle class="Y" cx="27" cy="19" r="1.4"/>`,
  "sv-brief": `<path class="c" d="M5 12h38v26H5z"/><path class="-H" stroke-width="1.6" d="M5 12l19 14 19-14"/><path class="b" d="M32 15h8v8h-8z"/><path class="y" d="M35 15h2v8h-2zM32 18h8v2h-8z"/>`
};
for (const k in TW_WARE_QUELLE) { try { WARE_ICF[k] = _icfKlassen(TW_WARE_QUELLE[k]); } catch (e) { } }
for (const b of TW_BRIEFE) { try { WARE_ICF[b.id] = WARE_ICF["sv-brief"]; } catch (e) { } }
const twBild = (id, gr = 60) => `<svg class="ware-svg ic-f" viewBox="0 0 48 48" width="${gr}" height="${gr}" aria-hidden="true">${WARE_ICF[id] || ""}</svg>`;

/* ============================================================
   Zeichnen im Bild (Szenen-Koordinaten 1000 × 920, wie scene.js)
   ============================================================ */
const TW_POS = {
  wintergarten: [294, 624],   // unten links am Haus, links vom Gärtchen-Zaun (rechts davon hält Sebastians Sackkarre)
  gartenbank: [430, 846],     // links am Teichplatz (Gretas Besuchsbank steht weiter oben bei 440/790)
  teich: WEIHER,              // der Weiher-Platz; gibt es den Weiher schon (Ruhe), bekommt er Seerosen und Schilf
  gewaechshaus: [122, 752],   // linke Wiese unter der Eiche (Paulis Platz bei 172/772 und das Rotkehlchen am Pfosten bleiben frei)
  stall: [548, 796],          // Wiese Mitte, zwischen Gretas Bank und Steg (ab Stufe 12 steht die Festtafel davor)
  baeume: [[680, 918], [944, 832], [64, 770], [944, 762], [388, 918]] // je eingelöstem Baum-Gutschein einer, bis 5
};
function twStallPos(M) { return TW_POS.stall; }
function twWeiherMass(M) { if (M && M.ruhe > 8) { const w = clamp((M.ruhe - 8) / 40, 0, 1); return { rx: 70 + w * 80, ry: 16 + w * 20, echt: true }; } return { rx: 78, ry: 19, echt: false }; }
function twBaumZahl() { try { return Math.min(5, (typeof halleVerlauf === "function" ? halleVerlauf("g-baum") : []).filter(v => v.eingeloest).length); } catch (e) { return 0; } }
const twP = (bau) => { const p = new Path2D(); bau(p); return p; };
const twR = (p, x, y, w, h) => p.rect(x, y, w, h);

function tbEbene(name, ctx, o) {
  if (!S || !S.onboard) return;
  const G = S.gekauft || {};
  if (name === "haus") { if (G.wintergarten) twWintergarten(ctx, o); return; }
  if (name === "wiese") {
    const n = twBaumZahl(); for (let i = 0; i < n; i++) twBaum(ctx, TW_POS.baeume[i], o, i);
    if (G.gewaechshaus) twGewaechshaus(ctx, o);
    if (S.huhn && twStallHat("st-stall")) twStall(ctx, o);
  }
}
/* Teich und Gartenbank liegen flach bzw. vorn: nach Weiher und Fest (ladenDinge in scene.js) */
(function () {
  if (typeof ladenDinge !== "function") return;
  const alt = ladenDinge;
  ladenDinge = function (ctx, M, SA, nacht, wachs) {
    alt.apply(this, arguments);
    if (!S || !S.onboard) return;
    const G = S.gekauft || {}, d = jetzt(), o = { M, SA, nacht, saison: jahreszeit(d), schnee: !!SZ.schnee, d };
    try { if (G.teich) twTeich(ctx, o); } catch (e) { }
    try { if (G.gartenbank) twGartenbank(ctx, o); } catch (e) { }
  };
})();

function twSchneeKappe(ctx, pts) { if (!pts.length) return; const p = new Path2D(); poly(p, pts, null, .6); papier(ctx, p, "#F6F5EF", 1); }
function twWintergarten(ctx, o) {
  const [x, y] = TW_POS.wintergarten, w = 68, h = 50, l = x - w / 2, nacht = o.nacht || 0;
  // Sockel, Glas, Rahmen, Dach (Pultdach von vorn als schmales Band)
  papier(ctx, twP(p => twR(p, l, y - 8, w, 8)), "#C9B79A", 2);
  const glas = nacht > .3 ? mix("#C9DDE2", "#F2D08A", nacht) : "#C9DDE2";
  ctx.save(); ctx.globalAlpha = .92; papier(ctx, twP(p => twR(p, l + 2, y - h, w - 4, h - 8)), glas, 0); ctx.restore();
  // innen: Sessel, Lampe, Pflanzen
  papier(ctx, twP(p => { rr(p, l + 10, y - 22, 16, 12, 3); rr(p, l + 8, y - 26, 4, 16, 2); }), "#B5534A", 1);
  papier(ctx, twP(p => { p.moveTo(l + 34, y - 8); p.lineTo(l + 35, y - 30); p.lineTo(l + 36, y - 8); p.closePath(); p.moveTo(l + 30, y - 30); p.lineTo(l + 40, y - 30); p.lineTo(l + 37, y - 36); p.lineTo(l + 33, y - 36); p.closePath(); }), "#5A4A3A", 0);
  papier(ctx, twP(p => { fetzen(p, l + w - 18, y - 18, 9, 10, rnd("wg1"), 9); fetzen(p, l + w - 10, y - 14, 6, 7, rnd("wg2"), 8); }), "#4F7A4A", 1);
  papier(ctx, twP(p => { twR(p, l + w - 23, y - 10, 10, 4); twR(p, l + w - 14, y - 9, 8, 3); }), "#A0603C", 0);
  if (nacht > .3) { gluehen(ctx, l + 35, y - 30, 26, nacht); }
  // Rahmen weiß
  papier(ctx, twP(p => { for (let i = 0; i < 4; i++) twR(p, l + 2 + i * (w - 6.4) / 3, y - h, 2.4, h - 8); twR(p, l + 2, y - 31, w - 4, 2); twR(p, l + 2, y - h, w - 4, 2.4); }), "#F3EFE4", 1);
  papier(ctx, twP(p => { p.moveTo(l - 3, y - h + 1); p.lineTo(l + w + 3, y - h + 1); p.lineTo(l + w, y - h - 6); p.lineTo(l, y - h - 6); p.closePath(); }), "#7C8A8E", 1.5);
  if (o.schnee || o.saison === "winter") twSchneeKappe(ctx, [[l - 3, y - h - 5], [l + w + 3, y - h - 5], [l + w + 1, y - h - 10], [l + 1, y - h - 9]]);
}
function twGewaechshaus(ctx, o) {
  const [x, y] = TW_POS.gewaechshaus, w = 54, h = 30, l = x - w / 2, nacht = o.nacht || 0, winter = o.saison === "winter";
  ctx.save(); ctx.globalAlpha = .9;
  papier(ctx, twP(p => twR(p, l, y - h, w, h)), "#D6E8EA", 0);
  papier(ctx, twP(p => { p.moveTo(l - 3, y - h); p.lineTo(x, y - h - 20); p.lineTo(l + w + 3, y - h); p.closePath(); }), "#C4DCE0", 0);
  ctx.restore();
  // Pflanzen innen (im Winter Kräuter und Geranien, sonst Tomaten)
  papier(ctx, twP(p => { fetzen(p, l + 11, y - 9, 7, 9, rnd("gh1"), 9); fetzen(p, l + w - 11, y - 10, 7, 10, rnd("gh2"), 9); fetzen(p, l + w / 2 + 2, y - 7, 5, 6, rnd("gh3"), 8); }), "#5E8F4E", 1);
  ctx.fillStyle = winter ? "#D9603C" : o.saison === "fruehling" ? "#F2D24A" : "#D23F2E";
  for (const [dx, dy] of [[9, -13], [13, -7], [w - 13, -14], [w - 9, -8], [w / 2 + 1, -9]]) { ctx.beginPath(); ctx.arc(l + dx, y + dy, 2, 0, TAU); ctx.fill(); }
  // Rahmen
  papier(ctx, twP(p => { for (let i = 0; i < 5; i++) twR(p, l + i * (w - 2) / 4, y - h, 2, h); twR(p, l, y - h, w, 2); twR(p, l, y - 2, w, 2);
    p.moveTo(l - 3, y - h); p.lineTo(x, y - h - 20); p.lineTo(x, y - h - 17.6); p.lineTo(l, y - h + 1.6); p.closePath();
    p.moveTo(l + w + 3, y - h); p.lineTo(x, y - h - 20); p.lineTo(x, y - h - 17.6); p.lineTo(l + w, y - h + 1.6); p.closePath(); twR(p, x - 1, y - h - 19, 2, 19); }), "#3E6B4E", 1.5);
  // Tür
  papier(ctx, twP(p => { twR(p, x - 6, y - 20, 1.6, 20); twR(p, x + 4.4, y - 20, 1.6, 20); twR(p, x - 6, y - 21, 12, 1.6); }), "#3E6B4E", 0);
  if (o.schnee || winter) twSchneeKappe(ctx, [[l - 3, y - h - 1], [x, y - h - 21], [l + w + 3, y - h - 1], [l + w - 2, y - h - 3], [x, y - h - 16], [l + 2, y - h - 3]]);
  if (nacht > .3) gluehen(ctx, x, y - 14, 18, nacht * .35);
}
function twTeich(ctx, o) {
  const [wx, wy] = TW_POS.teich, m = twWeiherMass(o.M), winter = o.saison === "winter" || o.schnee, nacht = o.nacht || 0, mon = o.d.getMonth() + 1;
  if (!m.echt) {
    const rand = twP(p => ellipse(p, wx, wy, m.rx + 6, m.ry + 4)); papier(ctx, rand, winter ? "#E2E2DA" : "#9A9488", 1.5);
    papier(ctx, twP(p => ellipse(p, wx, wy, m.rx, m.ry)), winter ? "#D2E2E8" : "#7FA7B5", 1);
    ctx.save(); ctx.clip(twP(p => ellipse(p, wx, wy, m.rx, m.ry))); ctx.fillStyle = `rgba(255,255,255,${winter ? .55 : .25 - nacht * .12})`;
    ctx.fillRect(wx - 50, wy - 7, 70, 3); ctx.fillRect(wx - 20, wy + 4, 60, 2.4); ctx.restore();
    // Steine am Rand
    const st = new Path2D(), r = rnd("twteichsteine"); for (let i = 0; i < 7; i++) { const a = Math.PI * (.08 + i * .14); ellipse(st, wx + Math.cos(a) * (m.rx + 3) * (i % 2 ? 1 : -1), wy + Math.sin(a) * (m.ry + 2), 6 + r() * 3, 3.4); } papier(ctx, st, winter ? "#C9C6BC" : "#A39C8E", 1);
  }
  const k = m.rx / 78; // Seerosen und Schilf wachsen mit einem großen Weiher mit
  // Schilf rechts am Rand
  const sx = wx + m.rx * .82, sy = wy - m.ry * .2;
  ctx.strokeStyle = winter ? "#B39A6A" : o.saison === "herbst" ? "#A88A4A" : "#5F7F42"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) { ctx.beginPath(); const bx = sx + i * 3.2 * k, h = (22 + (i % 3) * 7) * Math.min(1.3, k); ctx.moveTo(bx, sy + 4); ctx.quadraticCurveTo(bx + 2, sy - h / 2, bx + (i % 2 ? 3 : -2), sy - h); ctx.stroke(); }
  ctx.fillStyle = "#6B4A30"; for (const i of [1, 3, 4]) { const bx = sx + i * 3.2 * k + (i % 2 ? 3 : -2) * .8, h = (22 + (i % 3) * 7) * Math.min(1.3, k); ctx.beginPath(); ctx.ellipse(bx, sy - h + 5, 1.8, 4.4, 0, 0, TAU); ctx.fill(); }
  if (winter) return; // Eis: keine Blätter, keine Blüten
  // Seerosenblätter und Blüten
  const blatt = o.saison === "herbst" ? "#8A8A3E" : "#4E7F44", L = [[-.42, .1, 1], [-.12, -.28, .85], [.22, .2, 1.05], [-.62, -.22, .7], [.5, -.18, .8]];
  const pb = new Path2D(); for (const [fx, fy, g] of L) { const bx = wx + fx * m.rx, by = wy + fy * m.ry, r = 7.4 * g * Math.min(1.35, k); pb.moveTo(bx, by); pb.ellipse(bx, by, r, r * .45, 0, .35, TAU - .1); pb.closePath(); }
  papier(ctx, pb, blatt, 1);
  if (mon >= 5 && mon <= 9) for (const [fx, fy] of [[-.4, .02], [.24, .12]]) {
    const bx = wx + fx * m.rx, by = wy + fy * m.ry - 2, s = Math.min(1.3, k);
    papier(ctx, twP(p => { for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 5; p.moveTo(bx, by); p.ellipse(bx + Math.cos(a) * 3.2 * s, by + Math.sin(a) * 2.4 * s - 1, 2.8 * s, 1.3 * s, a, 0, TAU); } }), "#F2C6D6", .6);
    ctx.fillStyle = "#F2D24A"; ctx.beginPath(); ctx.arc(bx, by - 1.4, 1.5 * s, 0, TAU); ctx.fill();
  }
}
function twGartenbank(ctx, o) {
  const [x, y] = TW_POS.gartenbank, s = 1, winter = o.schnee || o.saison === "winter";
  const gruen = "#3F7A55", dunkel = "#2C5A3E";
  papier(ctx, twP(p => { for (const dx of [-29, 25]) twR(p, x + dx * s, y - 14 * s, 4 * s, 14 * s); for (const dx of [-31, 27]) twR(p, x + dx * s, y - 34 * s, 4 * s, 20 * s); }), dunkel, 2);
  papier(ctx, twP(p => { twR(p, x - 33 * s, y - 17 * s, 66 * s, 4.4 * s); twR(p, x - 29 * s, y - 33 * s, 58 * s, 4 * s); twR(p, x - 29 * s, y - 26 * s, 58 * s, 4 * s); }), gruen, 2, { saum: true });
  papier(ctx, twP(p => { rr(p, x - 38 * s, y - 23 * s, 10 * s, 3.4 * s, 1.6); rr(p, x + 28 * s, y - 23 * s, 10 * s, 3.4 * s, 1.6); }), dunkel, 1);
  if (!winter) papier(ctx, twP(p => rr(p, x - 6 * s, y - 21 * s, 20 * s, 4.4 * s, 2)), "#C9563A", 1); // Kissen
  if (winter) twSchneeKappe(ctx, [[x - 33, y - 17], [x + 33, y - 17], [x + 31, y - 20.6], [x - 31, y - 20.4]]), twSchneeKappe(ctx, [[x - 29, y - 33], [x + 29, y - 33], [x + 27, y - 36], [x - 27, y - 35.6]]);
}
function twBaum(ctx, P, o, i) {
  if (!P) return; const [x, y] = P, s = .75 + (y - 650) / 900, r = rnd("twbaum" + i), SA = o.SA || SAISON.sommer, winter = o.saison === "winter";
  const h = 44 * s;
  // Pflanzpfahl mit Band
  papier(ctx, twP(p => twR(p, x + 5 * s, y - h * .8, 2 * s, h * .8)), "#A88A62", 1);
  // Stamm
  papier(ctx, twP(p => poly(p, [[x - 1.8 * s, y], [x - 1 * s, y - h * .62], [x + 1 * s, y - h * .62], [x + 1.8 * s, y]], null, .3)), "#6B4A32", 1);
  ctx.strokeStyle = "#C9563A"; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(x, y - h * .5); ctx.lineTo(x + 6 * s, y - h * .52); ctx.stroke();
  if (winter || !SA.laub) { // kahle Zweige, im Schnee mit weißem Hauch
    ctx.strokeStyle = "#5A4232"; ctx.lineWidth = 1 * s; ctx.lineCap = "round";
    for (const [a, l] of [[-2.2, 12], [-1.6, 16], [-1.0, 12], [-2.6, 9], [-.6, 9]]) { ctx.beginPath(); ctx.moveTo(x, y - h * .58); ctx.lineTo(x + Math.cos(a) * l * s, y - h * .58 + Math.sin(a) * l * s); ctx.stroke(); }
    if (o.schnee) { ctx.fillStyle = "rgba(250,250,246,.9)"; ctx.beginPath(); ctx.ellipse(x, y - h * .9, 7 * s, 2 * s, 0, 0, TAU); ctx.fill(); }
    return;
  }
  const kr = new Path2D(); fetzen(kr, x, y - h * .78, 11 * s, 12 * s, r, 11); fetzen(kr, x - 6 * s, y - h * .64, 7 * s, 7 * s, r, 9); fetzen(kr, x + 6 * s, y - h * .66, 7 * s, 7 * s, r, 9);
  papier(ctx, kr, SA.laub[i % SA.laub.length], 2);
}
/* ---------- Hühnchens Stall: ein Satz Formen für Bild (Canvas) und Laden (SVG) ----------
   Ortskoordinaten: Ursprung unten Mitte, y nach oben negativ. Jede Form: [teil, Pfad, Farbe, Papiertiefe, Bedingung?] */
const TW_STALL_FORMEN = [
  ["st-futter", "M30 0h2.4v-30H30z", "#6B4A32", 1],
  ["st-futter", "M24 -30h14v2.6H24z", "#A88A62", 1],
  ["st-futter", "M22 -31L31 -38L40 -31z", "#B5534A", 1],
  ["st-futter", "M25.6 -31h1.6v-1h-1.6zM34.6 -31h1.6v-1h-1.6z", "#6B4A32", 0],
  ["st-stange", "M-36 0h2.4v-20H-36zM-24 0h2.4v-20H-24z", "#6B4A32", 1],
  ["st-stange", "M-38 -21h18v2.6h-18z", "#A88A62", 1],
  ["st-stall", "M-16 0h3v-9h-3zM13 0h3v-9h-3z", "#6B4A32", 1],
  ["st-stall", "M-19 -9h38v-25h-38z", "#B9824E", 2],
  ["st-stall", "M-19 -15h38v1.4h-38zM-19 -22h38v1.4h-38zM-19 -29h38v1.4h-38z", "#9C6A3E", 0],
  ["st-stall", "M-24 -33L0 -50L24 -33L21 -31L0 -45.6L-21 -31z", "#7A4A34", 2],
  ["st-stall", "M-5.5 -9v-11a5.5 5.5 0 0 1 11 0v11z", "#2E2620", 0],
  ["st-stall", "M5 -9l14 9h-4.6l-12 -7.6z", "#A88A62", 1],
  ["st-stall", "M-13 -26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z", "#2E2620", 0],
  ["st-nest", "M-5.4 -9c0 -3 2 -4.6 5.4 -4.6s5.4 1.6 5.4 4.6z", "#E2C46A", 0],
  ["st-nest", "M-8 -9c1 -2 3 -2 4 -1M6 -9c1 -1.6 3 -1.2 4 0", "#E2C46A", 0],
  ["st-blumen", "M-15 -19.6h10v3.6h-10z", "#8C5A36", 1],
  ["st-laterne", "M14.4 -33v4", "#2E2620", 0, "strich"],
  ["st-laterne", "M12 -29h5v1.4h-5zM12.4 -27.6h4.2v6h-4.2zM12 -21.6h5v1.4h-5z", "#2E2620", 0],
  ["st-laterne", "M13.2 -27h2.6v4.8h-2.6z", "#F2C36B", 0]
];
function twStallBlumen(winter) { return winter ? [["#2F5A3E", [-13.4, -21, 2.2]], ["#2F5A3E", [-9.6, -21.6, 2.4]], ["#2F5A3E", [-6.4, -21, 2]], ["#C8363A", [-11.6, -22.6, 1]], ["#C8363A", [-7.8, -22.8, 1]]]
  : [["#4E7F44", [-13.4, -21, 1.8]], ["#4E7F44", [-6.6, -21, 1.8]], ["#D9603C", [-12.6, -22.8, 1.8]], ["#F4F0E2", [-10, -23.4, 1.8]], ["#C7B6E6", [-7.4, -22.8, 1.8]]]; }
function twStall(ctx, o) {
  const [x, y] = twStallPos(o.M), s = 1.05 * y / 800, winter = o.saison === "winter" || o.schnee, nacht = o.nacht || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [teil, d, f, t, art] of TW_STALL_FORMEN) {
    if (!twStallHat(teil)) continue;
    if (art === "strich") { ctx.strokeStyle = f; ctx.lineWidth = 1; ctx.stroke(new Path2D(d)); continue; }
    if (teil === "st-nest" && d.startsWith("M-8")) { ctx.strokeStyle = f; ctx.lineWidth = 1; ctx.stroke(new Path2D(d)); continue; }
    papier(ctx, new Path2D(d), f, t / s);
  }
  if (twStallHat("st-blumen")) for (const [f, [bx, by, r]] of twStallBlumen(winter)) { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); }
  if (winter) { papier(ctx, new Path2D("M-24 -33L0 -50L24 -33L22 -35L0 -48.4L-22 -35z"), "#F6F5EF", 0); if (twStallHat("st-futter")) papier(ctx, new Path2D("M22 -31L31 -38L40 -31L38 -32.4L31 -36.6L24 -32.4z"), "#F6F5EF", 0); }
  ctx.restore();
  if (twStallHat("st-laterne") && nacht > .3) gluehen(ctx, x + 14.4 * s, y - 24 * s, 22, nacht);
}
function twStallSVG(gr = 120, probe) {
  const hat = id => twStallHat(id) || id === probe, winter = jahreszeit(jetzt()) === "winter";
  let h = "";
  for (const [teil, d, f, t, art] of TW_STALL_FORMEN) {
    if (!hat(teil)) continue;
    const blass = !twStallHat(teil) ? ` opacity=".55"` : "";
    if (art === "strich" || (teil === "st-nest" && d.startsWith("M-8"))) h += `<path d="${d}" fill="none" stroke="${f}" stroke-width="1"${blass}/>`;
    else h += `<path d="${d}" fill="${f}"${blass}/>`;
  }
  if (hat("st-blumen")) for (const [f, [bx, by, r]] of twStallBlumen(winter)) h += `<circle cx="${bx}" cy="${by}" r="${r}" fill="${f}"${!twStallHat("st-blumen") ? ` opacity=".55"` : ""}/>`;
  const leer = !twStallHat("st-stall") && probe !== "st-stall";
  return `<svg class="tw-stall-svg" viewBox="-44 -54 88 60" width="${gr}" height="${Math.round(gr * 60 / 88)}" aria-hidden="true"><path d="M-44 0h88v6h-88z" fill="#A7BF7A" opacity=".55"/>${leer ? `<path d="M-19 -9h38v-25h-38zM-24 -33L0 -50L24 -33z" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity=".45"/>` : ""}${h}</svg>`;
}

/* ---------- Rita und Besuch stellen sich nicht auf das Gekaufte ---------- */
function twFlaechen(M) {
  const G = S.gekauft || {}, F = [];
  if (G.gartenbank) { const [x, y] = TW_POS.gartenbank; F.push([x - 42, y - 30, x + 42, y + 8]); }
  if (G.gewaechshaus) { const [x, y] = TW_POS.gewaechshaus; F.push([x - 34, y - 40, x + 34, y + 8]); }
  if (S.huhn && twStallHat("st-stall")) { const [x, y] = twStallPos(M); F.push([x - 44, y - 30, x + 44, y + 8]); }
  const n = twBaumZahl(); for (let i = 0; i < n; i++) { const p = TW_POS.baeume[i]; if (p) F.push([p[0] - 12, p[1] - 20, p[0] + 12, p[1] + 6]); }
  return F;
}
(function () {
  if (typeof blockiert !== "function") return;
  const alt = blockiert;
  blockiert = function (x, y, M, wegOk) {
    try {
      if (S && S.onboard) {
        if ((S.gekauft || {}).teich && !(M && M.ruhe > 8) && ((x - WEIHER[0]) / 96) ** 2 + ((y - WEIHER[1]) / 30) ** 2 < 1) return true;
        for (const [a, b, c, e] of twFlaechen(M)) if (x >= a && x <= c && y >= b && y <= e) return true;
      }
    } catch (e) { }
    return alt.apply(this, arguments);
  };
})();

/* ---------- Ring an der Stelle im Bild (nach „Im Bild ansehen“) ---------- */
function twRingPos(id) {
  const M = (() => { try { return modell(); } catch (e) { return null; } })();
  if (id === "wintergarten") return [TW_POS.wintergarten[0], TW_POS.wintergarten[1] - 26];
  if (id === "gartenbank") return [TW_POS.gartenbank[0], TW_POS.gartenbank[1] - 16];
  if (id === "teich") return [WEIHER[0], WEIHER[1]];
  if (id === "gewaechshaus") return [TW_POS.gewaechshaus[0], TW_POS.gewaechshaus[1] - 22];
  if (/^st-/.test(id)) { const p = twStallPos(M); return [p[0], p[1] - 24]; }
  if (id === "baum") { const n = Math.max(1, twBaumZahl()), p = TW_POS.baeume[n - 1]; return [p[0], p[1] - 22]; }
  return null;
}
(function () {
  if (typeof kaufRing !== "function") return;
  const alt = kaufRing;
  kaufRing = function (id) {
    const pos = twRingPos(id); if (!pos) return alt.apply(this, arguments);
    const buehne = $("#buehne-gross"); if (!buehne || typeof SZ === "undefined" || !SZ.sk) return;
    const ring = document.createElement("div"); ring.className = "ring";
    ring.style.left = (SZ.ox + pos[0] * SZ.sk) + "px"; ring.style.top = (SZ.oy + pos[1] * SZ.sk) + "px";
    buehne.appendChild(ring); setTimeout(() => ring.remove(), 2500);
    const r = buehne.getBoundingClientRect(); scrollTo({ top: Math.max(0, r.top + scrollY - (innerHeight - r.height) / 2), behavior: REDUCED() ? "auto" : "smooth" });
    // Hühnchen sagt im Bild etwas zum Stall
    const w = TW_STALL_MAP[id];
    if (w && typeof z2Blase === "function" && S.huhn) setTimeout(() => { try { z2Blase([pos[0], pos[1] - 14], `<span class="wer">Hühnchen</span>${esc(w.satz)}`, "Hühnchen: " + w.satz, pos[1] < 420); } catch (e) { } }, REDUCED() ? 0 : 650);
  };
})();
function twImBild(id) {
  alleSheetsZu(); $$(".toast").forEach(t => t.remove());
  setTimeout(() => {
    if (TAB !== "lichtung") { TAB = "lichtung"; render(); }
    setTimeout(() => { try { const c = $("#bild-gross"); if (c) zeichneSzene(c, {}); kaufRing(id); } catch (e) { } }, REDUCED() ? 60 : 420);
  }, 260);
}

/* ============================================================
   Hühnchens Stall im Kramladen (Reiter „Für Hühnchen“)
   ============================================================ */
function twStallFertig() { return TW_STALL.filter(x => twStallHat(x.id)).length; }
function twStallRegal() {
  if (!S.huhn) return "";
  const t = talerStand(), n = twStallFertig(), alle = TW_STALL.length, stall = twStallHat("st-stall");
  const satz = !stall ? "Ich bin das einzige Huhn in Spandau ohne Stall. Wollen wir das ändern?" : n < alle ? "Mein Stall wird jeden Tag schöner. Was kommt als Nächstes?" : "Alles fertig. Komm mich mal besuchen, rechts von der Bank auf der Wiese.";
  return `<section class="laden-abt tw-stall-abt" id="abt-stall"><h3 class="abt-schild">${ic("haus")} Hühnchens Stall</h3>
    <div class="tw-stall-vorschau">${twStallSVG(150)}<p class="klein">${stall ? `${n} von ${alle} Teilen stehen im Bild.` : "Erst der Stall, dann richtet ihr ihn Stück für Stück ein."}</p></div>
    <p class="laden-huhn">${huhnSVG({ gr: 40, kopf: true })}<span><span class="wer">Hühnchen</span> ${esc(satz)}</span></p>
    <div class="regal">${TW_STALL.map(w => {
      const hat = twStallHat(w.id), zu = !stall && w.id !== "st-stall";
      return `<button class="ware-kachel tw-stall-ware${hat ? " hat" : ""}${zu ? " zu" : ""}" data-act="tw-stall" data-id="${w.id}"><span class="ware-bild">${twBild(w.id, 60)}</span><span class="ware-name">${esc(typeof wareTrenn === "function" ? wareTrenn(w.name) : w.name)}</span>${hat ? `<span class="ks-hat">${ic("haken")} Steht im Bild</span>` : zu ? `<span class="klein tw-zu">Nach dem Stall</span>` : `<span class="preis-schild${t >= w.preis ? " geht" : ""}">${MUENZE()}${w.preis}</span>`}</button>`; }).join("")}</div>
    <div class="regal-brett" aria-hidden="true"></div></section>`;
}
(function () {
  if (typeof fhRegal !== "function") return;
  const alt = fhRegal;
  fhRegal = function () { const h = alt.apply(this, arguments); if (!h) return h; try { return h + twStallRegal(); } catch (e) { return h; } };
})();
function twStallSheet(id, frisch) {
  const w = TW_STALL_MAP[id]; if (!w) return;
  const hat = twStallHat(id), stall = twStallHat("st-stall"), t = talerStand();
  const kopf = `<div class="tw-stall-gross">${twStallSVG(220, hat ? null : id)}</div>`;
  const huhn = hat ? `<div class="huhn-karte tw-huhn">${huhnSVG({ gr: 56, stimmung: "spricht" })}<div class="sprechblase"><span class="wer">Hühnchen</span>${esc(w.satz)}</div></div>` : "";
  const inhalt = `${kopf}<p>${esc(w.text)}</p>${huhn}${!hat && !stall && id !== "st-stall" ? `<p class="klein">Das kommt an den Stall. Erst steht der Stall, dann richtet ihr ihn ein.</p>` : !hat ? `<p class="klein">Blass gezeichnet: so sieht es dann aus.</p>` : ""}`;
  const fuss = hat ? `<div class="stapel"><p class="klein" style="margin:0;text-align:center">${ic("haken")} Steht im Bild${frisch ? "" : ` seit ${esc(l2DatumSicher(S.talerBild.stall[id]))}`}.</p><button class="knopf haupt voll" data-act="tw-stall-bild" data-id="${id}">Im Bild ansehen</button></div>`
    : !stall && id !== "st-stall" ? `<button class="knopf zweit voll" data-act="tw-stall" data-id="st-stall">Zum Stall</button>`
    : t >= w.preis ? `<button class="knopf haupt voll" data-act="tw-stall-kauf" data-id="${id}" data-fb="taler">${MUENZE()} Für ${w.preis} Taler kaufen</button>`
    : skFortschritt(w.preis, t, "dann steht es im Bild");
  if (frisch && aktuellesSheet() && aktuellesSheet().dataset.id === "tw-stall") { sheetInhalt(inhalt); sheetFuss(fuss); return; }
  const sh = sheet({ titel: w.name, id: "tw-stall", inhalt, fuss }); if (sh) sh.dataset.ware = id;
}
function l2DatumSicher(tag) { try { return typeof l2Datum === "function" ? l2Datum(tag) : tag; } catch (e) { return tag; } }
function twStallKaufen(id) {
  const w = TW_STALL_MAP[id]; if (!w || twStallHat(id) || talerStand() < w.preis) return;
  if (id !== "st-stall" && !twStallHat("st-stall")) return;
  const T = twS(); S.taler -= w.preis; S.talerAusgegeben = (S.talerAusgegeben || 0) + w.preis; T.stall[id] = heute();
  speichern(); haptik("erfolg"); try { ton("erfolg"); } catch (e) { }
  twStallSheet(id, true);
  const l = SHEETS.find(x => x.id === "laden"); if (l) { const r = l.sh.querySelector("#abt-stall"); if (r) { const neu = document.createElement("div"); neu.innerHTML = twStallRegal(); r.replaceWith(neu.firstElementChild); } }
  toast(`${w.name} steht im Bild.`, { erfolg: true, rueck: "tw-stall:" + id, knopf: { text: "Im Bild ansehen", act: "tw-stall-letzte" } });
  window._twStallLetzt = id;
  try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { }
}
function twStallRueck(id) {
  const w = TW_STALL_MAP[id], T = twS(); if (!w || !T.stall[id]) return;
  if (id === "st-stall" && TW_STALL.some(x => x.id !== "st-stall" && T.stall[x.id])) return; // erst die Teile, dann der Stall
  delete T.stall[id]; S.taler += w.preis; S.talerAusgegeben = Math.max(0, (S.talerAusgegeben || 0) - w.preis); speichern();
  const sh = aktuellesSheet(); if (sh && sh.dataset.id === "tw-stall") twStallSheet(id, true);
  const l = SHEETS.find(x => x.id === "laden"); if (l) { const r = l.sh.querySelector("#abt-stall"); if (r) { const neu = document.createElement("div"); neu.innerHTML = twStallRegal(); r.replaceWith(neu.firstElementChild); } }
  render({ halteScroll: true, ohneAnim: true }); toast("Rückgängig gemacht. Die Taler sind wieder da.");
}
/* Hühnchens alter Satz vom fehlenden Stall stimmt nicht mehr, sobald er steht */
(function () {
  for (const x of (typeof D !== "undefined" && D.huehnchenSaetze) || []) if (x && /einzige Huhn in Spandau ohne Stall/.test(x.text || "")) {
    const alt = x.text; try { Object.defineProperty(x, "text", { get: () => (S && S.talerBild && S.talerBild.stall && S.talerBild.stall["st-stall"]) ? "Ich bin das einzige Huhn in Spandau mit eigenem Stall, sogar mit Aussicht." : alt, configurable: true, enumerable: true }); } catch (e) { }
  }
})();

/* ============================================================
   Karins Sonderbriefe
   ============================================================ */
function twBriefLesen(id) {
  const b = TW_BRIEF_MAP[id]; if (!b || !twHat(id) || typeof bvStarten !== "function") return;
  bvStarten(b);
}
/* Sonderbriefe zählen nicht als Stufen-Brief: kein Gelesen-Vermerk, kein verschobener Posttag */
(function () {
  if (typeof bvEnde !== "function") return;
  const alt = bvEnde;
  bvEnde = function () {
    if (typeof BV !== "undefined" && BV && BV.b && BV.b.sonder) {
      const T = twS(); T.gesagt["brief:" + BV.b.id] = T.gesagt["brief:" + BV.b.id] || heute(); speichern();
      const s = BV.b.schluss;
      if (s) bvKarinSchreibt({ sagt: s.sv, de: s.de }, () => { BV.ende = true; }); else { BV.ende = true; bvZeige(); }
      return;
    }
    return alt.apply(this, arguments);
  };
})();
(function () { // „Neues gelernt“ aus einem Sonderbrief: eintragen ja, aber ohne Stufen-Vermerk
  if (typeof bvAktion !== "function") return;
  const alt = bvAktion;
  bvAktion = function (a, d, el) {
    if (a === "bv-gelernt" && typeof BV !== "undefined" && BV && BV.b && BV.b.sonder && BV.b.ord) {
      const T = twS(); T.gesagt["gelernt:" + BV.b.id] = heute(); const r = eintragSpeichern({ t: "gelernt", tag: heute(), min: 10, notiz: "Schwedisch: " + BV.b.ord.sv }); nachEintrag(r, `Eingetragen: Neues gelernt – ${BV.b.ord.sv}.`); return true;
    }
    return alt.apply(this, arguments);
  };
})();
(function () { // nach dem Brief: „Neues gelernt“ nur einmal je Sonderbrief zeigen; „Zu Karins Briefen“ bleibt
  if (typeof bvAnsicht !== "function") return;
  const alt = bvAnsicht;
  bvAnsicht = function () {
    const h = alt.apply(this, arguments);
    try { if (BV && BV.b && BV.b.sonder && BV.ende && S.talerBild && S.talerBild.gesagt && S.talerBild.gesagt["gelernt:" + BV.b.id]) return h.replace(/<button class="knopf klein leise"[^>]*data-act="bv-gelernt"[^>]*>.*?<\/button>/, ""); } catch (e) { }
    return h;
  };
})();
/* In „Post von Karin“: gekaufte Sonderbriefe zum (Nochmal-)Lesen, dazu ein leiser Hinweis auf das Regal */
(function () {
  if (typeof bvUebersichtHTML !== "function") return;
  const alt = bvUebersichtHTML;
  bvUebersichtHTML = function () {
    const h = alt.apply(this, arguments);
    try {
      const meine = TW_BRIEFE.filter(b => twHat(b.id)), offen = TW_BRIEFE.length - meine.length;
      let x = `<h3 style="margin-top:18px">Sonderbriefe</h3>`;
      if (meine.length) x += `<div class="liste">${meine.map(b => zeileBtn("brief", b.thema, (S.talerBild && S.talerBild.gesagt && S.talerBild.gesagt["brief:" + b.id]) ? "Nochmal lesen" : "Noch nicht gelesen", `data-act="tw-brief" data-id="${b.id}"`, "k-menschen")).join("")}</div>`;
      if (offen) x += `<p class="klein tw-sb-hinweis">${meine.length ? `Noch ${offen} weitere` : `${offen} Extrabriefe`} mit Liedern, Rezepten und Bräuchen aus Schweden gibt es im Kramladen, Regal „Lesen und Unterwegs“.</p><button class="knopf zweit voll" data-act="tw-sb-laden">Im Kramladen ansehen</button>`;
      return h + x;
    } catch (e) { return h; }
  };
})();
/* Waren-Blatt im Kramladen: gekaufte Sonderbriefe öffnen */
(function () {
  if (typeof ladenOeffnen !== "function") return;
  const alt = ladenOeffnen;
  ladenOeffnen = function (id) { if (TW_BRIEF_MAP[id]) return ` <button class="knopf klein leise" data-act="tw-brief" data-id="${id}">Lesen</button>`; return alt.apply(this, arguments); };
})();
function twSbLaden() {
  S.ladenAbt = "lesen"; speichern(); alleSheetsZu();
  setTimeout(() => { ladenSheet(); setTimeout(() => { const sh = aktuellesSheet(), el = sh && sh.querySelector(`[data-act="sk-ware"][data-id^="sv-s"]`); if (el && typeof imBlattZeigen === "function") imBlattZeigen(el, "center"); }, 260); }, 260);
}

/* ============================================================
   Gutscheine „Aus Halle“: Spendenziel wählen (g-spende), Baum im Bild (g-baum)
   ============================================================ */
const TW_ZIELE = [["tierheim", "Tierheim Spandau"], ["wald", "Wald"], ["tafel", "Tafel"]];
function twZielText(w) { return { tierheim: "ans Tierheim Spandau", wald: "in den Wald, für neue Bäume", tafel: "an die Tafel" }[w] || ""; }
(function () {
  if (typeof halleWare !== "function") return;
  const alt = halleWare;
  halleWare = function (x, t) {
    const r = alt.apply(this, arguments);
    try {
      if (x && x.id === "g-spende" && r && (S.gekauft || {})[x.id] && !(typeof halleEingeloest === "function" && halleEingeloest(x.id))) {
        const w = twS().wahl;
        const wahl = `<h3 style="margin:14px 0 6px">Wohin sollen die 10 Euro gehen?</h3><div class="chips tw-ziele" role="group" aria-label="Spendenziel">${TW_ZIELE.map(([id, name]) => chip(w === id, name, `data-act="tw-ziel" data-v="${id}"`)).join("")}</div>`;
        r.extra = wahl + (w ? r.extra : `<p class="klein" style="margin-top:10px">Tipp auf ein Ziel, dann steht es in der Nachricht an Max.</p>`);
        if (!w) r.fuss = `<p class="klein" style="margin:0;text-align:center">Erst oben aussuchen, wohin das Geld geht.</p>`;
      }
    } catch (e) { }
    return r;
  };
})();
(function () {
  if (typeof halleEinloesen !== "function") return;
  const alt = halleEinloesen;
  halleEinloesen = function (id) {
    if (id === "g-spende" && !twS().wahl) { toast("Erst aussuchen, wohin das Geld geht."); return; }
    const vorher = twBaumZahl();
    alt.apply(this, arguments);
    try {
      if (id === "g-spende") { const v = halleVerlauf(id).pop(); if (v && !v.wahl) { v.wahl = twS().wahl; speichern(); } }
      if (id === "g-baum" && twBaumZahl() > vorher) { const c = $("#bild-gross"); if (c) zeichneSzene(c, {}); }
    } catch (e) { }
  };
})();

/* ---------- Aktionen ---------- */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (a && a.startsWith("tw-")) {
      switch (a) {
        case "tw-stall": twStallSheet(d.id); return;
        case "tw-stall-kauf": twStallKaufen(d.id); return;
        case "tw-stall-bild": twImBild(d.id); return;
        case "tw-stall-letzte": twImBild(window._twStallLetzt || "st-stall"); return;
        case "tw-brief": twBriefLesen(d.id); return;
        case "tw-brief-letzte": { $$(".toast").forEach(t => t.remove()); const id = window._letzteWare; if (TW_BRIEF_MAP[id]) { alleSheetsZu(); setTimeout(() => twBriefLesen(id), 260); } return; }
        case "tw-sb-laden": twSbLaden(); return;
        case "tw-ziel": { const T = twS(); T.wahl = ["tierheim", "wald", "tafel"].includes(d.v) ? d.v : ""; speichern(); haptik("auswahl");
          const x = (D.laden || []).find(y => y.id === "g-spende"), sh = aktuellesSheet();
          if (x && sh && sh.dataset.id === "ware") { const r = halleWare(x, talerStand()); sheetInhalt(`<div class="ware-gross">${wareBild(x, 120)}</div><p>${esc(x.text)}</p>${r && r.extra || ""}`); if (r && r.fuss) sheetFuss(r.fuss); }
          sag(`Spende: ${twZielText(T.wahl)}.`); return; }
      }
      return;
    }
    if (a === "toast-rueck") { const t = el && el.closest(".toast"), r = t && t._rueck; if (typeof r === "string" && r.startsWith("tw-stall:")) { t.remove(); twStallRueck(r.slice(9)); return; } }
    return alt(a, d, el, ev);
  };
})();
