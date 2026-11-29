/* ============================================================
   Fitnessraum im Keller (Team A, 28.11.): Raum in der Illustration, Trainingsplan mit vormachender Figur,
   „Was noch fehlt“ (früher Kümmer-Liste), Flaschen hochtragen (in kleinen Portionen) und Sebastian (Getränkehändler).
   Reparatur 28.11.: Hühnchen im Raum, Raum dunkel gedämpft, nächster offener Punkt oben, Flaschen wippen im Toast,
   Erinnerungstage passend zum Plan (Start: Di, Fr), Übung mit „Heute gemacht“.
   Zustand (Default in frisch(), aufgeräumt in fitMigrieren()):
     S.fitness = { plan: "" | "start" | "aufbau" | "weiter", zeit: "" | "vormittag" | "nachmittag" | "abend",
                   k: { kümmerId: "JJJJ-MM-TT" }, gesehen: "JJJJ-MM-TT" (Keller zum ersten Mal offen), gw: Gewohnheits-id,
                   nfd: { zuletzt: "JJJJ-MM-TT", weg: "JJJJ-MM-TT" }, lohn: "JJJJ-MM-TT" (Kümmer-Liste komplett, einmal Taler) }
   Tätigkeiten: „krafttraining“ (Minuten, wie Gymnastik) und „flaschen“ (fest, nur der erste Eintrag am Tag zählt).
   Übungsauswahl: bauchschonend, ohne Pressen und ohne Bauchanspannen, nichts über 5 kg (Flaschen 0,5–1,5 l), nichts am Boden.
   Animation: Figur macht die Übung EINMAL vor und steht dann still (Tipp = nochmal). Bei REDUCED Anfang und Ende nebeneinander.
   Geladen VOR main.js (start() läuft dort am Ende): Wrapper um aktion, ortSheet, nachEintrag … greifen ab dem ersten Tipp.
   ============================================================ */
var FIT_TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
var FIT_PLAN_IDS = ["start", "aufbau", "weiter"];
var FIT_ZEITEN = { vormittag: { name: "Vormittag", uhr: "10:30", unter: "nach dem Frühstück, frisch gemacht" }, nachmittag: { name: "Später Nachmittag", uhr: "16:30", unter: "wenn der Tag geschafft ist" }, abend: { name: "Früher Abend", uhr: "18:00", unter: "vor dem Abendbrot" } };
var FIT_NACH = "";   // Tätigkeit des Eintrags, der gerade gemeldet wird (für Hühnchens Satz)
var FIT_ANIM = 0;    // laufende Vormach-Animation (rAF)
var FIT_INFO = "";   // zuletzt angetipptes Gerät im Raum

/* ---------- Symbole ---------- */
if (typeof IC === "object") {
  IC.hantel = "M1.5 10.2h1.8V8.1h3.2v7.8H3.3v-2.1H1.5zM22.5 10.2h-1.8V8.1h-3.2v7.8h3.2v-2.1h1.8zM7.6 10.9h8.8v2.2H7.6z";
  IC.flasche = "M10 1.8h4v2.6l1.7 2.9v13.6c0 .8-.6 1.3-1.3 1.3H9.6c-.7 0-1.3-.5-1.3-1.3V7.3L10 4.4zM9.6 11v5.4h4.8V11z";
}

/* ---------- Tätigkeiten ---------- */
(function () {
  if (typeof D === "undefined" || !Array.isArray(D.taetigkeiten)) return;
  if (!D.taetigkeiten.some(t => t.id === "krafttraining"))
    D.taetigkeiten.push({ id: "krafttraining", name: "Krafttraining im Keller", kurz: "Krafttraining", art: "min", std: 20, feld: "bewegung", bild: "weg", tf: "AB", icon: "hantel",
      info: ["Kraft getankt. Die nächste Treppe merkt das.", "Unten trainiert, oben gefreut.", "Kraft kommt vom Machen – und du hast gemacht."] });
  if (!D.taetigkeiten.some(t => t.id === "flaschen"))
    D.taetigkeiten.push({ id: "flaschen", name: "Flaschen hochgetragen – in kleinen Portionen", kurz: "Flaschen hochgetragen", art: "fest", w: 6, feld: "bewegung", bild: "kiste", tf: "ABC", icon: "flasche",
      info: ["Drei links, drei rechts – und schon sind sie oben.", "Lieber zweimal gehen als einmal schwer. Und schon sind sie oben.", "Gleich verteilt, Schritt für Schritt nach oben. Gut gemacht."] });
  const g = (D.gruppen || []).find(x => x && x.name === "Bewegung");
  if (g && Array.isArray(g.ids)) for (const id of ["krafttraining", "flaschen"]) if (!g.ids.includes(id)) g.ids.push(id);
  if (D.huehnchenReaktionen) D.huehnchenReaktionen.kiste = ["Flaschen oben, kein Ächzer. Ich hab zugeguckt.", "Lieber zweimal gehen als einmal schwer. Ich zähl die Stufen mit.",
    "Oben angekommen! Ich hätte nur den Deckel geschafft.", "Sebastian bringt, du trägst hoch. Teamarbeit!", "Drei links, drei rechts. Wie eine Waage, nur hübscher."];
  if (D.orte && !D.orte.keller) D.orte.keller = { name: "Der Fitnessraum", text: "Unten im Keller: Ergometer, Bank, Stepper und Sebastians Kisten. Durch die Tür sieht man den Tischtennisraum." };
})();
(function () { try { if (D.versteckt instanceof Set) { D.versteckt.add("SD298"); D.versteckt.add("SD292"); } else if (Array.isArray(D.versteckt)) D.versteckt.push("SD298", "SD292"); else D.versteckt = new Set(["SD298", "SD292"]); } catch (e) { } })();
/* Lücken-Team B3: bauchschonend auch bei den Körper-Ideen außerhalb des Kellers (ein Halbsatz, kein Warnton) */
(function () {
  const satz = { SD207: "Ruhig statt Rekordtempo: ausatmen beim Hochkommen, der Bauch bleibt locker.", SD208: "Ausatmen beim Anstrengen, der Bauch bleibt locker.", SD210: "Ausatmen beim Ziehen, der Bauch bleibt locker." };
  try { for (const x of (D.stattDaddeln || [])) if (x && satz[x.id] && !/Bauch bleibt locker/.test(x.text || "")) x.text = `${x.text} ${satz[x.id]}`; } catch (e) { }
})();
var FIT_HUHN_KRAFT = ["Kraft getankt! Ich hab im Keller nur zugeguckt. Mit Respekt.", "Unten geschwitzt, oben gefreut. So mag ich das.",
  "Stark! Ich bin richtig stolz auf dich.", "Bis zum nächsten Training. Ich freu mich schon."];

/* ---------- Die Übungen ----------
   Jede Übung: Name, Anleitung (2–3 Sätze), Dosis je Stufe, worauf achten, Gerät im Raum und die Figur (Keyframes).
   Figur: Sicht „seite“ (schaut nach rechts) oder „vorn“; Keyframes sind Zahlen, pose(q) macht daraus Hüfte, Oberkörper,
   Arme und Beine (Winkel in Grad: 0 = nach unten, 90 = nach rechts; oder Ziel {z,k} per Zwei-Glied-Kinematik). */
var FIT_SITZ = { hx: 50, hy: 82 }; // Sitzen auf dem Stuhl (Seitenansicht)
var FIT_UEB = {
  ergo: { name: "Ergometer locker", teil: "auf", geraet: "ergo",
    text: "Aufsteigen, wenn das Rad steht: mit Halt auf den Sattel, dann die Füße auf die Pedale. Kleinster Widerstand, ruhig treten, aufrecht sitzen. So locker, dass du nebenbei noch erzählen könntest.",
    dosis: { start: "5 Minuten", aufbau: "6 Minuten", weiter: "7 Minuten" },
    achte: "Wird’s schwer, Widerstand runter – kein Bergauf-Gefühl. Ab- und aufsteigen immer mit Halt.",
    sicht: "seite", dauer: 2600, kf: [{ p: 0 }, { p: 360 }], gipfel: 1, zwei: [{ p: 0 }, { p: 180 }],
    pose: q => { const ped = a => [61 + 7 * Math.sin(a * Math.PI / 180), 91 - 7 * Math.cos(a * Math.PI / 180)];
      return { h: [47, 70], t: 14, a: [{ z: [74.4, 54.6], k: 1 }, { z: [75.6, 54.8], k: 1 }], b: [{ z: ped(q.p + 180), k: -1 }, { z: ped(q.p), k: -1 }] }; },
    props: "ergo" },
  marsch: { name: "Marschieren im Sitzen", teil: "auf", geraet: "",
    text: "Vorn auf den Stuhl setzen, Rücken gerade. Abwechselnd die Knie ein kleines Stück anheben, die Arme schwingen locker mit. Ein gemütlicher Marsch, nur im Sitzen.",
    dosis: { start: "", aufbau: "1 Minute", weiter: "1 Minute" },
    achte: "Knie nur so hoch, wie es leicht geht – der Bauch bleibt dabei locker.",
    sicht: "seite", dauer: 2400, kf: [{ l: 0, r: 0 }, { l: 1, r: 0 }, { l: 0, r: 0 }, { l: 0, r: 1 }, { l: 0, r: 0 }], gipfel: 1,
    pose: q => ({ h: [FIT_SITZ.hx, FIT_SITZ.hy], t: 4, a: [[8 - 26 * q.l + 26 * q.r, 70], [8 + 26 * q.l - 26 * q.r, 70]], b: [{ z: [70 - q.r * 2, 101 - q.r * 9], k: -1 }, { z: [72 - q.l * 2, 101 - q.l * 9], k: -1 }] }),
    props: "stuhl" },
  aufstehen: { name: "Aufstehen vom Stuhl", teil: "kraft", geraet: "",
    text: "Vorn auf die Sitzfläche rutschen, Füße hüftbreit. Mit der Nase über die Zehen nach vorn neigen und aus den Beinen aufstehen – dabei ausatmen. Langsam wieder hinsetzen.",
    dosis: { start: "5×", aufbau: "2 × 6", weiter: "2 × 8" },
    achte: "Ausatmen beim Hochkommen, nie die Luft anhalten. Die Hände dürfen auf den Oberschenkeln mithelfen. Ein fester Stuhl ohne Rollen.",
    sicht: "seite", dauer: 3000, kf: [{ x: 50, y: 82, t: 8, o: 25, u: 70 }, { x: 56, y: 80, t: 38, o: 40, u: 62 }, { x: 64, y: 64, t: 2, o: 4, u: 8 }, { x: 64, y: 64, t: 2, o: 4, u: 8 }, { x: 56, y: 80, t: 38, o: 40, u: 62 }, { x: 50, y: 82, t: 8, o: 25, u: 70 }], gipfel: 2,
    pose: q => ({ h: [q.x, q.y], t: q.t, a: [[q.o, q.u], [q.o, q.u]], b: [{ z: [70, 101], k: -1 }, { z: [72, 101], k: -1 }] }),
    props: "stuhl" },
  wand: { name: "Wandliegestütz", teil: "kraft", geraet: "",
    text: "Eine Armlänge vor der Wand stehen, fast aufrecht. Hände in Brusthöhe flach an die Wand. Arme beugen, bis die Nase fast an der Wand ist, dann ausatmend zurückdrücken. Der Körper bleibt einfach gerade – kein Hohlkreuz.",
    dosis: { start: "8×", aufbau: "2 × 8", weiter: "2 × 10" },
    achte: "Je näher du an der Wand stehst, desto leichter. Ausatmen beim Wegdrücken, den Bauch nicht festmachen.",
    sicht: "seite", dauer: 2600, kf: [{ x: 58.4, y: 64.9, t: 8 }, { x: 62.2, y: 65.7, t: 15 }, { x: 58.4, y: 64.9, t: 8 }], gipfel: 1, pfeil: "rumpf", // Start eine Armlänge vor der Wand; Körper bleibt eine Linie (Bein- und Rumpfwinkel gleich), höchstens 15° Neigung
    pose: q => ({ h: [q.x, q.y], t: q.t, a: [{ z: [85.4, 46.2], k: -1 }, { z: [85.4, 47.6], k: -1 }], b: [{ z: [52.4, 102.4], k: -1 }, { z: [54, 102.4], k: -1 }] }),
    props: "wand" },
  bizeps: { name: "Bizeps mit Flaschen", teil: "kraft", geraet: "hanteln",
    text: "Aufrecht sitzen, in jeder Hand eine Wasserflasche, die Arme hängen. Die Unterarme langsam bis zur Schulter hochbeugen und dabei ausatmen, dann langsam wieder senken. Die Ellbogen bleiben dicht am Körper.",
    dosis: { start: "8× mit 0,5-l-Flaschen", aufbau: "2 × 8 (0,5 bis 1 l)", weiter: "2 × 10 (1 bis 1,5 l)" },
    achte: "Langsam statt Schwung. Mehr als 1,5 Liter pro Hand braucht es nicht.",
    sicht: "seite", dauer: 2600, kf: [{ u: 8 }, { u: 150 }, { u: 150 }, { u: 8 }], gipfel: 1, flasche: true,
    pose: q => ({ h: [FIT_SITZ.hx, FIT_SITZ.hy], t: 2, a: [[4, q.u], [6, q.u]], b: [{ z: [70, 101], k: -1 }, { z: [72, 101], k: -1 }] }),
    props: "stuhl" },
  schulter: { name: "Seitheben im Sitzen", teil: "kraft", geraet: "hanteln",
    text: "Aufrecht sitzen, Flaschen in den Händen, die Arme hängen. Die Arme seitlich anheben bis Schulterhöhe – nicht höher – und dabei ausatmen. Langsam wieder sinken lassen.",
    dosis: { start: "", aufbau: "2 × 6 (0,5 l)", weiter: "2 × 8 (0,5 bis 1 l)" },
    achte: "Schultern weg von den Ohren, Ellbogen ganz leicht gebeugt.",
    sicht: "vorn", dauer: 2600, kf: [{ o: 8 }, { o: 84 }, { o: 84 }, { o: 8 }], gipfel: 1, flasche: true,
    pose: q => ({ h: [60, 77], t: 0, a: [[-q.o, -q.o + 12], [q.o, q.o - 12]], b: [{ w: [-4, 0], l: [6, 19] }, { w: [4, 0], l: [6, 19] }] }),
    props: "stuhlVorn" },
  schulterblaetter: { name: "Schulterblätter zusammen", teil: "kraft", geraet: "",
    text: "Aufrecht sitzen, die Arme angewinkelt vor dem Körper. Die Ellbogen langsam nach hinten ziehen, als wolltest du zwischen den Schulterblättern einen Stift festhalten, und ausatmen. Wieder lösen.",
    dosis: { start: "", aufbau: "8×", weiter: "2 × 10" },
    achte: "Ohne Gewicht – gut für die Haltung. Der Kopf bleibt lang, das Kinn locker.",
    sicht: "seite", dauer: 2600, kf: [{ o: 40, u: 112 }, { o: -28, u: 80 }, { o: -28, u: 80 }, { o: 40, u: 112 }], gipfel: 1,
    pose: q => ({ h: [FIT_SITZ.hx, FIT_SITZ.hy], t: 2, a: [[q.o - 4, q.u], [q.o, q.u]], b: [{ z: [70, 101], k: -1 }, { z: [72, 101], k: -1 }] }),
    props: "stuhl" },
  beinstrecken: { name: "Bein strecken im Sitzen", teil: "kraft", geraet: "bank",
    text: "Aufrecht sitzen, die Hände seitlich am Stuhl. Ein Bein langsam nach vorn strecken, bis es fast gerade ist, die Fußspitze zu dir, und ausatmen. Langsam absetzen, dann das andere Bein.",
    dosis: { start: "", aufbau: "", weiter: "2 × 8 je Bein" },
    achte: "Später geht das auch am Beinstrecker der Bank – aber nur ganz leicht gestellt, wenn sie umgebaut ist.",
    sicht: "seite", dauer: 2600, kf: [{ u: 0 }, { u: 80 }, { u: 80 }, { u: 0 }], gipfel: 1,
    pose: q => ({ h: [FIT_SITZ.hx, FIT_SITZ.hy], t: 2, a: [[-8, 6], [-6, 8]], b: [{ z: [70, 101], k: -1 }, { w: [88, q.u] }], fuss: [0, -q.u * .25] }),
    props: "stuhl" },
  ferse: { name: "Fersenheben am Stuhl", teil: "kraft", geraet: "",
    text: "Hinter einen Stuhl stellen und die Lehne halten. Langsam auf die Zehenspitzen hoch, kurz oben bleiben, langsam wieder runter.",
    dosis: { start: "10×", aufbau: "2 × 10", weiter: "2 × 12" },
    achte: "Immer mit Halt. Gut für Waden und Gleichgewicht – und fürs Tanzen.",
    sicht: "seite", dauer: 2400, kf: [{ f: 0 }, { f: 22 }, { f: 22 }, { f: 0 }], gipfel: 1, pfeil: "bein",
    // Fußballen bleiben am Boden (Drehpunkt), nur die Fersen heben sich; der Körper steigt genau um diese Höhe. Beide Hände liegen oben auf der Lehne.
    pose: q => { const r = q.f * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), an = bx => [bx - (5.5 * c - 4.5 * s), 107 - (5.5 * s + 4.5 * c)], A = an(68.5), B = an(66.7);
      return { h: [64 + (A[0] - 63), 65 - (102.5 - A[1])], t: 4, a: [{ z: [81.4, 56.2], k: 1 }, { z: [82.6, 56.4], k: 1 }], b: [{ z: B, k: -1 }, { z: A, k: -1 }], fuss: [q.f, q.f] }; },
    props: "lehne" },
  seitbein: { name: "Seitliches Beinheben mit Halt", teil: "kraft", geraet: "trampolin",
    text: "Seitlich an die Stuhllehne stellen und festhalten. Das äußere Bein gestreckt ein Stück zur Seite heben, der Oberkörper bleibt aufrecht, dann langsam zurück. Danach die andere Seite.",
    dosis: { start: "6× je Seite", aufbau: "2 × 6 je Seite", weiter: "2 × 8 je Seite" },
    achte: "Nur so weit, wie die Hüfte gerade bleibt – eine kleine Bewegung reicht völlig.",
    sicht: "vorn", dauer: 2600, kf: [{ o: 2 }, { o: 26 }, { o: 26 }, { o: 2 }], gipfel: 1,
    pose: q => ({ h: [62, 64], t: -q.o * .06, a: [{ z: [44.5, 59.2], k: 1 }, [10, 6]], b: [{ w: [-1, -1] }, { w: [q.o, q.o] }] }),
    props: "lehneVorn" },
  stepper: { name: "Stepper, ganz niedrig", teil: "kraft", geraet: "stepper",
    text: "Den Stepper direkt an die Wand oder ans Geländer stellen, so dass du einen festen Griff hast. Mit Halt aufsteigen und kleine, ruhige Schritte machen. Mit Halt wieder absteigen.",
    dosis: { start: "", aufbau: "", weiter: "2 bis 3 Minuten" },
    achte: "Nur mit festem Halt – Wand, Geländer oder Griff, kein Stuhl. Und nur so tief, wie es angenehm ist. Wackelt es, nimm lieber das Ergometer.",
    sicht: "seite", dauer: 2400, kf: [{ d: 0 }, { d: 3 }, { d: -3 }, { d: 3 }, { d: 0 }], gipfel: 1,
    // Beide Füße stehen auf den Trittflächen (die kippen um 1,6° je Schritt), beide Hände am Wandgriff
    pose: q => { const w = 1.6 * q.d, sw = Math.sin(w * Math.PI / 180);
      return { h: [66.5, 56 + Math.abs(q.d) * .25], t: 3, a: [{ z: [83.6, 47.6], k: 1 }, { z: [84.6, 48], k: 1 }], b: [{ z: [63.5, 92.6 - (63.5 - 52) * sw], k: -1 }, { z: [66.5, 91.4 + (66.5 - 52) * sw], k: -1 }], fuss: [-w, w] }; },
    props: "stepper" },
  ausklang: { name: "Ausklang im Sitzen", teil: "aus", geraet: "",
    text: "Gemütlich sitzen, die Hände auf den Oberschenkeln. Beim Einatmen die Arme locker öffnen, beim Ausatmen wieder sinken lassen. Dazu ein paar Mal die Schultern kreisen und die Waden lockern.",
    dosis: { start: "2 bis 3 Minuten", aufbau: "2 bis 3 Minuten", weiter: "2 bis 3 Minuten" },
    achte: "Ruhig weiteratmen. Danach ein Schluck aus der Wasserflasche.",
    sicht: "vorn", dauer: 3200, kf: [{ o: 14, u: 52 }, { o: 40, u: 46 }, { o: 14, u: 52 }], gipfel: 1,
    pose: q => ({ h: [60, 77], t: 0, a: [[-q.o, -q.u], [q.o, q.u]], b: [{ w: [-4, 0], l: [6, 19] }, { w: [4, 0], l: [6, 19] }] }),
    props: "stuhlVorn" }
};
var FIT_PLAENE = {
  start: { name: "Start", dauer: "ca. 15 Min.", unter: "Zum Reinkommen, zweimal die Woche (Di und Fr).", ids: ["ergo", "aufstehen", "wand", "bizeps", "ferse", "seitbein", "ausklang"] },
  aufbau: { name: "Aufbau", dauer: "ca. 20 Min.", unter: "Wenn Start nach zwei, drei Wochen leicht geht. Dreimal die Woche.", ids: ["ergo", "marsch", "aufstehen", "wand", "bizeps", "schulter", "schulterblaetter", "ferse", "seitbein", "ausklang"] },
  weiter: { name: "Weiter", dauer: "ca. 25 Min.", unter: "Wenn sich Aufbau richtig gut anfühlt. Dreimal die Woche.", ids: ["ergo", "marsch", "aufstehen", "wand", "bizeps", "schulter", "schulterblaetter", "beinstrecken", "ferse", "seitbein", "stepper", "ausklang"] }
};
var FIT_TEIL = { auf: "Aufwärmen", kraft: "Kraft", aus: "Ausklang" };
/* Erinnerungstage in Mein Tag passend zum Plan (0 = So, 1 = Mo …); ändern kann Rita sie frei unter Mein Tag › Ändern */
var FIT_PLAN_TAGE = { start: [2, 5], aufbau: [1, 3, 5], weiter: [1, 3, 5] };
var FIT_TAGNAMEN = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function fitTageText(t) { return (Array.isArray(t) ? t : []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(i => FIT_TAGNAMEN[i] || "").filter(Boolean).join(", "); }

/* ---------- Geräte im Raum (Treffer in Einheiten der Raumansicht 360 × 240) ---------- */
var FIT_GERAETE = [
  { id: "kisten", name: "Sebastians Kisten", r: [4, 92, 64, 62], ok: "", text: "Frisch gebracht: Wasser links, Saft rechts. Hochgetragen wird in kleinen Portionen – lieber zweimal gehen als einmal schwer.", knopf: { act: "fit-flaschen", text: "Flaschen hochgetragen" } },
  { id: "ergo", name: "Ergometer", r: [72, 116, 90, 90], ok: "gut", text: "Zum Aufwärmen: 5 bis 7 Minuten locker treten, kleiner Widerstand, aufrecht sitzen. Auf- und absteigen mit Halt.", ueb: "ergo" },
  { id: "bank", name: "Liegebank mit Gewichten", r: [162, 116, 78, 80], ok: "hilfe", text: "Die Bank gehört einem Bekannten aus dem Haus. Du nutzt sie im Sitzen: Flaschen-Übungen und Beine strecken. Drücken im Liegen lässt du weg, und die Scheiben lässt du dir auf ganz leicht umbauen.", ueb: "beinstrecken" },
  { id: "hanteln", name: "Kleine Hanteln", r: [240, 98, 44, 52], ok: "gut", text: "Bis 1,5 kg gehen sie wie die Flaschen. Alles, was schwerer ist, bleibt im Regal – die Wasserflasche wiegt genau, was draufsteht.", ueb: "bizeps" },
  { id: "rudern", name: "Rudergerät", r: [0, 196, 140, 44], ok: "nein", text: "Lieber nicht: Beim Ziehen und Vorbeugen arbeitet der Bauch kräftig mit – das belastet deinen Bauch rund ums Stoma. Für den Rücken gibt’s die Schulterblatt-Übung im Sitzen. Ruderst du richtig gern? Dann sprich es einmal mit deiner Stomatherapeutin durch – vielleicht geht’s ganz sanft.", ueb: "schulterblaetter" },
  { id: "stepper", name: "Stepper", r: [196, 186, 66, 46], ok: "halt", text: "Ganz niedrig und nur mit festem Halt an Wand oder Geländer: 2 bis 3 Minuten, kleine Schritte.", ueb: "stepper" },
  { id: "trampolin", name: "Trampolin", r: [282, 192, 76, 46], ok: "nein", text: "Lieber nicht: wackelig und hüpfig. Das Gleichgewicht übst du sicherer am Stuhl, mit dem seitlichen Beinheben.", ueb: "seitbein" },
  { id: "tuer", name: "Tür zum Tischtennisraum", r: [284, 34, 62, 112], ok: "", text: "Nebenan klackert’s: der Tischtennisraum. Für später vielleicht – ganz gemütlich, ohne Hechtsprünge." },
  { id: "stufe", name: "Die Stufe mit dem Band", r: [264, 146, 96, 26], ok: "", text: "5 Zentimeter, gelb-schwarz beklebt. Kurz hinschauen, Fuß heben, drüber – dann klappt’s.", kuemmer: "stufe" }
];
var FIT_OK = { gut: "Gut für dich", halt: "Nur mit Halt", hilfe: "Mit Hilfe", nein: "Lieber nicht" };

/* ---------- „Was noch fehlt“ (früher Kümmer-Liste; IDs und S.fitness.k bleiben) ---------- */
var FIT_KUEMMER = [
  { id: "plan", text: "Plan aussuchen", unter: "Start, Aufbau oder Weiter – fang ruhig klein an." },
  { id: "zeit", text: "Uhrzeit festlegen", unter: "Vormittag oder später am Tag – wie es dir passt." },
  { id: "nachbarin", text: "Die Nachbarin fragen", unter: "Ob man dir zeigt, wie die Bank auf leichte Gewichte umgebaut wird." },
  { id: "stufe", text: "Die Stufe im Blick", unter: "Vor dem Raum, 5 cm, mit gelb-schwarzem Band. Hinschauen, Fuß heben." },
  { id: "handtuch", text: "Handtuch und Wasserflasche runterbringen", unter: "Einmal unten deponieren, dann liegt’s immer bereit." },
  { id: "gewohnheit", text: "„Training im Keller“ in Mein Tag", unter: "Dann erinnert dich „Heute“ an deinen Trainingstagen." },
  { id: "erstes", text: "Das erste Training eintragen", unter: "Bringt Taler wie jede Bewegung." }
];
var FIT_KUEMMER_TALER = 2;

/* ---------- Zustand ---------- */
function fitS() {
  const o = v => v && typeof v === "object" && !Array.isArray(v);
  if (!o(S.fitness)) S.fitness = {};
  const F = S.fitness;
  if (typeof F.plan !== "string" || (F.plan && !FIT_PLAN_IDS.includes(F.plan))) F.plan = "";
  if (typeof F.zeit !== "string" || (F.zeit && !FIT_ZEITEN[F.zeit])) F.zeit = "";
  if (!o(F.k)) F.k = {};
  for (const id of Object.keys(F.k)) if (typeof F.k[id] !== "string" || !FIT_TAG_RE.test(F.k[id])) delete F.k[id];
  for (const k of ["gesehen", "gw", "lohn"]) if (typeof F[k] !== "string") F[k] = "";
  if (!o(F.nfd)) F.nfd = {};
  for (const k of ["zuletzt", "weg"]) if (typeof F.nfd[k] !== "string") F.nfd[k] = "";
  // „Meiner“ (Lücken-Team B2): selbst gewählte Übungen, erst angelegt, wenn Rita eine wählt; unbekannte IDs bleiben, werden nur nicht gezeigt
  if ("mein" in F) F.mein = Array.isArray(F.mein) ? [...new Set(F.mein.filter(u => typeof u === "string"))] : [];
  return F;
}
function fitMigrieren() { fitS(); fitAutoHaken(true); }
function fitHeuteTrainiert() { try { const h = heute(); return (S.eintraege || []).some(e => e && e.tag === h && e.t === "krafttraining"); } catch (e) { return false; } }
function fitFlaschenHeute() { const h = heute(); return (S.eintraege || []).some(e => e && e.tag === h && e.t === "flaschen"); }
function fitGewohnheit() { const F = fitS(); return (S.gewohnheiten || []).find(g => g && !g.aus && (g.id === F.gw || g.t === "krafttraining")) || null; }
function fitPlan() { const F = fitS(); return F.plan || "start"; }
function fitOffen() { const F = fitS(); return FIT_KUEMMER.filter(k => !F.k[k.id]); }
/* Was die App selbst sieht, hakt sie ab (Haken bleiben, auch wenn sich später etwas ändert) */
function fitAutoHaken(still) {
  const F = fitS(), h = heute(); let neu = false;
  const setz = id => { if (!F.k[id]) { F.k[id] = h; neu = true; } };
  if (F.plan) setz("plan");
  if (F.zeit) setz("zeit");
  if (fitGewohnheit()) setz("gewohnheit");
  if ((S.eintraege || []).some(e => e && e.t === "krafttraining")) setz("erstes");
  return neu && !still;
}
/* Ganze Liste erledigt: einmal ein paar Taler */
function fitLohnPruefen() {
  const F = fitS();
  if (F.lohn || fitOffen().length) return 0;
  F.lohn = heute(); S.taler += FIT_KUEMMER_TALER; return FIT_KUEMMER_TALER;
}

/* ============================================================
   Figur, die vormacht (SVG, Strichfigur im Porträt-Stil von Rita)
   ============================================================ */
var FIT_L = { T: 27, A1: 13.5, A2: 12.5, B1: 19, B2: 19 };
/* Sport-Outfit in Ritas Farben: Petrol-Shirt mit kurzen Ärmeln, dunkelblaue Leggings (wie ihr Porträt-Oberteil), helle Turnschuhe mit rotem Streifen.
   Haut wie im Porträt (ritaSVG). Zweitfarben (…2) für die hintere Körperseite in der Seitenansicht. */
var FIT_F = { haut: "#F0C9AA", haut2: "#DDA98A", hautL: "#F8DCC6", hals: "#EBBC9C", shirt: "#2F7A78", shirt2: "#24605F", shirtS: "#1E5352", shirtL: "#4E9A94", saum: "#8FC4BC",
  hose: "#33405E", hose2: "#27324C", hoseS: "#1F2840", hoseL: "#4E5D80", schuh: "#F7F1E6", schuh2: "#DCD3C3", sohle: "#9A8F7C", streif: "#C8463A", senkel: "#B3A68E", hilfe: "#D98A2B" };
function fitRad(g) { return g * Math.PI / 180; }
function fitRicht(g) { const r = fitRad(g); return [Math.sin(r), Math.cos(r)]; } // 0 = nach unten, 90 = nach rechts
function fitIK(s, z, a, b, k) {
  const dx = z[0] - s[0], dy = z[1] - s[1], d0 = Math.hypot(dx, dy) || .01, d = clamp(d0, Math.abs(a - b) + .05, a + b - .05);
  const ux = dx / d0, uy = dy / d0, cos = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), w = Math.acos(cos) * (k || 1);
  const jx = s[0] + a * (ux * Math.cos(w) - uy * Math.sin(w)), jy = s[1] + a * (ux * Math.sin(w) + uy * Math.cos(w));
  return [[jx, jy], [s[0] + ux * d, s[1] + uy * d]];
}
function fitGlied(s, spec, l1, l2) {
  if (Array.isArray(spec)) { const a = fitRicht(spec[0]), b = fitRicht(spec[1]); const j = [s[0] + a[0] * l1, s[1] + a[1] * l1]; return [j, [j[0] + b[0] * l2, j[1] + b[1] * l2]]; }
  if (spec.w) { const L = spec.l || [l1, l2]; return fitGlied(s, spec.w, L[0], L[1]); }
  return fitIK(s, spec.z, l1, l2, spec.k);
}
function fitGelenke(P, sicht) {
  const t = fitRad(P.t || 0), h = P.h, top = [h[0] + Math.sin(t) * FIT_L.T, h[1] - Math.cos(t) * FIT_L.T];
  const quer = sicht === "vorn" ? [Math.cos(t), Math.sin(t)] : [0, 0];
  const sch = [-1, 1].map(s => [top[0] + quer[0] * 8 * s, top[1] + quer[1] * 8 * s]), hue = [-1, 1].map(s => [h[0] + quer[0] * 4.6 * s, h[1] + quer[1] * 4.6 * s]);
  const kopf = [top[0] + Math.sin(t) * 10.4, top[1] - Math.cos(t) * 10.4];
  const arme = [0, 1].map(i => fitGlied(sch[i], P.a[i], FIT_L.A1, FIT_L.A2));
  const beine = [0, 1].map(i => fitGlied(hue[i], P.b[i], FIT_L.B1, FIT_L.B2));
  return { h, top, sch, hue, kopf, arme, beine, t: P.t || 0, fuss: P.fuss || [0, 0] };
}
var fitR = n => Math.round(n * 10) / 10;
function fitStrich(pts, farbe, breite) { return `<path d="M${pts.map(p => fitR(p[0]) + " " + fitR(p[1])).join(" L")}" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; }
/* Körper im Stil des Porträts (ritaSVG): flache Formen mit zweitem Ton (Schattenkante unten/hinten, Lichtkante oben/vorn),
   Stoffkanten, angedeutete Falten. Die Glieder sind sich verjüngende Kapseln zwischen denselben Gelenkpunkten wie bisher.
   fein = false: vereinfachte Fassung für die kleinen Listenbilder (keine Falten, Senkel, Finger). */
function fitP(p) { return fitR(p[0]) + " " + fitR(p[1]); }
function fitMisch(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
function fitNorm(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || .01; return { u: [dx / L, dy / L], n: [-dy / L, dx / L], L }; }
function fitKapsel(a, b, ra, rb, fill) {
  const { n } = fitNorm(a, b), q = (p, s, r) => fitP([p[0] + n[0] * s * r, p[1] + n[1] * s * r]);
  return `<path d="M${q(a, 1, ra)} L${q(b, 1, rb)} A${rb} ${rb} 0 0 0 ${q(b, -1, rb)} L${q(a, -1, ra)} A${ra} ${ra} 0 0 0 ${q(a, 1, ra)}Z" fill="${fill}"/>`;
}
function fitKante(a, b, ra, rb, s, farbe, breite, deck, von = .1, bis = .9) {
  const { n } = fitNorm(a, b), pt = t => { const m = fitMisch(a, b, t), r = ra + (rb - ra) * t - breite * .55; return [m[0] + n[0] * s * r, m[1] + n[1] * s * r]; };
  return `<path d="M${fitP(pt(von))} L${fitP(pt(bis))}" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round" opacity="${deck}"/>`;
}
// Glied mit Schatten (unten/hinten) und Licht (oben/vorn), Licht kommt wie im Porträt von links oben
function fitGliedForm(a, b, ra, rb, f, f2, fl, fein) {
  const { n } = fitNorm(a, b), s = (n[0] + n[1] * .7) >= 0 ? 1 : -1;
  return fitKapsel(a, b, ra, rb, f) + fitKante(a, b, ra, rb, s, f2, Math.min(ra, rb) * .55, .9) + (fein ? fitKante(a, b, ra, rb, -s, fl, .6, .7, .2, .7) : "");
}
function fitGlatt(pts, zu) {
  const n = pts.length, g = i => zu ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = "M" + fitP(pts[0]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${fitP([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${fitP([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${fitP(p2)}`;
  }
  return d + (zu ? "Z" : "");
}
/* Turnschuh: Seitenansicht im Fußsystem (Knöchel = 0 0, Sohle unten bei y 4.5, Ballen bei x 5.5); w > 0 = Fußspitze nach unten */
function fitSchuh(an, w, hinten, sicht, fein = true) {
  const F = FIT_F, f = hinten ? F.schuh2 : F.schuh;
  if (sicht === "vorn") return `<g transform="translate(${fitP(an)})"><ellipse cy="2.5" rx="3.9" ry="2.3" fill="${F.sohle}"/><path d="M-3.2 2.4 Q-3.2 -.4 0 -.6 Q3.2 -.4 3.2 2.4 Q0 3.6 -3.2 2.4Z" fill="${f}"/>${fein ? `<path d="M-1.2 .5 H1.2 M-1.3 1.4 H1.3" stroke="${F.senkel}" stroke-width=".5" stroke-linecap="round"/>` : ""}<path d="M-2.8 2.5 Q0 3.3 2.8 2.5" stroke="${F.streif}" stroke-width=".7" fill="none" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${fitP(an)}) rotate(${fitR(w || 0)})"><path d="M-2.6 3.3 H7.4 Q8.3 3.4 8 4.1 Q7.7 4.6 7 4.6 H-1.9 Q-2.7 4.6 -2.7 3.9Z" fill="${F.sohle}"/>`
    + `<path d="M-2.3 3.5 C-2.6 1.6 -2 -.3 -.6 -.5 L1.2 -.2 C2.6 .7 4.6 1.6 6.4 2.2 C7.8 2.6 7.9 3.5 7.2 3.6 L-2.3 3.6Z" fill="${f}"/>`
    + (fein ? `<path d="M-2.2 3.2 H7.4" stroke="${F.schuh2}" stroke-width=".5"/><path d="M1.7 .5 l1 -.6 M2.9 1.1 l1 -.6" stroke="${F.senkel}" stroke-width=".5" stroke-linecap="round"/>` : "")
    + `<path d="M-1 2.6 Q1.4 1.2 4 2.5" stroke="${F.streif}" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
}
/* Kopf: Ritas eigener Kopf aus dem Porträt (ritaSVG, nurKopf) – mit Frisur, Haarfarbe und Strähne aus dem Salon, so wie sie sie gerade trägt.
   Hüte, Brillen, Schals, Ketten, Haarschmuck und Tattoos bleiben beim Sport im Schrank; die kleinen Creolen gehören zum Porträt und bleiben.
   Ändert sich das Porträt oder kommt eine neue Frisur dazu, trägt die Übungsfigur sie automatisch mit. */
var FIT_KOPF_PLATZ = ["frisur", "farbe", "straehne"], FIT_KOPF_K = .36;
function fitKopfSkins() {
  try { return skinsEffektiv("rita").filter(id => { const s = SKIN_MAP[id]; return s && FIT_KOPF_PLATZ.includes(skPlaetze(s)[0]); }); } catch (e) { return []; }
}
function fitKopf(G, sicht) {
  const t = fitRad(G.t || 0), x = G.kopf[0] + Math.sin(t) * 1.6, y = G.kopf[1] - Math.cos(t) * 1.6; // etwas höher: Platz für den Hals
  const k = FIT_KOPF_K, w = (G.t || 0) * .5, sx = sicht === "vorn" ? 1 : .94;
  const innen = typeof ritaSVG === "function" ? ritaSVG(40, { skin: fitKopfSkins(), nurKopf: true }) : "";
  return `<g transform="translate(${fitR(x)} ${fitR(y)}) rotate(${fitR(w)}) scale(${fitR(k * sx * 100) / 100} ${k}) translate(-50 -49)">${innen}</g>`;
}
function fitFlasche(hand, ellbogen) {
  // Flasche quer zum Unterarm in der Hand (Wasser, blauer Deckel)
  const dx = hand[0] - ellbogen[0], dy = hand[1] - ellbogen[1], g = Math.atan2(dy, dx) * 180 / Math.PI + 90;
  return `<g transform="translate(${fitR(hand[0])} ${fitR(hand[1])}) rotate(${fitR(g)})"><rect x="-6.4" y="-2" width="10.6" height="4" rx="1.6" fill="#BFDCEB" stroke="#7FA8BE" stroke-width=".5"/><rect x="-3.6" y="-2" width="4" height="4" fill="#E2A93B" opacity=".85"/><rect x="4" y="-1.2" width="2.6" height="2.4" rx=".6" fill="#2F5E8E"/></g>`;
}
// Rumpf-Koordinaten: s längs der Wirbelsäule (0 = Hüfte, 1 = Schulterhöhe), w quer (Seitenansicht: + = Brust/vorn, − = Rücken)
function fitRumpfP(G) {
  const t = fitRad(G.t || 0), U = [Math.sin(t), -Math.cos(t)], N = [Math.cos(t), Math.sin(t)], T = FIT_L.T;
  return (s, w) => [G.h[0] + U[0] * s * T + N[0] * w, G.h[1] + U[1] * s * T + N[1] * w];
}
function fitRumpf(G, vorn, fein) {
  const F = FIT_F, p = fitRumpfP(G), L = (pts, f, b, d = 1) => `<path d="${fitGlatt(pts.map(x => p(...x)))}" stroke="${f}" stroke-width="${b}" fill="none" stroke-linecap="round" opacity="${d}"/>`;
  if (vorn) {
    const halb = [[1.0, -3.4], [.99, -7.2], [.91, -8.9], [.74, -7.7], [.52, -6.5], [.32, -6.2], [.12, -6.9], [-.06, -6.9]];
    const um = [...halb, [-.09, 0], ...halb.slice().reverse().map(([s, w]) => [s, -w])];
    return `<path d="${fitGlatt(um.map(x => p(...x)), true)}" fill="${F.shirt}"/>`
      + L([[.86, 8.2], [.6, 6.5], [.3, 6.0], [.04, 6.6]], F.shirt2, 1.6, .9)
      + (fein ? L([[.62, -5.6], [.57, -3.4], [.61, -1]], F.shirt2, .7, .8) + L([[.61, 1], [.57, 3.4], [.62, 5.6]], F.shirt2, .7, .8) + L([[.86, -7.6], [.62, -6.2]], F.shirtL, .6, .7)
        + L([[.24, -2.2], [.12, -1.4]], F.shirt2, .6, .7) + L([[.2, 3], [.08, 2.2]], F.shirt2, .6, .7) : "")
      + L([[-.04, -6.6], [-.07, 0], [-.04, 6.6]], F.shirt2, .9, .9)
      + `<path d="M${fitP(p(1.0, -3.6))} Q${fitP(p(.86, 0))} ${fitP(p(1.0, 3.6))}" stroke="${F.saum}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  }
  // Seitenansicht: gerader Rücken, Brust und Bauch weich; die Rückenkontur ist als dunklere Linie gut ablesbar
  const um = [[-.1, -.6], [-.07, -4.7], [.14, -4.5], [.42, -4.3], [.72, -4.8], [.92, -4.1], [1.02, -1.8], [1.04, 1.0], [.96, 3.1], [.8, 4.5], [.67, 5.2], [.55, 4.2], [.36, 3.7], [.15, 4.1], [-.05, 4.3]];
  return `<path d="${fitGlatt(um.map(x => p(...x)), true)}" fill="${F.shirt}"/>`
    + L([[-.03, -4.1], [.14, -3.9], [.42, -3.7], [.72, -4.2], [.9, -3.6]], F.shirtS, 1.4, .85)
    + (fein ? L([[.88, 2.6], [.76, 4.2]], F.shirtL, .6, .8) + L([[.57, 3.4], [.55, 1.8]], F.shirt2, .7, .9) + L([[.3, 3.1], [.22, 1.6]], F.shirt2, .6, .7) + L([[.16, 3.4], [.1, 2.2]], F.shirt2, .6, .7) : "")
    + L([[-.05, -4.4], [-.08, 0], [-.04, 4.0]], F.shirt2, .9, .9)
    + `<path d="M${fitP(p(1.03, -.8))} Q${fitP(p(.95, 1.2))} ${fitP(p(1.0, 2.8))}" stroke="${F.saum}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
}
function fitHand(hd, e, fein, farbe) {
  const F = FIT_F, g = Math.atan2(hd[1] - e[1], hd[0] - e[0]) * 180 / Math.PI;
  return `<g transform="translate(${fitP(hd)}) rotate(${fitR(g)})"><ellipse cx=".7" rx="2.2" ry="1.65" fill="${farbe}"/><ellipse cx="-.1" cy="-1.35" rx="1.1" ry=".7" fill="${farbe}"/>`
    + (fein ? `<path d="M1.6 -.55 H2.5 M1.6 .45 H2.5" stroke="${F.haut2}" stroke-width=".4" stroke-linecap="round"/><path d="M-.7 1.2 Q.7 1.8 2.2 1.1" stroke="${F.haut2}" stroke-width=".5" fill="none" stroke-linecap="round"/>` : "") + `</g>`;
}
function fitFigurSVG(G, sicht, mitFlasche, fein = true) {
  const F = FIT_F, vorn = sicht === "vorn";
  const bein = (i, hinten) => { const f = hinten ? F.hose2 : F.hose, f2 = hinten ? F.hoseS : F.hose2, fl = hinten ? F.hose : F.hoseL, hp = G.hue[i], k = G.beine[i][0], a = G.beine[i][1];
    return fitGliedForm(hp, k, 4.1, 2.9, f, f2, fl, fein) + fitGliedForm(k, a, 2.9, 1.8, f, f2, fl, fein) + fitSchuh(a, G.fuss[i], hinten, sicht, fein); };
  // Arm: Haut (Oberarm, Unterarm, Hand mit Daumen), darüber der kurze Ärmel mit Saum bis zur Mitte des Oberarms
  const arm = (i, hinten) => { const s0 = G.sch[i], e = G.arme[i][0], hd = G.arme[i][1], m = fitMisch(s0, e, .52), h = hinten ? "#E6B897" : F.haut, h2 = hinten ? "#D09A7C" : F.haut2;
    const sf = hinten ? F.shirt2 : F.shirt, { n } = fitNorm(s0, e), sm = fitMisch(s0, e, .47);
    return fitGliedForm(s0, e, 2.2, 1.7, h, h2, F.hautL, fein) + fitGliedForm(e, hd, 1.75, 1.3, h, h2, F.hautL, fein)
      + (mitFlasche ? fitFlasche(hd, e) : "") + fitHand(hd, e, fein, h)
      + fitGliedForm(s0, m, 3.4, 2.8, sf, hinten ? F.shirtS : F.shirt2, hinten ? F.shirt : F.shirtL, fein)
      + `<path d="M${fitP([sm[0] + n[0] * 2.9, sm[1] + n[1] * 2.9])} L${fitP([sm[0] - n[0] * 2.9, sm[1] - n[1] * 2.9])}" stroke="${F.saum}" stroke-width=".8" stroke-linecap="round" opacity="${hinten ? .6 : .9}"/>`; };
  const hk = fitMisch(G.top, G.kopf, .45), hals = fitKapsel(G.top, hk, 2.6, 2.3, F.hals) + (fein ? fitKante(G.top, hk, 2.6, 2.3, vorn ? 1 : -1, F.haut2, .7, .6, .3, .9) : "");
  const rumpf = fitRumpf(G, vorn, fein);
  if (vorn) return `<g class="fit-rita">${bein(0)}${bein(1)}${hals}${rumpf}${arm(0)}${arm(1)}${fitKopf(G, sicht)}</g>`;
  return `<g class="fit-rita">${bein(0, true)}${arm(0, true)}${bein(1)}${hals}${rumpf}${fitKopf(G, sicht)}${arm(1)}</g>`;
}
/* Requisiten (hinter der Figur bzw. davor) */
function fitProps(art, q, G) {
  const holz = "#A0703F", holz2 = "#7A5230", metall = "#7E848C", boden = `<path d="M4 104.5 H116" stroke="#9A8F7C" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`;
  const stuhl = `<g fill="${holz}"><rect x="36" y="83.5" width="25" height="3.6" rx="1.4"/><rect x="36.5" y="57" width="3.6" height="47" rx="1.4"/><rect x="57" y="85" width="3.2" height="19" rx="1.2" fill="${holz2}"/><rect x="38" y="61" width="2" height="20" fill="${holz2}" opacity=".5"/></g>`;
  switch (art) {
    case "stuhl": return { hinten: boden + stuhl, vorn: "" };
    case "stuhlVorn": return { hinten: boden + `<g><rect x="46" y="54" width="28" height="24" rx="3" fill="${holz2}"/><rect x="44" y="78" width="32" height="5" rx="2" fill="${holz}"/><rect x="45.5" y="83" width="3.4" height="21" rx="1.2" fill="${holz2}"/><rect x="71.1" y="83" width="3.4" height="21" rx="1.2" fill="${holz2}"/></g>`, vorn: "" };
    case "wand": return { hinten: boden + `<rect x="87" y="6" width="30" height="98.5" fill="#E3D8C2"/><path d="M87 6 V104.5" stroke="#B9AC92" stroke-width="1.4"/><path d="M87 76 H117" stroke="#CFDCCF" stroke-width="28" opacity=".7"/>`, vorn: "" };
    case "lehne": return { hinten: boden + `<g fill="${holz}"><rect x="80" y="57.6" width="4" height="46.9" rx="1.6"/><rect x="80" y="81" width="24" height="3.6" rx="1.4"/><rect x="100" y="83" width="3.2" height="21.5" rx="1.2" fill="${holz2}"/><rect x="81" y="60" width="1.2" height="20" fill="${holz2}" opacity=".45"/></g>`, vorn: "" };
    case "lehneVorn": return { hinten: boden + `<g><rect x="23" y="60" width="25" height="4" rx="2" fill="${holz}"/><rect x="24" y="62" width="3.4" height="42.5" rx="1.2" fill="${holz2}"/><rect x="43.6" y="62" width="3.4" height="42.5" rx="1.2" fill="${holz2}"/><rect x="24" y="80" width="23" height="3.6" rx="1.2" fill="${holz}"/></g>`, vorn: "" };
    case "stepper": { const d = q.d || 0; // fester Halt: Wand mit Haltegriff (kein Stuhl)
      return { hinten: boden + `<rect x="87" y="6" width="30" height="98.5" fill="#E3D8C2"/><path d="M87 6 V104.5" stroke="#B9AC92" stroke-width="1.4"/><g fill="${metall}"><rect x="86" y="41" width="3" height="14" rx="1"/><rect x="80" y="46.4" width="9" height="3.2" rx="1.6"/></g><rect x="50" y="100" width="26" height="4.5" rx="2" fill="#3A3D46"/>`,
        vorn: `<g transform="rotate(${fitR(d * 1.6)} 52 99)"><rect x="52" y="96" width="20" height="3" rx="1.4" fill="#5A6270"/></g><g transform="rotate(${fitR(-d * 1.6)} 52 99)"><rect x="52" y="97.2" width="20" height="3" rx="1.4" fill="#7E848C" opacity=".85"/></g>` }; }
    case "ergo": { const p = q.p || 0, ped = a => [61 + 7 * Math.sin(fitRad(a)), 91 - 7 * Math.cos(fitRad(a))], A = ped(p), B = ped(p + 180);
      return { hinten: boden + `<g><path d="M40 103 H70 M76 103 H98" stroke="#3A3D46" stroke-width="3.4" stroke-linecap="round"/><path d="M52 74 L56 102 M61 91 L80 60" stroke="${metall}" stroke-width="4" stroke-linecap="round"/><path d="M80 60 L78.4 54.4 H72.6" stroke="#3A3D46" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="86" cy="90" r="11" fill="#C8462F"/><g transform="rotate(${fitR(p * 1.5)} 86 90)"><circle cx="86" cy="90" r="8" fill="#4A4E58"/><path d="M86 83 V97 M79 90 H93" stroke="#8A9098" stroke-width="1.4"/></g><circle cx="86" cy="90" r="2.2" fill="#E9DCC2"/>
        <ellipse cx="47" cy="71.6" rx="7" ry="2.4" fill="#3A3D46"/>${fitStrich([[61, 91], B], "#5A6270", 2.2)}</g>`,
        vorn: `${fitStrich([[61, 91], A], "#3A3D46", 2.4)}<circle cx="61" cy="91" r="2.6" fill="#3A3D46"/>` }; }
  }
  return { hinten: boden, vorn: "" };
}
/* Bewegungshilfen nur in der großen Übungsansicht (nie in den Listenbildern): zarter heller Umriss der Zielhaltung (vor und nach dem Vormachen),
   ein Bogenpfeil an dem Körperteil, das sich bewegt, und eine gepunktete Linie – „Rücken gerade“ (Seitenansicht), „aufrecht“ bzw. „bis Schulterhöhe“ (Vorderansicht). */
function fitFerse(G, i) { const r = fitRad(G.fuss[i] || 0), a = G.beine[i][1]; return [a[0] - 1.6 * Math.cos(r) - 3.6 * Math.sin(r), a[1] - 1.6 * Math.sin(r) + 3.6 * Math.cos(r)]; }
function fitGeist(G) {
  const s = (pts, b) => fitStrich(pts, "#FFFDF5", b), t = fitRad(G.t || 0);
  let o = s([G.h, G.top], 10) + s([G.top, fitMisch(G.top, G.kopf, .5)], 4.6);
  for (let i = 0; i < 2; i++) o += s([G.hue[i], ...G.beine[i]], 6) + s([G.sch[i], ...G.arme[i]], 3.8);
  return `<g class="fit-geist" opacity=".5">${o}<circle cx="${fitR(G.kopf[0] + Math.sin(t) * 1.6)}" cy="${fitR(G.kopf[1] - Math.cos(t) * 1.6)}" r="7.6" fill="#FFFDF5"/></g>`;
}
function fitPfeilPfad(a, b, c, mitte) {
  { const d0 = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d0 < 7) { const m0 = fitMisch(a, b, .5), f = 7 / Math.max(d0, .01); a = [m0[0] + (a[0] - m0[0]) * f, m0[1] + (a[1] - m0[1]) * f]; b = [m0[0] + (b[0] - m0[0]) * f, m0[1] + (b[1] - m0[1]) * f]; } }
  const F = FIT_F, d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = fitMisch(a, b, .5), { n } = fitNorm(a, b);
  const s = ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1]) >= 0 ? 1 : -1, weg = 4 + (mitte || 0);
  const A = [a[0] + n[0] * s * weg, a[1] + n[1] * s * weg], B = [b[0] + n[0] * s * weg, b[1] + n[1] * s * weg], K = [m[0] + n[0] * s * (weg + d * .28), m[1] + n[1] * s * (weg + d * .28)];
  const k = fitMisch(A, B, .14), e = fitMisch(B, A, .14), t = fitNorm(K, e).u, q = [-t[1], t[0]];
  const pfad = `M${fitP(k)} Q${fitP(K)} ${fitP(e)}`, spitze = `M${fitP([e[0] - t[0] * 2.6 + q[0] * 1.8, e[1] - t[1] * 2.6 + q[1] * 1.8])} L${fitP([e[0] + t[0] * .6, e[1] + t[1] * .6])} L${fitP([e[0] - t[0] * 2.6 - q[0] * 1.8, e[1] - t[1] * 2.6 - q[1] * 1.8])}`;
  return `<path d="${pfad} ${spitze}" stroke="#FFFDF5" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="${pfad} ${spitze}" stroke="${F.hilfe}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function fitBewegPfeil(ex) {
  const F = FIT_F;
  if (ex.props === "ergo") { // Pedale drehen sich im Uhrzeigersinn
    const pfad = "M51.9 85.8 A10.5 10.5 0 1 1 70.1 85.8", spitze = "M66.6 86.4 L70.6 86.4 L70.4 82.3";
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${pfad} ${spitze}" stroke="#FFFDF5" stroke-width="3.2" opacity=".75"/><path d="${pfad} ${spitze}" stroke="${F.hilfe}" stroke-width="1.5"/></g>`;
  }
  const A = fitGelenke(ex.pose(ex.kf[0]), ex.sicht), B = fitGelenke(ex.pose(ex.kf[ex.gipfel]), ex.sicht), c = fitMisch(A.h, A.top, .5);
  const glieder = [0, 1].flatMap(i => [[A.arme[i][1], B.arme[i][1], A.arme[i][0], B.arme[i][0]], [A.beine[i][1], B.beine[i][1], A.beine[i][0], B.beine[i][0], fitFerse(A, i), fitFerse(B, i)]]).concat([[fitMisch(A.top, A.h, .3), fitMisch(B.top, B.h, .3)]])
    .map(L => { let best = null; for (let j = 0; j < L.length; j += 2) { const d = Math.hypot(L[j + 1][0] - L[j][0], L[j + 1][1] - L[j][1]); if (!best || d > best.d + .5) best = { a: L[j], b: L[j + 1], d }; } return best; })
    .map((g, i, L) => { const art = i === L.length - 1 ? "rumpf" : i % 2 ? "bein" : "arm"; return (ex.pfeil ? ex.pfeil !== art : art === "rumpf" && g.d < 6) ? { ...g, d: 0 } : g; });
  const max = Math.max(...glieder.map(g => g.d)); if (max < 2) return "";
  const wahl = [];
  for (const g of glieder.slice().reverse()) if (g.d >= max * .7 && !wahl.some(w => Math.hypot(w.b[0] - g.b[0], w.b[1] - g.b[1]) < 6)) wahl.push(g);
  return `<g class="fit-pfeil-bogen">${wahl.map(g => fitPfeilPfad(g.a, g.b, c)).join("")}</g>`;
}
function fitLinieHilfe(ex, G) {
  const F = FIT_F, l = (a, b) => `<path d="M${fitP(a)} L${fitP(b)}" stroke="${F.hilfe}" stroke-width="1.3" stroke-dasharray=".1 2.6" stroke-linecap="round" opacity=".8"/>`;
  if (ex.sicht !== "vorn") { const p = fitRumpfP(G); return l(p(-.1, -7.4), p(1.16, -7.4)); } // Rücken-Lineal: gerade
  if (ex === FIT_UEB.schulter) { const y = G.sch[0][1] - 1; return l([16, y], [104, y]); } // bis Schulterhöhe, nicht höher
  const t = fitRad(G.t || 0); return l([G.h[0] - Math.sin(t) * 40, G.h[1] + Math.cos(t) * 40], [G.h[0] + Math.sin(t) * 46, G.h[1] - Math.cos(t) * 46]); // aufrecht
}
function fitSzene(ex, q, opt = {}) {
  const P = ex.pose(q), G = fitGelenke(P, ex.sicht), pr = fitProps(ex.props, q, G);
  let hinten = "", vorn = "";
  if (opt.hilfe) {
    if (opt.geist) hinten += fitGeist(fitGelenke(ex.pose(ex.kf[ex.gipfel]), ex.sicht));
    if (ex.sicht === "vorn") hinten += fitLinieHilfe(ex, G); else vorn += fitLinieHilfe(ex, G);
    if (opt.pfeil !== false) vorn += fitBewegPfeil(ex);
  }
  return pr.hinten + hinten + fitFigurSVG(G, ex.sicht, ex.flasche, !opt.klein) + pr.vorn + vorn;
}
function fitInterp(ex, p) {
  const kf = ex.kf, n = kf.length - 1, x = clamp(p, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i, e = k * k * (3 - 2 * k), a = kf[i], b = kf[i + 1] || a, q = {};
  for (const key of Object.keys(a)) q[key] = a[key] + ((b[key] ?? a[key]) - a[key]) * e;
  return q;
}
/* Kleines Bild (Liste, Raum): die Figur in der Gipfel-Pose */
function fitBildKlein(id, gr = 52) {
  const ex = FIT_UEB[id]; if (!ex) return "";
  // Ausschnitt um die ganze Figur (mit Ritas Haar), quadratisch, damit der Kopf im runden Rahmen nicht abgeschnitten wird
  const q = ex.kf[ex.gipfel], G = fitGelenke(ex.pose(q), ex.sicht), kopfR = 12, pts = [G.top, ...G.sch, ...G.hue, ...G.arme.flat(), ...G.beine.flat()];
  const x0 = Math.min(G.kopf[0] - kopfR, ...pts.map(p => p[0])), x1 = Math.max(G.kopf[0] + kopfR, ...pts.map(p => p[0])) + 4;
  const y0 = Math.min(G.kopf[1] - kopfR - 3, ...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])) + 4;
  const a = Math.max(64, x1 - x0 + 6, y1 - y0 + 6), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `<svg class="fit-mini" viewBox="${fitR(cx - a / 2)} ${fitR(cy - a / 2)} ${fitR(a)} ${fitR(a)}" width="${gr}" height="${gr}" aria-hidden="true">${fitSzene(ex, q, { klein: true })}</svg>`;
}
function fitFigurHTML(id) {
  const ex = FIT_UEB[id]; if (!ex) return "";
  if (REDUCED()) {
    const zwei = ex.zwei || [ex.kf[0], ex.kf[ex.gipfel]];
    return `<div class="fit-fig fit-ruhig" role="img" aria-label="${esc(ex.name)}: Anfang und Ende der Bewegung"><figure><svg viewBox="4 4 116 104" aria-hidden="true">${fitSzene(ex, zwei[0], { hilfe: true })}</svg><figcaption>Anfang</figcaption></figure><span class="fit-pfeil" aria-hidden="true">→</span><figure><svg viewBox="4 4 116 104" aria-hidden="true">${fitSzene(ex, zwei[1], { hilfe: true, pfeil: false })}</svg><figcaption>Dann</figcaption></figure></div>`;
  }
  return `<button class="fit-fig" data-act="fit-vormachen" data-id="${id}" data-fb="aktion" aria-label="${esc(ex.name)} – nochmal vormachen"><svg viewBox="4 4 116 104" aria-hidden="true"><g class="fit-szene">${fitSzene(ex, ex.kf[0], { hilfe: true, geist: true })}</g></svg><span class="fit-fig-tipp">Antippen: nochmal</span></button>`;
}
function fitVormachen(id) {
  const ex = FIT_UEB[id], sh = aktuellesSheet(), g = sh && sh.querySelector(".fit-fig .fit-szene"); if (!ex || !g) return;
  cancelAnimationFrame(FIT_ANIM);
  if (REDUCED()) { g.innerHTML = fitSzene(ex, ex.kf[ex.kf.length - 1], { hilfe: true, geist: true }); return; }
  const t0 = performance.now(), dauer = ex.dauer || 2600; g.closest(".fit-fig").classList.add("laeuft");
  const schritt = now => {
    if (!g.isConnected) return;
    const p = (now - t0) / dauer;
    g.innerHTML = fitSzene(ex, fitInterp(ex, p), { hilfe: true });
    if (p < 1) FIT_ANIM = requestAnimationFrame(schritt);
    else { g.innerHTML = fitSzene(ex, ex.kf[ex.kf.length - 1], { hilfe: true, geist: true }); g.closest(".fit-fig").classList.remove("laeuft"); g.closest(".fit-fig").dataset.fertig = String((Number(g.closest(".fit-fig").dataset.fertig) || 0) + 1); }
  };
  FIT_ANIM = requestAnimationFrame(schritt);
}

/* ============================================================
   Raumansicht (SVG 360 × 240): Ergometer, Rudergerät, Bank, Hanteln, Stepper, Trampolin, Kisten,
   die Stufe mit dem Band und durch die Tür der Tischtennisraum. Jedes Gerät bewegt sich einmal, wenn man es antippt.
   ============================================================ */
function fitRaumSVG() {
  const F = fitS(), handtuch = !!F.k.handtuch, nacht = typeof LICHT === "object" && LICHT.nacht > .3;
  const fensterGlas = nacht ? "#2E3F5E" : "#CFE3EA";
  const kappen = (x0, y, n, f1c, f2c) => Array.from({ length: n }, (_, i) => `<circle cx="${x0 + i * 7.4}" cy="${y}" r="2.6" fill="${i % 2 ? f2c : f1c}"/><rect x="${x0 + i * 7.4 - 1.4}" y="${y}" width="2.8" height="6" fill="#4F7A5A"/>`).join("");
  return `<svg class="fit-raum-svg" viewBox="0 0 360 240" role="img" aria-label="Der Fitnessraum im Keller: Ergometer, Rudergerät, Liegebank mit Gewichten, kleine Hanteln, Stepper, Trampolin, Getränkekisten, die Stufe mit gelb-schwarzem Band und die offene Tür zum Tischtennisraum.">
  <defs><filter id="fit-papier" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="1.6" dy="2.2" stdDeviation="0" flood-color="#141C18" flood-opacity=".22"/></filter><filter id="fit-glow" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow class="fit-glow-licht" dx="0" dy="0" stdDeviation="3.4" flood-color="#FFE08A" flood-opacity="0"/><feDropShadow dx="1.6" dy="2.2" stdDeviation="0" flood-color="#141C18" flood-opacity=".18"/></filter><pattern id="fit-band" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F2C230"/><rect width="4" height="8" fill="#22252A"/></pattern>
    <linearGradient id="fit-licht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4D8" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4D8" stop-opacity="0"/></linearGradient></defs>
  <rect width="360" height="152" fill="#EFE6D2"/><rect y="112" width="360" height="40" fill="#CFDCCF"/><path d="M0 112 H360" stroke="#B5C4B3" stroke-width="2"/>
  <path d="M0 152 H360 V240 H0Z" fill="#BDB29E"/><g stroke="#A99E89" stroke-width="1" opacity=".7"><path d="M0 176 H360 M0 206 H360"/><path d="M60 152 L30 240 M140 152 L130 240 M220 152 L230 240 M300 152 L330 240"/></g>
  <path d="M0 13 H360" stroke="#9A948A" stroke-width="5"/><path d="M0 22 H360" stroke="#B4AEA2" stroke-width="2.4"/><g fill="#8A847A"><rect x="70" y="9" width="4" height="16"/><rect x="200" y="9" width="4" height="16"/><rect x="320" y="9" width="4" height="16"/></g>
  <g class="fit-lampe"><path d="M170 22 V40" stroke="#5A5650" stroke-width="1.4"/><path d="M160 48 Q170 34 180 48Z" fill="#2F5E6E"/><ellipse cx="170" cy="48.5" rx="5" ry="2" fill="#FFE3A0"/><path d="M160 48 L120 152 H222 L180 48Z" fill="url(#fit-licht)" opacity="${nacht ? .9 : .45}"/></g>
  <g class="fit-fenster"><rect x="34" y="26" width="76" height="30" rx="2" fill="#9C968A"/><rect x="38" y="29" width="68" height="24" fill="${fensterGlas}"/>${nacht ? "" : `<path d="M38 47 Q60 41 106 45 V53 H38Z" fill="#8FB07A" opacity=".8"/>`}<path d="M72 29 V53 M38 41 H106" stroke="#9C968A" stroke-width="2.4"/>${nacht ? `<circle cx="94" cy="36" r="3" fill="#F4EDD6"/>` : ""}</g>
  <g class="fit-kisten fit-g" filter="url(#fit-papier)" data-g="kisten">
    <g class="fit-hops1">${kappen(12, 94, 7, "#E2A93B", "#F4EDD6")}</g><rect x="8" y="99" width="56" height="24" rx="2.4" fill="#2F5E8E"/><rect x="24" y="104" width="22" height="5" rx="2.5" fill="#1F4266"/>
    <g class="fit-hops2">${kappen(12, 122, 7, "#C8462F", "#E2A93B")}</g><rect x="6" y="127" width="60" height="25" rx="2.4" fill="#C8462F"/><rect x="24" y="132" width="22" height="5" rx="2.5" fill="#8E2A1E"/>
    <rect x="44" y="142" width="16" height="8" rx="1" fill="#F4EDD6" transform="rotate(-6 52 146)"/><path d="M46 145 H56 M46 147.6 H53" stroke="#9A948A" stroke-width=".8" transform="rotate(-6 52 146)"/></g>
  <g class="fit-regal fit-g" filter="url(#fit-papier)" data-g="hanteln"><rect x="240" y="118" width="44" height="4" rx="1" fill="#A0703F"/><rect x="242" y="122" width="3.4" height="30" fill="#7A5230"/><rect x="278.6" y="122" width="3.4" height="30" fill="#7A5230"/><rect x="240" y="138" width="44" height="3.4" rx="1" fill="#A0703F"/>
    <g class="fit-hantel"><rect x="247" y="110" width="4" height="8" rx="1.2" fill="#D9537A"/><rect x="250" y="112.6" width="10" height="2.8" fill="#8A8F96"/><rect x="259" y="110" width="4" height="8" rx="1.2" fill="#D9537A"/></g>
    <g class="fit-hantel"><rect x="265" y="110" width="4" height="8" rx="1.2" fill="#4F86B8"/><rect x="268" y="112.6" width="10" height="2.8" fill="#8A8F96"/><rect x="277" y="110" width="4" height="8" rx="1.2" fill="#4F86B8"/></g>
    <g><rect x="248" y="129" width="5" height="9" rx="1.4" fill="#3A3D46"/><rect x="252" y="132" width="14" height="3" fill="#8A8F96"/><rect x="265" y="129" width="5" height="9" rx="1.4" fill="#3A3D46"/></g></g>
  <g class="fit-uhr" filter="url(#fit-papier)"><circle cx="226" cy="62" r="13" fill="#F4EDD6" stroke="#7A5230" stroke-width="2.4"/><path d="M226 62 L${fitUhr()[0]} ${fitUhr()[1]} M226 62 L${fitUhr()[2]} ${fitUhr()[3]}" stroke="#2A2420" stroke-width="1.8" stroke-linecap="round"/><circle cx="226" cy="62" r="1.4" fill="#C8462F"/></g>
  <g class="fit-tuer fit-g" data-g="tuer"><rect x="282" y="34" width="66" height="118" fill="#7A6A56"/><rect x="288" y="40" width="54" height="112" fill="#E6DCC6"/>
    <path d="M288 118 H342 V152 H288Z" fill="#CBBFA6"/><path d="M288 118 H342" stroke="#B5A98F" stroke-width="1.2"/>
    <g class="fit-kelle"><circle cx="302" cy="84" r="1.3" fill="#5A5650"/><path d="M302 85 V91.5" stroke="#8A5A32" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="302" cy="97" rx="4.6" ry="5.6" fill="#C8462F"/><ellipse cx="301" cy="96" rx="2.6" ry="3.4" fill="#E0614A" opacity=".55"/></g>
    <path d="M298 146 V152 M300 144.5 V151 M338 140.5 V150 M334 141 V147" stroke="#3A3D46" stroke-width="2" stroke-linecap="round"/>
    <path d="M294 146 L342 140 V142.4 L294 148.4Z" fill="#1F5A42"/><path d="M292 124 L336 120 L342 140 L294 146Z" fill="#2F7A5A"/><path d="M292 124 L336 120 L342 140 L294 146Z M293 135 L339 130" stroke="#F4EDD6" stroke-width=".7" fill="none"/>
    <path d="M314.2 121.6 L317.2 143 L317.2 139 L314.2 117.8Z" fill="#F4EDD6" opacity=".9"/><path d="M314.2 117.6 V122 M317.2 138.6 V143.4" stroke="#3A3D46" stroke-width="1.1"/>
    <g class="fit-kelle2"><path d="M328.6 132.4 Q328.4 129.6 332.6 129.2 Q337.4 129 337.4 131 Q337.2 133.6 333 133.9 Q328.8 134.2 328.6 132.4Z" fill="#22252A"/><path d="M337 133.2 l4.2 1.6" stroke="#A0703F" stroke-width="2" stroke-linecap="round"/></g>
    <ellipse class="fit-ballschatten" cx="301" cy="134.6" rx="1.8" ry=".6" fill="#14331F" opacity=".35"/><circle class="fit-ball" cx="301" cy="133" r="1.7" fill="#FFFDF5" stroke="#C9C3B6" stroke-width=".4"/>
    <rect x="342" y="40" width="9" height="112" fill="#9A8466" transform="skewY(4)" transform-origin="342 40"/><circle cx="347" cy="98" r="1.6" fill="#E2A93B"/>
    <rect x="296" y="24" width="38" height="9" rx="2" fill="#2F5E6E"/><text x="315" y="31" text-anchor="middle" font-size="6.4" font-family="sans-serif" font-weight="700" fill="#F4EDD6">Tischtennis</text></g>
  <g class="fit-stufe fit-g" data-g="stufe"><path d="M272 152 H360 V162 H266Z" fill="#A9A08E"/><path d="M272 152 H360 V156 H271Z" fill="url(#fit-band)"/><path d="M266 162 H360" stroke="#8E8676" stroke-width="1.4"/></g>
  <g class="fit-ergo fit-g" data-g="ergo" filter="url(#fit-papier)"><rect x="74" y="198" width="26" height="6" rx="3" fill="#3A3D46"/><rect x="128" y="198" width="30" height="6" rx="3" fill="#3A3D46"/>
    <path d="M88 200 L98 150 M90 199 L144 199 M116 186 L138 132" stroke="#8A9098" stroke-width="7" stroke-linecap="round"/><path d="M98 150 L99 140" stroke="#5A6270" stroke-width="5" stroke-linecap="round"/>
    <path d="M100 136 Q90 132 84 137 Q90 142 102 141 Z" fill="#2A2C30"/><path d="M138 132 L134 122 M128 122 Q134 118 146 121" stroke="#3A3D46" stroke-width="4.6" stroke-linecap="round" fill="none"/><rect x="133" y="126" width="11" height="7" rx="1.6" fill="#2A2C30"/><rect x="134.6" y="127.6" width="7.8" height="3.8" rx=".8" fill="#9CC59A"/>
    <circle cx="138" cy="178" r="20" fill="#C8462F"/><circle cx="138" cy="178" r="13" fill="#8E2A1E"/>
    <g class="fit-rad"><circle cx="138" cy="178" r="11" fill="#4A4E58"/><path d="M138 168 V188 M128 178 H148" stroke="#8A9098" stroke-width="1.6"/><circle cx="138" cy="178" r="3.4" fill="#E9DCC2"/></g>
    <circle cx="116" cy="186" r="4.4" fill="#3A3D46"/><path d="M116 186 L122 197 M116 186 L110 175" stroke="#3A3D46" stroke-width="3.2" stroke-linecap="round"/><rect x="117" y="196" width="10" height="3.4" rx="1.4" fill="#2A2C30"/><rect x="104" y="173" width="10" height="3.4" rx="1.4" fill="#2A2C30"/></g>
  <g class="fit-bank fit-g" filter="url(#fit-papier)" data-g="bank"><path d="M160 186 H232" stroke="#3A3D46" stroke-width="4" stroke-linecap="round"/><rect x="166" y="160" width="62" height="9" rx="4" fill="#5A3A46"/><path d="M176 169 V186 M220 169 V186" stroke="#3A3D46" stroke-width="4"/>
    <path d="M226 160 V126 M236 160 V126" stroke="#7E848C" stroke-width="3.6"/><path d="M216 132 H250" stroke="#8A8F96" stroke-width="3"/>
    <g class="fit-scheiben"><rect x="208" y="120" width="6" height="24" rx="2" fill="#2A2C30"/><rect x="250" y="120" width="6" height="24" rx="2" fill="#2A2C30"/><rect x="203" y="124" width="5" height="16" rx="2" fill="#3E4248"/><rect x="256" y="124" width="5" height="16" rx="2" fill="#3E4248"/></g>
    <path d="M164 172 L156 184" stroke="#7E848C" stroke-width="3.4" stroke-linecap="round"/><rect x="146" y="182" width="16" height="6" rx="3" fill="#5A3A46"/>
    ${handtuch ? `<path d="M182 158 Q186 150 196 152 Q206 154 210 160 L204 172 Q196 166 188 168Z" fill="#E7EEF4"/><path d="M186 160 Q196 156 206 162" stroke="#9FB8CC" stroke-width="1.4" fill="none"/><g><rect x="234" y="170" width="7" height="16" rx="2.4" fill="#BFDCEB" stroke="#7FA8BE" stroke-width=".7"/><rect x="235.5" y="166" width="4" height="4.4" rx="1" fill="#2F5E8E"/></g>` : ""}</g>
  <g class="fit-rudern fit-g" data-g="rudern" filter="url(#fit-papier)" transform="translate(-14 -2)"><path d="M16 230 L128 222" stroke="#8A9098" stroke-width="5" stroke-linecap="round"/><path d="M22 230 V236 M124 222 V236" stroke="#3A3D46" stroke-width="4.4" stroke-linecap="round"/>
    <g class="fit-rsitz"><rect x="44" y="219" width="24" height="8" rx="3.6" fill="#2A2C30"/><rect x="47" y="217" width="18" height="3" rx="1.4" fill="#4A4E58"/></g>
    <path d="M100 226 L108 210 M108 226 L116 210" stroke="#5A6270" stroke-width="5" stroke-linecap="round"/><rect x="99" y="206" width="12" height="4" rx="1.6" fill="#2A2C30"/>
    <circle cx="138" cy="214" r="12.5" fill="#3A3D46"/><circle cx="138" cy="214" r="8.4" fill="#5A6270"/><path d="M131 207 H145 M130 212 H146 M131 217 H145" stroke="#3A3D46" stroke-width="1.6"/><path d="M138 227 L150 234 M138 227 L126 234" stroke="#3A3D46" stroke-width="4" stroke-linecap="round"/>
    <path d="M123 211 L116 213" stroke="#B9AC92" stroke-width="1.2"/><rect x="108" y="209" width="9" height="4.4" rx="2" fill="#C8462F"/></g>
  <g class="fit-stepper fit-g" filter="url(#fit-papier)" data-g="stepper" transform="translate(0 -8)"><rect x="204" y="226" width="54" height="8" rx="3" fill="#3A3D46"/><g class="fit-ped1"><rect x="208" y="216" width="22" height="6" rx="2.4" fill="#5A6270"/></g><g class="fit-ped2"><rect x="232" y="219" width="22" height="6" rx="2.4" fill="#7E848C"/></g><path d="M231 224 V228" stroke="#2A2C30" stroke-width="3"/></g>
  <g class="fit-trampolin fit-g" filter="url(#fit-papier)" data-g="trampolin"><path d="M292 216 L288 234 M352 216 L356 234 M322 220 V236" stroke="#3A3D46" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="322" cy="214" rx="34" ry="9" fill="#2E6A8E"/><ellipse class="fit-matte" cx="322" cy="213" rx="26" ry="6" fill="#22252A"/></g>
</svg>`;
}
function fitUhr() { const d = jetzt(), m = d.getMinutes() / 60, h = (d.getHours() % 12 + m) / 12, z = (a, l) => [fitR(226 + Math.sin(a * 2 * Math.PI) * l), fitR(62 - Math.cos(a * 2 * Math.PI) * l)]; return [...z(h, 6.4), ...z(m, 9.4)]; }
function fitRaumHTML() {
  const hits = FIT_GERAETE.map(g => { const [x, y, w, h] = g.r;
    return `<button class="fit-hit" data-act="fit-geraet" data-id="${g.id}" data-fb="auswahl" style="left:${fitR(x / 3.6)}%;top:${fitR(y / 2.4)}%;width:${fitR(w / 3.6)}%;height:${fitR(h / 2.4)}%" aria-label="${esc(g.name)}"></button>`; }).join("");
  const huhn = S.huhn !== false && typeof huhnSVG === "function";
  return `<div class="fit-raum">${fitRaumSVG()}${huhn ? `<span class="fit-huhn" aria-hidden="true">${fitHuhnSVG()}</span>` : ""}${hits}${huhn ? `<button class="fit-hit fit-huhn-hit" data-act="fit-huhn" data-fb="auswahl" aria-label="Hühnchen auf dem Stepper"></button><span class="fit-huhn-blase" role="status" aria-live="polite"></span>` : ""}</div><div class="fit-info" id="fit-info" aria-live="polite">${fitInfoHTML(FIT_INFO)}</div>`;
}
/* Hühnchen trainiert mit: auf dem Stepper, mit Stirnband (ohne Kleiderschrank-Teile). Als HTML über dem Raumbild,
   damit es das Figuren-Idle bekommt (blinzeln, wippen). Beim Öffnen hüpft es einmal, beim Stepper-Tipp tritt es mit. */
function fitHuhnSVG() {
  const band = `<g class="fit-stirnband"><path d="M47.6 27.8 Q60 15.6 79.2 20.2 L79.6 25.4 Q62 21.4 49.6 32.4Z" fill="#C8462F"/><path d="M48.6 30 Q61 18.8 79.4 22.8" stroke="#F4EDD6" stroke-width="1.3" fill="none"/><path d="M48.4 29 L41 31.5 L43.4 35.6Z M48.6 30.4 L42.6 37.8 L46.6 38.6Z" fill="#A8382A"/></g>`;
  const h = huhnSVG({ gr: 60, skin: false }), i = h.lastIndexOf("</g>");
  // kleine Requisiten für die Reaktionen beim Antippen (sonst unsichtbar)
  const extra = `<g class="fhu fhu-fl"><g><rect x="14" y="52" width="5" height="11" rx="1.6" fill="#BFDCEB" stroke="#7FA8BE" stroke-width=".7"/><rect x="15" y="49.6" width="3" height="3" rx=".8" fill="#2F5E8E"/></g><g><rect x="80" y="52" width="5" height="11" rx="1.6" fill="#BFDCEB" stroke="#7FA8BE" stroke-width=".7"/><rect x="81" y="49.6" width="3" height="3" rx=".8" fill="#2F5E8E"/></g></g>`
    + `<g class="fhu fhu-tropfen"><path d="M84 22 Q86.6 26.4 84 28 Q81.4 26.4 84 22Z" fill="#9FD0E8"/></g>`
    + `<g class="fhu fhu-tee"><path d="M76 60 H88 L86.6 69 Q82 71.4 77.4 69Z" fill="#F4EDD6" stroke="#C9C3B6" stroke-width=".7"/><path d="M88 62.4 Q92 63.4 87.4 66.6" stroke="#C9C3B6" stroke-width="1.2" fill="none"/><path d="M80 57 Q78.6 54 80.6 51.6 M84 57 Q82.6 54 84.6 51.6" stroke="#FFFDF5" stroke-width="1" fill="none" stroke-linecap="round" opacity=".85"/></g>`;
  return i > 0 ? h.slice(0, i) + band + extra + h.slice(i) : h;
}
function fitHuhnHops() {
  if (REDUCED()) return;
  const sh = aktuellesSheet(), hu = sh && sh.querySelector(".fit-huhn"); if (!hu) return;
  hu.classList.remove("hopst"); void hu.getBoundingClientRect(); hu.classList.add("hopst"); clearTimeout(hu._t); hu._t = setTimeout(() => hu.classList.remove("hopst"), 1000);
}
function fitInfoHTML(id) {
  const g = FIT_GERAETE.find(x => x.id === id);
  if (!g) return `<p class="klein" style="margin:0">Tipp auf ein Gerät – dann siehst du, was damit geht.</p>`;
  const ok = g.ok ? `<span class="fit-ok fit-ok-${g.ok}">${esc(FIT_OK[g.ok])}</span>` : "";
  const knoepfe = [g.ueb ? `<button class="knopf klein zweit" data-act="fit-uebung" data-id="${g.ueb}">${esc(g.ok === "nein" ? "Stattdessen: " + FIT_UEB[g.ueb].name : "Übung: " + FIT_UEB[g.ueb].name)}</button>` : "",
    g.knopf ? `<button class="knopf klein zweit" data-act="${g.knopf.act}">${ic("flasche")} ${esc(g.knopf.text)}</button>` : "",
    g.kuemmer && !fitS().k[g.kuemmer] ? `<button class="knopf klein zweit" data-act="fit-k" data-id="${g.kuemmer}">${ic("haken")} Hab ich im Blick</button>` : ""].filter(Boolean).join("");
  return `<div class="fit-info-kopf"><h3 style="margin:0">${esc(g.name)}</h3>${ok}</div><p style="margin:6px 0 0">${esc(g.text)}</p>${knoepfe ? `<div class="fit-info-knoepfe">${knoepfe}</div>` : ""}`;
}
function fitGeraetTipp(id) {
  FIT_INFO = id;
  const sh = aktuellesSheet(), info = sh && sh.querySelector("#fit-info"); if (info) { info.innerHTML = fitInfoHTML(id); armHaptics(); }
  const g = sh && sh.querySelector(`.fit-g[data-g="${id}"]`);
  if (g && !REDUCED()) { g.classList.remove("spielt"); void g.getBoundingClientRect(); g.classList.add("spielt"); clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove("spielt"), 1500); fitGlow(g); }
  if (id === "stepper") fitHuhnHops();
}
/* Tipp-Rückmeldung im Raum: kein Kästchen, das Gerät leuchtet einmal sanft warm auf (≈ 0,7 s) und bewegt sich (Klasse „spielt“) */
var FIT_GLOW = null;
function fitGlow(g) {
  // alle Glow-Filter (das Raumbild steckt auch verkleinert in der Zuhause-Karte; url(#fit-glow) nimmt den ersten im Dokument)
  const lichter = [...document.querySelectorAll("#fit-glow .fit-glow-licht")]; if (!lichter.length) return;
  if (FIT_GLOW) { cancelAnimationFrame(FIT_GLOW.raf); FIT_GLOW.ende(); }
  const vorher = g.getAttribute("filter"), t0 = performance.now(), D = 700;
  const ende = () => { if (vorher) g.setAttribute("filter", vorher); else g.removeAttribute("filter"); lichter.forEach(l => l.setAttribute("flood-opacity", "0")); FIT_GLOW = null; };
  g.setAttribute("filter", "url(#fit-glow)");
  const schritt = now => { const p = Math.min(1, (now - t0) / D); lichter.forEach(l => l.setAttribute("flood-opacity", String(Math.round(Math.sin(p * Math.PI) * 90) / 100)));
    if (p < 1 && g.isConnected) FIT_GLOW.raf = requestAnimationFrame(schritt); else ende(); };
  FIT_GLOW = { ende, raf: requestAnimationFrame(schritt) };
}
/* Hühnchen im Raum antippen: reihum zufällig eine von acht kurzen Reaktionen (nie zweimal dieselbe hintereinander), je einmal ≤ 1,5 s,
   dazu eine kleine Sprechblase. „ruhig“: nur die Sprechblase, keine Bewegung. Keine Taler. */
var FIT_HUHN_AKT = [
  { id: "knie", t: "Runter, hoch. Machst du eine mit?" },
  { id: "flaschen", t: "Drei links, drei rechts. Hast du das erfunden?" },
  { id: "stirn", t: "Puh. Wird dir auch warm hier unten?" },
  { id: "hampel", t: "Ein halber Hampelmann zählt auch, oder?" },
  { id: "treten", t: "Ich trete schon mal vor. Kommst du nach?" },
  { id: "strecken", t: "Einmal lang machen. Bis wohin kommst du?" },
  { id: "zaehlen", t: "Und eins … und zwei … Zählst du weiter?" },
  { id: "tee", t: "Pause mit Tee. Setzt du dich kurz dazu?" }
], FIT_HUHN_LETZT = -1;
function fitHuhnTipp() {
  const sh = aktuellesSheet(), hu = sh && sh.querySelector(".fit-huhn"), bl = sh && sh.querySelector(".fit-huhn-blase"); if (!hu) return;
  const n = FIT_HUHN_AKT.length; let i = Math.floor(Math.random() * (n - 1)); if (FIT_HUHN_LETZT >= 0 && i >= FIT_HUHN_LETZT) i++;
  FIT_HUHN_LETZT = i; const a = FIT_HUHN_AKT[i];
  hu.className = "fit-huhn"; clearTimeout(hu._t);
  if (!REDUCED()) { void hu.getBoundingClientRect(); hu.classList.add("akt", "akt-" + a.id); hu._t = setTimeout(() => hu.classList.remove("akt", "akt-" + a.id), 1500); }
  hu.dataset.akt = a.id;
  if (bl) { bl.textContent = a.t; bl.classList.add("zeigt"); clearTimeout(bl._t); bl._t = setTimeout(() => bl.classList.remove("zeigt"), 3400); }
}

/* ---------- Abschnitte des Keller-Blatts ---------- */
var FIT_SEB_SAETZE = ["Sebastian hat neue Kisten gebracht.", "Sebastian war da: alles hingeräumt, Etiketten nach vorn.", "Sebastian hat das Leergut mitgenommen und neue Kisten hingestellt.", "Frische Kisten von Sebastian stehen bereit."];
function fitSebastianHTML() {
  const schon = fitFlaschenHeute(), satz = FIT_SEB_SAETZE[hash32("seb" + heute()) % FIT_SEB_SAETZE.length];
  return `<div class="bogen fit-seb"><div class="fit-seb-kopf"><span class="fit-seb-bild fig-idle">${sebastianSVG(68)}</span><div><span class="c-kicker">Sebastian</span><p style="margin:2px 0 0">${esc(satz)}</p></div></div>
    <p class="klein fit-regel"><span aria-hidden="true">${ic("flasche")}${ic("flasche")}</span> Deine Regel: drei links, drei rechts. Lieber zweimal gehen als einmal schwer.</p>
    ${schon ? `<p class="fit-schon">${ic("haken")} Heute schon hochgetragen. Prima!</p>` : `<button class="knopf haupt voll" data-act="fit-flaschen">${ic("flasche")} Flaschen hochgetragen</button>`}
    <button class="knopf leise" data-act="fit-seb-anruf">Bei Sebastian bestellen (zum Spaß)</button></div>`;
}
/* „Meiner“ (Lücken-Team B2): Rita stellt sich aus den (bauchschonenden) Übungen selbst etwas zusammen. Die Dosis kommt aus
   ihrer Stufe (F.plan, sonst Start). F.plan bleibt eine der drei Stufen – „Meiner“ ist nur eine Auswahl obendrauf. */
function fitMein() { const F = fitS(); return Array.isArray(F.mein) ? F.mein.filter(u => FIT_UEB[u]) : []; }
function fitMeinHTML() {
  const F = fitS(), mein = fitMein(), basis = F.plan || "start";
  const dosis = ex => ex.dosis[basis] || ex.dosis.aufbau || ex.dosis.weiter || "";
  const teile = ["auf", "kraft", "aus"].map(t => {
    const ids = Object.keys(FIT_UEB).filter(u => FIT_UEB[u].teil === t && mein.includes(u)); if (!ids.length) return "";
    return `<h3 class="fit-teil">${FIT_TEIL[t]}</h3><div class="liste">${ids.map(u => { const ex = FIT_UEB[u];
      return `<button class="liste-zeile fit-zeile" data-act="fit-uebung" data-id="${u}"><span class="fit-mini-rund">${fitBildKlein(u, 50)}</span><span class="text"><span class="titel">${esc(ex.name)}</span><br><span class="unter">${esc(dosis(ex))}</span></span>${ic("pfeil", "pfeil")}</button>`; }).join("")}</div>`;
  }).join("");
  return `<p class="klein" style="margin:8px 0 0">${mein.length ? `<span style="font-weight:700">Dein eigener Plan</span> · ${mein.length} ${mein.length === 1 ? "Übung" : "Übungen"}, so oft wie bei ${esc(FIT_PLAENE[basis].name)}.` : "Stell dir deinen eigenen Plan zusammen: Tipp an, was du magst. Alles hier ist bauchschonend."}</p>
    ${teile}
    <h3 class="fit-teil">${mein.length ? "Dazunehmen oder rausnehmen" : "Aussuchen"}</h3><div class="chips fit-mein-wahl" role="group" aria-label="Übungen für deinen Plan">${Object.keys(FIT_UEB).map(u => chip(mein.includes(u), FIT_UEB[u].name, `data-act="fit-mein" data-id="${u}"`)).join("")}</div>`;
}
function fitPlanHTML(wahl) {
  if (wahl === "mein") return fitPlanChips("mein") + fitMeinHTML() + fitDaheimHTML() + `<div class="stapel fit-plan-knoepfe"><button class="knopf haupt voll" data-act="eintragen" data-t="krafttraining">${ic("hantel")} Training eintragen</button></div>`;
  const F = fitS(), id = FIT_PLAENE[wahl] ? wahl : fitPlan(), P = FIT_PLAENE[id], gewaehlt = F.plan === id;
  const teile = ["auf", "kraft", "aus"].map(t => {
    const ids = P.ids.filter(u => FIT_UEB[u].teil === t); if (!ids.length) return "";
    return `<h3 class="fit-teil">${FIT_TEIL[t]}</h3><div class="liste">${ids.map(u => { const ex = FIT_UEB[u];
      return `<button class="liste-zeile fit-zeile" data-act="fit-uebung" data-id="${u}"><span class="fit-mini-rund">${fitBildKlein(u, 50)}</span><span class="text"><span class="titel">${esc(ex.name)}</span><br><span class="unter">${esc(ex.dosis[id] || "")}</span></span>${ic("pfeil", "pfeil")}</button>`; }).join("")}</div>`;
  }).join("");
  return `${fitPlanChips(id)}
    <p class="klein" style="margin:8px 0 0"><span style="font-weight:700">${esc(P.name)}, ${esc(P.dauer)}</span> · ${esc(P.unter)}</p>
    ${fitDaheimHTML()}
    ${teile}
    <div class="stapel fit-plan-knoepfe">${gewaehlt ? `<p class="fit-schon">${ic("haken")} Das ist dein Plan.</p>` : `<button class="knopf zweit voll" data-act="fit-plan-nehmen" data-id="${id}">${ic("haken")} Diesen Plan nehm ich</button>`}
    <button class="knopf haupt voll" data-act="eintragen" data-t="krafttraining">${ic("hantel")} Training eintragen</button></div>`;
}
function fitPlanChips(id) {
  const F = fitS();
  return `<div class="chips fit-plan-wahl" role="group" aria-label="Stufe wählen">${FIT_PLAN_IDS.map(p => chip(p === id, FIT_PLAENE[p].name + (F.plan === p ? " · deiner" : ""), `data-act="fit-plan-zeig" data-id="${p}"`)).join("")}${chip(id === "mein", "Meiner" + (fitMein().length ? " · " + fitMein().length : ""), `data-act="fit-plan-zeig" data-id="mein"`)}</div>`;
}
/* Lücken-Team B1: Rita macht Kraft auch in ihrer Morgengymnastik zu Hause */
function fitDaheimHTML() {
  return `<p class="klein fit-daheim">${ic("haus")}<span>Geht auch zu Hause bei der Morgengymnastik: Stuhl, Wand, zwei Flaschen. Runter musst du nur fürs Ergometer.</span></p>`;
}
function fitKZusatz(k) {
  const F = fitS();
  if (k.id === "zeit") return `<div class="chips fit-zeit">${Object.entries(FIT_ZEITEN).map(([z, v]) => chip(F.zeit === z, v.name, `data-act="fit-zeit" data-id="${z}"`)).join("")}</div>`;
  if (k.id === "nachbarin" && !F.k.nachbarin && !(S.liste || []).some(x => x && x.fit === "nachbarin" && !x.erledigt)) return `<button class="knopf klein leise fit-k-extra" data-act="fit-nachbarin-liste">Auf meine To-do-Liste</button>`;
  if (k.id === "gewohnheit" && !F.k.gewohnheit) return `<button class="knopf klein zweit fit-k-extra" data-act="fit-gewohnheit">${ic("plus")} Mit einem Tipp anlegen</button>`;
  if (k.id === "erstes" && !F.k.erstes) return `<button class="knopf klein zweit fit-k-extra" data-act="eintragen" data-t="krafttraining">Training eintragen</button>`;
  return "";
}
function fitKUnter(k) {
  const F = fitS(), an = !!F.k[k.id];
  if (an && k.id === "zeit" && F.zeit) return FIT_ZEITEN[F.zeit].name + " · " + FIT_ZEITEN[F.zeit].unter;
  if (an && k.id === "gewohnheit") { const g = fitGewohnheit(); if (g) return `${fitTageText(g.tage) || "Deine Tage"}${g.zeit ? " um " + g.zeit.replace(/^0/, "") : ""} · ändern unter Mein Tag › Ändern`; }
  return k.unter;
}
function fitKuemmerHTML() {
  const F = fitS(), n = FIT_KUEMMER.filter(k => F.k[k.id]).length;
  return `<p class="klein" style="margin:0 0 10px">${n === FIT_KUEMMER.length ? "Alles erledigt. Der Keller gehört dir." : `${n} von ${FIT_KUEMMER.length} erledigt.`}</p>
    <div class="liste fit-kuemmer">${FIT_KUEMMER.map(k => { const an = !!F.k[k.id];
      return `<div class="fit-k-zeile${an ? " fit-k-an" : ""}"><button class="liste-zeile" data-act="fit-k" data-id="${k.id}" data-fb="auswahl" aria-pressed="${an}" aria-label="${esc(k.text)} – ${an ? "erledigt, antippen zum Zurücknehmen" : "offen, antippen zum Abhaken"}">${ic(an ? "boxhaken" : "box", "icon fit-box")}<span class="text"><span class="titel">${esc(k.text)}</span><br><span class="unter">${esc(fitKUnter(k))}</span></span></button>${fitKZusatz(k)}</div>`; }).join("")}</div>`;
}
/* Der nächste offene Punkt steht direkt unter dem Raumbild (UX Muss 10) */
function fitNaechstHTML() {
  const offen = fitOffen(); if (!offen.length) return `<div id="fit-naechst" hidden></div>`;
  const k = offen[0], z = k.id === "plan" ? `<button class="knopf klein zweit fit-k-extra" data-act="fit-zur-liste" data-ziel="fit-plan">Pläne ansehen</button>` : fitKZusatz(k), selbst = ["nachbarin", "stufe", "handtuch"].includes(k.id);
  return `<div class="bogen fit-naechst" id="fit-naechst"><span class="c-kicker">Als Nächstes</span><p class="fit-naechst-titel">${esc(k.text)}</p><p class="klein" style="margin:2px 0 0">${esc(k.unter)}</p>
    <div class="fit-naechst-knoepfe">${z}${selbst ? `<button class="knopf klein zweit fit-k-extra" data-act="fit-k" data-id="${k.id}">${ic("haken")} Erledigt</button>` : ""}<button class="knopf klein leise fit-k-extra" data-act="fit-zur-liste">Was noch fehlt · ${offen.length}</button></div></div>`;
}
function fitRegelnHTML() {
  return `<div class="bogen mulde fit-regeln"><h3 style="margin:0 0 6px">Spielregeln – bauchschonend</h3><ul>
    <li>Ausatmen, wenn’s anstrengt. Nie pressen.</li><li>Bauch bleibt locker: keine Planks, Crunches, Sit-ups.</li>
    <li>Husten, Niesen, Heben: Hand auf den Bauch – schont die Naht ums Stoma.</li>
    <li>Nichts über 5 kg. Aufteilen: drei links, drei rechts. Zum Üben reichen Flaschen mit 0,5 bis 1,5 l.</li>
    <li>Aus dem Liegen über die Seite aufstehen.</li></ul>
    <p class="klein" style="margin:8px 0 0">Im Zweifel kurz mit deiner Ärztin oder der Stomatherapeutin abstimmen – zeig ihnen einfach den Plan.</p></div>`;
}
function fitKellerInhalt() {
  return `${fitRaumHTML()}${fitNaechstHTML()}
    <section class="fit-abschnitt">${fitSebastianHTML()}</section>
    <section class="fit-abschnitt" id="fit-plan"><h2 class="fit-h">Mein Trainingsplan</h2><div id="fit-plan-inhalt">${fitPlanHTML(FIT_PLAN_SICHT)}</div></section>
    <section class="fit-abschnitt">${fitRegelnHTML()}</section>
    <section class="fit-abschnitt" id="fit-kuemmer"><h2 class="fit-h">Was noch fehlt</h2><div id="fit-kuemmer-inhalt">${fitKuemmerHTML()}</div></section>`;
}
var FIT_PLAN_SICHT = "";
function fitKellerSheet() {
  const F = fitS(); if (!F.gesehen) { F.gesehen = heute(); speichern(); }
  FIT_PLAN_SICHT = F.plan || "start"; FIT_INFO = "";
  sheet({ titel: "Fitnessraum im Keller", inhalt: fitKellerInhalt(), id: "keller" });
  if (!REDUCED()) setTimeout(fitHuhnHops, 450); // einmal kurz belebt, dann still (bis aufs Figuren-Idle)
}
function fitNeuZeichnen() {
  const sh = SHEETS.find(s => s.id === "keller"); if (!sh) return;
  const p = sh.sh.querySelector("#fit-plan-inhalt"), k = sh.sh.querySelector("#fit-kuemmer-inhalt"), s = sh.sh.querySelector(".fit-seb"), i = sh.sh.querySelector("#fit-info");
  if (p) p.innerHTML = fitPlanHTML(FIT_PLAN_SICHT); if (k) k.innerHTML = fitKuemmerHTML(); if (s) s.outerHTML = fitSebastianHTML(); if (i) i.innerHTML = fitInfoHTML(FIT_INFO);
  const n = sh.sh.querySelector("#fit-naechst"); if (n) n.outerHTML = fitNaechstHTML();
  const bank = sh.sh.querySelector(".fit-raum"); if (bank) { const neu = document.createElement("div"); neu.innerHTML = fitRaumSVG(); bank.querySelector("svg").replaceWith(neu.firstElementChild); }
  armHaptics(); if (typeof figurenMalen === "function") figurenMalen();
}
function fitMeinKnopf(id) { const drin = fitMein().includes(id);
  return `<button class="knopf zweit voll fit-mein-knopf" data-act="fit-mein" data-id="${id}" aria-pressed="${drin}">${ic(drin ? "haken" : "plus")} ${drin ? "In meinem Plan – antippen zum Rausnehmen" : "In meinen Plan"}</button>`; }
function fitUebungSheet(id) {
  const ex = FIT_UEB[id]; if (!ex) return;
  const stufen = FIT_PLAN_IDS.filter(p => ex.dosis[p]).map(p => `<li><span style="font-weight:700">${FIT_PLAENE[p].name}:</span> ${esc(ex.dosis[p])}</li>`).join("");
  const geraet = FIT_GERAETE.find(g => g.id === ex.geraet);
  sheet({ titel: ex.name, id: "fit-uebung", inhalt: `${fitFigurHTML(id)}
    <p style="margin-top:12px">${esc(ex.text)}</p>
    <h3 class="fit-teil">So oft</h3><ul class="fit-dosis">${stufen}</ul>
    <div class="bogen mulde fit-achte"><span class="c-kicker">Worauf achten</span><p style="margin:4px 0 0">${esc(ex.achte)}</p></div>
    ${geraet && geraet.ok !== "nein" && ex.geraet !== "trampolin" ? `<p class="klein">Im Keller: ${esc(geraet.name)}.</p>` : ""}
    ${fitMeinKnopf(id)}`,
    fuss: `<div class="stapel">${fitHeuteTrainiert() ? `<p class="fit-schon" style="justify-content:center">${ic("haken")} Training heute schon eingetragen</p>` : `<button class="knopf haupt voll" data-act="eintragen" data-t="krafttraining">${ic("hantel")} Heute gemacht – Training eintragen</button>`}</div>` });
  if (!REDUCED()) setTimeout(() => fitVormachen(id), 380);
}

/* ---------- Flaschen hochgetragen: Taler + ein kleiner Moment ---------- */
function fitFlaschen() {
  if (fitFlaschenHeute()) { toast("Heute ist schon gezählt.\nDer Rest hat Zeit bis morgen.", { dauer: 4000 }); return; }
  const r = eintragSpeichern({ t: "flaschen", tag: heute(), draussen: false, mut: false, notiz: "" });
  // Blindtest S4: im Fitnessraum bleiben – die Rückmeldung kommt als Toast, der Raum zeigt danach „Heute schon hochgetragen“
  const imRaum = r && typeof SHEETS !== "undefined" && SHEETS.some(s => s.id === "keller");
  if (!imRaum) { nachEintrag(r, "Eingetragen: Flaschen hochgetragen."); return; }
  const zu = alleSheetsZu; alleSheetsZu = function () { };
  try { nachEintrag(r, "Eingetragen: Flaschen hochgetragen."); } finally { alleSheetsZu = zu; }
  fitNeuZeichnen();
}
function fitFlaschenMoment() {
  // F2 (Reparatur): Die zwei Flaschen wippen einmal IM Toast, vor dem Text – nichts fliegt mehr über die Seite
  const t = document.querySelector(".toast .text"); if (!t || t.querySelector(".fit-toast-fl")) return;
  const fl = `<svg viewBox="0 0 24 40" width="13" height="22"><rect x="8" y="2" width="8" height="5" rx="1.4" fill="#2F5E8E"/><path d="M8.6 7 H15.4 L18 13 V36 Q18 38 16 38 H8 Q6 38 6 36 V13Z" fill="#BFDCEB" stroke="#7FA8BE" stroke-width="1"/><rect x="6" y="20" width="12" height="8" fill="#E2A93B" opacity=".9"/></svg>`;
  const m = document.createElement("span"); m.className = "fit-toast-fl" + (REDUCED() ? "" : " wippt"); m.setAttribute("aria-hidden", "true"); m.innerHTML = fl + fl;
  t.prepend(m); if (!REDUCED()) setTimeout(() => m.classList.remove("wippt"), 1100);
}

/* ---------- „Neu für dich“: einmal der Hinweis auf den Raum, danach höchstens jeden zweiten Tag der nächste offene Punkt ---------- */
function fitNfdKarte() {
  if (!S.onboard) return null;
  const F = fitS(), h = heute();
  if (h === S.start || F.nfd.weg === h) return null;
  if (F.nfd.zuletzt && F.nfd.zuletzt !== h && Math.round((tagDatum(h) - tagDatum(F.nfd.zuletzt)) / 864e5) < 2) return null; // höchstens jeden zweiten Tag
  if (!F.gesehen) return { id: "fit:neu", html: `<div class="hinweis fit-nfd" role="note"><span class="nfd-huhn fit-nfd-bild" aria-hidden="true">${sebastianSVG(44)}</span><p style="margin:0">Neu im Bild: Unten im Keller ist jetzt der Fitnessraum – mit Ergometer, Bank und Sebastians Kisten. Tipp im Bild auf das Kellerfenster unten am Haus oder gleich hier.</p><div class="zeile zwischen"><button class="knopf klein zweit" data-act="fit-auf">Zum Fitnessraum</button><button class="knopf klein leise" data-act="fit-nfd-weg">Später</button></div></div>` };
  fitAutoHaken(true);
  const offen = fitOffen(); if (!offen.length) return null;
  const k = offen[0];
  return { id: "fit:" + k.id, html: `<div class="hinweis fit-nfd" role="note">${S.huhn ? `<span class="nfd-huhn" aria-hidden="true">${huhnSVG({ gr: 40, kopf: true })}</span>` : ""}<p style="margin:0"><span style="font-weight:700">Fitnessraum:</span> ${esc(k.text)}. <span class="klein">${esc(k.unter)}</span></p><div class="zeile zwischen" style="flex-wrap:wrap;gap:8px"><button class="knopf klein zweit" data-act="fit-auf">Zum Fitnessraum</button>${["nachbarin", "stufe", "handtuch"].includes(k.id) ? `<button class="knopf klein zweit" data-act="fit-k" data-id="${k.id}" data-nfd="1">${ic("haken")} Erledigt</button>` : ""}<button class="knopf klein leise" data-act="fit-nfd-weg">Später</button></div></div>` };
}

/* ---------- Mein Tag: Gewohnheit mit einem Tipp ---------- */
function fitGewohnheitAnlegen() {
  const F = fitS(); let g = fitGewohnheit();
  if (!g) {
    g = { id: "g" + Date.now().toString(36), name: "Training im Keller", icon: "hantel", tage: (FIT_PLAN_TAGE[fitPlan()] || [2, 5]).slice(), zeit: F.zeit ? FIT_ZEITEN[F.zeit].uhr : "", t: "krafttraining", neu: heute() };
    S.gewohnheiten = Array.isArray(S.gewohnheiten) ? S.gewohnheiten : []; S.gewohnheiten.push(g);
  }
  F.gw = g.id; fitAutoHaken(true);
  const lohn = fitLohnPruefen(); speichern(); haptik("erfolg");
  fitNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
  toast(`Steht in Mein Tag: ${fitTageText(g.tage)}${g.zeit ? " um " + g.zeit.replace(/^0/, "") + " Uhr" : ""}.${lohn ? `\nAlles für den Keller erledigt: +${lohn} Taler` : ""}`, { erfolg: true, dauer: 4000 });
}

/* ---------- Aktionen ---------- */
function fitAktion(a, d, el) {
  switch (a) {
    case "fit-auf": fitKellerSheet(); return true;
    case "fit-geraet": fitGeraetTipp(d.id); return true;
    case "fit-huhn": fitHuhnTipp(); return true;
    case "fit-uebung": fitUebungSheet(d.id); return true;
    case "fit-vormachen": fitVormachen(d.id); return true;
    case "fit-plan-zeig": FIT_PLAN_SICHT = FIT_PLAN_IDS.includes(d.id) || d.id === "mein" ? d.id : "start"; fitNeuZeichnen(); return true;
    case "fit-mein": { const F = fitS(); if (!FIT_UEB[d.id]) return true; if (!Array.isArray(F.mein)) F.mein = [];
      const drin = F.mein.includes(d.id); F.mein = drin ? F.mein.filter(u => u !== d.id) : F.mein.concat(d.id); speichern(); haptik("auswahl");
      if (SHEETS.some(x => x.id === "keller")) fitNeuZeichnen();
      const knopf = aktuellesSheet() && aktuellesSheet().querySelector(".fit-mein-knopf"); if (knopf) { knopf.outerHTML = fitMeinKnopf(d.id); armHaptics(); }
      sag(drin ? `${FIT_UEB[d.id].name}: aus deinem Plan.` : `${FIT_UEB[d.id].name}: in deinem Plan.`); return true; }
    case "fit-plan-nehmen": { const F = fitS(), alt = F.plan || "start"; F.plan = FIT_PLAN_IDS.includes(d.id) ? d.id : "start"; FIT_PLAN_SICHT = F.plan;
      // Erinnerungstage mitziehen – nur, wenn Rita sie nicht selbst geändert hat
      const g = fitGewohnheit(); if (g && JSON.stringify(g.tage) === JSON.stringify(FIT_PLAN_TAGE[alt])) g.tage = FIT_PLAN_TAGE[F.plan].slice();
      fitAutoHaken(true); const lohn = fitLohnPruefen(); speichern(); haptik("erfolg"); fitNeuZeichnen();
      toast(`Dein Plan: ${FIT_PLAENE[F.plan].name}.${lohn ? `\nAlles für den Keller erledigt: +${lohn} Taler` : ""}`, { erfolg: true, dauer: 4000 }); return true; }
    case "fit-zeit": { const F = fitS(); F.zeit = FIT_ZEITEN[d.id] ? d.id : ""; fitAutoHaken(true);
      const g = fitGewohnheit(); if (g && F.zeit) g.zeit = FIT_ZEITEN[F.zeit].uhr;
      const lohn = fitLohnPruefen(); speichern(); haptik("auswahl"); fitNeuZeichnen(); render({ halteScroll: true, ohneAnim: true });
      if (lohn) toast(`Alles für den Keller erledigt: +${lohn} Taler`, { erfolg: true, dauer: 4000 }); else sag(`Uhrzeit: ${FIT_ZEITEN[F.zeit].name}.`); return true; }
    case "fit-k": { const F = fitS(), k = FIT_KUEMMER.find(x => x.id === d.id); if (!k) return true;
      if (F.k[k.id]) { delete F.k[k.id]; speichern(); fitNeuZeichnen(); sag(`${k.text}: wieder offen.`); return true; }
      F.k[k.id] = heute(); const lohn = fitLohnPruefen(); speichern(); haptik("erfolg"); fitNeuZeichnen();
      if (d.nfd || !SHEETS.some(s => s.id === "keller")) render({ halteScroll: true, ohneAnim: true });
      const naechst = fitOffen()[0];
      toast(`Erledigt: ${k.text}.${lohn ? `\nAlles für den Keller erledigt: +${lohn} Taler` : naechst && d.nfd ? `\nAls Nächstes: ${naechst.text}` : ""}`, { erfolg: true, dauer: 4000 }); return true; }
    case "fit-zur-liste": { const z = aktuellesSheet() && aktuellesSheet().querySelector(d.ziel === "fit-plan" ? "#fit-plan" : "#fit-kuemmer"); if (z) { haptik("auswahl"); imBlattZeigen(z, "start"); if (!REDUCED()) { z.classList.remove("hinweis-puls"); void z.offsetWidth; z.classList.add("hinweis-puls"); setTimeout(() => z.classList.remove("hinweis-puls"), 1300); } } return true; }
    case "fit-gewohnheit": fitGewohnheitAnlegen(); return true;
    case "fit-nachbarin-liste": { S.liste = Array.isArray(S.liste) ? S.liste : [];
      if (!S.liste.some(x => x && x.fit === "nachbarin" && !x.erledigt)) S.liste.push({ id: "l" + Date.now().toString(36), text: "Nachbarin fragen: Bank auf leichte Gewichte umbauen", neu: heute(), fit: "nachbarin" });
      speichern(); haptik("erfolg"); fitNeuZeichnen(); render({ halteScroll: true, ohneAnim: true }); toast("Steht auf deiner To-do-Liste.", { erfolg: true, dauer: 4000 }); return true; }
    case "fit-flaschen": fitFlaschen(); return true;
    case "fit-seb-anruf": if (typeof telStarten === "function") telStarten("sebastian"); return true;
    case "fit-nfd-weg": { const F = fitS(); F.nfd.weg = heute(); F.nfd.zuletzt = heute(); speichern(); render({ halteScroll: true, ohneAnim: true }); toast("Gut, ein andermal. Der Keller läuft nicht weg.", { dauer: 4000 }); return true; }
  }
  return false;
}

/* ============================================================
   Einhängen (Wrapper, wie kurse.js und meintag.js)
   ============================================================ */
(function () {
  const alt = aktion;
  aktion = function (a, d, el, ev) {
    if (typeof a === "string" && a.startsWith("fit-")) { try { if (fitAktion(a, d || {}, el)) return; } catch (e) { console.warn(e); return; } }
    return alt(a, d, el, ev);
  };
})();
/* Bild: Tipp aufs Kellerfenster */
(function () {
  if (typeof ortSheet !== "function") return;
  const alt = ortSheet;
  ortSheet = function (reg) { if (reg && reg.ort === "keller") { fitKellerSheet(); return; } return alt(reg); };
})();
(function () {
  if (typeof bildBeschreibung !== "function") return;
  const alt = bildBeschreibung;
  bildBeschreibung = function (M) { const z = alt(M); try { z.splice(2, 0, "Unten am Flügel ein Kellerfenster: dahinter der Fitnessraum."); } catch (e) { } return z; };
})();
/* Flaschen: nur der erste Eintrag am Tag bringt Wirkung und Taler */
(function () {
  const alt = rechneWirkung;
  rechneWirkung = function (e, vorher) { if (e && e.t === "flaschen" && (vorher || []).some(x => x && x.t === "flaschen")) return 0; return alt(e, vorher); };
})();
/* Rückmeldung: Hühnchens Satz zum Krafttraining, Flaschen-Moment, Kümmer-Haken „erstes Training“ */
(function () {
  const alt = nachEintrag;
  nachEintrag = function (r, text) {
    FIT_NACH = r && r.e ? r.e.t : "";
    let lohn = 0;
    if (FIT_NACH === "krafttraining" && fitAutoHaken()) { lohn = fitLohnPruefen(); speichern(); }
    try { return alt(r, text); }
    finally {
      if (FIT_NACH === "flaschen" && r && r.e && r.e.taler > 0) setTimeout(fitFlaschenMoment, 60);
      if (lohn) setTimeout(() => toast(`Alles für den Keller erledigt: +${lohn} Taler`, { erfolg: true, dauer: 4000 }), 3500);
      FIT_NACH = "";
    }
  };
  const hr = huehnchenReagiert;
  huehnchenReagiert = function (ort) {
    if (FIT_NACH === "krafttraining") { const t = FIT_HUHN_KRAFT[Math.floor(Math.random() * FIT_HUHN_KRAFT.length)]; S.huhnSagt = { tag: heute(), text: t }; speichern(); return t; }
    return hr(ort);
  };
})();
/* Zuhause: Karte „Fitnessraum im Keller“ (UX C2/D: .ort-karte, eine Unterzeile). Eingebaut von zuhauseEinstiege() (skins.js);
   nur wenn es die (noch) nicht gibt, steckt sie wie bisher vor der Stufen-Karte. */
function fitKarteHTML() {
  const F = fitS(), naechst = fitOffen()[0];
  const unter = naechst ? `Als Nächstes: ${naechst.text}` : `Dein Plan: ${FIT_PLAENE[fitPlan()].name}`;
  const mini = fitRaumSVG().replace(/<svg class="fit-raum-svg" viewBox="0 0 360 240" role="img" aria-label="[^"]*">/, '<svg class="fit-raum-mini" viewBox="60 96 190 144" preserveAspectRatio="xMidYMid slice" aria-hidden="true">');
  return `<button class="kachel breit ort-karte fit-karte" data-act="fit-auf"><span class="ort-bild fit-karte-bild" aria-hidden="true">${mini}</span><span class="ort-text"><span class="titel">Fitnessraum im Keller</span><span class="unter">${esc(unter)}</span></span>${ic("pfeil", "pfeil")}</button>`;
}
(function () {
  const alt = viewLichtung;
  viewLichtung = function () {
    const h = alt();
    if (typeof zuhauseEinstiege === "function" || h.includes('data-act="fit-auf"')) return h;
    try {
      const karte = `<section class="abschnitt">${fitKarteHTML()}</section>`;
      const i = h.indexOf(`<section class="abschnitt"><div class="bogen stufe-karte">`);
      return i >= 0 ? h.slice(0, i) + karte + h.slice(i) : h + karte;
    } catch (e) { return h; }
  };
})();
/* „Neu für dich“ */
(function () {
  const altK = neuFuerDichKandidaten, altP = nfdPrio, altH = neuFuerDichHTML;
  nfdPrio = function (id) { return String(id).startsWith("fit:") ? (String(id) === "fit:neu" ? 3.4 : 3.6) : altP(id); };
  neuFuerDichKandidaten = function (tf) {
    const k = altK(tf);
    try { const f = fitNfdKarte(); if (f) { k.push(f); k.sort((a, b) => nfdPrio(a.id) - nfdPrio(b.id)); } } catch (e) { }
    return k;
  };
  neuFuerDichHTML = function (tf) {
    const html = altH(tf);
    try { if (html && html.includes("fit-nfd")) { const F = fitS(); if (F.nfd.zuletzt !== heute()) { F.nfd.zuletzt = heute(); } } } catch (e) { }
    return html;
  };
})();
/* Telefon und Besuche: Sebastian */
(function () {
  if (typeof TEL_WER === "object") TEL_WER.sebastian = "Sebastian";
  if (typeof TEL_REIHE !== "undefined" && Array.isArray(TEL_REIHE) && !TEL_REIHE.includes("sebastian")) TEL_REIHE.push("sebastian");
  if (typeof telBild === "function") { const alt = telBild; telBild = function (wer, gr) { return wer === "sebastian" ? sebastianSVG(gr) : alt(wer, gr); }; }
  if (typeof ER_WER === "object") ER_WER.sebastian = "Sebastian";
  if (typeof ER_TSCHUESS === "object") ER_TSCHUESS.sebastian = "Tschüss, Sebastian!";
  if (typeof EI_WER === "object") EI_WER.sebastian = "Sebastian";
  if (typeof erFigur === "function") { const alt = erFigur; erFigur = function (wer, gr) { return wer === "sebastian" ? sebastianSVG(gr) : alt(wer, gr); }; }
  if (typeof D === "object" && Array.isArray(D.anrufe) && !D.anrufe.some(a => a && a.wer === "sebastian")) D.anrufe.push(
    { id: "seb-01", wer: "sebastian", thema: "Bestellen",
      knoten: {
        start: { sagt: "Getränke-Sebastian, guten Tag! Ah, Rita! Was darf’s sein?", antworten: [{ text: "Erst das Leergut: zwei Kisten.", weiter: "k2" }, { text: "Zwei Kisten Wasser, bitte.", weiter: "k3" }] },
        k2: { sagt: "Zwei Kisten Leergut, notiert. Und was soll dafür rein?", antworten: [{ text: "Wasser, mit wenig Sprudel.", weiter: "k3" }, { text: "Wasser und eine Kiste Apfelschorle.", weiter: "k4" }] },
        k3: { sagt: "Wasser, wenig Sprudel. Die Glasflaschen wie immer?", antworten: [{ text: "Ja, die schmecken besser.", weiter: "k5" }, { text: "Ja, und bitte in den Keller.", weiter: "k5" }] },
        k4: { sagt: "Apfelschorle! Dann wird’s im Keller ja fast festlich.", antworten: [{ text: "Man gönnt sich ja sonst nichts.", weiter: "k5" }, { text: "Für Besuch.", weiter: "k5" }] },
        k5: { sagt: "Ich komm nach Feierabend vorbei und stell dir alles hin – links Wasser, rechts der Rest.", antworten: [{ text: "Wie immer. Danke!", weiter: "k6" }, { text: "Und das Leergut nimmst du mit?", weiter: null }] },
        k6: { sagt: "Und hoch trägst du wieder drei links, drei rechts? Dann stell ich sie dir passend hin.", antworten: [{ text: "Genau so, drei und drei.", weiter: null }, { text: "Du kennst mich.", weiter: null }] }
      }, schluss: "Klar, das Leergut nehm ich mit. Bis heute Abend, Rita!" },
    { id: "seb-02", wer: "sebastian", thema: "Nachfragen",
      knoten: {
        start: { sagt: "Hallo Rita, Sebastian hier. Ich bin morgen in deiner Ecke – brauchst du was?", antworten: [{ text: "Gut, dass du fragst!", weiter: "k2" }, { text: "Nein, es ist noch alles da.", weiter: "k4" }] },
        k2: { sagt: "Ich hör. Erst Leergut, dann Wunsch – so vergess ich nichts.", antworten: [{ text: "Eine Kiste Leergut, eine Kiste Wasser.", weiter: "k3" }, { text: "Diesmal nur Wasser.", weiter: "k3" }] },
        k3: { sagt: "Notiert. Ich stell’s dir hin, so wie du’s magst.", antworten: [{ text: "Etiketten nach vorn!", weiter: "k5" }, { text: "Danke dir!", weiter: null }] },
        k4: { sagt: "Gut. Meld dich einfach, wenn’s knapp wird.", antworten: [{ text: "Bis nächste Woche!", weiter: null }] },
        k5: { sagt: "Etiketten nach vorn, ich weiß doch. Ordnung muss sein.", antworten: [{ text: "Genau so.", weiter: null }] }
      }, schluss: "Bis bald, Rita!" });
  if (typeof EREIGNISSE !== "undefined" && Array.isArray(EREIGNISSE)) {
    const neu = [
      { id: "seb-kisten", wer: "sebastian", zeilen: ["Tach, Rita! Neue Kisten stehen unten im Keller.", "Links Wasser, rechts Saft. Das Leergut hab ich mitgenommen."],
        antworten: [{ text: "Danke dir!", sagt: "Gern. Drei links, drei rechts, wie immer?", effekt: "herzen" }, { text: "Wie viel war’s?", sagt: "Steht auf dem Zettel an der Kiste. Mit Feierabend-Aufschlag, wie immer." }] },
      { id: "seb-ordnung", wer: "sebastian", zeilen: ["Ich hab alles so hingeräumt, wie du’s magst:", "Etiketten nach vorn, Sprudel nach links."],
        antworten: [{ text: "Perfekt!", sagt: "Sag ich doch. Dein Regal kenn ich inzwischen auswendig.", effekt: "konfetti" }, { text: "Und der Saft?", sagt: "Steht rechts. Ganz rechts. Versprochen." }] },
      { id: "seb-bestellen", wer: "sebastian", zeilen: ["Kurze Erinnerung vom Getränkedienst:", "Wenn was fehlt, einfach anrufen. Leergut ansagen, Wunsch ansagen, fertig."],
        antworten: [{ text: "Gleich mal anrufen", sagt: "Ich geh schon mal ans Telefon.", aktion: "tel:sebastian" }, { text: "Hab noch genug", sagt: "Sehr gut. Dann bis zum nächsten Mal!" }] },
      { id: "seb-tragen", wer: "sebastian", wenn: () => (S.eintraege || []).some(e => e && e.t === "flaschen"), zeilen: ["Die Kisten werden leerer, hab ich gesehen.", "Du trägst fleißig hoch, was?"],
        antworten: [{ text: "Drei links, drei rechts", sagt: "Genau richtig. Die schweren Kisten bleiben meine Sache.", effekt: "herzen" }, { text: "Fast ein Fitnessprogramm", sagt: "Ist es ja auch! Nur mit Sprudel." }] },
      { id: "seb-frost", wer: "sebastian", wann: { monate: [11, 12, 1, 2] }, zeilen: ["Bei Frost nichts auf den Balkon stellen, ne?", "Sonst gibt’s Sprudel am Stiel."],
        antworten: [{ text: "Steht alles im Keller", sagt: "Dann haben es die Flaschen da unten gemütlich. Kühl, aber nicht eisig." }, { text: "Sprudel am Stiel!", sagt: "Genau. Im Keller friert nichts ein.", effekt: "schnee" }] }
    ];
    for (const e of neu) if (!EREIGNISSE.some(x => x.id === e.id)) EREIGNISSE.push(e);
  }
})();
/* Mein Tag: Vorschläge, Symbole und Tätigkeiten (meintag.js wird später ausgewertet – deshalb nach dem Laden) */
setTimeout(function () {
  try {
    if (typeof MT_ICONS !== "undefined" && Array.isArray(MT_ICONS)) for (const n of ["hantel", "flasche"]) if (!MT_ICONS.includes(n)) MT_ICONS.push(n);
    if (typeof MT_ICON_NAMEN === "object") { MT_ICON_NAMEN.hantel = "Hantel"; MT_ICON_NAMEN.flasche = "Flasche"; }
    if (typeof MT_TAT !== "undefined" && Array.isArray(MT_TAT)) for (const n of ["krafttraining", "flaschen"]) if (!MT_TAT.includes(n)) MT_TAT.push(n);
    if (typeof MT_VORSCHLAEGE !== "undefined" && Array.isArray(MT_VORSCHLAEGE)) {
      if (!MT_VORSCHLAEGE.some(v => v.t === "krafttraining")) MT_VORSCHLAEGE.push({ name: "Training im Keller", icon: "hantel", t: "krafttraining" });
      if (!MT_VORSCHLAEGE.some(v => v.t === "flaschen")) MT_VORSCHLAEGE.push({ name: "Flaschen hochtragen", icon: "flasche", t: "flaschen" });
    }
  } catch (e) { }
}, 0);
