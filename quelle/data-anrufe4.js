/* Spaß-Telefon, Teil 4 (29.11.): Gespräche, die zur Jahreszeit und zu Dingen in der App passen
   (Weihnachtsmarkt, Planetarium, Essensplan am Sonntag, Fitnessraum, Kisten im Keller, Stollen, Sternbilder).
   Gleiches Schema wie D.anrufe, dazu zwei freiwillige Felder:
   - monate: [11, 12, …]  → das Gespräch gibt es nur in diesen Monaten (1 = Januar)
   - wochentage: [0, …]   → nur an diesen Wochentagen (0 = Sonntag)
   Keine festen Daten, nichts aus den Nachrichten. Neue IDs mit Präfix „a4-“.
   Die Gespräche kommen erst nach dem Laden aller Skripte dazu (DOMContentLoaded): fitness.js legt Sebastians
   erste Gespräche nur an, solange es noch keins von ihm gibt. Die Saison-Filter umwickeln telStarten und telAuswahlSheet. */
D.anrufe4 = [

{ id: "a4-jane-01", wer: "jane", thema: "Weihnachtsmarkt draußen", monate: [11, 12],
  knoten: {
    start: { sagt: "Rita, kurze Frage. Warst Du dieses Jahr schon auf einem Weihnachtsmarkt?", antworten: [
      { text: "Im Johannisstift, zu dritt.", weiter: "k2" },
      { text: "Noch nicht. Draußen wär schön.", weiter: "k3" } ] },
    k2: { sagt: "Oh, schön. Und, wie war’s?", antworten: [
      { text: "Kalt an den Füßen, warm am Becher.", weiter: "k4" },
      { text: "Wir haben mehr geredet als gekauft.", weiter: "k4" } ] },
    k3: { sagt: "Falkensee hat doch auch einen. Kleiner, viel draußen. Wen würdest Du mitnehmen?", antworten: [
      { text: "Den Nachbarn vom Flur. Und noch wen.", weiter: "k5" },
      { text: "Zwei, drei Leute. Mehr nicht.", weiter: "k5" } ] },
    k4: { sagt: "So soll das sein. Bei uns riecht der ganze Markt nach gebrannten Mandeln. Ich komm da nie ohne Tüte raus.", antworten: [
      { text: "Wer kommt da schon ohne raus?", weiter: "k6" },
      { text: "Heb mir eine auf.", weiter: "k6" } ] },
    k5: { sagt: "Dann lad Du doch ein. Mittags, oder wenn die Lichter angehen?", antworten: [
      { text: "Wenn die Lichter angehen.", weiter: "k6" },
      { text: "Mittags, da ist es leerer.", weiter: "k6" } ] },
    k6: { sagt: "Ich hab mir übrigens vorgenommen, dieses Jahr einmal Karussell zu fahren. Nur einmal.", antworten: [
      { text: "Ich fahr in Gedanken mit.", weiter: null },
      { text: "Und wer hält die Mandeln?", weiter: null } ] }
  },
  schluss: "Ich erzähl Dir dann, wie’s war. Bis bald, Rita." },

{ id: "a4-jane-02", wer: "jane", thema: "Unter der Kuppel",
  knoten: {
    start: { sagt: "Rita, ich hab gelesen, im Planetarium wird es mitten am Tag Nacht. Man sitzt da, und über einem gehen die Sterne an.", antworten: [
      { text: "Einfach so?", weiter: "k2" },
      { text: "Da wollte ich sowieso mal hin.", weiter: "k3" } ] },
    k2: { sagt: "Einer nach dem anderen. Ganz ohne Geräusch.", antworten: [
      { text: "Das will ich sehen.", weiter: "k4" },
      { text: "Schläft man da nicht ein?", weiter: "k5" } ] },
    k3: { sagt: "Wirklich? Welche Show denn?", antworten: [
      { text: "Eine über den Mond.", weiter: "k4" },
      { text: "Ich frag, welche Vorstellung ruhig ist.", weiter: "k4" } ] },
    k5: { sagt: "Ich bestimmt. Aber leise.", antworten: [
      { text: "Dann setz ich mich neben Dich.", weiter: "k4" },
      { text: "Ich bleib wach und erzähl’s Dir.", weiter: "k4" } ] },
    k4: { sagt: "Die Mondlandung hab ich als Kind im Fernsehen gesehen. Alles grau und verwackelt. Und trotzdem hat keiner geredet.", antworten: [
      { text: "Was hast Du damals gedacht?", weiter: "k6" },
      { text: "Und heute guckst Du immer noch hoch.", weiter: "k6" } ] },
    k6: { sagt: "Dass da oben jetzt Fußspuren sind. Die sind immer noch da, weißt Du? Es gibt keinen Wind, der sie wegweht.", antworten: [
      { text: "Dann such ich sie unter der Kuppel.", weiter: null },
      { text: "Schön, dass die bleiben.", weiter: null } ] }
  },
  schluss: "Sag mir, wie’s war. Ich will alles wissen." },

{ id: "a4-jane-03", wer: "jane", thema: "Der Plan für die Woche", wochentage: [0],
  knoten: {
    start: { sagt: "Rita, ist ja Sonntag. Sitzt Du schon an Deinem Plan für die Woche?", antworten: [
      { text: "Die App ist schon offen.", weiter: "k2" },
      { text: "Gleich. Erst der Tee.", weiter: "k3" } ] },
    k2: { sagt: "Ok. Und was gibt’s am Montag?", antworten: [
      { text: "Was Schnelles. Montag ist Einkauf.", weiter: "k4" },
      { text: "Weiß ich noch nicht.", weiter: "k5" } ] },
    k3: { sagt: "Welcher?", antworten: [
      { text: "Pfefferminz.", weiter: "k2" },
      { text: "Schwarz. Heute wird gedacht.", weiter: "k2" } ] },
    k4: { sagt: "Vernünftig. Ich plan immer zu viel, und am Freitag liegt noch ein Kohlkopf im Kühlschrank und wartet auf mich.", antworten: [
      { text: "Was macht man mit so einem?", weiter: "k6" },
      { text: "Dann gibt’s Freitag eben Kohl.", weiter: "k6" } ] },
    k5: { sagt: "Das frag ich mich auch jeden Sonntag. Micha sagt immer: Kartoffeln.", antworten: [
      { text: "Kartoffeln gehen immer.", weiter: "k6" },
      { text: "Und was sagst Du?", weiter: "k6" } ] },
    k6: { sagt: "Suppe. Da passt der Rest von der ganzen Woche rein.", antworten: [
      { text: "Dann steht Freitag Suppe.", weiter: null },
      { text: "Und was ist mit Samstag?", weiter: null } ] }
  },
  schluss: "Siehst Du, der Plan wird. Schönen Sonntagabend, Rita." },

{ id: "a4-greta-01", wer: "greta", thema: "Rote Wolle", monate: [11, 12, 1, 2],
  knoten: {
    start: { sagt: "Hey Rita! Ich sitz grad mit Wolle auf dem Sofa, und mir ist sooo nach Rot!", antworten: [
      { text: "Was wird’s denn?", weiter: "k2" },
      { text: "Rot im Winter, sehr gut.", weiter: "k3" } ] },
    k2: { sagt: "Weiß ich noch nicht! Ich fang immer an und merk erst unterwegs, was es werden will. Haha, klingt komisch, oder?", antworten: [
      { text: "Gar nicht. Die Wolle weiß es.", weiter: "k4" },
      { text: "Und wenn’s nichts werden will?", weiter: "k5" } ] },
    k3: { sagt: "Find ich auch! Grau hab ich genug. Was trägst du eigentlich am liebsten auf dem Kopf?", antworten: [
      { text: "Was Rotes. Schon immer.", weiter: "k4" },
      { text: "Hauptsache, die Ohren sind drin.", weiter: "k4" } ] },
    k5: { sagt: "Dann wird’s ein Topflappen! Ein Topflappen will immer.", antworten: [
      { text: "Den nehm ich.", weiter: "k4" },
      { text: "Ein roter Topflappen, schön.", weiter: "k4" } ] },
    k4: { sagt: "Hehehe. Ich hab übrigens so ein Gefühl, dass bei dir bald was Rotes auftaucht. Frag mich nicht, woher.", antworten: [
      { text: "Jetzt bin ich neugierig.", weiter: "k6" },
      { text: "Greta, was weißt du?", weiter: "k6" } ] },
    k6: { sagt: "Nichts! Ehrlich. Ich hab nur so ein Kribbeln in den Fingern. Halt einfach die Augen offen, ja?", antworten: [
      { text: "Mach ich.", weiter: null },
      { text: "Ich guck ab jetzt überall hin.", weiter: null } ] }
  },
  schluss: "Ich strick dann mal weiter. Masche für Masche!" },

{ id: "a4-greta-02", wer: "greta", thema: "Suppe für die halbe Straße", monate: [11, 12, 1, 2],
  knoten: {
    start: { sagt: "Hey Rita! Ich hab sooo viel Suppe gekocht, ich könnte die halbe Straße einladen.", antworten: [
      { text: "Was für eine?", weiter: "k2" },
      { text: "Dann lad doch die halbe Straße ein.", weiter: "k3" } ] },
    k2: { sagt: "Kürbis mit Ingwer. Und oben Kerne drauf, die knacken so schön.", antworten: [
      { text: "Ingwer wärmt bis in die Zehen.", weiter: "k4" },
      { text: "Schick mir das Rezept.", weiter: "k5" } ] },
    k3: { sagt: "Haha, die Hälfte kenn ich gar nicht! Aber vielleicht wär das ja ein Anfang.", antworten: [
      { text: "Mit Suppe fängt viel an.", weiter: "k4" },
      { text: "Klingel einfach mit dem Topf.", weiter: "k4" } ] },
    k5: { sagt: "Mach ich! Ein Topf, ein Messer, fertig. Nichts Schweres dran, versprochen.", antworten: [
      { text: "Das schaff ich auch nach dem Einkauf.", weiter: "k4" },
      { text: "Dann koch ich die am Mittwoch.", weiter: "k4" } ] },
    k4: { sagt: "Und was machst du heute Abend, wenn’s wieder so früh dunkel wird?", antworten: [
      { text: "Tee, Decke und ein Schwedenkrimi.", weiter: "k6" },
      { text: "Ich koch auch was Warmes.", weiter: "k7" } ] },
    k6: { sagt: "Ohhh, perfekt. Bei Krimis halt ich mir immer ein Kissen vors Gesicht und guck durch die Lücke.", antworten: [
      { text: "Und, hilft das?", weiter: null },
      { text: "Ich guck mutig hin. Auf Schwedisch.", weiter: null } ] },
    k7: { sagt: "Dann sitzen wir heute beide vor einem Topf, nur halt in verschiedenen Städten. Haha.", antworten: [
      { text: "Und rühren im selben Takt.", weiter: null },
      { text: "Ich deck schon mal den Tisch.", weiter: null } ] }
  },
  schluss: "Lass es dir schmecken heute Abend, Rita!" },

{ id: "a4-greta-03", wer: "greta", thema: "Der Hut mit der Feder",
  knoten: {
    start: { sagt: "Hey Rita! Max hat erzählt, du hast in deiner App jetzt einen richtigen Kleiderschrank. Sag mal ehrlich: Was trägst du heute?", antworten: [
      { text: "Die Ohrringe. Die bleiben.", weiter: "k2" },
      { text: "Schal und Mütze. Ist ja Winter.", weiter: "k3" } ] },
    k2: { sagt: "Ohhh, gut so! Ohrringe sind wie ein kleines Geheimnis, das man den ganzen Tag dabeihat.", antworten: [
      { text: "Und keiner fragt danach.", weiter: "k4" },
      { text: "Und was trägst du?", weiter: "k4" } ] },
    k3: { sagt: "Sehr gut! Und welche Farbe?", antworten: [
      { text: "Rot, was sonst.", weiter: "k4" },
      { text: "Das verrat ich nicht.", weiter: "k4" } ] },
    k4: { sagt: "Ich war vorhin im Second-Hand-Laden. Da lag ein Hut mit einer kleinen Feder, und der hat mich richtig angeguckt.", antworten: [
      { text: "Hast du ihn genommen?", weiter: "k5" },
      { text: "Hüte gucken immer so.", weiter: "k5" } ] },
    k5: { sagt: "Nein! Und jetzt denk ich die ganze Zeit an ihn. Was würdest du machen?", antworten: [
      { text: "Wenn er morgen noch da ist, gehört er dir.", weiter: null },
      { text: "Ich hätt ihn aufgesetzt und wär rausgegangen.", weiter: null } ] }
  },
  schluss: "Okay. Morgen früh guck ich nach. Ich sag dir Bescheid!" },

{ id: "a4-pauli-01", wer: "pauli", thema: "Auf dem Aussichtshügel", monate: [11, 12, 1, 2],
  knoten: {
    start: { sagt: "Yo Rita! Ich steh grad auf einem Aussichtshügel. Mit Thermoskanne und viel zu dünnen Handschuhen.", antworten: [
      { text: "Was siehst du?", weiter: "k2" },
      { text: "Wer hat dich da hochgeschickt?", weiter: "k3" } ] },
    k2: { sagt: "Unten blinkt die ganze Stadt. Und oben sind mehr Sterne, als ich dachte. Ich kenn eig nur den Großen Wagen..", antworten: [
      { text: "Such mal drei Sterne in einer Reihe.", weiter: "k4" },
      { text: "Den kenn ich auch. Mehr nicht.", weiter: "k5" } ] },
    k3: { sagt: "Niemand, haha. Ich wollt mal gucken, ob die Stadt von oben leiser ist.", antworten: [
      { text: "Und, ist sie?", weiter: "k6" },
      { text: "Was siehst du denn?", weiter: "k2" } ] },
    k6: { sagt: "Bisschen. Die S-Bahn hört man noch, aber ganz weit weg. Wie wenn jemand im Nebenzimmer summt.", antworten: [
      { text: "Und oben?", weiter: "k2" },
      { text: "Schön.", weiter: "k2" } ] },
    k5: { sagt: "Haha, dann kennen wir zusammen also … einen.", antworten: [
      { text: "Such mal drei Sterne in einer Reihe.", weiter: "k4" },
      { text: "Das ist ein Anfang.", weiter: "k7" } ] },
    k4: { sagt: "Warte .. ja!! Drei in einer Reihe, bisschen schräg. Wie ein Gürtel. Rita, woher weißt du sowas?", antworten: [
      { text: "Das ist der Orion. Der kommt im Winter.", weiter: "k7" },
      { text: "Ich guck eben auch gern hoch.", weiter: "k7" } ] },
    k7: { sagt: "Den such ich mir ab jetzt jeden Abend. Guckst du heute auch mal raus?", antworten: [
      { text: "Ich geh gleich ans Fenster.", weiter: null },
      { text: "Dann gucken wir beide.", weiter: null } ] }
  },
  schluss: "Hammer. Ich muss jetzt runter, meine Finger sind Eiszapfen. Tschüss Rita!" },

{ id: "a4-pauli-02", wer: "pauli", thema: "Der Stollen im Schrank", monate: [11, 12],
  knoten: {
    start: { sagt: "Yo Rita, sag mal ehrlich: Ab wann darf man Stollen anschneiden?", antworten: [
      { text: "Erst, wenn er durchgezogen ist.", weiter: "k2" },
      { text: "Wenn keiner guckt.", weiter: "k3" } ] },
    k2: { sagt: "Sagt Mama auch! Sie hat mir einen mitgegeben, jetzt liegt er eingewickelt im Schrank, und ich darf nur dran riechen.", antworten: [
      { text: "Wie riecht er denn?", weiter: "k4" },
      { text: "Wie lange noch?", weiter: "k5" } ] },
    k3: { sagt: "Hehehe. Blöd nur, dass man hinterher sieht, wo eine Ecke fehlt.", antworten: [
      { text: "Dann schneid von der Mitte aus.", weiter: "k6" },
      { text: "Dann war’s Max.", weiter: "k7" } ] },
    k4: { sagt: "Nach Butter und Zitronat und irgendwie nach Advent. Ich hab den Schrank heute schon dreimal aufgemacht.", antworten: [
      { text: "Nur zum Riechen, klar.", weiter: "k5" },
      { text: "Back doch Plätzchen zur Ablenkung.", weiter: "k8" } ] },
    k5: { sagt: "Noch ein paar Wochen, sagt Mama. Ein paar Wochen, Rita!", antworten: [
      { text: "Ich schneid meinen von der Mitte aus an.", weiter: "k6" },
      { text: "Back doch Plätzchen bis dahin.", weiter: "k8" } ] },
    k6: { sagt: "Wie jetzt, von der Mitte??", antworten: [
      { text: "Mitte raus, Enden zusammenschieben.", weiter: "k9" },
      { text: "Ein altes Geheimnis.", weiter: "k9" } ] },
    k7: { sagt: "Haha, das glaubt mir jeder sofort. Aber dann will er die Hälfte ab.", antworten: [
      { text: "Dann von der Mitte aus schneiden.", weiter: "k6" },
      { text: "Dann teilt ihr eben.", weiter: null } ] },
    k8: { sagt: "Meine Plätzchen haben alle eigene Formen. Ich sag dann immer, das sind Sterne, die sich noch nicht entschieden haben.", antworten: [
      { text: "Die mag ich am liebsten.", weiter: null },
      { text: "Heb mir einen unentschiedenen auf.", weiter: null } ] },
    k9: { sagt: "Rita, das ist genial. Dann bleibt er frisch, und keiner merkt was. Ich geh mal ganz zufällig in die Küche..", antworten: [
      { text: "Ich hab nichts gesagt.", weiter: null },
      { text: "Nur ein dünnes Stück!", weiter: null } ] }
  },
  schluss: "Okay, ich muss los. Der Schrank ruft. Tschüss Rita!" },

{ id: "a4-micha-01", wer: "micha", thema: "Die Bank im Keller",
  knoten: {
    start: { sagt: "Rita. Micha. Christiane sagt, bei euch im Keller steht eine Hantelbank.", antworten: [
      { text: "Mit viel zu schweren Gewichten drauf.", weiter: "k2" },
      { text: "Willst du sie umbauen?", weiter: "k3" } ] },
    k2: { sagt: "Wie schwer?", antworten: [
      { text: "Sieht nach mehr aus, als ich wiege.", weiter: "k4" },
      { text: "Keine Ahnung. Viel.", weiter: "k4" } ] },
    k3: { sagt: "Nur wenn sie mir gehört. Wem gehört sie?", antworten: [
      { text: "Dem Schwiegersohn einer Nachbarin.", weiter: "k5" },
      { text: "Einem Besucher im Haus.", weiter: "k5" } ] },
    k4: { sagt: "Dann bleiben die dran.", antworten: [
      { text: "Mehr als fünf Kilo sind eh nichts für meinen Bauch.", weiter: "k6" },
      { text: "Ich frag den, dem sie gehört.", weiter: "k5" } ] },
    k5: { sagt: "Gut. Der weiß, wie die Scheiben abgehen.", antworten: [
      { text: "Mach ich, wenn er das nächste Mal da ist.", weiter: "k6" },
      { text: "Und bis dahin?", weiter: "k6" } ] },
    k6: { sagt: "Die kleinen Hanteln daneben tun’s auch. Ich nehm Wasserflaschen. Christiane lacht.", antworten: [
      { text: "Ich auch! Drei links, drei rechts.", weiter: "k7" },
      { text: "Warum lacht sie?", weiter: "k8" } ] },
    k7: { sagt: "Drei und drei. Gleich verteilt. Gefällt mir.", antworten: [
      { text: "Hab ich selbst rausgefunden.", weiter: null },
      { text: "Probier’s mal beim Einkaufen.", weiter: null } ] },
    k8: { sagt: "Weil ich dabei laut zähle. Bis zwölf. Dann klingelt meistens das Telefon.", antworten: [
      { text: "So wie jetzt?", weiter: null },
      { text: "Ich zähl auch laut.", weiter: null } ] }
  },
  schluss: "Ok. Tschüss, Rita." },

{ id: "a4-micha-02", wer: "micha", thema: "Karussell", monate: [11, 12],
  knoten: {
    start: { sagt: "Rita. Micha. Gestern Weihnachtsmarkt. Bratwurst, Punsch, Karussell.", antworten: [
      { text: "Wer ist Karussell gefahren?", weiter: "k2" },
      { text: "Bratwurst zuerst, nehm ich an.", weiter: "k3" } ] },
    k2: { sagt: "Christiane. Auf einem Pferd. Ich hab gewinkt. Jede Runde.", antworten: [
      { text: "Wie viele Runden?", weiter: "k4" },
      { text: "Hat sie zurückgewinkt?", weiter: "k5" } ] },
    k3: { sagt: "Immer. Senf extra.", antworten: [
      { text: "Und dann?", weiter: "k2" },
      { text: "Und Christiane?", weiter: "k2" } ] },
    k4: { sagt: "Drei. Bei der dritten hat sie nicht mehr gewinkt, nur noch gelacht.", antworten: [
      { text: "Das hätte ich gern gesehen.", weiter: "k6" },
      { text: "Und du?", weiter: "k6" } ] },
    k5: { sagt: "Erst nicht. Sie hat sich festgehalten. Ab der zweiten Runde dann schon.", antworten: [
      { text: "Wie viele Runden waren es?", weiter: "k4" },
      { text: "Das hätte ich gern gesehen.", weiter: "k6" } ] },
    k6: { sagt: "Hab ein Foto. Bisschen verwackelt. Schick ich dir.", antworten: [
      { text: "Ich freu mich drauf.", weiter: null },
      { text: "Und nächstes Jahr fährst du.", weiter: null } ] }
  },
  schluss: "Mal sehen. Wird schon. Küsschen." },

{ id: "a4-seb-01", wer: "sebastian", thema: "Frost und Kisten", monate: [11, 12, 1, 2, 3],
  knoten: {
    start: { sagt: "Guten Abend, Rita, Sebastian hier. Bei dem Frost stell ich dir die Kisten wieder unten in den Keller, ja?", antworten: [
      { text: "Ja, der Balkon ist jetzt zu kalt.", weiter: "k2" },
      { text: "Platzen die oben wirklich?", weiter: "k3" } ] },
    k3: { sagt: "Wasser wird größer, wenn’s friert. Da hat die Flasche keine Chance. Hab ich einmal gesehen: Eis in Flaschenform, und das Glas drumrum wie Kandis.", antworten: [
      { text: "Klingt fast schön.", weiter: "k2" },
      { text: "Dann lieber in den Keller.", weiter: "k2" } ] },
    k2: { sagt: "Unten haben sie’s schön ruhig. Und du holst dir dann wieder hoch, was du brauchst?", antworten: [
      { text: "Drei links, drei rechts.", weiter: "k4" },
      { text: "Jeden Tag ein bisschen.", weiter: "k4" } ] },
    k4: { sagt: "So mach ich’s auch, wenn ich viel trage. Gleich verteilt trägt sich’s leichter. Ich stell dir die oberen Kisten so, dass du dich nicht bücken musst.", antworten: [
      { text: "Du denkst an alles.", weiter: "k5" },
      { text: "Auf Hüfthöhe wär super.", weiter: "k5" } ] },
    k5: { sagt: "Gehört dazu. Mir ist übrigens aufgefallen: Die Kiste ganz links ist immer zuerst leer. Ist das deine Lieblingssorte?", antworten: [
      { text: "Die mit wenig Sprudel.", weiter: null },
      { text: "Das verrat ich nicht.", weiter: null } ] }
  },
  schluss: "Dann bis nach Feierabend, Rita. Ich klingel zweimal." },

{ id: "a4-seb-02", wer: "sebastian", thema: "Das kleine Rudergerät",
  knoten: {
    start: { sagt: "Hallo Rita, Sebastian. Ich hab beim Kistenabstellen gesehen: Unten im Keller ist ja ein ganzer Fitnessraum.", antworten: [
      { text: "Da mach ich mir mein eigenes Programm.", weiter: "k2" },
      { text: "Vollgestellt, aber gut.", weiter: "k3" } ] },
    k2: { sagt: "Stark. Morgens oder abends?", antworten: [
      { text: "Am späten Nachmittag, wenn’s dunkel ist.", weiter: "k4" },
      { text: "Abends, da ist es ruhig unten.", weiter: "k4" } ] },
    k3: { sagt: "Ich hab das kleine Rudergerät gesehen. Das sieht aus, als hätte es lange auf jemanden gewartet.", antworten: [
      { text: "Vielleicht auf mich.", weiter: "k4" },
      { text: "Lange wartet es nicht mehr.", weiter: "k4" } ] },
    k4: { sagt: "Dann stell ich dir die nächste Kiste so, dass du auf dem Weg dran vorbeikommst. Wasser hast du da unten dann ja schon.", antworten: [
      { text: "Mein Training fängt also bei deinen Kisten an.", weiter: "k5" },
      { text: "Und die Stufe vorm Tischtennisraum?", weiter: "k6" } ] },
    k5: { sagt: "Haha, so gesehen bin ich dein Zulieferer.", antworten: [
      { text: "Der zuverlässigste.", weiter: null },
      { text: "Mit Feierabend-Zuschlag.", weiter: null } ] },
    k6: { sagt: "Die mit dem Klebeband? Kenn ich. Ich zieh da unten immer den Kopf ein und vergess dabei die Füße.", antworten: [
      { text: "Dann passen wir beide auf.", weiter: null },
      { text: "Bei deiner Größe kein Wunder.", weiter: null } ] }
  },
  schluss: "Dann viel Spaß unten, Rita. Ich hör beim nächsten Mal, ob das Rudergerät quietscht." }
];

(function () {
  if (typeof document === "undefined" || typeof window === "undefined") return; // Build-Prüfung in node: nur Daten
  function passt(a) {
    if (!a || (!a.monate && !a.wochentage)) return true;
    const d = typeof jetzt === "function" ? jetzt() : new Date();
    if (Array.isArray(a.monate) && !a.monate.includes(d.getMonth() + 1)) return false;
    if (Array.isArray(a.wochentage) && !a.wochentage.includes(d.getDay())) return false;
    return true;
  }
  window.anrufPasstJetzt = passt;
  function mitSaison(alt) {
    return function () {
      const voll = D.anrufe;
      D.anrufe = (voll || []).filter(passt);
      try { return alt.apply(this, arguments); } finally { D.anrufe = voll; }
    };
  }
  function einbauen() {
    if (einbauen.fertig) return; einbauen.fertig = true;
    if (!Array.isArray(D.anrufe)) D.anrufe = [];
    D.anrufe.push(...D.anrufe4.filter(a => !D.anrufe.some(x => x && x.id === a.id)));
    if (typeof telStarten === "function") telStarten = mitSaison(telStarten);
    if (typeof telAuswahlSheet === "function") telAuswahlSheet = mitSaison(telAuswahlSheet);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", einbauen); else setTimeout(einbauen, 0);
})();
