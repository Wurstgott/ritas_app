/* ============================================================
   Kurse zum Mitmachen: „Crashkurs ChatGPT“ und „Workshop Claude“ (Max, 15.11.2026).
   Jede Lektion: Ziel in einem Satz · 3–6 Schritte · Beispielsatz mit Kopier-Knopf · „Geschafft, wenn …“ mit Haken.
   Haken: kleine Freude (Hühnchen-Satz, kurzer Glanz ≤ 1 s) und 2 Taler, einmal pro Lektion (auch nach Weg- und wieder Abhaken).
   Zustand: S.kurse = { chatgpt: { lektionId: "JJJJ-MM-TT" }, claude: { … }, taler: { "kurs:lektion" bzw. "alle:sicher": "JJJJ-MM-TT" } }
            Default in frisch() (core.js), Reparatur in kurseMigrieren() (Hook in migrieren()). Unbekannte IDs bleiben stehen.
   Einstieg: views.js cFunde() (Fach „Kurse: ChatGPT & Claude“ unter Drinnen) · Stöberkiste, Thema „Handy“ (Zeile oben, hier eingehängt).
   Store-Links: play.google.com – storeAnpassen() (core.js) macht auf dem iPhone App-Store-Links und -Texte daraus.
   Stand der Angaben: help.openai.com, support.claude.com, claude.com (geprüft 15.11.2026). Keine Preise, keine erfundenen Menüs:
   Wo die Knopfnamen nicht belegt sind, steht es allgemein („das Plus-Zeichen“, „das Mikrofon-Symbol“).
   ============================================================ */

/* Läuft schon in migrieren() (main.js start), also VOR dem Rest dieser Datei: darf keine const von hier benutzen. */
function kurseMigrieren() {
  const obj = v => v && typeof v === "object" && !Array.isArray(v);
  const TAG = /^\d{4}-\d{2}-\d{2}$/;
  const alt = obj(S.kurse) ? S.kurse : {}, neu = {};
  for (const k of ["chatgpt", "claude", "taler"]) {
    const o = obj(alt[k]) ? alt[k] : {}, r = {};
    for (const id of Object.keys(o)) if (/^[a-z0-9:_-]{1,40}$/.test(id) && typeof o[id] === "string" && TAG.test(o[id])) r[id] = o[id];
    neu[k] = r;
  }
  // Wer abgehakt hat, hat seine Taler schon bekommen (auch wenn der Vermerk fehlt): nie doppelt
  for (const k of ["chatgpt", "claude"]) for (const id of Object.keys(neu[k])) { const s = id === "sicher" ? "alle:sicher" : k + ":" + id; if (!neu.taler[s]) neu.taler[s] = neu[k][id]; }
  for (const k of Object.keys(alt)) if (!(k in neu) && /^[a-z0-9_-]{1,20}$/.test(k) && obj(alt[k])) neu[k] = alt[k]; // künftige Kurse nicht wegwerfen
  S.kurse = neu;
  if (typeof kurswegMigrieren === "function") try { kurswegMigrieren(); } catch (e) { } // Kurs-Weg (kursweg.js)
  return neu;
}
function kurseS() { const K = S.kurse; return K && typeof K === "object" && K.chatgpt && K.claude && K.taler ? K : kurseMigrieren(); }

const KU_TALER = 2;
const KU_PLAY = { chatgpt: "https://play.google.com/store/apps/details?id=com.openai.chatgpt", claude: "https://play.google.com/store/apps/details?id=com.anthropic.claude" };
const kuInstall = () => IOS ? "Laden" : "Installieren";

/* Gemeinsame Seite für beide Kurse */
const KU_SICHER = {
  id: "sicher", titel: "Sicher unterwegs",
  ziel: "Du weißt, was nicht in den Chat gehört, und kannst ganz entspannt weitermachen.",
  vorweg: "Die meisten Regeln kennst du längst vom Telefon: Wer nach der PIN fragt, bekommt sie nicht.",
  schritte: () => [
    "Keine Passwörter, PINs oder TANs eintippen. Die braucht ein Chat nie.",
    "Keine Kontonummern und keine Kartendaten.",
    "Keine Gesundheitsangaben und keine Adressen oder Telefonnummern von anderen Leuten. Was du schreibst, landet bei der Firma hinter der App.",
    "Wenn es drauf ankommt, nachprüfen: Termine, Preise, Öffnungszeiten und Adressen kurz auf der echten Seite nachsehen. Die App klingt immer sicher, auch wenn sie danebenliegt.",
    "Fühlt sich etwas komisch an? App einfach schließen. Kaputt machen kannst du nichts."
  ],
  satz: "Woher weißt du das? Wie sicher bist du dir?",
  satzInfo: "Den Satz kannst du nach jeder Antwort fragen. Die App sagt dann meistens ehrlich, wo sie unsicher ist.",
  geschafft: "du die Regeln einmal gelesen hast und Max die wichtigste in einem Satz sagen könntest."
};

const KURSE = {
  chatgpt: {
    titel: "Crashkurs ChatGPT", app: "ChatGPT", firma: "OpenAI",
    unter: "Von „Was ist das?“ bis zur ersten Unterhaltung auf Schwedisch",
    lektionen: [
      { id: "was", titel: "Was ist das überhaupt?",
        ziel: "Du weißt, was ChatGPT kann und wo es danebenliegt.",
        schritte: () => [
          "ChatGPT ist eine App, mit der du dich in ganz normalen Sätzen unterhältst. Du schreibst oder sprichst, sie antwortet.",
          "Sie hat aus sehr vielen Texten gelernt. Darum kann sie erklären, Ideen liefern, Briefe entwerfen und übersetzen.",
          "Sie kann sich irren und klingt dabei trotzdem überzeugt. Also nicht alles glauben, vor allem bei Zahlen, Terminen und Adressen.",
          "Sie ist kein Mensch und kennt dich nicht. Private Dinge bleiben deshalb draußen."
        ],
        satz: "Was kannst du gut, und was kannst du nicht?",
        satzInfo: "Den Satz fragst du ChatGPT in Lektion 4 gleich selbst.",
        geschafft: "du weißt, wofür du ChatGPT als Erstes ausprobieren willst." },
      { id: "laden", titel: "Die App aufs Handy holen", store: true,
        ziel: "ChatGPT liegt als App auf deinem Handy.",
        schritte: () => [
          "Tippe unten auf „ChatGPT im Play Store“. Der Play Store geht auf.",
          "Schau genau hin: Unter dem Namen muss „OpenAI“ stehen. Es gibt Nachahmer-Apps mit ähnlichem Namen.",
          `Tippe auf „${kuInstall()}“ und warte einen Moment.`,
          "Wenn „Öffnen“ erscheint, ist die App da. Du findest sie jetzt auch bei deinen anderen Apps."
        ],
        satz: "ChatGPT",
        satzInfo: "Falls der Knopf nicht geht: den Namen kopieren und im Play Store ins Suchfeld einfügen.",
        geschafft: "das ChatGPT-Symbol auf deinem Handy zu sehen ist." },
      { id: "konto", titel: "Anmelden",
        ziel: "Du bist angemeldet und siehst das Schreibfeld.",
        schritte: () => [
          "Öffne die ChatGPT-App.",
          "Die App bietet dir mehrere Wege zum Anmelden an, zum Beispiel mit deinem Google-Konto oder mit deiner E-Mail-Adresse. Nimm den, der dir am bequemsten ist.",
          "Folge den Hinweisen auf dem Bildschirm. Hast du schon ein Konto, meldest du dich einfach damit an.",
          "Bietet dir die App ein Bezahl-Abo an, kannst du das wegtippen. Die kostenlose Fassung reicht für alles in diesem Kurs.",
          "Schreib zur Probe den Satz unten ins Schreibfeld und tippe auf den Pfeil zum Abschicken."
        ],
        satz: () => `Hallo, ich bin ${S.name || "Rita"} und probiere dich heute zum ersten Mal aus.`,
        geschafft: "ChatGPT dir zurückgeschrieben hat." },
      { id: "frage", titel: "Die erste echte Frage",
        ziel: "Du stellst eine Frage, die dich wirklich interessiert, und bekommst eine Antwort.",
        schritte: () => [
          "Tippe unten in das Schreibfeld.",
          "Tipp deine Frage ein. Oder kopier den Beispielsatz mit dem Knopf, tippe lange ins Schreibfeld und wähle „Einfügen“.",
          "Tippe auf den Pfeil zum Abschicken.",
          "Lies die Antwort in Ruhe. Ist sie lang, kannst du nach oben wischen."
        ],
        satz: "Welche Schwedenkrimis sind so spannend wie die von Henning Mankell? Nenn mir drei und sag zu jedem einen Satz, ohne das Ende zu verraten.",
        mehr: ["Was kannst du gut, und was kannst du nicht?", "Was ist der Unterschied zwischen Langsamem Walzer und Wiener Walzer?"],
        geschafft: "drei Krimi-Tipps auf deinem Bildschirm stehen." },
      { id: "nachfragen", titel: "Nachhaken und einfacher erklären lassen",
        ziel: "Du merkst: Man kann einfach weiterreden wie in einem Gespräch.",
        schritte: () => [
          "Bleib im selben Gespräch. Die App weiß noch, worüber ihr gerade geredet habt.",
          "Schreib eine Nachfrage, ganz so, wie du sie einer Freundin stellen würdest.",
          "Zu kompliziert? Schreib „Bitte einfacher.“",
          "Zu lang? Schreib „Bitte in drei Sätzen.“"
        ],
        satz: "Welcher von den dreien ist am wenigsten blutig? Erklär’s mir bitte in drei kurzen Sätzen.",
        mehr: ["Bitte einfacher.", "Kannst du mir dazu ein Beispiel geben?"],
        geschafft: "ChatGPT auf deine Nachfrage geantwortet hat." },
      { id: "sprechen", titel: "Sprechen statt tippen",
        ziel: "Du stellst eine Frage, ohne einen Buchstaben zu tippen.",
        schritte: () => [
          "Tippe in das Schreibfeld.",
          "Such das Symbol mit dem Mikrofon. Es sitzt in der App beim Schreibfeld oder auf deiner Tastatur.",
          "Tippe darauf und sprich ruhig und deutlich. Deine Worte erscheinen als Text im Feld.",
          "Kurz drüberlesen, dann abschicken.",
          "Manchmal gibt es daneben noch ein Symbol für ein richtiges Gespräch, bei dem ChatGPT laut antwortet. Das ist ein Extra, du musst es nicht nehmen."
        ],
        satz: "Ich tanze gern Foxtrott. Welche Lieder aus den Sechzigern passen gut dazu?",
        satzInfo: "Zum Vorlesen gedacht. Kopieren geht natürlich auch.",
        geschafft: "deine gesprochene Frage als Text im Schreibfeld stand." },
      { id: "foto", titel: "Ein Foto zeigen und fragen",
        ziel: "ChatGPT sagt dir, was auf deinem Foto zu sehen ist.",
        schritte: () => [
          "Such dir eine Pflanze aus, auf dem Balkon oder auf der Fensterbank.",
          "Tippe in ChatGPT auf das Plus-Zeichen (+) beim Schreibfeld.",
          "Wähle ein Foto aus deinen Bildern. Wenn die App die Kamera anbietet, kannst du auch gleich ein neues machen.",
          "Schreib deine Frage dazu und schick beides ab."
        ],
        satz: "Was ist das für eine Pflanze? Braucht sie im Winter mehr oder weniger Wasser?",
        geschafft: "ChatGPT dir einen Namen für deine Pflanze genannt hat. Ob er stimmt, entscheidest du." },
      { id: "schreiben", titel: "Etwas schreiben lassen",
        ziel: "Du hast einen Geburtstagsgruß, der nach dir klingt.",
        schritte: () => [
          "Sag der App, für wen der Gruß ist und was den Menschen ausmacht.",
          "Kopier den Beispielsatz oder schreib deinen eigenen.",
          "Gefällt dir etwas nicht, sag es einfach: „kürzer“, „witziger“ oder „weniger feierlich“.",
          "Unter der Antwort gibt es ein Symbol zum Kopieren. Dann kannst du den Gruß in WhatsApp einfügen."
        ],
        satz: "Schreib einen kurzen, herzlichen Geburtstagsgruß für meine Freundin Christiane. Sie backt gern und hat viel Humor. Bitte ohne Reime und ohne Kitsch.",
        geschafft: "du einen Gruß hast, den du so abschicken würdest." },
      { id: "schwedisch", titel: "Auf Schwedisch üben",
        ziel: "Du führst ein kleines Gespräch auf Schwedisch.",
        schritte: () => [
          "Kopier den Satz unten und schick ihn ab.",
          "ChatGPT stellt dir eine Frage auf Schwedisch. Antworte, so gut es geht.",
          "Fehler sind hier erwünscht. Die App verbessert dich und erklärt es kurz auf Deutsch.",
          "Wenn du etwas nicht verstehst, schreib „På tyska, tack!“."
        ],
        satz: "Låt oss prata svenska! Ställ enkla frågor till mig om min dag, en fråga i taget. Rätta mina fel vänligt och förklara dem kort på tyska.",
        lang: "sv",
        geschafft: "du auf drei Fragen auf Schwedisch geantwortet hast." },
      KU_SICHER
    ]
  },
  claude: {
    titel: "Workshop Claude", app: "Claude", firma: "Anthropic",
    unter: "Einrichten, dann Briefe, Fotos, Rezepte und Schwedisch",
    lektionen: [
      { id: "laden", titel: "Claude aufs Handy holen", store: true,
        ziel: "Die Claude-App liegt auf deinem Handy.",
        schritte: () => [
          "Claude ist wie ChatGPT eine App zum Unterhalten, nur von einer anderen Firma. Sie kann sich genauso irren.",
          "Tippe unten auf „Claude im Play Store“.",
          "Schau genau hin: Die App heißt „Claude by Anthropic“, darunter steht „Anthropic“.",
          `Tippe auf „${kuInstall()}“ und warte, bis „Öffnen“ erscheint.`
        ],
        satz: "Claude by Anthropic",
        satzInfo: "Falls der Knopf nicht geht: den Namen kopieren und im Play Store ins Suchfeld einfügen.",
        geschafft: "das Claude-Symbol auf deinem Handy zu sehen ist." },
      { id: "konto", titel: "Anmelden",
        ziel: "Du bist angemeldet und kannst lostippen.",
        schritte: () => [
          "Öffne die Claude-App.",
          "Melde dich mit deinem Google-Konto an oder mit deiner E-Mail-Adresse.",
          "Mit E-Mail schickt dir Claude einen Link. Öffne die Mail auf demselben Handy und tippe auf den Link, dann bist du drin.",
          "Ein Bezahl-Abo brauchst du nicht. Die kostenlose Nutzung hat eine Grenze. Ist sie erreicht, sagt Claude Bescheid, und nach ein paar Stunden geht es weiter.",
          "Schreib zur Probe den Satz unten ins Schreibfeld und schick ihn ab."
        ],
        satz: () => `Hallo Claude, ich bin ${S.name || "Rita"}. Ich probiere dich heute zum ersten Mal aus.`,
        geschafft: "Claude dir geantwortet hat." },
      { id: "frage", titel: "Die erste Frage",
        ziel: "Du bekommst einen Ausflugstipp für Spandau.",
        schritte: () => [
          "Tippe ins Schreibfeld.",
          "Kopier den Beispielsatz, tippe lange ins Feld und wähle „Einfügen“. Oder schreib deine eigene Frage.",
          "Schick die Frage ab.",
          "Öffnungszeiten vor dem Losgehen lieber noch einmal nachsehen. Claude kennt nicht jeden neuen Stand."
        ],
        satz: "Ich wohne in Berlin-Spandau. Was kann ich an einem Nachmittag in der Spandauer Altstadt unternehmen, mit wenig Laufen und einem guten Café?",
        geschafft: "du einen Tipp hast, der dich reizt." },
      { id: "brief", titel: "Einen Brief oder eine E-Mail entwerfen",
        ziel: "Du hast einen Entwurf, den du nur noch abschicken musst.",
        schritte: () => [
          "Sag Claude, an wen es geht, worum es geht und in welchem Ton.",
          "Kopier das Beispiel oder schreib dein eigenes Anliegen.",
          "Passt etwas nicht, sag es: „freundlicher“, „kürzer“ oder „etwas bestimmter“.",
          "Gefällt dir der Entwurf, kopierst du ihn und fügst ihn in deine E-Mail ein."
        ],
        satz: "Hilf mir bei einer kurzen E-Mail an die Hausverwaltung: Im Treppenhaus ist seit einer Woche die Lampe kaputt. Höflich, aber bestimmt.",
        geschafft: "du einen Entwurf hast, der nach dir klingt." },
      { id: "kurz", titel: "Einen langen Text zusammenfassen",
        ziel: "Aus einem langen Text werden ein paar Sätze, die du dir merken kannst.",
        schritte: () => [
          "Such dir einen langen Text, zum Beispiel einen Zeitungsartikel im Handy oder einen Aushang, den du abfotografiert hast.",
          "Markier den Text und kopier ihn. Bei einem Foto geht es über das Plus-Zeichen (+) beim Schreibfeld.",
          "Schreib in Claude zuerst den Beispielsatz, darunter fügst du den Text ein.",
          "Schick alles ab und vergleich: Steht das Wichtige drin?"
        ],
        satz: "Fass mir diesen Text in fünf kurzen Sätzen zusammen. Was davon muss ich wirklich wissen?",
        geschafft: "die Kurzfassung deutlich kürzer ist als das Original." },
      { id: "foto", titel: "Ein Foto erklären lassen",
        ziel: "Claude erzählt dir, was auf einem Foto zu sehen ist.",
        schritte: () => [
          "Nimm einen Krimi aus dem Regal oder such dir ein Schild mit schwedischem Text.",
          "Tippe in Claude auf das Plus-Zeichen (+) beim Schreibfeld.",
          "Mach ein neues Foto oder nimm eins aus deinen Bildern.",
          "Schreib deine Frage dazu und schick beides ab."
        ],
        satz: "Worum geht es in diesem Buch? Bitte nicht verraten, wer es war.",
        mehr: ["Was steht auf diesem Schild, und was heißt das auf Deutsch?"],
        geschafft: "Claude dir das Foto in ein paar Sätzen erklärt hat." },
      { id: "schwedisch", titel: "Schwedisch-Übung",
        ziel: "Du lernst fünf Café-Wörter und wirst abgefragt.",
        schritte: () => [
          "Kopier den Satz unten und schick ihn ab.",
          "Claude gibt dir fünf Wörter mit Aussprache und fragt dich danach ab.",
          "Antworte einfach. Falsch ist hier kein Problem, Claude erklärt es dir.",
          "Lust auf mehr? Schreib „Noch fünf, bitte.“"
        ],
        satz: "Ich frische mein Schwedisch auf. Gib mir fünf Wörter, die man in einem Café in Stockholm braucht, mit Aussprache in deutscher Schreibweise. Dann frag mich ab, eins nach dem anderen.",
        geschafft: "du ein Wort richtig hattest. Mindestens eins." },
      { id: "rezept", titel: "Ein Rezept umrechnen",
        ziel: "Ein Rezept für acht Leute wird eins für zwei.",
        schritte: () => [
          "Kopier das Beispiel oder schreib die Zutaten aus deinem eigenen Rezept ab.",
          "Sag dazu, für wie viele Personen es ist und für wie viele du es brauchst.",
          "Schick ab und lies die neuen Mengen.",
          "Krumme Zahlen? Schreib „Bitte auf Küchenmengen runden.“"
        ],
        satz: "Dieses Rezept ist für 8 Personen. Rechne es bitte für 2 um und runde auf Küchenmengen: 1 kg Kartoffeln, 4 Eier, 400 ml Sahne, 200 g Käse, 2 TL Salz.",
        geschafft: "du weißt, wie viel du für zwei Portionen brauchst." },
      { id: "sprechen", titel: "Mit Claude sprechen",
        ziel: "Du stellst eine Frage mit deiner Stimme.",
        schritte: () => [
          "Im Schreibfeld siehst du ein Mikrofon-Symbol. Tippe darauf, sprich, und deine Worte erscheinen als Text.",
          "Daneben sitzt ein Symbol mit Schallwellen. Damit wird es ein richtiges Gespräch, und Claude antwortet laut.",
          "Beim ersten Mal suchst du dir eine Stimme aus.",
          "Dann einfach losreden. Wenn du fertig bist, tippst du auf den Knopf zum Beenden."
        ],
        satz: "Erzähl mir in zwei Minuten, wie der Foxtrott entstanden ist.",
        satzInfo: "Zum Vorlesen gedacht. Kopieren geht natürlich auch.",
        geschafft: "Claude dir auf deine gesprochene Frage geantwortet hat." },
      KU_SICHER
    ]
  }
};

/* Hühnchen freut sich mit (kurz, gesprochen, kein Kalenderspruch) */
const KU_HUHN = [
  "Siehste. Und ich dachte, ich bin hier die Technikerin.",
  "Ich hab nichts gesagt. Aber ich hab’s gewusst.",
  "Na bitte. Und keiner musste Max anrufen.",
  "Das ging ja flott. Ich hätte länger gebraucht. Ich hab ja keine Finger.",
  "Haken dran. Ich bin ein bisschen stolz. Auf dich, nicht auf mich.",
  "Hab ich gesehen! Ich sag’s keinem. Höchstens Max.",
  "Gut. Dann frag das Ding doch mal, warum Hühner so klug sind.",
  "Ich klatsch mal. Also, ich stell’s mir vor."
];

/* ---------- Rechnen ---------- */
const kuKurs = k => KURSE[k] || null;
const kuLektion = (k, id) => (kuKurs(k) || { lektionen: [] }).lektionen.find(l => l.id === id) || null;
const kuFertig = (k, id) => { const v = kurseS()[k]; return !!(v && typeof v[id] === "string"); };
const kuZahl = k => (kuKurs(k) ? kuKurs(k).lektionen.filter(l => kuFertig(k, l.id)).length : 0);
const kuWert = v => typeof v === "function" ? v() : v;
const kuDatum = t => { if (!/^\d{4}-\d{2}-\d{2}$/.test(t || "")) return ""; const d = tagDatum(t); return `${d.getDate()}.${d.getMonth() + 1}.`; };
function kuStand(k) { const K = kuKurs(k), n = kuZahl(k), g = K.lektionen.length; return { n, g, text: n === g ? `Alle ${g} geschafft` : n ? `${n} von ${g} geschafft` : `${g} kurze Lektionen` }; }

/* ---------- Bilder: eigene kleine Illustrationen im App-Stil (keine Firmenlogos) ---------- */
function kuBild(k, gr = 64) {
  const teller = `<circle cx="32" cy="32" r="30" fill="var(--teller)" stroke="var(--teller-rand)" stroke-width="1.5"/>`;
  const inner = k === "claude"
    ? `<path d="M29 9C30.6 23.5 33 26.4 48 28.5 33 30.6 30.6 33.5 29 49 27.4 33.5 25 30.6 10 28.5 25 26.4 27.4 23.5 29 9Z" fill="var(--i-y)" stroke="var(--i-Y)" stroke-width="1.6" stroke-linejoin="round"/>
       <path d="M46 38c.8 4.6 1.7 5.5 6.2 6.2-4.5.7-5.4 1.6-6.2 6.2-.8-4.6-1.7-5.5-6.2-6.2 4.5-.7 5.4-1.6 6.2-6.2Z" fill="var(--i-r)"/>
       <circle cx="46.5" cy="16" r="2.4" fill="var(--i-l)"/><circle cx="16" cy="45" r="1.8" fill="var(--i-g)"/>`
    : `<path d="M38 29h13a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-2v5.5L42.5 46H38a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Z" fill="var(--i-y)" stroke="var(--i-Y)" stroke-width="1.4" stroke-linejoin="round"/>
       <path d="M14 15h24a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5H25l-8 6.5V38h-3a5 5 0 0 1-5-5V20a5 5 0 0 1 5-5Z" fill="var(--i-b)" stroke="var(--i-B)" stroke-width="1.4" stroke-linejoin="round"/>
       <g fill="var(--i-w)"><circle cx="18.5" cy="26.5" r="2.4"/><circle cx="26" cy="26.5" r="2.4"/><circle cx="33.5" cy="26.5" r="2.4"/></g>`;
  return `<svg class="ku-bild" viewBox="0 0 64 64" width="${gr}" height="${gr}" aria-hidden="true">${teller}${inner}</svg>`;
}
const KU_HAKEN = `<svg class="ku-hk" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="none" stroke="currentColor" stroke-width="2.2"/><path class="ku-hk-strich" d="M8.5 15.5l4.2 4.2 8.8-9.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- Ansichten ---------- */
function kurseInhalt() {
  const karte = k => { const K = KURSE[k], s = kuStand(k);
    return `<button class="kachel breit ku-karte ku-${k}" data-act="kurs-auf" data-k="${k}" aria-label="${esc(K.titel + ": " + s.text)}">${kuBild(k, 64)}<span class="ku-karte-text"><span class="titel">${esc(K.titel)}</span><span class="unter">${esc(K.unter)}</span>
      <span class="ku-stand">${s.n ? `<span class="fortschritt ku-balken" aria-hidden="true"><i style="width:${Math.round(s.n / s.g * 100)}%"></i></span>` : ""}<span class="ku-stand-text">${esc(s.text)}</span></span></span>${ic("pfeil", "pfeil")}</button>`; };
  return `<p style="margin-top:0">Zwei kleine Kurse zum Mitmachen. Eine Lektion dauert ein paar Minuten, und am Ende gibt’s einen Haken.</p>
    <div class="stapel ku-karten">${karte("chatgpt")}${karte("claude")}</div>
    <div class="liste" style="margin-top:14px">${zeileBtn("schild", "Sicher unterwegs", "Gilt für beide Kurse – kurz und ohne Schreck", `data-act="kurs-lektion" data-k="chatgpt" data-l="sicher"`, "k-ruhe")}</div>
    <p class="klein" style="margin-top:14px">Die Reihenfolge ist ein Vorschlag. Springen ist erlaubt.</p>`;
}
function kurseSheet() { sheet({ titel: "Kurse: ChatGPT & Claude", id: "kurse", inhalt: kurseInhalt() }); }

function kursInhalt(k) {
  const K = kuKurs(k), s = kuStand(k), F = kurseS()[k];
  const zeile = (l, i) => { const ok = kuFertig(k, l.id);
    return `<button class="liste-zeile ku-zeile${ok ? " ku-ok" : ""}" data-act="kurs-lektion" data-k="${k}" data-l="${l.id}" aria-label="${esc(`Lektion ${i + 1}: ${l.titel}${ok ? " – geschafft" : ""}`)}"><span class="ku-nr" aria-hidden="true">${ok ? KU_HAKEN : i + 1}</span><span class="text"><span class="titel">${esc(l.titel)}</span>${ok ? `<br><span class="unter">Geschafft am ${esc(kuDatum(F[l.id]))}</span>` : ""}</span>${ic("pfeil", "pfeil")}</button>`; };
  return `<div class="ku-kopf">${kuBild(k, 72)}<div><p class="ku-kopf-unter">${esc(K.unter)}</p><p class="ku-kopf-stand"><b>${esc(s.text)}</b></p>${s.n ? `<div class="fortschritt ku-balken" role="img" aria-label="${esc(s.text)}"><i style="width:${Math.round(s.n / s.g * 100)}%"></i></div>` : ""}</div></div>
    ${s.n === s.g ? `<p class="ku-alles">Alles abgehakt. Hühnchen hat’s gesehen und tut so, als wär’s nichts Besonderes.</p>` : ""}
    <div class="liste ku-liste">${K.lektionen.map(zeile).join("")}</div>`;
}
function kursSheet(k) { const K = kuKurs(k); if (!K) return; sheet({ titel: K.titel, id: "kurs", inhalt: kursInhalt(k) }); }

function lektionInhalt(k, id) {
  const K = kuKurs(k), L = kuLektion(k, id); if (!L) return "";
  const i = K.lektionen.indexOf(L), ok = kuFertig(k, id), satz = kuWert(L.satz), naechste = K.lektionen[i + 1];
  const gemeinsam = L === KU_SICHER;
  let h = `<p class="c-kicker ku-kicker">${gemeinsam ? "Für beide Kurse" : `Lektion ${i + 1} von ${K.lektionen.length}`}</p>
    <div class="ku-ziel"><span class="ku-ziel-wort">Ziel</span><p>${esc(L.ziel)}</p></div>`;
  if (L.vorweg) h += `<p>${esc(L.vorweg)}</p>`;
  h += `<ol class="ku-schritte">${kuWert(L.schritte).map(t => `<li>${esc(t)}</li>`).join("")}</ol>`;
  if (L.store) h += `<div class="stapel" style="margin:6px 0 16px"><a class="knopf zweit voll ku-store" href="${KU_PLAY[k]}" target="_blank" rel="noopener">${esc(K.app)} im Play Store ↗</a></div>`;
  if (satz) h += `<div class="ku-beispiel"><p class="ku-beispiel-kopf">${L.store ? "Zum Suchen" : "Zum Abtippen oder Kopieren"}</p><p class="ku-satz"${L.lang ? ` lang="${L.lang}"` : ""}>${esc(satz)}</p>
      <button class="knopf zweit ku-kopie" data-act="kurs-kopie" data-k="${k}" data-l="${id}">Satz kopieren</button>${L.satzInfo ? `<p class="klein" style="margin:10px 0 0">${esc(L.satzInfo)}</p>` : ""}</div>`;
  if (L.mehr && L.mehr.length) h += `<p class="klein" style="margin:14px 0 6px;font-weight:700">Noch mehr zum Ausprobieren</p><div class="stapel ku-mehr">${L.mehr.map((t, j) => `<button class="knopf leise ku-mehr-satz" data-act="kurs-kopie" data-k="${k}" data-l="${id}" data-i="${j}" aria-label="${esc("Kopieren: " + t)}">${esc(t)}</button>`).join("")}</div>`;
  h += `<div class="ku-geschafft${ok ? " ku-ok" : ""}"><p class="ku-geschafft-kopf">Geschafft, wenn …</p><p style="margin:0 0 12px">… ${esc(L.geschafft)}</p>
    ${ok ? `<button class="knopf haupt voll ku-haken" data-act="kurs-weg" data-k="${k}" data-l="${id}" aria-pressed="true">${KU_HAKEN}<span>Geschafft am ${esc(kuDatum(kurseS()[k][id]))}</span></button><p class="klein ku-weg-hinweis">Aus Versehen? Nochmal tippen nimmt den Haken weg.</p>`
      : `<button class="knopf haupt voll ku-haken" data-act="kurs-haken" data-k="${k}" data-l="${id}" aria-pressed="false">${KU_HAKEN}<span>Geschafft!</span></button>`}</div>`;
  if (ok && naechste && !gemeinsam) h += `<button class="knopf zweit voll ku-weiter" data-act="kurs-lektion" data-k="${k}" data-l="${naechste.id}">Weiter: ${esc(naechste.titel)}</button>`;
  else if (ok) h += `<button class="knopf zweit voll ku-weiter" data-act="kurse-zurueck">Zurück zur Übersicht</button>`;
  return h;
}
let KU_OFFEN = { k: "", l: "" };
function lektionSheet(k, id) {
  const L = kuLektion(k, id); if (!L) return;
  KU_OFFEN = { k, l: id };
  sheet({ titel: L.titel, id: "lektion", inhalt: lektionInhalt(k, id), onclose: () => setTimeout(kuListenAuffrischen, 30) });
}
/* Darunterliegende Blätter (Übersicht, Lektionsliste) auf den neuen Stand bringen, ohne sie neu zu öffnen */
function kuListenAuffrischen() {
  const ersetze = (id, html) => { const sh = document.querySelector(`#ebene .sheet[data-id="${id}"]:not(.zu)`); if (!sh) return; const sc = sh.querySelector(".sheet-inhalt"), y = sc.scrollTop; sc.innerHTML = html; sc.scrollTop = y; };
  try {
    ersetze("kurse", kurseInhalt());
    const ks = document.querySelector(`#ebene .sheet[data-id="kurs"]:not(.zu)`);
    if (ks) { const k = Object.keys(KURSE).find(x => KURSE[x].titel === ks.getAttribute("aria-label")); if (k) ersetze("kurs", kursInhalt(k)); }
    armHaptics();
  } catch (e) { }
}

/* ---------- Haken: kleine Freude, Taler einmal pro Lektion ---------- */
function kuHaken(k, id, el) {
  const K = kurseS(); if (!kuLektion(k, id) || kuFertig(k, id)) return;
  const h = heute(), gem = kuLektion(k, id) === KU_SICHER, schl = gem ? "alle:sicher" : k + ":" + id, erstes = !K.taler[schl];
  if (gem) Object.keys(KURSE).forEach(x => { K[x][id] = h; }); else K[k][id] = h; // die gemeinsame Seite gilt für beide Kurse
  if (erstes) { K.taler[schl] = h; S.taler = (Number(S.taler) || 0) + KU_TALER; }
  speichern(); haptik("erfolg");
  sheetInhalt(lektionInhalt(k, id));
  kuListenAuffrischen();
  const knopf = aktuellesSheet() && aktuellesSheet().querySelector(".ku-haken");
  if (knopf && !REDUCED()) { knopf.classList.add("ku-glanz"); setTimeout(() => knopf.classList.remove("ku-glanz"), 1200); }
  const satz = KU_HUHN[hash32(S.seed + schl) % KU_HUHN.length];
  const alle = kuZahl(k) === kuKurs(k).lektionen.length;
  toast(`${alle ? `${kuKurs(k).titel}: alles geschafft!` : "Geschafft!"}${erstes ? ` +${KU_TALER} Taler` : ""}\nHühnchen: „${satz}“`, { erfolg: true });
}
function kuWeg(k, id) {
  const K = kurseS(); if (!kuFertig(k, id)) return;
  if (kuLektion(k, id) === KU_SICHER) Object.keys(KURSE).forEach(x => { delete K[x][id]; }); else delete K[k][id];
  speichern(); haptik("auswahl"); // Taler-Vermerk bleibt: ein zweiter Haken bringt keine neuen Taler
  sheetInhalt(lektionInhalt(k, id)); kuListenAuffrischen();
}

/* ---------- Aktionen (in main.js aktion() eingehängt, wie rueckblick.js) ---------- */
function kurseAktion(a, d, el) {
  switch (a) {
    case "kurse-auf": kurseSheet(); return true;
    case "kurs-auf": kursSheet(d.k); return true;
    case "kurs-lektion": lektionSheet(d.k, d.l); return true;
    case "kurs-kopie": { const L = kuLektion(d.k, d.l); if (!L) return true; const t = d.i != null && L.mehr ? L.mehr[Number(d.i)] : kuWert(L.satz); if (t) kopieren(t, `Kopiert.\nIn der App lange ins Schreibfeld tippen und „Einfügen“ wählen.`); return true; }
    case "kurs-haken": kuHaken(d.k, d.l, el); return true;
    case "kurs-weg": kuWeg(d.k, d.l); return true;
    case "kurse-zurueck": { while (SHEETS.length && aktuellesSheet() && ["lektion", "kurs"].includes(aktuellesSheet().dataset.id)) sheetZu(); if (!SHEETS.some(s => s.id === "kurse")) kurseSheet(); return true; }
  }
  return false;
}
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    try { if (kurseAktion(a, d || {}, el)) return; } catch (e) { console.warn(e); return; }
    return alt(a, d, el, ev);
  };
})();
/* Stöberkiste, Thema „Handy“: die Kurse als erste Zeile */
(function () {
  if (typeof ideenThemaSheet !== "function") return;
  const alt = ideenThemaSheet;
  ideenThemaSheet = function (kat) {
    const r = alt(kat);
    try {
      if (themaVon(kat) === "Handy") {
        const l = document.querySelector('#ebene .sheet[data-id="thema"]:not(.zu) .liste');
        if (l && !l.querySelector('[data-act="kurse-auf"]')) { l.insertAdjacentHTML("afterbegin", zeileBtn("handy", "Kurse: ChatGPT & Claude", "Schritt für Schritt zum Mitmachen", `data-act="kurse-auf"`, "k-geist")); armHaptics(); }
      }
    } catch (e) { }
    return r;
  };
})();
