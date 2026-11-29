/* ============================================================
   Zauber (Dezember 2026): Texte für Tauschkette, Waldkauz und Hühnchens leise Meta-Sätze (Logik: zauber.js)
   und die Korrektur „Rita war keine Tanzlehrerin“ (Max, 29.11.) – diese Datei ist für die genannten Schlüssel die LETZTE Text-Schicht.
   Alles eigen: keine Figuren, Namen, Bilder oder Texte aus anderen Spielen.
   ============================================================ */

/* ---------- Waldkauz: Max prüft jeden Satz selbst (Liste auch in review/qa/kauz-sprueche.md).
   Reihenfolge = Nummer, wortgetreu aus review/stil/kauz-final.txt (Max, 29.11.). Ersetzen oder anhängen ist gefahrlos: gespeichert wird nur der Text.
   Ein Eintrag darf auch { text, monate: [..] } sein – dann nur in diesen Monaten (Nr. 9: November bis Februar). ---------- */
const KAUZ_SAETZE = [
  "Huhu. Wer langsam geht, kann mehr sehen vom Wald.",
  "Huhu. Der Mond ist heute früh aufgegangen. Hast du damit was zu tun?",
  "Huhu. Im Dunkeln hört man die Bäume flüstern.",
  "Huhu. Ich habe dich neulich vorbeilaufen gesehen. Deine gute Laune steckt an.",
  "Huhu. Der Weg zurück ist nie ganz derselbe wie der Weg hin.",
  "Huhu. Ein Tag mit einer guten Tasse Tee ist ein guter Tag.",
  "Huhu. Manche Fragen werden über Nacht von allein kleiner.",
  "Huhu. Ich wache auf, wenn du schläfst. Wir wechseln uns also ab.",
  { text: "Huhu. Unter dem Laub packt der Winter schon seine Sachen.", monate: [11, 12, 1, 2] },
  "Huhu. Wer gut zuhört, entdeckt das Rätsel.",
  "Huhu. Sterne sind Nachbarn, die spät Licht anhaben.",
  "Huhu. Ich kenne jeden Baum hier beim Namen. Und du kennst vielleicht fast jeden im Haus.",
  "Huhu. Was du heute nicht schaffst, wartet auch morgen noch auf dich. Genau wie ich.",
  "Huhu. Nachts ist der Forst ein bisschen größer als am Tag.",
  "Huhu. Ich komme wieder. Ganz bald schon."
];

/* ---------- Hühnchen merkt ganz leise, dass es in einer App wohnt (höchstens alle 10 Tage einer) ---------- */
const META_SAETZE = [
  "Manchmal frag ich mich, wer mich eigentlich gemalt hat. Weißt du’s?",
  "Wenn du zumachst, wird’s hier ganz still. Und wenn du aufmachst, bin ich schon da.",
  "Über Nacht war plötzlich ein Friseur um die Ecke. Hast du gesehen, wer den gebaut hat?",
  "Manchmal tippt mich ein Finger an. Warst du das?",
  "Ich wohne in einem kleinen hellen Fenster. Und du guckst rein.",
  "Ich glaub, ich bin aus lauter winzigen Pünktchen. Fühlt sich aber an wie Federn.",
  "Wo ich bin, wenn du nicht guckst? Verrat ich nicht."
];

/* ---------- Die Tauschkette: was Rita gerade in der Tasche hat ---------- */
const TAUSCH_DINGE = {
  faeustling: { name: "Roter Fäustling", text: "Rot, gestrickt, nur einer. Hühnchen hat ihn im Laub gefunden." },
  gelee: { name: "Glas Quittengelee", text: "Von Greta, selbst gekocht. Mit kariertem Stoff überm Deckel." },
  band: { name: "Geschenkband, gold", text: "Von Christiane. Eine ganze Rolle, reicht für zwanzig Päckchen." },
  samen: { name: "Ringelblumen-Samen", text: "Von Pauli. Ein Tütchen für den Balkonkasten im Frühjahr." },
  oeffner: { name: "Flaschenöffner mit Elch", text: "Von Sebastian. Der Elch guckt sehr freundlich." },
  wolle: { name: "Knäuel rote Wolle", text: "Von Karin aus Schweden, von ihrer Nachbarin handgefärbt." },
  muetze: { name: "Rote Strickmütze für Hühnchen", text: "Von Greta gestrickt, aus Karins Wolle. Mit Bommel. Liegt im Kleiderschrank." }
};
/* Stationen in fester Reihenfolge. wer: Figur (zauber.js ZB_FIGUR), will: was Rita hergibt, gibt: was sie bekommt.
   knopf: Ritas Antwort (ein Knopf), danach: was die Figur dann noch sagt. Die letzte Station verschenkt die Mütze. */
const TAUSCH_STATIONEN = [
  { id: "t1", wer: "huhn", gibt: "faeustling", knopf: "Einstecken",
    sagt: "Ich hab im Laub einen Fäustling gefunden. Rot, gestrickt, nur einer. Wem der wohl gehört?",
    danach: "Ich halt die Augen offen." },
  { id: "t2", wer: "greta", will: "faeustling", gibt: "gelee", knopf: "Gern, hier ist er",
    sagt: "Mein Fäustling! Den such ich seit Wochen. Hier, nimm dafür dieses Glas Quittengelee, ich hab zu viel.",
    danach: "Jetzt hab ich wieder zwei warme Hände." },
  { id: "t3", wer: "jane", will: "gelee", gibt: "band", knopf: "Tauschen",
    sagt: "Quittengelee! Genau das fehlt mir für die Soße am Sonntag. Magst du dafür goldenes Geschenkband? Ich hab drei Rollen.",
    danach: "Micha darf erst probieren, wenn sie fertig ist." },
  { id: "t4", wer: "pauli", will: "band", gibt: "samen", knopf: "Tauschen",
    sagt: "Goldenes Band? Das brauch ich fürs Wichteln. Willst du dafür Ringelblumen-Samen? Ich hab sie doppelt.",
    danach: "Meine Päckchen werden glänzen." },
  { id: "t5", wer: "sebastian", will: "samen", gibt: "oeffner", knopf: "Tauschen",
    sagt: "Ringelblumen? Hinten am Lager ist noch ein Streifen Erde frei. Ich hätte dafür einen Flaschenöffner mit Elch. Passt der zu dir?",
    danach: "Im Sommer blüht es dann orange zwischen den Kisten." },
  { id: "t6", wer: "karin", will: "oeffner", gibt: "wolle", knopf: "Tauschen",
    sagt: "Hej Rita! Ein Elch zum Flaschenöffnen? Den will ich haben. Ich schick dir dafür rote Wolle, meine Nachbarin färbt sie selbst.",
    danach: "Tack! Der Elch kriegt einen Platz am Küchenfenster." },
  { id: "t7", wer: "greta", will: "wolle", gibt: "muetze", knopf: "Danke, Greta!", ende: true,
    sagt: "Hühnchen sagt, du hast rote Wolle. Die passt genau zu meinem Fäustling! Ich hab daraus was gestrickt. Für Hühnchen, mit Bommel.",
    danach: "Sie liegt im Kleiderschrank. Hühnchen hat schon dreimal reingeguckt." }
];
/* Der Max-Zettel danach (kommt als Kurze Post, frühestens am nächsten Tag) */
const TAUSCH_ZETTEL = "Hühnchen hat mir alles erzählt: vom Fäustling im Laub bis zur Mütze. Sechsmal getauscht. Wer hätte gedacht, wo so ein Fäustling überall hinkommt?";

D.zauber = { kauz: KAUZ_SAETZE, meta: META_SAETZE, dinge: TAUSCH_DINGE, stationen: TAUSCH_STATIONEN, zettel: TAUSCH_ZETTEL };

/* ============================================================
   Korrektur Max 29.11.: Rita war KEINE Tanzlehrerin. Sie hat früher mal Foxtrott gelernt und es Nachbarn gezeigt;
   Tanzen ist ein gelegentliches Hobby, kein Beruf und keine Expertise. IDs bleiben (Einträge „tanzstunde“ zählen weiter).
   ============================================================ */
(function () {
  const t = (D.taetigkeiten || []).find(x => x.id === "tanzstunde");
  if (t) Object.assign(t, { name: "Zusammen getanzt", kurz: "Getanzt", info: ["Zusammen getanzt – zu zweit macht Musik doppelt Spaß.", "Foxtrott verlernt man nicht. Die Füße wissen das noch."] });
  const tp = (D.taetigkeiten || []).find(x => x.id === "tanzplanen");
  if (tp) tp.name = "Musik zum Tanzen ausgesucht";
  if (D.orte && D.orte.tanz) D.orte.tanz.text = "Musik und Tanz finden drinnen statt. Man sieht es trotzdem: Mit der Zeit hängt eine Lichterkette an deinem Balkon.";
  const takt = (D.laden || []).find(x => x.id === "takt");
  if (takt) takt.text = "Klickt den Takt zum Tanzen und Mitzählen: Langsamer und Wiener Walzer, Foxtrott, Discofox, Cha-Cha-Cha, Rumba. Das Tempo bestimmst du.";
  (D.tanzkarten || []).forEach(k => { if (k && /Tanzschüler/.test(k.tipp || "")) k.tipp = "Mal was anderes als Walzer."; });
  (D.huehnchenSaetze || []).forEach(s => { if (s && s.text === "Wenn du Tanzstunde gibst, zähl ich mit: eins, zwei, drei, eins, zwei, drei.") s.text = "Wenn du tanzt, zähl ich mit: eins, zwei, drei, eins, zwei, drei."; });
  if (Array.isArray(D.maxSaetze)) D.maxSaetze = D.maxSaetze.map(s => s === "Wie macht sich dein Tanzschüler? Erzähl mal, wenn wir telefonieren." ? "Kannst du eigentlich noch Foxtrott? Erzähl mal, wenn wir telefonieren." : s);
  if (D.eier && D.eier["huhn-tanz-10"]) D.eier["huhn-tanz-10"].text = "Zehnmal getanzt. Ich frag mich langsam, ob ich inzwischen mal führen darf.";
  (D.eier2 || []).forEach(e => {
    if (e && e.id === "e2-tanz-mitgezaehlt") e.text = "Ich hab vom Regal aus mitgezählt. Einmal war’s vier statt drei. Ich sag nichts.";
    if (e && e.id === "e2-tanzplanen-warteliste") e.text = "Du suchst Musik zum Tanzen aus? Ich trag mich hiermit offiziell auf die Warteliste ein.";
  });
  (D.stattDaddeln || []).forEach(x => { if (x && x.id === "SD723") x.text = "Du könntest Hühnchen einen Tanz auf den Leib schreiben: acht Takte, mit Schrittnamen wie „Körnerpick“ und „Flügelschwung“. Die Schritte auf einen Zettel schreiben und dann selbst einmal durchtanzen."; });
  const W = (D.wissen || []).find(x => x.id === "W16");
  if (W && /Tanzlehrerin/.test(W.text)) W.text = "Ein WHO-Bericht hat über 900 Studien zu Kunst und Gesundheit gesichtet. Tanzen vereint drei gute Zutaten: Bewegung, Musik und andere Menschen. Ein paar Schritte im Wohnzimmer zählen auch – zu zweit noch mehr.";
  const W21 = (D.wissen || []).find(x => x.id === "W21");
  if (W21) W21.text = W21.text.replace("eine Tanzstunde", "ein Tanz zu zweit");
  // Gespräche (data-anrufe.js ist gesperrt – deshalb hier, als letzte Schicht über data-hp.js)
  const anruf = id => [D.anrufe, D.anrufe2].map(l => (l || []).find(a => a && a.id === id)).filter(Boolean);
  for (const a of anruf("huhn-13")) {
    a.thema = "Zuschauen beim Foxtrott";
    const k = a.knoten || {};
    if (k.start) k.start.sagt = "Du hast doch früher mal Foxtrott gelernt. Zeigst du mir einen Schritt? Ich guck auch nur zu.";
    if (k.k2) { k.k2.sagt = "Ich bin immer still. Ich hab noch nie jemanden beim Tanzen gestört."; if (k.k2.antworten && k.k2.antworten[0]) k.k2.antworten[0].text = "Du warst ja auch nie dabei."; }
    if (k.k4) { k.k4.sagt = "Und wenn du dich verzählst, sag ich nichts. Ich guck nur."; if (k.k4.antworten && k.k4.antworten[1]) k.k4.antworten[1].text = "Ich verzähl mich nie. Fast nie."; }
    if (k.k5) k.k5.sagt = "Takt kann ich. Ich steh einfach, und du drehst dich um mich rum.";
    if (k.k6 && k.k6.antworten && k.k6.antworten[1]) k.k6.antworten[1].text = "Dann streng ich mich an.";
    a.schluss = "Und eins, zwei, drei. Ich bin so weit, wenn du so weit bist.";
  }
  for (const a of anruf("max-13")) {
    a.thema = "Foxtrott von früher";
    a.knoten = {
      start: { sagt: "Sag mal, kannst du eigentlich noch Foxtrott?", antworten: [{ text: "Langsam, langsam, schnell, schnell.", weiter: "k2" }, { text: "Die Füße schon. Der Kopf überlegt noch.", weiter: "k3" }] },
      k2: { sagt: "Du kannst es ja noch! Bei mir klappt nur langsam, langsam. Schnell wird bei mir Stolpern.", antworten: [{ text: "Das kommt mit der Zeit.", weiter: "k4" }, { text: "Dann zähl laut mit.", weiter: "k4" }] },
      k3: { sagt: "Die Füße wissen mehr als der Kopf. Das hast du mir früher auch immer gesagt.", antworten: [{ text: "Und es stimmt immer noch.", weiter: "k4" }, { text: "Beim Radfahren auch.", weiter: "k4" }] },
      k4: { sagt: "Zeig’s mir mal, wenn ich wieder da bin. Hühnchen darf zugucken. Dann sieht es, dass es schlimmer geht.", antworten: [{ text: "Das wär tatsächlich lustig.", weiter: "k6" }, { text: "Hühnchen lacht dich aus.", weiter: "k6" }] },
      k6: { sagt: "Ich üb vorher heimlich in der Küche. Und ich bring Kuchen mit, dann ist Hühnchen abgelenkt.", antworten: [{ text: "Kuchen geht immer.", weiter: null }, { text: "Erst tanzen, dann Kuchen.", weiter: null }] }
    };
  }
  for (const a of anruf("jane-11")) {
    a.thema = "Christiane will Foxtrott lernen";
    if (a.knoten && a.knoten.start) a.knoten.start.sagt = "Du hast doch mal Foxtrott gelernt. Zeigst du mir das? Ich warn dich aber, ich trete.";
  }
})();
