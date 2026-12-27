/* Brevvän, Teil 2 (27.12.2026, Rita: „Anfängerniveau, animiert dranzubleiben → auffrischen + Fortgeschritten“).
   Gleiche Mechanik wie data-brevvan.js. Neu: stufe ("anfang" = Standard, "fort" = Fortgeschritten).
   Anfänger: neue Alltagswörter, keine Wiederholung der Wörter aus sv-01 … sv-30.
   Fortgeschritten: längere Briefe mit kleinem Lesetext (Spandau, Schweden, Fika, Natur), Vergangenheitsformen, Alltagsdialoge.
   ord.tipp erklärt beim Fortgeschrittenen-Brief einen kleinen Grammatikpunkt. */
D.brevvan = (D.brevvan || []).concat([

/* ==================== ANFÄNGER, NEU ==================== */

{ id: "sv-31", stufe: "anfang", thema: "Beim Bäcker", monat: null,
  ord: { sv: "Hur mycket kostar det?", de: "Wie viel kostet das?", tipp: "Die Antwort klingt fast deutsch: „Det kostar trettio kronor.“" },
  knoten: {
    start: { sagt: "Hej Rita! Jag var hos bagaren i morse. Han har ett nytt bröd med pumpakärnor.", de: "Hallo Rita! Ich war heute früh beim Bäcker. Er hat ein neues Brot mit Kürbiskernen.", antworten: [
      { text: "Hur mycket kostar det?", de: "Wie viel kostet das?", weiter: "kostar" },
      { text: "Är det gott?", de: "Schmeckt es?", weiter: "gott" } ] },
    kostar: { sagt: "Fyrtio kronor. Det är mycket för ett bröd, men det räcker hela veckan.", de: "Vierzig Kronen. Das ist viel für ein Brot, aber es reicht die ganze Woche.", antworten: [
      { text: "Hela veckan? Bara för dig?", de: "Die ganze Woche? Nur für dich?", weiter: "sotis" },
      { text: "Bröd i Berlin är också dyrt.", de: "Brot in Berlin ist auch teuer.", weiter: "berlin" } ] },
    gott: { sagt: "Mycket gott! Med smör och ost är det perfekt till frukost.", de: "Sehr lecker! Mit Butter und Käse ist es perfekt zum Frühstück.", antworten: [
      { text: "Och till kaffet?", de: "Und zum Kaffee?", weiter: "sotis" },
      { text: "Jag äter också ost till frukost.", de: "Ich ess auch Käse zum Frühstück.", weiter: "berlin" } ] },
    sotis: { sagt: "Ja, för Sotis äter inte bröd. Hon tittar bara på osten.", de: "Ja, denn Sotis isst kein Brot. Sie schaut nur auf den Käse.", antworten: [
      { text: "Smart katt.", de: "Kluge Katze.", weiter: null },
      { text: "Hon har god smak!", de: "Sie hat guten Geschmack!", weiter: null } ] },
    berlin: { sagt: "Men ni har så många sorters bröd! I Sverige pratar alla om tyskt bröd.", de: "Aber ihr habt so viele Brotsorten! In Schweden reden alle vom deutschen Brot.", antworten: [
      { text: "Det är sant. Jag skickar ett recept.", de: "Das stimmt. Ich schick dir ein Rezept.", weiter: null },
      { text: "Kom och smaka!", de: "Komm und probier!", weiter: null } ] }
  },
  schluss: { sv: "Hälsningar från bageriet! /Karin", de: "Grüße aus der Bäckerei! /Karin" } },

{ id: "sv-32", stufe: "anfang", thema: "Eine Runde gehen", monat: null,
  ord: { sv: "en promenad", de: "ein Spaziergang", tipp: "„Ska vi ta en promenad?“ – „Wollen wir eine Runde gehen?“" },
  knoten: {
    start: { sagt: "Hej Rita! Jag har just kommit hem från en lång promenad. Mina ben är trötta, men jag är glad.", de: "Hallo Rita! Ich bin gerade von einem langen Spaziergang heimgekommen. Meine Beine sind müde, aber ich bin froh.", antworten: [
      { text: "Jag går också varje dag!", de: "Ich geh auch jeden Tag!", weiter: "varje" },
      { text: "Hur långt gick du?", de: "Wie weit bist du gegangen?", weiter: "langt" } ] },
    varje: { sagt: "Varje dag? Då är du starkare än jag. Går du i skogen?", de: "Jeden Tag? Dann bist du stärker als ich. Gehst du im Wald?", antworten: [
      { text: "Ja, i Spandauer Forst.", de: "Ja, im Spandauer Forst.", weiter: "skog" },
      { text: "Ja, ibland en och en halv timme.", de: "Ja, manchmal anderthalb Stunden.", weiter: "timme" } ] },
    langt: { sagt: "Sex kilometer, runt sjön. Sotis väntade vid dörren hela tiden.", de: "Sechs Kilometer, um den See herum. Sotis hat die ganze Zeit an der Tür gewartet.", antworten: [
      { text: "Sex kilometer! Bra gjort!", de: "Sechs Kilometer! Gut gemacht!", weiter: "skog" },
      { text: "Stackars Sotis!", de: "Arme Sotis!", weiter: "timme" } ] },
    skog: { sagt: "En skog mitt i Berlin – det låter som Sverige! Finns det älgar där också?", de: "Ein Wald mitten in Berlin – das klingt wie Schweden! Gibt’s da auch Elche?", antworten: [
      { text: "Nej, men vildsvin!", de: "Nein, aber Wildschweine!", weiter: null },
      { text: "Bara ekorrar och hackspettar.", de: "Nur Eichhörnchen und Spechte.", weiter: null } ] },
    timme: { sagt: "Då tar vi en promenad tillsammans – du i Spandau och jag i Vimmerby, samtidigt.", de: "Dann gehen wir zusammen eine Runde – du in Spandau und ich in Vimmerby, zur selben Zeit.", antworten: [
      { text: "Bra idé! Klockan tre?", de: "Gute Idee! Um drei?", weiter: null },
      { text: "Jag vinkar till dig!", de: "Ich wink dir zu!", weiter: null } ] }
  },
  schluss: { sv: "Ha en fin promenad! /Karin", de: "Einen schönen Spaziergang! /Karin" } },

{ id: "sv-33", stufe: "anfang", thema: "Karins Woche", monat: null,
  ord: { sv: "på lördag", de: "am Samstag", tipp: "Die Wochentage: måndag, tisdag, onsdag, torsdag, fredag, lördag, söndag – klein geschrieben." },
  knoten: {
    start: { sagt: "Hej Rita! Min vecka är full. På måndag tvättar jag, på onsdag sjunger jag i kören, och på lördag har jag fest.", de: "Hallo Rita! Meine Woche ist voll. Am Montag wasche ich, am Mittwoch singe ich im Chor, und am Samstag hab ich ein Fest.", antworten: [
      { text: "En fest? Vad firar du?", de: "Ein Fest? Was feierst du?", weiter: "fest" },
      { text: "Du sjunger i en kör?", de: "Du singst in einem Chor?", weiter: "kor" } ] },
    fest: { sagt: "Min granne Astrid fyller sjuttiofem. Jag bakar en tårta.", de: "Meine Nachbarin Astrid wird fünfundsiebzig. Ich back eine Torte.", antworten: [
      { text: "Vilken tårta?", de: "Welche Torte?", weiter: "tarta" },
      { text: "Grattis till Astrid!", de: "Glückwunsch an Astrid!", weiter: "grattis" } ] },
    kor: { sagt: "Ja, i kyrkans kör. Jag sjunger inte bra, men jag sjunger högt.", de: "Ja, im Kirchenchor. Ich sing nicht gut, aber laut.", antworten: [
      { text: "Det viktigaste är att sjunga högt!", de: "Hauptsache laut!", weiter: "grattis" },
      { text: "Och på lördag sjunger du på festen?", de: "Und am Samstag singst du auf dem Fest?", weiter: "tarta" } ] },
    tarta: { sagt: "En prinsesstårta, grön och rund. Och på lördag sjunger vi ”Ja, må hon leva”.", de: "Eine Prinzessinnentorte, grün und rund. Und am Samstag singen wir „Ja, må hon leva“ – das schwedische Geburtstagslied.", antworten: [
      { text: "Spara en bit åt mig!", de: "Heb mir ein Stück auf!", weiter: null },
      { text: "Jag sjunger med på lördag!", de: "Ich sing am Samstag mit!", weiter: null } ] },
    grattis: { sagt: "Tack, jag ska hälsa till henne! Vad gör du på lördag, Rita?", de: "Danke, ich richte es ihr aus! Was machst du am Samstag, Rita?", antworten: [
      { text: "På lördag går jag till marknaden.", de: "Am Samstag geh ich auf den Markt.", weiter: null },
      { text: "På lördag läser jag en deckare.", de: "Am Samstag les ich einen Krimi.", weiter: null } ] }
  },
  schluss: { sv: "Trevlig helg! /Karin", de: "Schönes Wochenende! /Karin" } },

{ id: "sv-34", stufe: "anfang", thema: "Das rote Haus", monat: null,
  ord: { sv: "faluröd", de: "falunrot – das Rot der schwedischen Holzhäuser", tipp: "Die Farbe kommt ursprünglich aus der Kupfergrube in Falun." },
  knoten: {
    start: { sagt: "Hej Rita! Idag målar jag staketet. Samma färg som huset: faluröd.", de: "Hallo Rita! Heute streiche ich den Zaun. Dieselbe Farbe wie das Haus: falunrot.", antworten: [
      { text: "Varför är alla hus röda?", de: "Warum sind alle Häuser rot?", weiter: "roda" },
      { text: "Och fönstren är vita?", de: "Und die Fenster sind weiß?", weiter: "vita" } ] },
    roda: { sagt: "Inte alla! Men röd färg var billig förr, och den skyddar träet.", de: "Nicht alle! Aber rote Farbe war früher billig, und sie schützt das Holz.", antworten: [
      { text: "Praktiskt och vackert.", de: "Praktisch und schön.", weiter: "vita" },
      { text: "Mitt hus i Spandau är vitt.", de: "Mein Haus in Spandau ist weiß.", weiter: "vitt" } ] },
    vita: { sagt: "Precis, röda väggar och vita fönster. Som i Astrid Lindgrens böcker.", de: "Genau, rote Wände und weiße Fenster. Wie in Astrid Lindgrens Büchern.", antworten: [
      { text: "Som Bullerbyn!", de: "Wie Bullerbü!", weiter: null },
      { text: "Har du färg på näsan nu?", de: "Hast du jetzt Farbe auf der Nase?", weiter: "nasa" } ] },
    vitt: { sagt: "Vitt är också fint. Men på ett vitt staket syns varje tass – Sotis är ju svart som sot.", de: "Weiß ist auch schön. Aber auf einem weißen Zaun sieht man jede Pfote – Sotis ist ja schwarz wie Ruß.", antworten: [
      { text: "Därav namnet!", de: "Daher der Name!", weiter: null },
      { text: "Har hon varit på staketet idag?", de: "War sie heute auf dem Zaun?", weiter: "nasa" } ] },
    nasa: { sagt: "Ja … och Sotis har nu en röd tass. Hon är mycket stolt.", de: "Ja … und Sotis hat jetzt eine rote Pfote. Sie ist sehr stolz.", antworten: [
      { text: "En faluröd katt!", de: "Eine falunrote Katze!", weiter: null },
      { text: "Konstnären Sotis!", de: "Die Künstlerin Sotis!", weiter: null } ] }
  },
  schluss: { sv: "Röda hälsningar från Vimmerby! /Karin", de: "Rote Grüße aus Vimmerby! /Karin" } },

{ id: "sv-35", stufe: "anfang", thema: "Mit dem Zug", monat: null,
  ord: { sv: "en biljett", de: "eine Fahrkarte", tipp: "„En biljett till Stockholm, tack.“ – und schon geht’s los." },
  knoten: {
    start: { sagt: "Hej Rita! Jag har köpt en biljett till Stockholm. Jag åker på torsdag och hälsar på min syster.", de: "Hallo Rita! Ich hab eine Fahrkarte nach Stockholm gekauft. Ich fahre am Donnerstag und besuche meine Schwester.", antworten: [
      { text: "Med tåg eller buss?", de: "Mit dem Zug oder dem Bus?", weiter: "tag" },
      { text: "Vad heter din syster?", de: "Wie heißt deine Schwester?", weiter: "syster" } ] },
    tag: { sagt: "Med tåg. Jag sitter vid fönstret och läser. Det tar fyra timmar.", de: "Mit dem Zug. Ich sitze am Fenster und lese. Es dauert vier Stunden.", antworten: [
      { text: "Fyra timmar – en hel deckare!", de: "Vier Stunden – ein ganzer Krimi!", weiter: "bok" },
      { text: "Ta med kaffe!", de: "Nimm Kaffee mit!", weiter: "kaffe" } ] },
    syster: { sagt: "Hon heter Birgitta. Hon är äldre än jag och bestämmer fortfarande allt.", de: "Sie heißt Birgitta. Sie ist älter als ich und bestimmt immer noch alles.", antworten: [
      { text: "Så är det med storasystrar!", de: "So ist das mit großen Schwestern!", weiter: "kaffe" },
      { text: "Och vem bestämmer över Sotis?", de: "Und wer bestimmt über Sotis?", weiter: "bok" } ] },
    bok: { sagt: "Sotis stannar hos grannen. Hon bestämmer där också.", de: "Sotis bleibt bei der Nachbarin. Dort bestimmt sie auch.", antworten: [
      { text: "Trevlig resa, Karin!", de: "Gute Reise, Karin!", weiter: null },
      { text: "Glöm inte biljetten!", de: "Vergiss die Fahrkarte nicht!", weiter: null } ] },
    kaffe: { sagt: "Alltid! En termos och två kanelbullar ligger redan i väskan.", de: "Immer! Eine Thermoskanne und zwei Zimtschnecken liegen schon in der Tasche.", antworten: [
      { text: "Du är väl förberedd.", de: "Du bist gut vorbereitet.", weiter: null },
      { text: "Trevlig resa, Karin!", de: "Gute Reise, Karin!", weiter: null } ] }
  },
  schluss: { sv: "Hälsningar från perrongen! /Karin", de: "Grüße vom Bahnsteig! /Karin" } },

{ id: "sv-36", stufe: "anfang", thema: "Halb drei", monat: null,
  ord: { sv: "halv tre", de: "halb drei (14:30)", tipp: "Wie im Deutschen: „halv“ zählt zur nächsten Stunde. „Kvart över två“ ist Viertel nach zwei." },
  knoten: {
    start: { sagt: "Hej Rita! Kom ihåg: på söndag dricker vi kaffe samtidigt. Klockan halv tre!", de: "Hallo Rita! Denk dran: Am Sonntag trinken wir gleichzeitig Kaffee. Um halb drei!", antworten: [
      { text: "Halv tre – är det trettio minuter över två?", de: "Halb drei – sind das dreißig Minuten nach zwei?", weiter: "halv" },
      { text: "Bra! Jag tar fram koppen.", de: "Gut! Ich hol schon die Tasse raus.", weiter: "kopp" } ] },
    halv: { sagt: "Ja, precis som på tyska! Halv tre är halv tre.", de: "Ja, genau wie auf Deutsch! Halb drei ist halb drei.", antworten: [
      { text: "Äntligen något enkelt!", de: "Endlich mal was Einfaches!", weiter: "kopp" },
      { text: "Och kvart över två?", de: "Und Viertel nach zwei?", weiter: "kvart" } ] },
    kopp: { sagt: "Jag tar min blå kopp. Vilken färg har din?", de: "Ich nehm meine blaue Tasse. Welche Farbe hat deine?", antworten: [
      { text: "Min är vit med blommor.", de: "Meine ist weiß mit Blumen.", weiter: null },
      { text: "Röd – faluröd, förstås!", de: "Rot – falunrot natürlich!", weiter: null } ] },
    kvart: { sagt: "Kvart över två är femton minuter efter två. Då kokar jag kaffet.", de: "Viertel nach zwei ist fünfzehn Minuten nach zwei. Dann koche ich den Kaffee.", antworten: [
      { text: "Och halv tre dricker vi!", de: "Und um halb drei trinken wir!", weiter: null },
      { text: "Jag ställer klockan.", de: "Ich stell mir den Wecker.", weiter: null } ] }
  },
  schluss: { sv: "Vi ses klockan halv tre! /Karin", de: "Bis um halb drei! /Karin" } },

{ id: "sv-37", stufe: "anfang", thema: "Danke fürs letzte Mal", monat: null,
  ord: { sv: "Tack för senast!", de: "Danke fürs letzte Mal!", tipp: "Das sagen Schweden beim nächsten Treffen, auch Wochen später. Höflich und herzlich zugleich." },
  knoten: {
    start: { sagt: "Hej Rita! Tack för senast! Ditt senaste brev var så roligt. Jag läste det två gånger.", de: "Hallo Rita! Danke fürs letzte Mal! Dein letzter Brief war so lustig. Ich hab ihn zweimal gelesen.", antworten: [
      { text: "Tack för senast? Vad betyder det?", de: "„Tack för senast“? Was heißt das?", weiter: "betyder" },
      { text: "Tack själv!", de: "Danke gleichfalls!", weiter: "sjalv" } ] },
    betyder: { sagt: "Man tackar för förra gången man sågs. Även om det var länge sedan.", de: "Man bedankt sich für das letzte Treffen. Auch wenn es lange her ist.", antworten: [
      { text: "Så artigt!", de: "Wie höflich!", weiter: "sjalv" },
      { text: "Även efter ett brev?", de: "Auch nach einem Brief?", weiter: "brev" } ] },
    sjalv: { sagt: "Ha! Du låter redan som en riktig svensk.", de: "Ha! Du klingst schon wie eine echte Schwedin.", antworten: [
      { text: "Tack för senast, Karin!", de: "Danke fürs letzte Mal, Karin!", weiter: null },
      { text: "Jag övar varje dag.", de: "Ich übe jeden Tag.", weiter: null } ] },
    brev: { sagt: "Varför inte? Ett brev är som ett litet besök.", de: "Warum nicht? Ein Brief ist wie ein kleiner Besuch.", antworten: [
      { text: "Då tackar jag för besöket!", de: "Dann danke ich für den Besuch!", weiter: null },
      { text: "Tack för senast, Karin!", de: "Danke fürs letzte Mal, Karin!", weiter: null } ] }
  },
  schluss: { sv: "Tack för senast och på återseende! /Karin", de: "Danke fürs letzte Mal und auf Wiedersehen! /Karin" } },

{ id: "sv-38", stufe: "anfang", thema: "Bis bald!", monat: null,
  ord: { sv: "Vi ses!", de: "Bis bald! (wörtlich: Wir sehen uns!)", tipp: "Noch lockerer: „Ses!“ – und zum Abschied „Hej då!“." },
  knoten: {
    start: { sagt: "Hej Rita! Jag har en ny granne. Hon säger alltid ”Vi ses!”, men jag ser henne aldrig.", de: "Hallo Rita! Ich hab eine neue Nachbarin. Sie sagt immer „Wir sehen uns!“, aber ich seh sie nie.", antworten: [
      { text: "Kanske är hon spion?", de: "Vielleicht ist sie Spionin?", weiter: "spion" },
      { text: "Bjud henne på fika!", de: "Lad sie zur Fika ein!", weiter: "fika" } ] },
    spion: { sagt: "En spion i Vimmerby! Det skulle bli en bra deckare.", de: "Eine Spionin in Vimmerby! Das gäbe einen guten Krimi.", antworten: [
      { text: "Jag skriver den!", de: "Ich schreib ihn!", weiter: "fika" },
      { text: "Titel: Vi ses aldrig.", de: "Titel: Wir sehen uns nie.", weiter: "titel" } ] },
    fika: { sagt: "Bra idé! Jag lägger en lapp i hennes brevlåda: Fika på fredag?", de: "Gute Idee! Ich leg ihr einen Zettel in den Briefkasten: Fika am Freitag?", antworten: [
      { text: "Och skriv: Vi ses!", de: "Und schreib: Bis bald!", weiter: null },
      { text: "Berätta hur det gick!", de: "Erzähl, wie’s gelaufen ist!", weiter: null } ] },
    titel: { sagt: "Ha! Perfekt titel. Jag köper den första boken.", de: "Ha! Perfekter Titel. Ich kauf das erste Buch.", antworten: [
      { text: "Vi ses i bokhandeln!", de: "Wir sehen uns in der Buchhandlung!", weiter: null },
      { text: "Med autograf, förstås.", de: "Mit Autogramm, versteht sich.", weiter: null } ] }
  },
  schluss: { sv: "Vi ses! /Karin", de: "Bis bald! /Karin" } },

{ id: "sv-39", stufe: "anfang", thema: "Äpfel im Garten", monat: [9, 10],
  ord: { sv: "ett äpple", de: "ein Apfel", tipp: "„Ett“, nicht „en“: ett äpple, två äpplen. Ett hus, ett bord – das musst du einfach mitlernen." },
  knoten: {
    start: { sagt: "Hej Rita! Mitt äppelträd är fullt i år. Jag har plockat tre korgar med äpplen.", de: "Hallo Rita! Mein Apfelbaum hängt dieses Jahr voll. Ich hab drei Körbe Äpfel gepflückt.", antworten: [
      { text: "Vad gör du med alla äpplen?", de: "Was machst du mit all den Äpfeln?", weiter: "gor" },
      { text: "Ett äpple om dagen …", de: "Ein Apfel am Tag …", weiter: "dagen" } ] },
    gor: { sagt: "Äppelkaka, äppelmos och äppelmust. Och resten får grannarna.", de: "Apfelkuchen, Apfelmus und Apfelsaft. Und den Rest kriegen die Nachbarn.", antworten: [
      { text: "Äppelkaka med vaniljsås?", de: "Apfelkuchen mit Vanillesoße?", weiter: "sas" },
      { text: "Jag vill också vara din granne!", de: "Ich will auch deine Nachbarin sein!", weiter: "granne" } ] },
    dagen: { sagt: "… håller doktorn borta! Det säger man i Sverige också.", de: "… hält den Doktor fern! Das sagt man in Schweden auch.", antworten: [
      { text: "Då äter jag två.", de: "Dann ess ich zwei.", weiter: "sas" },
      { text: "Ett äpple och en kaka?", de: "Ein Apfel und ein Kuchen?", weiter: "sas" } ] },
    sas: { sagt: "Självklart med vaniljsås. Det är lagom mycket vaniljsås när tallriken är full.", de: "Selbstverständlich mit Vanillesoße. Lagom viel ist es, wenn der Teller voll ist.", antworten: [
      { text: "Det är min sorts lagom.", de: "Das ist mein Lagom.", weiter: null },
      { text: "Skicka receptet, tack!", de: "Schick mir das Rezept, bitte!", weiter: null } ] },
    granne: { sagt: "Ha! Då får du en hel korg. Men du måste plocka själv.", de: "Ha! Dann kriegst du einen ganzen Korb. Aber pflücken musst du selbst.", antworten: [
      { text: "Gärna, med stege och hatt!", de: "Gern, mit Leiter und Hut!", weiter: null },
      { text: "Jag plockar bara de låga.", de: "Ich pflück nur die unteren.", weiter: null } ] }
  },
  schluss: { sv: "Äppliga hälsningar! /Karin", de: "Apfelige Grüße! /Karin" } },

{ id: "sv-40", stufe: "anfang", thema: "Blaubeeren", monat: [7, 8],
  ord: { sv: "blåbär", de: "Heidelbeeren, Blaubeeren", tipp: "„Bär“ heißt Beere: jordgubbar (Erdbeeren), lingon (Preiselbeeren), hallon (Himbeeren)." },
  knoten: {
    start: { sagt: "Hej Rita! Jag har varit i skogen och plockat blåbär. Mina fingrar är helt blå!", de: "Hallo Rita! Ich war im Wald und hab Blaubeeren gepflückt. Meine Finger sind ganz blau!", antworten: [
      { text: "Och munnen också?", de: "Und der Mund auch?", weiter: "mun" },
      { text: "Får man plocka var som helst?", de: "Darf man überall pflücken?", weiter: "far" } ] },
    mun: { sagt: "Ja … hälften kom aldrig fram till korgen.", de: "Ja … die Hälfte ist nie im Korb angekommen.", antworten: [
      { text: "Det är plockarens lön.", de: "Das ist der Lohn der Pflückerin.", weiter: "paj" },
      { text: "Hälften? Bara hälften?", de: "Die Hälfte? Nur die Hälfte?", weiter: "paj" } ] },
    far: { sagt: "Ja, i skogen får alla plocka bär. Men inte i grannens trädgård!", de: "Ja, im Wald darf jeder Beeren pflücken. Aber nicht im Garten der Nachbarin!", antworten: [
      { text: "Bra regel!", de: "Gute Regel!", weiter: "paj" },
      { text: "Här växer blåbär i Spandauer Forst.", de: "Hier wachsen Blaubeeren im Spandauer Forst.", weiter: "forst" } ] },
    paj: { sagt: "Ikväll bakar jag blåbärspaj med vaniljglass till.", de: "Heute Abend back ich Blaubeerkuchen mit Vanilleeis dazu.", antworten: [
      { text: "Mmm! Spara en bit!", de: "Mmm! Heb ein Stück auf!", weiter: null },
      { text: "Blå tänder garanterade!", de: "Blaue Zähne garantiert!", weiter: null } ] },
    forst: { sagt: "Verkligen? Då kan du också få blå fingrar!", de: "Wirklich? Dann kannst du auch blaue Finger kriegen!", antworten: [
      { text: "I morgon går jag dit!", de: "Morgen geh ich hin!", weiter: null },
      { text: "Och en blå mun.", de: "Und einen blauen Mund.", weiter: null } ] }
  },
  schluss: { sv: "Blå hälsningar från skogen! /Karin", de: "Blaue Grüße aus dem Wald! /Karin" } },

/* ==================== FORTGESCHRITTEN ==================== */

{ id: "sv-f01", stufe: "fort", thema: "Spandau ist älter als Berlin", monat: null,
  ord: { sv: "läste, fick, var", de: "las, bekam, war – Vergangenheit (Präteritum)", tipp: "Regelmäßig: läsa → läste, köpa → köpte. Unregelmäßig: få → fick, vara → var. Eine Form für alle Personen: jag var, du var, vi var." },
  knoten: {
    start: { sagt: "Hej Rita! Igår läste jag om Spandau. Visste du att Spandau fick sina stadsrättigheter redan 1232? Det var flera år innan Berlin nämndes i någon handling. Och i Juliustornet låg en gång rikets krigskassa – i guld!", de: "Hallo Rita! Gestern hab ich über Spandau gelesen. Wusstest du, dass Spandau schon 1232 das Stadtrecht bekam? Das war mehrere Jahre, bevor Berlin in irgendeiner Urkunde auftauchte. Und im Juliusturm lag einmal der Reichskriegsschatz – in Gold!", antworten: [
      { text: "Ja, vi som bor i Spandau är stolta över det.", de: "Ja, wir Spandauer sind stolz darauf.", weiter: "stolt" },
      { text: "Guld? Var är det nu?", de: "Gold? Wo ist es jetzt?", weiter: "guld" } ] },
    stolt: { sagt: "Det förstår jag. Hur ofta var du på citadellet förra året?", de: "Das versteh ich. Wie oft warst du letztes Jahr auf der Zitadelle?", antworten: [
      { text: "Två gånger. En gång var det konsert.", de: "Zweimal. Einmal war ein Konzert.", weiter: "konsert" },
      { text: "Inte en enda gång, tyvärr.", de: "Kein einziges Mal, leider.", weiter: "tyvarr" } ] },
    guld: { sagt: "Borta sedan länge, tyvärr. Men tornet står kvar. Har du varit uppe i tornet?", de: "Längst weg, leider. Aber der Turm steht noch. Warst du schon oben im Turm?", antworten: [
      { text: "Ja, utsikten var fantastisk.", de: "Ja, die Aussicht war großartig.", weiter: "utsikt" },
      { text: "Nej, trapporna var för många.", de: "Nein, es waren zu viele Treppen.", weiter: "tyvarr" } ] },
    konsert: { sagt: "Konsert i en gammal fästning – det låter som sommar. Vad spelade de?", de: "Ein Konzert in einer alten Festung – das klingt nach Sommer. Was haben sie gespielt?", antworten: [
      { text: "Rock. Det var högt men roligt.", de: "Rock. Es war laut, aber es hat Spaß gemacht.", weiter: null },
      { text: "Jag minns inte. Jag drack vin.", de: "Weiß ich nicht mehr. Ich hab Wein getrunken.", weiter: null } ] },
    utsikt: { sagt: "Då såg du hela Spandau ovanifrån. Jag blir avundsjuk!", de: "Dann hast du ganz Spandau von oben gesehen. Ich werd neidisch!", antworten: [
      { text: "Kom, så går vi upp tillsammans.", de: "Komm, dann gehen wir zusammen hoch.", weiter: null },
      { text: "Jag skickar ett vykort därifrån.", de: "Ich schick dir eine Postkarte von dort.", weiter: null } ] },
    tyvarr: { sagt: "Då har du ett mål för våren: citadellet, och sedan kaffe i gamla stan.", de: "Dann hast du ein Ziel für den Frühling: die Zitadelle und danach Kaffee in der Altstadt.", antworten: [
      { text: "Det skriver jag upp.", de: "Das schreib ich mir auf.", weiter: null },
      { text: "Med kanelbulle, om de har.", de: "Mit Zimtschnecke, wenn sie welche haben.", weiter: null } ] }
  },
  schluss: { sv: "Historiska hälsningar från Vimmerby! /Karin", de: "Historische Grüße aus Vimmerby! /Karin" } },

{ id: "sv-f02", stufe: "fort", thema: "Gestern im Wald", monat: null,
  ord: { sv: "gick, såg, hörde", de: "ging, sah, hörte", tipp: "Starke Verben ändern den Vokal: gå → gick, se → såg, sitta → satt. Schwache bekommen -de: höra → hörde." },
  knoten: {
    start: { sagt: "Hej Rita! Igår gick jag till skogen bakom huset. Det var kallt men soligt. Jag hörde en hackspett och såg spår av ett rådjur i snön. Sedan satt jag på en sten och drack kaffe ur termosen.", de: "Hallo Rita! Gestern bin ich in den Wald hinterm Haus gegangen. Es war kalt, aber sonnig. Ich hab einen Specht gehört und Spuren von einem Reh im Schnee gesehen. Dann hab ich auf einem Stein gesessen und Kaffee aus der Thermoskanne getrunken.", antworten: [
      { text: "Jag gick också i skogen igår!", de: "Ich war gestern auch im Wald!", weiter: "ocksa" },
      { text: "Såg du rådjuret?", de: "Hast du das Reh gesehen?", weiter: "radjur" } ] },
    ocksa: { sagt: "Vad roligt! Vad såg du i Spandauer Forst?", de: "Wie schön! Was hast du im Spandauer Forst gesehen?", antworten: [
      { text: "Jag såg två vildsvin. De var inte rädda.", de: "Ich hab zwei Wildschweine gesehen. Die hatten keine Angst.", weiter: "vildsvin" },
      { text: "Jag hörde en hackspett, precis som du.", de: "Ich hab einen Specht gehört, genau wie du.", weiter: "samma" } ] },
    radjur: { sagt: "Nej, bara spåren. Men jag stod stilla länge och lyssnade.", de: "Nein, nur die Spuren. Aber ich hab lange still gestanden und gelauscht.", antworten: [
      { text: "Det låter som en deckare: bara spår!", de: "Das klingt wie ein Krimi: nur Spuren!", weiter: "spar" },
      { text: "Stilla i kylan? Frös du inte?", de: "Still in der Kälte? Hast du nicht gefroren?", weiter: "fros" } ] },
    vildsvin: { sagt: "Vildsvin! Då gick du nog en annan väg sedan.", de: "Wildschweine! Dann bist du danach bestimmt einen anderen Weg gegangen.", antworten: [
      { text: "Ja, och jag gick snabbt.", de: "Ja, und zwar schnell.", weiter: null },
      { text: "Nej, de gick först.", de: "Nein, die sind zuerst gegangen.", weiter: null } ] },
    samma: { sagt: "Samma fågel, olika skogar. Kanske var det en kusin.", de: "Derselbe Vogel, verschiedene Wälder. Vielleicht war’s ein Cousin.", antworten: [
      { text: "En berömd familj!", de: "Eine berühmte Familie!", weiter: null },
      { text: "Den knackade på svenska.", de: "Der hat auf Schwedisch geklopft.", weiter: null } ] },
    spar: { sagt: "Kommissarie Sjöberg följde spåren … till grannens trädgård. Där åt rådjuret av hans tujahäck.", de: "Kommissarin Sjöberg folgte den Spuren … bis in den Garten des Nachbarn. Dort fraß das Reh an seiner Thujahecke.", antworten: [
      { text: "Fallet är löst!", de: "Der Fall ist gelöst!", weiter: null },
      { text: "Stackars häck.", de: "Arme Hecke.", weiter: null } ] },
    fros: { sagt: "Lite. Men kaffet var varmt, och jag hade två par vantar.", de: "Ein bisschen. Aber der Kaffee war warm, und ich hatte zwei Paar Fäustlinge an.", antworten: [
      { text: "Inget dåligt väder, bara dåliga vantar.", de: "Kein schlechtes Wetter, nur schlechte Handschuhe.", weiter: null },
      { text: "Smart! Det gör jag också.", de: "Schlau! Mach ich auch so.", weiter: null } ] }
  },
  schluss: { sv: "Hälsningar från skogen! /Karin", de: "Grüße aus dem Wald! /Karin" } },

{ id: "sv-f03", stufe: "fort", thema: "Ich hätte gern …", monat: null,
  ord: { sv: "Jag skulle vilja ha …", de: "Ich hätte gern …", tipp: "Höflicher als „Jag vill ha“. Im Café: „Jag skulle vilja ha en kaffe och en kanelbulle, tack.“" },
  knoten: {
    start: { sagt: "Hej Rita! Idag övar vi att beställa på kafé. Jag är servitrisen, du är gästen. Välkommen! Vad får det lov att vara?", de: "Hallo Rita! Heute üben wir Bestellen im Café. Ich bin die Kellnerin, du bist der Gast. Willkommen! Was darf’s sein?", antworten: [
      { text: "Jag skulle vilja ha en kaffe, tack.", de: "Ich hätte gern einen Kaffee, bitte.", weiter: "kaffe" },
      { text: "Vad har ni för kakor idag?", de: "Was für Kuchen habt ihr heute?", weiter: "kakor" } ] },
    kaffe: { sagt: "Gärna. Med mjölk eller svart? Och vill du ha något till kaffet?", de: "Gern. Mit Milch oder schwarz? Und möchtest du etwas zum Kaffee?", antworten: [
      { text: "Svart, och en bit kladdkaka, tack.", de: "Schwarz, und ein Stück Schokoladenkuchen, bitte.", weiter: "kladd" },
      { text: "Med mjölk. Har ni något utan socker?", de: "Mit Milch. Habt ihr etwas ohne Zucker?", weiter: "socker" } ] },
    kakor: { sagt: "Vi har kladdkaka, prinsesstårta och kanelbullar. Kanelbullarna kom ur ugnen nyss.", de: "Wir haben Schokoladenkuchen, Prinzessinnentorte und Zimtschnecken. Die Zimtschnecken kamen gerade aus dem Ofen.", antworten: [
      { text: "Då skulle jag vilja ha en kanelbulle.", de: "Dann hätte ich gern eine Zimtschnecke.", weiter: "bulle" },
      { text: "Jag tar en bit kladdkaka, tack.", de: "Ich nehm ein Stück Schokoladenkuchen, bitte.", weiter: "kladd" } ] },
    kladd: { sagt: "Varsågod! Det blir sextiofem kronor. Kort eller kontant?", de: "Bitte schön! Das macht fünfundsechzig Kronen. Karte oder bar?", antworten: [
      { text: "Kort, tack.", de: "Karte, bitte.", weiter: "betala" },
      { text: "Kan jag betala med euro?", de: "Kann ich mit Euro bezahlen?", weiter: "euro" } ] },
    socker: { sagt: "Ja, en ostsmörgås med gurka. Det passar bra till kaffe.", de: "Ja, ein Käsebrot mit Gurke. Das passt gut zum Kaffee.", antworten: [
      { text: "Perfekt, den tar jag.", de: "Perfekt, das nehm ich.", weiter: "betala" },
      { text: "Nej tack, då tar jag bara kaffet.", de: "Nein danke, dann nehm ich nur den Kaffee.", weiter: "betala" } ] },
    bulle: { sagt: "Bra val! Den är fortfarande varm. Något att dricka?", de: "Gute Wahl! Sie ist noch warm. Etwas zu trinken?", antworten: [
      { text: "En kopp te, tack.", de: "Eine Tasse Tee, bitte.", weiter: "betala" },
      { text: "Ett glas vatten räcker.", de: "Ein Glas Wasser reicht.", weiter: "betala" } ] },
    betala: { sagt: "Tack så mycket! Övningen är slut – du klarade det perfekt. Nästa gång får du vara servitrisen.", de: "Vielen Dank! Die Übung ist vorbei – du hast das perfekt gemacht. Nächstes Mal darfst du die Kellnerin sein.", antworten: [
      { text: "Gärna! Jag övar redan.", de: "Gern! Ich übe schon.", weiter: null },
      { text: "Bara om jag får dricksen.", de: "Nur, wenn ich das Trinkgeld krieg.", weiter: null } ] },
    euro: { sagt: "Tyvärr inte. Men nästan alla betalar med kort här, även för en bulle.", de: "Leider nicht. Aber hier zahlen fast alle mit Karte, sogar für eine Zimtschnecke.", antworten: [
      { text: "Då betalar jag med kort.", de: "Dann zahl ich mit Karte.", weiter: "betala" },
      { text: "Även för en bulle? Otroligt!", de: "Sogar für eine Zimtschnecke? Unglaublich!", weiter: "betala" } ] }
  },
  schluss: { sv: "Hälsningar från Kafé Karin! /Karin", de: "Grüße aus dem Café Karin! /Karin" } },

{ id: "sv-f04", stufe: "fort", thema: "Woher die Fika kommt", monat: null,
  ord: { sv: "förr i tiden", de: "früher, in alten Zeiten", tipp: "Nach „förr i tiden“ steht das Verb an zweiter Stelle: „Förr i tiden drack man …“ – wie im Deutschen: „Früher trank man …“." },
  knoten: {
    start: { sagt: "Hej Rita! Vet du var ordet fika kommer ifrån? Förr i tiden sa man kaffi. Någon vände på stavelserna: kaf-fi blev fi-ka. Idag fikar vi på jobbet, hemma och i skogen – och helst två gånger om dagen.", de: "Hallo Rita! Weißt du, woher das Wort „fika“ kommt? Früher sagte man „kaffi“. Jemand hat die Silben umgedreht: kaf-fi wurde fi-ka. Heute machen wir Fika bei der Arbeit, zu Hause und im Wald – am liebsten zweimal am Tag.", antworten: [
      { text: "Två gånger! Det gillar jag.", de: "Zweimal! Das gefällt mir.", weiter: "tva" },
      { text: "Vad drack man förr i tiden?", de: "Was hat man früher getrunken?", weiter: "forr" } ] },
    tva: { sagt: "På förmiddagen och på eftermiddagen. Hur ser din fika ut i Spandau?", de: "Am Vormittag und am Nachmittag. Wie sieht deine Fika in Spandau aus?", antworten: [
      { text: "Kaffe och kaka klockan tre.", de: "Kaffee und Kuchen um drei.", weiter: "tre" },
      { text: "Te och en bok på balkongen.", de: "Tee und ein Buch auf dem Balkon.", weiter: "balkong" } ] },
    forr: { sagt: "Kaffe kokade man på spisen, starkt och länge. Min mormor drack det på fat, med en sockerbit mellan tänderna.", de: "Kaffee hat man auf dem Herd gekocht, stark und lange. Meine Oma trank ihn von der Untertasse, mit einem Stück Zucker zwischen den Zähnen.", antworten: [
      { text: "På fat? Det har jag aldrig sett.", de: "Von der Untertasse? Hab ich nie gesehen.", weiter: "fat" },
      { text: "Min mormor doppade kakan i kaffet.", de: "Meine Oma hat den Kuchen in den Kaffee getunkt.", weiter: "doppa" } ] },
    tre: { sagt: "Kaffe och kaka – det är tysk fika! Kaffeeklatsch, heter det inte så?", de: "Kaffee und Kuchen – das ist deutsche Fika! Kaffeeklatsch, heißt das nicht so?", antworten: [
      { text: "Precis. Men utan klatsch, förstås.", de: "Genau. Aber natürlich ohne Klatsch.", weiter: null },
      { text: "Ja, och klatsch är det viktigaste.", de: "Ja, und der Klatsch ist das Wichtigste.", weiter: null } ] },
    balkong: { sagt: "Det låter mysigt. Fika behöver inte vara kaffe – det räcker med en paus.", de: "Das klingt gemütlich. Fika muss kein Kaffee sein – eine Pause reicht.", antworten: [
      { text: "En paus kan jag alltid ta.", de: "Eine Pause kann ich immer machen.", weiter: null },
      { text: "Då fikar jag nu.", de: "Dann mach ich jetzt Fika.", weiter: null } ] },
    fat: { sagt: "Det var vanligt förr. Kaffet svalnade snabbare på fatet.", de: "Das war früher üblich. Auf der Untertasse kühlte der Kaffee schneller ab.", antworten: [
      { text: "Smart! Men lite kladdigt.", de: "Schlau! Aber ein bisschen klebrig.", weiter: null },
      { text: "Det provar jag idag.", de: "Das probier ich heute.", weiter: null } ] },
    doppa: { sagt: "Det gjorde min morfar också, med skorpor. Ibland föll halva skorpan i koppen.", de: "Das hat mein Opa auch gemacht, mit Zwieback. Manchmal fiel der halbe Zwieback in die Tasse.", antworten: [
      { text: "Och sedan fiskade han upp den?", de: "Und dann hat er ihn rausgefischt?", weiter: null },
      { text: "Det hände min mormor också.", de: "Das ist meiner Oma auch passiert.", weiter: null } ] }
  },
  schluss: { sv: "Fikahälsningar! /Karin", de: "Fika-Grüße! /Karin" } },

{ id: "sv-f05", stufe: "fort", thema: "Nordlicht", monat: null,
  ord: { sv: "norrsken", de: "Nordlicht", tipp: "„Förra vintern“ heißt „letzten Winter“, „nästa vinter“ „nächsten Winter“ – ohne Artikel, ohne Präposition." },
  knoten: {
    start: { sagt: "Hej Rita! Förra vintern åkte jag med nattåget till Abisko, långt uppe i norr. Vi åkte hela natten och en bit av dagen. På kvällen stod vi ute i kylan, och plötsligt dansade gröna band över himlen: norrsken!", de: "Hallo Rita! Letzten Winter bin ich mit dem Nachtzug nach Abisko gefahren, weit oben im Norden. Wir sind die ganze Nacht und ein Stück vom Tag gefahren. Abends standen wir draußen in der Kälte, und plötzlich tanzten grüne Bänder über den Himmel: Nordlicht!", antworten: [
      { text: "Har du sett norrsken? Vad fint!", de: "Du hast Nordlicht gesehen? Wie schön!", weiter: "fint" },
      { text: "Hur kallt var det?", de: "Wie kalt war es?", weiter: "kallt" } ] },
    fint: { sagt: "Det var det vackraste jag har sett. Jag glömde nästan att ta bilder.", de: "Das war das Schönste, was ich je gesehen hab. Ich hab fast vergessen, Fotos zu machen.", antworten: [
      { text: "Bra! Man ska titta, inte fota.", de: "Gut! Man soll schauen, nicht fotografieren.", weiter: "titta" },
      { text: "Skicka en bild, snälla!", de: "Schick ein Foto, bitte!", weiter: "bild" } ] },
    kallt: { sagt: "Tjugo grader minus. Jag hade tre tröjor och mormors mössa.", de: "Zwanzig Grad minus. Ich hatte drei Pullover und Omas Mütze an.", antworten: [
      { text: "Tjugo minus! Jag fryser bara av att läsa.", de: "Zwanzig minus! Ich frier schon beim Lesen.", weiter: "fryser" },
      { text: "Och Sotis var hemma, hoppas jag?", de: "Und Sotis war zu Hause, hoffe ich?", weiter: "sotis" } ] },
    titta: { sagt: "Precis. Bilderna blir aldrig lika fina som himlen.", de: "Genau. Die Fotos werden nie so schön wie der Himmel.", antworten: [
      { text: "Nästa vinter vill jag också dit.", de: "Nächsten Winter will ich auch hin.", weiter: null },
      { text: "Berätta mer i nästa brev!", de: "Erzähl mehr im nächsten Brief!", weiter: null } ] },
    bild: { sagt: "Jag lägger ett vykort i nästa brev, ett grönt förstås.", de: "Ich leg eine Postkarte in den nächsten Brief, natürlich eine grüne.", antworten: [
      { text: "Jag hänger det på kylskåpet.", de: "Ich häng sie an den Kühlschrank.", weiter: null },
      { text: "Tack, Karin!", de: "Danke, Karin!", weiter: null } ] },
    fryser: { sagt: "Ta en kopp te, så berättar jag om den varma stugan efteråt.", de: "Nimm eine Tasse Tee, dann erzähl ich dir von der warmen Hütte danach.", antworten: [
      { text: "Teet står redan här.", de: "Der Tee steht schon hier.", weiter: null },
      { text: "En varm stuga låter bättre.", de: "Eine warme Hütte klingt besser.", weiter: null } ] },
    sotis: { sagt: "Självklart. Hon låg på elementet och tyckte synd om mig.", de: "Natürlich. Sie lag auf der Heizung und hatte Mitleid mit mir.", antworten: [
      { text: "Klok katt.", de: "Kluge Katze.", weiter: null },
      { text: "Sotis är ingen äventyrare.", de: "Sotis ist keine Abenteurerin.", weiter: null } ] }
  },
  schluss: { sv: "Gröna hälsningar från norr! /Karin", de: "Grüne Grüße aus dem Norden! /Karin" } },

{ id: "sv-f06", stufe: "fort", thema: "Der Lesekreis", monat: null,
  ord: { sv: "Jag har läst …", de: "Ich habe … gelesen (Perfekt)", tipp: "Perfekt = har + Supinum: läsa → har läst, se → har sett, skriva → har skrivit. Immer mit „har“, nie mit „är“." },
  knoten: {
    start: { sagt: "Hej Rita! Igår träffades min bokcirkel på biblioteket. Vi hade läst en deckare av Henning Mankell, och alla hade en egen teori. Bibliotekarien bjöd på kaffe, och vi pratade i två timmar. Har du läst något bra nyligen?", de: "Hallo Rita! Gestern hat sich mein Lesekreis in der Bibliothek getroffen. Wir haben einen Krimi von Henning Mankell gelesen, und alle hatten eine eigene Theorie. Die Bibliothekarin hat Kaffee spendiert, und wir haben zwei Stunden geredet. Hast du in letzter Zeit etwas Gutes gelesen?", antworten: [
      { text: "Ja, jag har läst en ny svensk deckare.", de: "Ja, ich hab einen neuen schwedischen Krimi gelesen.", weiter: "deckare" },
      { text: "Jag har läst Harry Potter igen.", de: "Ich hab wieder Harry Potter gelesen.", weiter: "harry" } ] },
    deckare: { sagt: "Spännande! Har du redan gissat vem mördaren är?", de: "Spannend! Hast du schon erraten, wer der Mörder ist?", antworten: [
      { text: "Ja, jag har gissat rätt på sidan tio.", de: "Ja, ich hab’s schon auf Seite zehn richtig erraten.", weiter: "gissat" },
      { text: "Nej, jag har ingen aning.", de: "Nein, ich hab keine Ahnung.", weiter: "aning" } ] },
    harry: { sagt: "Det har jag också gjort! På svenska heter Hermine Hermione, som på engelska.", de: "Das hab ich auch gemacht! Auf Schwedisch heißt Hermine Hermione, wie auf Englisch.", antworten: [
      { text: "Och Snape heter Snape?", de: "Und Snape heißt Snape?", weiter: "snape" },
      { text: "Jag har läst den tre gånger.", de: "Ich hab es dreimal gelesen.", weiter: "aning" } ] },
    gissat: { sagt: "Sidan tio! Du borde gå med i vår bokcirkel. Vi gissar alltid fel.", de: "Seite zehn! Du solltest in unseren Lesekreis kommen. Wir raten immer falsch.", antworten: [
      { text: "Jag skickar mina teorier med posten.", de: "Ich schick meine Theorien mit der Post.", weiter: null },
      { text: "Det är för att ni dricker för mycket kaffe.", de: "Das liegt daran, dass ihr zu viel Kaffee trinkt.", weiter: null } ] },
    aning: { sagt: "Det är det bästa med en bok: man vet inte hur den slutar.", de: "Das ist das Schönste an einem Buch: Man weiß nicht, wie es ausgeht.", antworten: [
      { text: "Precis. Inga spoilers, Karin!", de: "Genau. Keine Spoiler, Karin!", weiter: null },
      { text: "Jag har aldrig läst slutet först.", de: "Ich hab noch nie zuerst das Ende gelesen.", weiter: null } ] },
    snape: { sagt: "Ja, Snape heter Snape. Och Hogwarts heter Hogwarts, precis som hos er.", de: "Ja, Snape heißt Snape. Und Hogwarts heißt Hogwarts, genau wie bei euch.", antworten: [
      { text: "Vissa saker ändras aldrig.", de: "Manche Dinge ändern sich nie.", weiter: null },
      { text: "Som våra brev!", de: "Wie unsere Briefe!", weiter: null } ] }
  },
  schluss: { sv: "Läsande hälsningar! /Karin", de: "Lesende Grüße! /Karin" } },

{ id: "sv-f07", stufe: "fort", thema: "Schleusen", monat: null,
  ord: { sv: "en sluss", de: "eine Schleuse", tipp: "Mehrzahl: „slussar“. Größer als: „större än“ – Steigerung mit -re/-are: stor → större, lång → längre." },
  knoten: {
    start: { sagt: "Hej Rita! I somras åkte jag båt på Göta kanal. Kanalen är ungefär 190 kilometer lång och har 58 slussar. Den byggdes för nästan tvåhundra år sedan, mest med spade och handkraft. Båten gick så långsamt att folk cyklade förbi oss på stigen.", de: "Hallo Rita! Letzten Sommer bin ich auf dem Göta-Kanal Boot gefahren. Der Kanal ist ungefähr 190 Kilometer lang und hat 58 Schleusen. Er wurde vor fast zweihundert Jahren gebaut, meist mit Spaten und Handarbeit. Das Boot fuhr so langsam, dass die Leute auf dem Weg an uns vorbeiradelten.", antworten: [
      { text: "Vi har också en sluss i Spandau!", de: "Wir haben auch eine Schleuse in Spandau!", weiter: "spandau" },
      { text: "58 slussar! Blev du inte trött?", de: "58 Schleusen! Bist du nicht müde geworden?", weiter: "trott" } ] },
    spandau: { sagt: "Verkligen? Är den större än våra?", de: "Wirklich? Ist sie größer als unsere?", antworten: [
      { text: "Den är större, för stora fartyg.", de: "Sie ist größer, für große Schiffe.", weiter: "storre" },
      { text: "Jag vet inte, men jag tittar ofta på båtarna.", de: "Weiß ich nicht, aber ich schau den Booten oft zu.", weiter: "titta" } ] },
    trott: { sagt: "Nej, det var avkopplande. Vi satt på däck och drack kaffe medan vattnet steg.", de: "Nein, es war entspannend. Wir saßen an Deck und tranken Kaffee, während das Wasser stieg.", antworten: [
      { text: "Kaffe på däck – det låter lagom.", de: "Kaffee an Deck – das klingt lagom.", weiter: "titta" },
      { text: "Hur lång tid tog resan?", de: "Wie lange hat die Reise gedauert?", weiter: "tid" } ] },
    storre: { sagt: "Då vinner Spandau. Våra slussar är små och gamla, men mycket vackra.", de: "Dann gewinnt Spandau. Unsere Schleusen sind klein und alt, aber sehr schön.", antworten: [
      { text: "Små och vackra – det är bättre.", de: "Klein und schön – das ist besser.", weiter: null },
      { text: "Det blir oavgjort.", de: "Dann steht’s unentschieden.", weiter: null } ] },
    titta: { sagt: "Att titta på båtar i slussen är nästan en folksport här. Folk sitter på bänkar med glass och kommenterar varje båt.", de: "Boote in der Schleuse anschauen ist hier fast ein Volkssport. Die Leute sitzen mit Eis auf Bänken und kommentieren jedes Boot.", antworten: [
      { text: "Det gör vi i Spandau också!", de: "Das machen wir in Spandau auch!", weiter: null },
      { text: "Med glass? Då är jag med.", de: "Mit Eis? Dann bin ich dabei.", weiter: null } ] },
    tid: { sagt: "Fyra dagar. Man har ingen brådska på Göta kanal.", de: "Vier Tage. Auf dem Göta-Kanal hat man es nicht eilig.", antworten: [
      { text: "Det är min sorts resa.", de: "Das ist meine Art zu reisen.", weiter: null },
      { text: "Fyra dagar! Med hur många bullar?", de: "Vier Tage! Mit wie vielen Zimtschnecken?", weiter: null } ] }
  },
  schluss: { sv: "Hälsningar från kanalen! /Karin", de: "Grüße vom Kanal! /Karin" } },

{ id: "sv-f08", stufe: "fort", thema: "Am Wochenende", monat: null,
  ord: { sv: "i helgen", de: "am (letzten oder kommenden) Wochenende", tipp: "„Vad gjorde du i helgen?“ – Was hast du am Wochenende gemacht? „Gjorde“ ist die Vergangenheit von „göra“ (machen)." },
  knoten: {
    start: { sagt: "Hej Rita! Nu vill jag öva med dig. Jag frågar, du svarar – i dåtid! Vad gjorde du i helgen?", de: "Hallo Rita! Jetzt will ich mit dir üben. Ich frage, du antwortest – in der Vergangenheit! Was hast du am Wochenende gemacht?", antworten: [
      { text: "Jag gick en lång promenad i skogen.", de: "Ich bin lange im Wald spazieren gegangen.", weiter: "skog" },
      { text: "Jag bakade och läste en bok.", de: "Ich hab gebacken und ein Buch gelesen.", weiter: "bakade" } ] },
    skog: { sagt: "Mycket bra! Hur länge var du ute?", de: "Sehr gut! Wie lange warst du draußen?", antworten: [
      { text: "Jag var ute i nästan två timmar.", de: "Ich war fast zwei Stunden draußen.", weiter: "timmar" },
      { text: "Jag var ute tills det blev mörkt.", de: "Ich war draußen, bis es dunkel wurde.", weiter: "morkt" } ] },
    bakade: { sagt: "Perfekt dåtid! Vad bakade du?", de: "Perfekte Vergangenheit! Was hast du gebacken?", antworten: [
      { text: "Jag bakade en äppelkaka.", de: "Ich hab einen Apfelkuchen gebacken.", weiter: "kaka" },
      { text: "Jag bakade bröd med en väninna.", de: "Ich hab mit einer Freundin Brot gebacken.", weiter: "christiane" } ] },
    timmar: { sagt: "Två timmar! Och sedan – vad gjorde du sedan?", de: "Zwei Stunden! Und dann – was hast du danach gemacht?", antworten: [
      { text: "Sedan drack jag te och vilade.", de: "Danach hab ich Tee getrunken und mich ausgeruht.", weiter: "slut" },
      { text: "Sedan åt jag en stor middag.", de: "Danach hab ich ein großes Abendessen gegessen.", weiter: "slut" } ] },
    morkt: { sagt: "Ute tills det blev mörkt – modigt! Var det kallt?", de: "Draußen, bis es dunkel wurde – mutig! War es kalt?", antworten: [
      { text: "Ja, men jag hade varma kläder.", de: "Ja, aber ich hatte warme Sachen an.", weiter: "slut" },
      { text: "Nej, luften var skön.", de: "Nein, die Luft war angenehm.", weiter: "slut" } ] },
    kaka: { sagt: "Mmm. Och vem åt upp den?", de: "Mmm. Und wer hat ihn aufgegessen?", antworten: [
      { text: "Jag åt två bitar, grannarna resten.", de: "Ich hab zwei Stücke gegessen, die Nachbarn den Rest.", weiter: "slut" },
      { text: "Det säger jag inte.", de: "Das verrate ich nicht.", weiter: "slut" } ] },
    christiane: { sagt: "Så fint! Blev brödet bra?", de: "Wie schön! Ist das Brot gut geworden?", antworten: [
      { text: "Ja, det blev mycket gott.", de: "Ja, es ist sehr lecker geworden.", weiter: "slut" },
      { text: "Det blev lite platt, men vi skrattade mycket.", de: "Es wurde etwas platt, aber wir haben viel gelacht.", weiter: "slut" } ] },
    slut: { sagt: "Bravo, Rita! Allt i dåtid, inga fel. Det märks att du övar.", de: "Bravo, Rita! Alles in der Vergangenheit, keine Fehler. Man merkt, dass du übst.", antworten: [
      { text: "Tack, fröken Karin!", de: "Danke, Frau Lehrerin Karin!", weiter: null },
      { text: "Nästa gång frågar jag dig!", de: "Nächstes Mal frag ich dich!", weiter: null } ] }
  },
  schluss: { sv: "Trevlig vecka! /Karin", de: "Schöne Woche! /Karin" } },

{ id: "sv-f09", stufe: "fort", thema: "Wenn ich nach Spandau käme", monat: null,
  ord: { sv: "Om jag kom …, skulle jag …", de: "Wenn ich käme, würde ich …", tipp: "Was nur gedacht ist: „om“ + Vergangenheit, dann „skulle“ + Grundform. „Om jag hade tid, skulle jag läsa mer.“" },
  knoten: {
    start: { sagt: "Hej Rita! Ibland drömmer jag: Om jag kom till Spandau en dag, vad skulle du visa mig först? Jag skulle vilja se allt: vatten, skog och gamla hus. Och jag skulle vilja dricka kaffe där du brukar sitta.", de: "Hallo Rita! Manchmal träume ich: Wenn ich eines Tages nach Spandau käme, was würdest du mir zuerst zeigen? Ich würde gern alles sehen: Wasser, Wald und alte Häuser. Und ich würde gern Kaffee trinken, wo du immer sitzt.", antworten: [
      { text: "Jag skulle visa dig Havel först.", de: "Ich würde dir zuerst die Havel zeigen.", weiter: "havel" },
      { text: "Vi skulle gå i Spandauer Forst.", de: "Wir würden durch den Spandauer Forst gehen.", weiter: "forst" } ] },
    havel: { sagt: "En flod! Skulle vi åka båt också?", de: "Ein Fluss! Würden wir auch Boot fahren?", antworten: [
      { text: "Ja, om vädret var fint.", de: "Ja, wenn das Wetter schön wäre.", weiter: "vader" },
      { text: "Nej, vi skulle sitta vid vattnet och titta.", de: "Nein, wir würden am Wasser sitzen und schauen.", weiter: "sitta" } ] },
    forst: { sagt: "Det skulle jag gilla. Skulle vi se vildsvin?", de: "Das würde mir gefallen. Würden wir Wildschweine sehen?", antworten: [
      { text: "Kanske, om vi hade tur.", de: "Vielleicht, wenn wir Glück hätten.", weiter: "tur" },
      { text: "Om vi såg några, skulle vi gå hem.", de: "Wenn wir welche sähen, würden wir heimgehen.", weiter: "hem" } ] },
    vader: { sagt: "Och om det regnade?", de: "Und wenn es regnen würde?", antworten: [
      { text: "Då skulle vi gå på kafé i gamla stan.", de: "Dann würden wir in der Altstadt ins Café gehen.", weiter: "kafe" },
      { text: "Inget dåligt väder, bara dåliga kläder!", de: "Kein schlechtes Wetter, nur schlechte Kleidung!", weiter: "klader" } ] },
    sitta: { sagt: "Det låter perfekt. Jag skulle ta med kanelbullar.", de: "Das klingt perfekt. Ich würde Zimtschnecken mitbringen.", antworten: [
      { text: "Och jag skulle koka kaffe.", de: "Und ich würde Kaffee kochen.", weiter: null },
      { text: "Då skulle vi ha en svensk-tysk fika.", de: "Dann hätten wir eine schwedisch-deutsche Fika.", weiter: null } ] },
    tur: { sagt: "Eller otur! Jag skulle stå bakom dig.", de: "Oder Pech! Ich würde mich hinter dich stellen.", antworten: [
      { text: "Bra plan, Karin.", de: "Guter Plan, Karin.", weiter: null },
      { text: "Vildsvin är rädda för svenskor.", de: "Wildschweine haben Angst vor Schwedinnen.", weiter: null } ] },
    hem: { sagt: "Ha! Väldigt klokt. Hemma skulle vi dricka te och skratta åt det.", de: "Ha! Sehr klug. Zu Hause würden wir Tee trinken und darüber lachen.", antworten: [
      { text: "Precis så skulle det bli.", de: "Genau so wäre es.", weiter: null },
      { text: "Och med en filt över knäna.", de: "Und mit einer Decke über den Knien.", weiter: null } ] },
    kafe: { sagt: "Ett kafé i en gammal stad – där skulle jag kunna sitta hela dagen.", de: "Ein Café in einer alten Stadt – da könnte ich den ganzen Tag sitzen.", antworten: [
      { text: "Jag också. Med en bra bok.", de: "Ich auch. Mit einem guten Buch.", weiter: null },
      { text: "Och sedan skulle vi skriva vykort.", de: "Und danach würden wir Postkarten schreiben.", weiter: null } ] },
    klader: { sagt: "Du har lärt dig mitt favoritordspråk! Då skulle vi gå ut ändå.", de: "Du hast mein Lieblingssprichwort gelernt! Dann würden wir trotzdem rausgehen.", antworten: [
      { text: "Med paraply och gott humör.", de: "Mit Schirm und guter Laune.", weiter: null },
      { text: "Självklart!", de: "Selbstverständlich!", weiter: null } ] }
  },
  schluss: { sv: "Drömmande hälsningar från Vimmerby! /Karin", de: "Träumende Grüße aus Vimmerby! /Karin" } },

{ id: "sv-f10", stufe: "fort", thema: "Vasaloppet", monat: [2, 3],
  ord: { sv: "har åkt", de: "ist gefahren (Perfekt)", tipp: "Auch Bewegung geht mit „har“: „Jag har åkt skidor“ – Ich bin Ski gefahren. Ein „bin“ gibt es im Schwedischen dafür nicht." },
  knoten: {
    start: { sagt: "Hej Rita! Den första söndagen i mars är det Vasaloppet. Tusentals människor åker skidor nio mil, från Sälen till Mora. Loppet har funnits sedan 1922. Min kusin Lars har åkt det sju gånger. Jag har bara åkt till Mora – med bil.", de: "Hallo Rita! Am ersten Sonntag im März ist der Wasalauf. Tausende Menschen fahren neun Meilen Ski, von Sälen nach Mora – das sind 90 Kilometer. Den Lauf gibt es seit 1922. Mein Cousin Lars ist ihn siebenmal gefahren. Ich bin nur nach Mora gefahren – mit dem Auto.", antworten: [
      { text: "Nio mil! Det är 90 kilometer!", de: "Neun Meilen! Das sind 90 Kilometer!", weiter: "mil" },
      { text: "Har du aldrig åkt själv?", de: "Bist du nie selbst gefahren?", weiter: "aldrig" } ] },
    mil: { sagt: "Ja, en svensk mil är tio kilometer. Lars säger att de sista milen är längst.", de: "Ja, eine schwedische Meile sind zehn Kilometer. Lars sagt, die letzten Meilen sind die längsten.", antworten: [
      { text: "Och vad äter man på vägen?", de: "Und was isst man unterwegs?", weiter: "blabar" },
      { text: "Lars är en hjälte!", de: "Lars ist ein Held!", weiter: "blabar" } ] },
    aldrig: { sagt: "Nej. Jag har åkt längdskidor runt sjön, men nio mil … aldrig!", de: "Nein. Ich bin um den See Langlauf gefahren, aber neun Meilen … nie!", antworten: [
      { text: "Runt sjön räcker gott.", de: "Um den See reicht völlig.", weiter: "sjon" },
      { text: "Jag har gått nio kilometer en gång.", de: "Ich bin mal neun Kilometer gegangen.", weiter: "gatt" } ] },
    blabar: { sagt: "Lars säger att hemligheten är varm blåbärssoppa vid kontrollerna. Soppan är lika berömd som loppet.", de: "Lars sagt, das Geheimnis ist warme Blaubeersuppe an den Verpflegungsstellen. Die Suppe ist genauso berühmt wie der Lauf.", antworten: [
      { text: "För soppans skull skulle jag kunna åka.", de: "Für die Suppe würde ich glatt mitfahren.", weiter: null },
      { text: "Jag tittar på tv med en kopp soppa.", de: "Ich schau mit einer Tasse Suppe Fernsehen.", weiter: null } ] },
    sjon: { sagt: "Det tycker jag också. Och efteråt dricker jag varm blåbärssoppa, precis som i Vasaloppet.", de: "Find ich auch. Und danach trinke ich warme Blaubeersuppe, genau wie beim Wasalauf.", antworten: [
      { text: "Soppan är det bästa med loppet.", de: "Die Suppe ist das Beste am Lauf.", weiter: null },
      { text: "Ett lagom lopp!", de: "Ein Lagom-Lauf!", weiter: null } ] },
    gatt: { sagt: "Nio kilometer till fots är också fint! Det är nästan en mil.", de: "Neun Kilometer zu Fuß ist auch schön! Das ist fast eine Meile.", antworten: [
      { text: "Då har jag gått en svensk mil – nästan.", de: "Dann bin ich eine schwedische Meile gegangen – beinahe.", weiter: null },
      { text: "Nästa gång går jag tio.", de: "Nächstes Mal geh ich zehn.", weiter: null } ] }
  },
  schluss: { sv: "Sportiga hälsningar från soffan! /Karin", de: "Sportliche Grüße vom Sofa! /Karin" } }
]);
