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
  /* Sebastian-Gremium 29.12.: Getränke hochholen gehört zu Ritas Alltag – im Blatt „Etwas anderes eintragen“ steht es jetzt gleich
     nach „Spaziert“ (ohne Scrollen sichtbar), mit farbigem Symbol wie die Nachbarzeilen. Der Name bleibt (Einträge, Statistik). */
  // Max 29.12.: Flaschen ist eher selten – steht logisch nach „Auf den Beinen im Alltag“; wer es oft macht, findet es oben unter „Oft bei dir“
  if (g && Array.isArray(g.ids)) { const i = g.ids.indexOf("flaschen"); if (i >= 0) g.ids.splice(i, 1); const a = g.ids.indexOf("alltag"); g.ids.splice(a >= 0 ? a + 1 : g.ids.length, 0, "flaschen"); }
  try { if (typeof ICF === "object" && !ICF.getraenk) ICF.getraenk = [0, 14].map(x => `<g transform="translate(${x} 0)"><path class="f-s" opacity=".75" d="M14.6 6h4.8v5l3 5.4V40a2.6 2.6 0 0 1-2.6 2.6h-5.6A2.6 2.6 0 0 1 11.6 40V16.4l3-5.4Z"/><path class="f-b" d="M11.6 21h10.8v19a2.6 2.6 0 0 1-2.6 2.6h-5.6a2.6 2.6 0 0 1-2.6-2.6Z"/><rect class="f-w" x="11.6" y="26" width="10.8" height="7"/><rect class="f-B" x="14.2" y="3.6" width="5.6" height="3.8" rx="1"/></g>`).join("");
    const t = D.taetigkeiten.find(x => x.id === "flaschen"); if (t && ICF.getraenk) t.icon = "getraenk"; } catch (e) { }
  if (D.huehnchenReaktionen) D.huehnchenReaktionen.kiste = ["Flaschen oben, kein Ächzer. Ich hab zugeguckt.", "Lieber zweimal gehen als einmal schwer. Ich zähl die Stufen mit.",
    "Oben angekommen! Ich hätte nur den Deckel geschafft.", "Sebastian bringt, du trägst hoch. Teamarbeit!", "Drei links, drei rechts, schön im Gleichgewicht."];
  if (D.orte && !D.orte.keller) D.orte.keller = { name: "Der Fitnessraum", text: "Unten im Keller: Ergometer, Bank, Stepper und Sebastians Kisten. Durch die Tür sieht man den Tischtennisraum." };
})();
(function () { try { if (D.versteckt instanceof Set) { D.versteckt.add("SD298"); D.versteckt.add("SD292"); } else if (Array.isArray(D.versteckt)) D.versteckt.push("SD298", "SD292"); else D.versteckt = new Set(["SD298", "SD292"]); } catch (e) { } })();
/* Lücken-Team B3: bauchschonend auch bei den Körper-Ideen außerhalb des Kellers (ein Halbsatz, kein Warnton) */
(function () {
  const satz = { SD207: "Ruhig statt Rekordtempo: ausatmen beim Hochkommen, der Bauch bleibt locker.", SD208: "Ausatmen beim Anstrengen, der Bauch bleibt locker.", SD210: "Ausatmen beim Ziehen, der Bauch bleibt locker." };
  try { for (const x of (D.stattDaddeln || [])) if (x && satz[x.id] && !/Bauch bleibt locker/.test(x.text || "")) x.text = `${x.text} ${satz[x.id]}`; } catch (e) { }
})();
var FIT_HUHN_KRAFT = ["Kraft getankt! Ich hab im Keller nur zugeguckt.", "Unten geschwitzt, oben gefreut. So mag ich das.",
  "Stark! Ich bin richtig stolz auf dich.", "Bis zum nächsten Training. Ich freu mich schon."];

/* ---------- Die Übungen ----------
   Fachprüfung 29.11.: Soll-Winkel, Ansicht, Kontakt und Muskelgruppen je Übung.
   Jede Übung: Name, Anleitung, „Das arbeitet“, Dosis je Stufe, worauf achten, Gerät im Raum und die Figur (Keyframes).
   Figur: Sicht „seite“ (schaut nach rechts, Profilkopf), „vorn“ oder „hinten“. pose(q) macht aus den Keyframe-Zahlen Hüfte,
   Rumpfneigung, Arme und Beine (Winkel in Grad: 0 = nach unten, 90 = nach rechts; oder Ziel {z, k} per Zwei-Glied-Kinematik,
   k: +1 = Gelenk im Uhrzeigersinn, also Ellbogen unten/hinten; −1 = Knie nach vorn). fa = Sprunggelenkswinkel (90 = neutral),
   hd = Hände je nach Kontakt („flach“ an der Wand, „greif“ um Lehne/Griff/Geländer, „auf“ auf dem Oberschenkel, „locker“, „flasche“).
   takt = Dauer je Abschnitt in ms (Kraft: ca. 1 s hin, 2 s zurück). Hilfen (nur große Ansicht): pfeil = Bahn eines Gliedendes,
   ziel = gestrichelte Kontur des bewegten Glieds am Gipfel, ruecken = Stab am Rücken, linie = „nicht höher“,
   muskeln = was am Gipfel einmal warm aufleuchtet (nie der Bauch), atem = [von, bis] Keyframe-Abschnitt mit „ausatmen“. */
var FIT_SITZ = { hx: 50, hy: 80 }, FIT_SITZ_HOCH = 77.3; // Sitzen auf dem Stuhl (Seitenansicht), Sitzfläche oben bei y 81.5
var FIT_ERGO = { sattel: [47.5, 58], kurbel: [62, 92], r: 6.6, lenker: [67.8, 52.6] }; // Sattel hoch genug: Knie unten ~147°, Hüfte oben ~94° (kein Druck auf den Bauch)
var FIT_WAND = { x: 87, hand: [85.4, 45.2], ballen: [46.8, 105.1] };
/* Wandsitzen: Füße bei x 70; unten Schienbein senkrecht und Knie 105° → Hüfte bei hx; oben Knie 165° bei gleicher Hüft-x (Rücken bleibt an der Wand).
   Die Wandfläche liegt auf der Linie des Rückenstabs (5,15 hinter der Hüftachse): Hinterkopf, Brustwirbelsäule und Kreuzbein berühren sie. */
var FIT_WANDSITZ = (function () { const fuss = 70, k = 105 * Math.PI / 180, B = 19, knie = [fuss, 100.4 - B], hx = knie[0] - B * Math.sin(k), yUnten = knie[1] - B * -Math.cos(k);
  const D = B * Math.sqrt(2 - 2 * Math.cos(165 * Math.PI / 180)), yOben = 100.4 - Math.sqrt(D * D - (fuss - hx) * (fuss - hx));
  return { fuss, hx, yUnten, yOben, wand: hx - 5.15 }; })();
var FIT_LEHNE = [76, 55.4];     // Oberkante der Stuhllehne beim Fersenheben (sie steht hinter dem Stuhl)
var FIT_TREPPE = { kante: 64, tritt: 16, hoch: 9.3, boden: 104.5, gel: [72.6, 54.8], steig: .58 };
function fitStufeY(n) { return FIT_TREPPE.boden - FIT_TREPPE.hoch * n; }
function fitGelY(x) { return FIT_TREPPE.gel[1] - (x - FIT_TREPPE.gel[0]) * FIT_TREPPE.steig; }
/* Bein vom Fuß aus aufbauen (Füße stehen fest): Knöchel A, Sprunggelenk aw (Schienbein gegen den flachen Fuß), Knie kw → Knie und Hüfte */
function fitBeinVonUnten(A, aw, kw) {
  const r = fitRad(aw), knie = [A[0] + FIT_L.B2 * Math.cos(r), A[1] - FIT_L.B2 * Math.sin(r)], d = [-Math.cos(r), Math.sin(r)], k = fitRad(kw);
  const o = [d[0] * Math.cos(k) - d[1] * Math.sin(k), d[0] * Math.sin(k) + d[1] * Math.cos(k)];
  return { knie, huefte: [knie[0] + FIT_L.B1 * o[0], knie[1] + FIT_L.B1 * o[1]] };
}
function fitPolar(p, g, l) { const r = fitRad(g); return [p[0] + Math.sin(r) * l, p[1] + Math.cos(r) * l]; }
var FIT_UEB = {
  ergo: { name: "Ergometer locker", teil: "auf", geraet: "ergo",
    text: "Aufsteigen, wenn das Rad steht: mit Halt auf den Sattel, dann die Füße auf die Pedale. Den Sattel so hoch stellen, dass das Knie unten fast gestreckt ist. Kleinster Widerstand, ruhig treten, aufrecht sitzen. So locker, dass du nebenbei noch erzählen könntest.",
    arbeitet: "Oberschenkel vorn, Gesäß und Waden – und dein Kreislauf.",
    dosis: { start: "5 Minuten", aufbau: "6 Minuten", weiter: "7 Minuten" },
    achte: "Wird’s schwer, Widerstand runter – kein Bergauf-Gefühl. Ab- und aufsteigen immer mit Halt.",
    sicht: "seite", kf: [{ p: 0 }, { p: 360 }], takt: [2800], gipfel: 1, zwei: [{ p: 0 }, { p: 180 }], props: "ergo",
    pfeil: { kreis: true }, muskeln: ["quad1", "gesaess1", "wade1"], leuchtBei: .5,
    pose: q => { const E = FIT_ERGO, t = 7, P = { h: E.sattel, t, a: [{ z: [E.lenker[0] - .8, E.lenker[1] + .3], k: 1 }, { z: E.lenker, k: 1 }], b: [], fuss: [], hd: ["greif", "greif"] };
      for (const [i, a] of [[0, q.p + 180], [1, q.p]]) { // Fußballen auf dem Pedal, Sprunggelenk 88° oben … 100° unten
        const ball = [E.kurbel[0] + E.r * Math.sin(fitRad(a)), E.kurbel[1] - E.r * Math.cos(fitRad(a))], soll = 94 - 6 * Math.cos(fitRad(a));
        let w = 0, A = ball;
        for (let n = 0; n < 4; n++) { const r = fitRad(w); A = [ball[0] - (5.5 * Math.cos(r) - 4.6 * Math.sin(r)), ball[1] - (5.5 * Math.sin(r) + 4.6 * Math.cos(r))];
          const kn = fitIK(P.h, A, FIT_L.B1, FIT_L.B2, -1)[0]; w = Math.atan2(kn[1] - A[1], kn[0] - A[0]) * 180 / Math.PI + soll; }
        P.b[i] = { z: A, k: -1 }; P.fuss[i] = w; }
      return P; } },
  marsch: { name: "Marschieren im Sitzen", teil: "auf", geraet: "",
    text: "Vorn auf den Stuhl setzen, ohne dich anzulehnen, der Rücken ist lang. Abwechselnd ein Knie ein kleines Stück anheben – der Arm der anderen Seite schwingt dabei locker mit, wie beim Gehen. Wer mag, hält sich stattdessen seitlich an der Sitzfläche fest.",
    arbeitet: "Hüftbeuger und Oberschenkel vorn, ganz sanft – vor allem kommt der Kreislauf in Schwung.",
    dosis: { start: "", aufbau: "1 Minute", weiter: "1 Minute" },
    achte: "Knie nur so hoch, wie es leicht geht – der Fuß hebt sich ein paar Zentimeter, der Bauch bleibt locker. Ruhig weiteratmen.",
    sicht: "seite", kf: [{ l: 0, r: 0 }, { l: 0, r: 1 }, { l: 0, r: 0 }, { l: 1, r: 0 }, { l: 0, r: 0 }], takt: [700, 700, 700, 700], gipfel: 1, props: "stuhl",
    pfeil: { glied: "knie1", off: [0, -4.6], min: 7 }, ziel: ["bein1"], muskeln: ["quad1"],
    // Gegenseite: rechtes Knie (nah, Index 1) hoch → linker Arm (fern, Index 0) vor, rechter Arm zurück – kein Passgang
    pose: q => { const t = 2, h = [55.5, FIT_SITZ.hy], ob = [87 + 15 * q.l, 87 + 15 * q.r], arm = s => { const g = -t + s; return [g, g + 85]; };
      return { h, t, a: [arm(25 * q.r - 15 * q.l), arm(25 * q.l - 15 * q.r)], b: [{ w: [ob[0], ob[0] - 90] }, { w: [ob[1], ob[1] - 90] }], fa: [90 + 5 * q.l, 90 + 5 * q.r], hd: ["locker", "locker"] }; } },
  aufstehen: { name: "Aufstehen vom Stuhl", teil: "kraft", geraet: "",
    text: "Vorn auf die Sitzfläche rutschen, Füße hüftbreit und etwas hinter den Knien, die Hände auf den Oberschenkeln. Mit langem Rücken nach vorn neigen, bis die Nase über den Zehen ist, und aus den Beinen aufstehen – dabei ausatmen. Hinsetzen: erst den Stuhl an den Waden spüren, dann langsam setzen, nicht plumpsen.",
    arbeitet: "Gesäß und Oberschenkel vorn.",
    dosis: { start: "5×", aufbau: "2 × 6", weiter: "2 × 8" },
    achte: "Ausatmen beim Hochkommen, nie die Luft anhalten. Die Hände drücken auf den Oberschenkeln mit. Ein fester Stuhl ohne Rollen, am Anfang gern mit Armlehnen.",
    sicht: "seite", props: "stuhlHoch", gipfel: 3, atem: [1, 3], ruecken: true, muskeln: ["gesaess1", "quad1"],
    kf: [{ a: 83, k: 96, t: 9, hd: 0 }, { a: 72, k: 85, t: 40, hd: 0 }, { a: 75.5, k: 100, t: 35, hd: 0 }, { a: 90, k: 178, t: 0, hd: 1 }, { a: 90, k: 178, t: 0, hd: 1 }, { a: 75.5, k: 100, t: 35, hd: 0 }, { a: 72, k: 85, t: 40, hd: 0 }, { a: 83, k: 96, t: 9, hd: 0 }],
    takt: [700, 500, 700, 400, 900, 600, 900], zwei: [{ a: 83, k: 96, t: 9, hd: 0 }, { a: 75.5, k: 100, t: 35, hd: 0 }], pfeil: { glied: "huefte", bis: 3, off: [-6, 1.5] },
    pose: q => { const A1 = [71.4, 100.4], A0 = [70, 100.4], L = fitBeinVonUnten(A1, q.a, q.k), h = L.huefte, t = q.t;
      const top = [h[0] + Math.sin(fitRad(t)) * FIT_L.T, h[1] - Math.cos(fitRad(t)) * FIT_L.T];
      const hand = i => { const oben = fitMisch(h, L.knie, .42 + .04 * i), hang = [top[0] + .6, top[1] + FIT_L.A1 + FIT_L.A2 - .6]; const s = [top[0], top[1]], z = fitMisch([oben[0] - .4, oben[1] - 2.6], hang, q.hd), d = Math.hypot(z[0] - s[0], z[1] - s[1]), m = FIT_L.A1 + FIT_L.A2 - .2;
        return { z: d > m ? [s[0] + (z[0] - s[0]) * m / d, s[1] + (z[1] - s[1]) * m / d] : z, k: 1 }; };
      return { h, t, a: [hand(0), hand(1)], b: [{ z: A0, k: -1 }, { z: A1, k: -1 }], hd: q.hd < .5 ? ["auf", "auf"] : ["locker", "locker"] }; } },
  /* Wandsitzen (Rita, Interview 27.12.): Rücken an der Wand hinuntergleiten wie auf einen Stuhl, kurz halten, ruhig weiteratmen.
     Fachlich (Physio-Sicht): Unten Knie ~105° (nicht tiefer als 90°), Schienbein senkrecht (Knie über der Ferse), Rumpf senkrecht,
     Hinterkopf, Brustwirbelsäule und Kreuzbein an der Wand (Wandfläche = Linie des Rückenstabs), Füße flach. Oben fast gestreckt angelehnt.
     Halteübung: kurz (≤ 30 s), mit Atem statt Pressen; Hinweis zur Ärztin wegen des Blutdrucks. */
  wandsitz: { name: "Wandsitzen", teil: "kraft", geraet: "",
    text: "Mit dem Rücken flach an eine freie Wand lehnen, die Füße hüftbreit und etwa anderthalb Fußlängen vor der Wand. Langsam an der Wand hinuntergleiten, als wolltest du dich auf einen Stuhl setzen – nur so tief, wie es gut geht, die Knie höchstens im rechten Winkel, lieber etwas höher. Die Knie stehen über den Fersen. Kurz halten, ruhig weiteratmen, dann langsam an der Wand wieder hochschieben.",
    arbeitet: "Oberschenkel vorn und Gesäß, der Bauch arbeitet leicht mit.",
    dosis: { start: "1× bis 15 Sekunden", aufbau: "2× bis 20 Sekunden", weiter: "2× bis 30 Sekunden" },
    achte: "Höchstens eine halbe Minute. Beim Halten weiteratmen und nicht pressen – zählst du laut mit, atmest du von selbst. Die Knie zeigen nach vorn, nicht nach innen. Rutschen die Schuhe, lieber auf Teppich oder mit Hausschuhen ohne Glattsohle.",
    hinweis: "Mit deiner Ärztin abstimmen – Halteübungen heben kurz den Blutdruck.",
    sicht: "seite", props: "wandRuecken", gipfel: 1, atem: [1, 2], atemArt: "ruhig", ziel: ["bein1"], muskeln: ["quad1", "gesaess1"],
    kf: [{ s: 0 }, { s: 1 }, { s: 1 }, { s: 0 }], takt: [1500, 1700, 1500], zwei: [{ s: 0 }, { s: 1 }], pfeil: { glied: "schulter1", bis: 1, off: [7.4, -1], min: 7 },
    // Füße stehen fest; die Hüfte gleitet senkrecht an der Wand (gleiches x) von „fast gestreckt“ (Knie 165°) hinunter bis Knie 105°, Schienbein senkrecht
    pose: q => { const W = FIT_WANDSITZ, A1 = [W.fuss, 100.4], A0 = [W.fuss - 1.4, 100.4], h = [W.hx, W.yOben + (W.yUnten - W.yOben) * q.s];
      const knie = fitIK(h, A1, FIT_L.B1, FIT_L.B2, -1)[0], top = [h[0], h[1] - FIT_L.T];
      const hand = i => { const auf = fitMisch(h, knie, .38 + .05 * i), z = [auf[0] - .4, auf[1] - 2.7], d = Math.hypot(z[0] - top[0], z[1] - top[1]), m = FIT_L.A1 + FIT_L.A2 - .25;
        return { z: d > m ? [top[0] + (z[0] - top[0]) * m / d, top[1] + (z[1] - top[1]) * m / d] : z, k: 1 }; };
      return { h, t: 0, a: [hand(0), hand(1)], b: [{ z: A0, k: -1 }, { z: A1, k: -1 }], fuss: [0, 0], hd: ["auf", "auf"] }; } },
  wand: { name: "Wandliegestütz", teil: "kraft", geraet: "",
    text: "Eine gute Armlänge vor der Wand stehen, Füße hüftbreit. Hände schulterbreit flach an die Wand, etwa auf Schulterhöhe, Finger nach oben. Ellbogen langsam beugen – sie zeigen dabei schräg nach unten-hinten, nicht zur Seite –, bis die Nase eine Handbreit vor der Wand ist. Ausatmend zurückdrücken. Der Körper bleibt eine Linie vom Kopf bis zur Ferse, die Fersen dürfen sich leicht heben.",
    arbeitet: "Brust, Rückseite der Oberarme und vordere Schulter.",
    dosis: { start: "8×", aufbau: "2 × 8", weiter: "2 × 10" },
    achte: "Je näher du an der Wand stehst, desto leichter. Schultern weg von den Ohren. Ausatmen beim Wegdrücken, den Bauch nicht festmachen.",
    sicht: "seite", props: "wand", gipfel: 1, atem: [1.08, 2], ruecken: true, ziel: ["arm1"], muskeln: ["brust", "trizeps1", "schulterVorn1"], // „ausatmen“ erst beim Wegdrücken
    kf: [{ t: 15.5, f: 0 }, { t: 22, f: 3 }, { t: 15.5, f: 0 }], takt: [1300, 2000], pfeil: { glied: "schulter1", off: [-.5, -6.4], min: 10 },
    // Drehpunkt Fußballen, Körper eine Linie Kopf–Schulter–Hüfte–Knie–Knöchel; Hände fest an der Wand, Ellbogen nach unten-hinten (k: +1)
    pose: q => { const W = FIT_WAND, r = fitRad(q.f), A = [W.ballen[0] - (5.5 * Math.cos(r) - 4.6 * Math.sin(r)), W.ballen[1] - (5.5 * Math.sin(r) + 4.6 * Math.cos(r))];
      const s = Math.sin(fitRad(q.t)), c = Math.cos(fitRad(q.t)), L = FIT_L.B1 + FIT_L.B2, h = [A[0] + s * L, A[1] - c * L];
      return { h, t: q.t, a: [{ z: [W.hand[0] - .6, W.hand[1] + .5], k: 1 }, { z: W.hand, k: 1 }], b: [{ w: [-q.t, -q.t] }, { w: [-q.t, -q.t] }], fuss: [q.f, q.f], hd: ["flach", "flach"], kopfMit: 1 }; } },
  bizeps: { name: "Bizeps mit Flaschen", teil: "kraft", geraet: "hanteln",
    text: "Die Flaschen vorher auf einen Hocker oder Tisch stellen, nicht vom Boden aufheben. Aufrecht sitzen, angelehnt, in jeder Hand eine Flasche, die Arme hängen, die Handflächen zeigen nach vorn. Die Unterarme langsam bis zur Schulter hochbeugen und dabei ausatmen, dann langsam wieder senken. Die Ellbogen bleiben dicht am Körper, das Handgelenk gerade.",
    arbeitet: "Oberarm vorn (Bizeps) und Unterarm.",
    dosis: { start: "8× mit 0,5-l-Flaschen", aufbau: "2 × 8 (0,5 bis 1 l)", weiter: "2 × 10 (1 bis 1,5 l)" },
    achte: "Langsam statt Schwung: hoch in einer Sekunde, runter in zwei. Mehr als 1,5 Liter pro Hand braucht es nicht.",
    sicht: "seite", props: "stuhl", flasche: true, gipfel: 1, atem: [0, 1], ziel: ["arm1"], muskeln: ["bizeps1"],
    kf: [{ u: 14 }, { u: 144 }, { u: 144 }, { u: 14 }], takt: [1000, 300, 2000], pfeil: { glied: "hand1", off: [3.2, -1] },
    pose: q => ({ h: [47.5, FIT_SITZ.hy], t: 2, a: [[3, q.u - 1], [4, q.u]], b: [{ z: [64.4, 100.4], k: -1 }, { z: [66, 100.4], k: -1 }], hd: ["flasche", "flasche"] }) },
  schulter: { name: "Seitheben im Sitzen", teil: "kraft", geraet: "hanteln",
    text: "Aufrecht sitzen, Flaschen in den Händen, die Arme hängen. Die Arme seitlich anheben bis Schulterhöhe – nicht höher – und dabei ausatmen, die Daumen zeigen leicht nach vorn. Langsam wieder sinken lassen.",
    arbeitet: "Schulter seitlich, oberer Rücken sanft.",
    dosis: { start: "", aufbau: "2 × 6 (0,5 l)", weiter: "2 × 8 (0,5 bis 1 l)" },
    achte: "Schultern weg von den Ohren, Ellbogen ganz leicht gebeugt. 0,5 l reichen lange – der lange Arm macht es schwer genug.",
    sicht: "vorn", props: "stuhlVorn", flasche: true, gipfel: 1, atem: [0, 1], ziel: ["arm0", "arm1"], linie: "schulter", muskeln: ["delta0", "delta1"],
    kf: [{ o: 12 }, { o: 85 }, { o: 85 }, { o: 12 }], takt: [1000, 300, 2000], pfeil: { glied: "hand1", beide: true, off: [2.4, 0] },
    pose: q => ({ h: [60, 77], t: 0, sitz: true, a: [[-q.o, -q.o + 15], [q.o, q.o - 15]], b: [{ w: [-4, 0], l: [6, 19] }, { w: [4, 0], l: [6, 19] }], hd: ["flasche", "flasche"] }) },
  schulterblaetter: { name: "Schulterblätter zusammen", teil: "kraft", geraet: "",
    text: "Aufrecht auf einen Hocker oder vorn auf den Stuhl setzen, die Arme angewinkelt vor dem Körper. Die Ellbogen langsam nach hinten ziehen, als wolltest du zwischen den Schulterblättern einen Stift festhalten, und ausatmen. Die Schultern bleiben unten. Wieder lösen.",
    arbeitet: "Mittlerer Rücken zwischen den Schulterblättern und hintere Schulter.",
    dosis: { start: "", aufbau: "8×", weiter: "2 × 10" },
    achte: "Ohne Gewicht – gut für die Haltung. Der Kopf bleibt lang, das Kinn locker.",
    sicht: "hinten", props: "hocker", gipfel: 1, atem: [0, 1], muskeln: ["ruecken", "hSchulter0", "hSchulter1"],
    kf: [{ o: 35, z: 0 }, { o: -15, z: 1 }, { o: -15, z: 1 }, { o: 35, z: 0 }], takt: [1000, 300, 2000], pfeil: { glied: "ellb1", beide: true, off: [2.8, 0], min: 4.6 },
    // Ansicht von hinten: Oberarme in der Tiefe verkürzt (cos der Schulterbeugung), Unterarme zeigen nach vorn (fast unsichtbar),
    // die Schulterblätter rücken am Gipfel ca. 2–3 cm zur Mitte (sb), die Schulterhöhe bleibt
    pose: q => { const ob = FIT_L.A1 * Math.cos(fitRad(q.o)), ua = Math.max(1.2, FIT_L.A2 * Math.abs(Math.sin(fitRad(q.o)))), ug = q.o > 0 ? 180 : 0;
      return { h: [60, 77], t: 0, sitz: true, sb: q.z, a: [{ w: [6 + 3 * q.z, -ug + 10], l: [ob, ua] }, { w: [-6 - 3 * q.z, ug - 10], l: [ob, ua] }], b: [{ w: [-4, 0], l: [6, 19] }, { w: [4, 0], l: [6, 19] }], hd: ["weg", "weg"] }; } },
  beinstrecken: { name: "Bein strecken im Sitzen", teil: "kraft", geraet: "bank",
    text: "Aufrecht sitzen und anlehnen, die Hände halten seitlich an der Sitzfläche. Ein Bein langsam nach vorn strecken, bis es fast gerade ist, die Fußspitze zu dir, und ausatmen. Der Oberschenkel bleibt auf dem Stuhl liegen, nur der Unterschenkel hebt sich. Langsam absetzen, dann das andere Bein.",
    arbeitet: "Oberschenkel vorn.",
    dosis: { start: "", aufbau: "", weiter: "2 × 8 je Bein" },
    achte: "Später geht das auch am Beinstrecker der Bank – aber nur ganz leicht gestellt, wenn sie umgebaut ist, und mit Hilfe beim Auf- und Absteigen.",
    sicht: "seite", props: "stuhl", gipfel: 1, atem: [0, 1], ziel: ["bein1"], muskeln: ["quad1"],
    kf: [{ u: -6 }, { u: 75 }, { u: 75 }, { u: -6 }], takt: [1000, 400, 2000], pfeil: { glied: "fuss1", off: [3.6, 1.4] },
    pose: q => { const h = [46.4, FIT_SITZ.hy], t = -2, top = [h[0] + Math.sin(fitRad(t)) * FIT_L.T, h[1] - Math.cos(fitRad(t)) * FIT_L.T];
      return { h, t, a: [{ z: [h[0] + 4.4, 79.2], k: 1 }, { z: [h[0] + 5.6, 79.4], k: 1 }], b: [{ z: [63.2, 100.4], k: -1 }, { w: [84, q.u] }], fa: [null, 90 - 12 * Math.max(0, q.u) / 75], hd: ["greif", "greif"] }; } },
  ferse: { name: "Fersenheben am Stuhl", teil: "kraft", geraet: "",
    text: "Hinter einen Stuhl stellen, die Hände von oben auf die Lehne. Langsam auf die Zehenspitzen hoch und dabei ausatmen, kurz oben bleiben, in zwei Sekunden wieder runter. Das Gewicht liegt auf dem großen Zeh, nicht nach außen kippen.",
    arbeitet: "Waden.",
    dosis: { start: "10×", aufbau: "2 × 10", weiter: "2 × 12" },
    achte: "Immer mit Halt. Knie und Hüfte bleiben lang, nur die Fersen heben sich. Gut für Waden und Gleichgewicht.",
    sicht: "seite", props: "lehne", gipfel: 1, atem: [0, 1], muskeln: ["wade1", "wade0"],
    kf: [{ f: 0 }, { f: 28 }, { f: 28 }, { f: 0 }], takt: [1000, 500, 2000], pfeil: { glied: "ferse1", off: [-3.6, -1], min: 10 },
    // Fußballen bleiben am Boden (Drehpunkt), nur die Fersen heben sich; Knie und Hüfte gestreckt, der ganze Körper steigt um die Fersenhöhe
    pose: q => { const r = fitRad(q.f), an = bx => [bx - (5.5 * Math.cos(r) - 4.6 * Math.sin(r)), 105.1 - (5.5 * Math.sin(r) + 4.6 * Math.cos(r))], A = an(62.6), B = an(61.2);
      return { h: [A[0] + .5, A[1] - 37.985], t: 0, a: [{ z: [FIT_LEHNE[0] - 1.2, FIT_LEHNE[1] - .2], k: 1 }, { z: FIT_LEHNE, k: 1 }], b: [{ z: B, k: -1 }, { z: A, k: -1 }], fuss: [q.f, q.f], hd: ["greif", "greif"] }; } },
  seitbein: { name: "Seitliches Beinheben mit Halt", teil: "kraft", geraet: "trampolin",
    text: "Seitlich an die Stuhllehne stellen und sie von oben festhalten, die andere Hand an die Hüfte. Das äußere Bein gestreckt ein Stück zur Seite heben und dabei ausatmen, die Fußspitze zeigt nach vorn. Der Oberkörper bleibt aufrecht, dann langsam zurück. Danach die andere Seite.",
    arbeitet: "Gesäß seitlich – das hält dich beim Gehen stabil.",
    dosis: { start: "6× je Seite", aufbau: "2 × 6 je Seite", weiter: "2 × 8 je Seite" },
    achte: "Nur so weit, wie das Becken waagerecht bleibt – eine kleine Bewegung reicht völlig.",
    sicht: "vorn", props: "lehneVorn", gipfel: 1, atem: [0, 1], ziel: ["bein1"], muskeln: ["gesaessSeite1"],
    kf: [{ o: 2 }, { o: 26 }, { o: 26 }, { o: 2 }], takt: [1000, 400, 2000], pfeil: { glied: "fuss1", off: [2.6, -3.4] },
    pose: q => { const h = [62, 64], t = -q.o * .06;
      return { h, t, a: [{ z: [41.6, 61.4], k: 1 }, { z: [h[0] + 7.4, h[1] - 3.2], k: -1, l: [FIT_L.A1, FIT_L.A2 - 1.6] }], b: [{ w: [-1, -1] }, { w: [q.o, q.o] }], hd: ["greif", "huefte"] }; } },
  treppe: { name: "Stufe steigen am Geländer", teil: "kraft", geraet: "",
    text: "An die unterste Treppenstufe im Treppenhaus stellen, eine Hand fest am Geländer. Den rechten Fuß ganz auf die Stufe setzen und langsam hochsteigen – dabei ausatmen –, den linken Fuß dazustellen. Beide Füße stehen oben. Langsam wieder runter: erst links, dann rechts.",
    arbeitet: "Gesäß, Oberschenkel vorn und Waden – genau das, was du fürs Flaschen-Hochtragen brauchst.",
    dosis: { start: "", aufbau: "", weiter: "2 × 8 je Seite" },
    achte: "Der ganze Fuß steht auf der Stufe, die Ferse ragt nicht über. Das Knie zeigt über die Fußspitze. Nicht hetzen – eine Stufe langsam ist besser als zwei schnell. Danach die Seiten tauschen.",
    sicht: "seite", props: "treppe", gipfel: 2, atem: [1, 2], muskeln: ["gesaess1", "quad1", "wade1"],
    kf: [{ z: 0, r: 0, l: 0 }, { z: 1, r: 1, l: 0 }, { z: 2, r: 1, l: 1 }, { z: 1, r: 1, l: 0 }, { z: 0, r: 0, l: 0 }], takt: [1300, 1300, 1600, 1600], pfeil: { glied: "fuss1", bis: 1, off: [-1, -4.5] },
    pose: q => fitTreppePose(q) },
  ausklang: { name: "Ausklang im Sitzen", teil: "aus", geraet: "",
    text: "Gemütlich sitzen, die Hände auf den Oberschenkeln. Beim Einatmen die Arme locker seitlich öffnen, die Handflächen zeigen nach vorn. Beim Ausatmen langsam zurück auf die Oberschenkel. Dazu ein paar Mal die Schultern kreisen und die Fußspitzen heben und senken.",
    arbeitet: "Nichts Besonderes – hier darf alles ausruhen. Der Atem wird ruhig.",
    dosis: { start: "2 bis 3 Minuten", aufbau: "2 bis 3 Minuten", weiter: "2 bis 3 Minuten" },
    achte: "Ruhig weiteratmen: ein in vier, aus in fünf. Danach ein Schluck aus der Wasserflasche.",
    sicht: "vorn", props: "stuhlVorn", gipfel: 1, atem: [0, 1], atemArt: "einaus", muskeln: [],
    kf: [{ o: 0 }, { o: 1 }, { o: 0 }], takt: [3600, 4400], pfeil: { glied: "hand1", beide: true, off: [2.2, -1.2] },
    pose: q => { const h = [60, 77], top = [h[0], h[1] - FIT_L.T], a = [];
      for (const s of [-1, 1]) { const sch = [top[0] + 8 * s, top[1]], auf = [h[0] + 3.4 * s, h[1] - 1.2], offen = fitPolar(sch, 38 * s, 27.55);
        const g0 = Math.atan2(auf[0] - sch[0], auf[1] - sch[1]), g1 = Math.atan2(offen[0] - sch[0], offen[1] - sch[1]), d0 = Math.hypot(auf[0] - sch[0], auf[1] - sch[1]), d1 = 27.55;
        const g = g0 + (g1 - g0) * q.o, d = d0 + (d1 - d0) * q.o, z = [sch[0] + Math.sin(g) * d, sch[1] + Math.cos(g) * d];
        a.push({ z, k: s < 0 ? 1 : -1, l: [FIT_L.A1, FIT_L.A2 - 1.2 * (1 - q.o)] }); }
      return { h, t: 0, sitz: true, a, b: [{ w: [-4, 0], l: [6, 19] }, { w: [4, 0], l: [6, 19] }], hd: q.o < .25 ? ["auf", "auf"] : ["offen", "offen"] }; } },
  /* Alte Übung (bis 29.11.): durch „Stufe steigen am Geländer“ ersetzt. ID bleibt (eigene Pläne, Bestandsdaten), wird nicht mehr gezeigt
     und leitet auf die neue Übung um. Der Stepper steht weiter im Raum (Hühnchen trainiert darauf). */
  stepper: { name: "Stepper, ganz niedrig", teil: "kraft", geraet: "stepper", aus: true, statt: "treppe", dosis: { start: "", aufbau: "", weiter: "" } }
};
/* Stufe steigen: rechts (nah) hoch, links nach, links runter, rechts runter. z = Hüfte von Boden (0) über „Fuß auf Stufe“ (1) bis oben (2) */
function fitTreppePose(q) {
  const T = FIT_TREPPE, y0 = 100.4, y1 = fitStufeY(1) - 4.6, F = { r: [[54.4, y0], [70.2, y1]], l: [[53, y0], [68.8, y1]] };
  const fuss = (P, s) => { const sx = clamp((s - .28) / .72, 0, 1), sy = clamp(s / .62, 0, 1), e = v => v * v * (3 - 2 * v);
    return [P[0][0] + (P[1][0] - P[0][0]) * e(sx), P[0][1] + (P[1][1] - P[0][1]) * e(sy) - 3.2 * Math.sin(Math.PI * s)]; };
  const H0 = [54.6, y0 - 37.95], K1 = fitBeinVonUnten(F.r[1], 80, 118).huefte, H2 = [70.4, y1 - 37.95];
  const z = q.z, h = z <= 1 ? fitMisch(H0, K1, z) : fitMisch(K1, H2, z - 1), t = z <= 1 ? 6.5 * z : 6.5 - 4.5 * (z - 1);
  const sl = clamp(q.l * 1.15, 0, 1), w = [-9 * Math.sin(Math.PI * sl), -9 * Math.sin(Math.PI * q.r)], A = [fuss(F.l, sl), fuss(F.r, q.r)];
  // Reicht das Bein nicht (das hintere Bein beim Hochsteigen), hebt sich die Ferse: der Fuß dreht um den Ballen
  [sl, q.r].forEach((s, i) => { const ball = [A[i][0] + 5.5, A[i][1] + 4.6], an = f => { const r = fitRad(f); return [ball[0] - (5.5 * Math.cos(r) - 4.6 * Math.sin(r)), ball[1] - (5.5 * Math.sin(r) + 4.6 * Math.cos(r))]; };
    if (Math.hypot(A[i][0] - h[0], A[i][1] - h[1]) <= 37.9) return; let lo = 0, hi = 60; for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2, p = an(m); if (Math.hypot(p[0] - h[0], p[1] - h[1]) > 37.9) lo = m; else hi = m; } A[i] = an(hi); w[i] = hi; });
  const top = [h[0] + Math.sin(fitRad(t)) * FIT_L.T, h[1] - Math.cos(fitRad(t)) * FIT_L.T], gx = top[0] + 15.4;
  return { h, t, a: [{ z: [gx, fitGelY(gx) + 1.2], k: 1 }, [4, 10]], b: [{ z: A[0], k: -1 }, { z: A[1], k: -1 }], fuss: w, hd: ["greif", "locker"] };
}
/* sichtbare Übungen (ohne versteckte alte IDs) und Umleitung alter IDs */
function fitUebIds() { return Object.keys(FIT_UEB).filter(id => !FIT_UEB[id].aus); }
function fitUebId(id) { const ex = FIT_UEB[id]; return ex && ex.aus && ex.statt ? ex.statt : id; }
(function () { for (const ex of Object.values(FIT_UEB)) if (ex.takt) ex.dauer = 400 + ex.takt.reduce((a, b) => a + b, 0); })();
var FIT_PLAENE = {
  start: { name: "Start", dauer: "ca. 15 Min.", unter: "Zum Reinkommen, zweimal die Woche (Di und Fr).", ids: ["ergo", "aufstehen", "wandsitz", "wand", "bizeps", "ferse", "seitbein", "ausklang"] },
  aufbau: { name: "Aufbau", dauer: "ca. 20 Min.", unter: "Wenn Start nach zwei, drei Wochen leicht geht. Dreimal die Woche.", ids: ["ergo", "marsch", "aufstehen", "wandsitz", "wand", "bizeps", "schulter", "schulterblaetter", "ferse", "seitbein", "ausklang"] },
  weiter: { name: "Weiter", dauer: "ca. 25 Min.", unter: "Wenn sich Aufbau richtig gut anfühlt. Dreimal die Woche.", ids: ["ergo", "marsch", "aufstehen", "wandsitz", "wand", "bizeps", "schulter", "schulterblaetter", "beinstrecken", "ferse", "seitbein", "treppe", "ausklang"] }
};
var FIT_TEIL = { auf: "Aufwärmen", kraft: "Kraft", aus: "Ausklang" };
/* Erinnerungstage in Mein Tag passend zum Plan (0 = So, 1 = Mo …); ändern kann Rita sie frei unter Mein Tag › Ändern */
var FIT_PLAN_TAGE = { start: [2, 5], aufbau: [1, 3, 5], weiter: [1, 3, 5] };
var FIT_TAGNAMEN = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
function fitTageText(t) { return (Array.isArray(t) ? t : []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(i => FIT_TAGNAMEN[i] || "").filter(Boolean).join(", "); }

/* ---------- Geräte im Raum (Treffer in Einheiten der Raumansicht 360 × 240) ---------- */
var FIT_GERAETE = [
  { id: "kisten", name: "Sebastians Kisten", r: [4, 92, 64, 62], ok: "", text: "Frisch gebracht: Wasser links, Saft rechts. Hochgetragen wird in kleinen Portionen – lieber zweimal gehen als einmal schwer.", knopf: { act: "fit-flaschen", text: "Flaschen hochgetragen" }, knopf2: { act: "fit-seb-anruf", text: "Bei Sebastian bestellen (zum Spaß)" } },
  { id: "ergo", name: "Ergometer", r: [72, 116, 90, 90], ok: "gut", text: "Zum Aufwärmen: 5 bis 7 Minuten locker treten, kleiner Widerstand, aufrecht sitzen. Auf- und absteigen mit Halt.", ueb: "ergo" },
  { id: "bank", name: "Liegebank mit Gewichten", r: [162, 116, 78, 80], ok: "hilfe", text: "Die Bank gehört einem Bekannten aus dem Haus. Du nutzt sie im Sitzen: Flaschen-Übungen und Beine strecken. Drücken im Liegen lässt du weg, und die Scheiben lässt du dir auf ganz leicht umbauen.", ueb: "beinstrecken" },
  { id: "hanteln", name: "Kleine Hanteln", r: [240, 98, 44, 52], ok: "gut", text: "Bis 1,5 kg gehen sie wie die Flaschen. Alles, was schwerer ist, bleibt im Regal – die Wasserflasche wiegt genau, was draufsteht.", ueb: "bizeps" },
  { id: "rudern", name: "Rudergerät", r: [0, 196, 140, 44], ok: "nein", text: "Lieber nicht: Beim Ziehen und Vorbeugen arbeitet der Bauch kräftig mit – das belastet deinen Bauch rund ums Stoma. Für den Rücken gibt’s die Schulterblatt-Übung im Sitzen. Ruderst du richtig gern? Dann sprich es einmal mit deiner Stomatherapeutin durch – vielleicht geht’s ganz sanft.", ueb: "schulterblaetter" },
  { id: "stepper", name: "Stepper", r: [196, 186, 66, 46], ok: "nein", text: "Lieber die Stufe am Geländer – da hast du festen Halt.", ueb: "treppe", weiter: "treppe" },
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
  // alte, ersetzte Übungen (Stepper → Stufe am Geländer) werden in eigenen Plänen umgeschrieben, nichts geht verloren
  if ("mein" in F) F.mein = Array.isArray(F.mein) ? [...new Set(F.mein.filter(u => typeof u === "string").map(u => typeof fitUebId === "function" ? fitUebId(u) : u))] : [];
  return F;
}
function fitMigrieren() { fitS(); fitAutoHaken(true); fitWandsitzDazu(); }
/* 27.12.: Wandsitzen kommt einmal in einen schon angelegten eigenen Plan („Meiner“); nimmt Rita es wieder raus, bleibt es draußen (F.wsDazu) */
function fitWandsitzDazu() { const F = fitS(); if (F.wsDazu || !Array.isArray(F.mein) || !F.mein.length) return; if (!F.mein.includes("wandsitz")) F.mein.push("wandsitz"); F.wsDazu = heute(); }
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
   Figur, die vormacht (SVG im Porträt-Stil von Rita). Fachlich geprüft 29.11.: Profilkopf in der Seitenansicht,
   Rückansicht für die Schulterblätter, Hände je nach Kontakt, Proportionen (Arm reicht bis zur Hüfte).
   ============================================================ */
var FIT_L = { T: 27, A1: 14.5, A2: 13.5, B1: 19, B2: 19 };
/* Sport-Outfit in Ritas Farben: Petrol-Shirt mit kurzen Ärmeln, dunkelblaue Leggings (wie ihr Porträt-Oberteil), helle Turnschuhe mit rotem Streifen.
   Haut wie im Porträt (ritaSVG). Zweitfarben (…2) für die hintere Körperseite in der Seitenansicht.
   Hilfen: hilfe = Bewegungspfeil (orange), ziel = Ziel-Kontur (Petrol), stab = Rücken-Stab (grau-blau), muskel = warmes Leuchten. */
var FIT_F = { haut: "#F0C9AA", haut2: "#DDA98A", hautL: "#F8DCC6", hals: "#EBBC9C", shirt: "#2F7A78", shirt2: "#24605F", shirtS: "#1E5352", shirtL: "#4E9A94", saum: "#8FC4BC",
  hose: "#33405E", hose2: "#27324C", hoseS: "#1F2840", hoseL: "#4E5D80", schuh: "#F7F1E6", schuh2: "#DCD3C3", sohle: "#9A8F7C", streif: "#C8463A", senkel: "#B3A68E",
  hilfe: "#D98A2B", ziel: "#2F7A78", stab: "#5F7F9A", papier: "#FFFDF5" };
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
  const L = spec.l || [l1, l2];
  if (spec.w) return fitGlied(s, spec.w, L[0], L[1]);
  return fitIK(s, spec.z, L[0], L[1], spec.k);
}
function fitGelenke(P, sicht) {
  const t = fitRad(P.t || 0), h = P.h, top = [h[0] + Math.sin(t) * FIT_L.T, h[1] - Math.cos(t) * FIT_L.T];
  const quer = sicht === "seite" ? [0, 0] : [Math.cos(t), Math.sin(t)], sb = P.sb || 0;
  const sch = [-1, 1].map(s => [top[0] + quer[0] * (8 - sb) * s, top[1] + quer[1] * (8 - sb) * s]), hue = [-1, 1].map(s => [h[0] + quer[0] * 4.6 * s, h[1] + quer[1] * 4.6 * s]);
  const kopf = [top[0] + Math.sin(t) * 10.4, top[1] - Math.cos(t) * 10.4];
  const arme = [0, 1].map(i => fitGlied(sch[i], P.a[i], FIT_L.A1, FIT_L.A2));
  const beine = [0, 1].map(i => fitGlied(hue[i], P.b[i], FIT_L.B1, FIT_L.B2));
  // Fußwinkel: fest (P.fuss) oder aus dem Sprunggelenkswinkel (P.fa, 90 = neutral)
  const fuss = [0, 1].map(i => { const fa = P.fa && P.fa[i]; if (fa == null) return (P.fuss || [0, 0])[i] || 0;
    const k = beine[i][0], a = beine[i][1]; return Math.atan2(k[1] - a[1], k[0] - a[0]) * 180 / Math.PI + fa; });
  return { h, top, sch, hue, kopf, arme, beine, t: P.t || 0, fuss, hd: P.hd || ["locker", "locker"], sitz: !!P.sitz, sb, kopfMit: P.kopfMit, sicht };
}
var fitR = n => Math.round(n * 10) / 10;
function fitStrich(pts, farbe, breite) { return `<path d="M${pts.map(p => fitR(p[0]) + " " + fitR(p[1])).join(" L")}" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; }
/* Körper im Stil des Porträts (ritaSVG): flache Formen mit zweitem Ton (Schattenkante unten/hinten, Lichtkante oben/vorn),
   Stoffkanten, angedeutete Falten. fein = false: vereinfachte Fassung für die kleinen Listenbilder. */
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
/* Turnschuh: Seitenansicht im Fußsystem (Knöchel = 0 0, Sohle unten bei y 4.6, Ballen bei x 5.5); w > 0 = Fußspitze nach unten */
function fitSchuh(an, w, hinten, sicht, fein = true) {
  const F = FIT_F, f = hinten ? F.schuh2 : F.schuh;
  if (sicht === "hinten") return `<g transform="translate(${fitP(an)})"><ellipse cy="2.6" rx="3.6" ry="2.2" fill="${F.sohle}"/><path d="M-3 2.6 Q-3.1 -.6 0 -.8 Q3.1 -.6 3 2.6 Q0 3.4 -3 2.6Z" fill="${f}"/><path d="M-1.3 -.5 V1.8 M1.3 -.5 V1.8" stroke="${F.streif}" stroke-width=".7" stroke-linecap="round"/></g>`;
  if (sicht === "vorn") return `<g transform="translate(${fitP(an)})"><ellipse cy="2.5" rx="3.9" ry="2.3" fill="${F.sohle}"/><path d="M-3.2 2.4 Q-3.2 -.4 0 -.6 Q3.2 -.4 3.2 2.4 Q0 3.6 -3.2 2.4Z" fill="${f}"/>${fein ? `<path d="M-1.2 .5 H1.2 M-1.3 1.4 H1.3" stroke="${F.senkel}" stroke-width=".5" stroke-linecap="round"/>` : ""}<path d="M-2.8 2.5 Q0 3.3 2.8 2.5" stroke="${F.streif}" stroke-width=".7" fill="none" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${fitP(an)}) rotate(${fitR(w || 0)})"><path d="M-2.6 3.3 H7.4 Q8.3 3.4 8 4.1 Q7.7 4.6 7 4.6 H-1.9 Q-2.7 4.6 -2.7 3.9Z" fill="${F.sohle}"/>`
    + `<path d="M-2.3 3.5 C-2.6 1.6 -2 -.3 -.6 -.5 L1.2 -.2 C2.6 .7 4.6 1.6 6.4 2.2 C7.8 2.6 7.9 3.5 7.2 3.6 L-2.3 3.6Z" fill="${f}"/>`
    + (fein ? `<path d="M-2.2 3.2 H7.4" stroke="${F.schuh2}" stroke-width=".5"/><path d="M1.7 .5 l1 -.6 M2.9 1.1 l1 -.6" stroke="${F.senkel}" stroke-width=".5" stroke-linecap="round"/>` : "")
    + `<path d="M-1 2.6 Q1.4 1.2 4 2.5" stroke="${F.streif}" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
}
/* ---------- Kopf ----------
   Vorderansicht: Ritas eigener Kopf aus dem Porträt (ritaSVG, nurKopf). Seitenansicht: Profilkopf im selben Stil (Haut, Augen, Creole),
   Rückansicht: Hinterkopf. Frisur, Haarfarbe und Strähne kommen aus dem Salon (skinsEffektiv), so wie sie sie gerade trägt.
   Hüte, Brillen, Schals, Ketten, Haarschmuck und Tattoos bleiben beim Sport im Schrank. Der Blick geht im Profil geradeaus,
   der Hals verlängert die Rückenlinie (Kopf neigt sich mit dem Rumpf). */
var FIT_KOPF_PLATZ = ["frisur", "farbe", "straehne"], FIT_KOPF_K = .36;
var FIT_HAAR_EIGEN = { h: "#AFA184", v: "#C6B999", l: "#D8CFBA", g: "#E6E2D8", s: "#DCD6C8" };
function fitKopfSkins() {
  try { return skinsEffektiv("rita").filter(id => { const s = SKIN_MAP[id]; return s && FIT_KOPF_PLATZ.includes(skPlaetze(s)[0]); }); } catch (e) { return []; }
}
function fitHaar() {
  const o = { frisur: "bob", P: typeof SA_EIGEN === "object" ? SA_EIGEN : FIT_HAAR_EIGEN, str: "" };
  try { for (const id of fitKopfSkins()) { const s = SKIN_MAP[id]; if (!s) continue;
    if (s.fach === "frisur" && s.frisur) o.frisur = s.frisur; else if (s.fach === "farbe" && s.farbe) o.P = s.farbe; else if (s.fach === "straehne" && s.straehne) o.str = s.straehne; } } catch (e) { }
  return o;
}
function fitKopfProfil() {
  const { frisur, P, str } = fitHaar(), F = FIT_F, glatt = ["dutt", "knoten", "pferd", "zopf"].includes(frisur);
  const kappe = glatt ? `M70.6 37.4 Q70 22 52 20.2 Q33.4 19.8 29.4 36.6 Q28.4 47 31.4 57.6 Q36.6 52.6 42.4 51 Q45.4 43.6 50.6 39.6 Q58.6 35.2 70.6 37.4Z`
    : `M70.8 37.6 Q70.2 21.6 52 19.8 Q32.8 19.4 28.2 36.6 Q25.2 50 28 61.2 Q30.6 69.8 38.4 71 Q45.4 71.8 51.4 64.4 Q50.6 55.4 52.4 47.6 Q54.6 40.4 60.2 37.8 Q65.2 35.8 70.8 37.6Z`;
  const hinten = frisur === "dutt" ? `<circle cx="29.6" cy="27.6" r="8.8" fill="${P.h}"/><path d="M23.4 23.6 Q27.6 18.6 33.6 20.6" stroke="${P.v}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
    : frisur === "knoten" ? `<circle cx="35.4" cy="19.6" r="7" fill="${P.h}"/><path d="M30.6 16.6 Q35 12.6 39.6 15.6" stroke="${P.v}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M40.6 23.4 L45 20 L45.4 26Z M40.6 23.4 L37.4 28.4 L42.6 28.8Z" fill="#B0303E"/><circle cx="40.8" cy="23.6" r="1.4" fill="#8E2230"/>`
    : frisur === "pferd" ? `<path d="M32.4 27.4 Q19.4 30.6 20.8 46.6 Q22 58.6 27.6 64.6 Q26.8 52.4 30.6 41 Q32.6 34 36.4 30.6Z" fill="${P.v}"/><path d="M26.2 38 Q24.4 48 26.4 58" stroke="${P.h}" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="33" cy="29.2" r="1.8" fill="#2F5E8E"/>`
    : frisur === "locken" ? [[30, 34], [27.4, 44], [28, 54], [32, 63], [39.6, 68.6], [47.6, 66.4], [36, 24.6], [46, 19.6], [57, 20.4], [66, 26.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="${P.v}"/>`).join("") : "";
  const vorn = (frisur === "pony" ? `<path d="M71.4 42 L71.6 35.8 Q67 28.6 56 29.8 L56.6 41.4 Q64 43 71.4 42Z" fill="${P.v}"/><path d="M58 41.2 H70.8" stroke="${P.h}" stroke-width=".9" opacity=".7"/>`
    : glatt ? `<path d="M70.6 37.6 Q63 33.6 54.6 36.6" stroke="${P.h}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>`
    : `<path d="M70.8 38.2 Q66.4 30.6 56.2 31.2 Q62.4 33.8 64.2 38.4 Q67.6 36.6 70.8 38.2Z" fill="${P.v}"/>`)
    + (frisur === "zopf" ? `<path d="M69 33.4 Q52 21.6 31.4 33.6" stroke="${P.l}" stroke-width="5" fill="none" stroke-linecap="round"/>` + [62, 55, 48, 41, 35].map((x, i) => `<path d="M${x} ${[28.2, 25.6, 25.2, 26.6, 29.4][i]} l2.6 2.4" stroke="${P.h}" stroke-width=".9" stroke-linecap="round"/>`).join("") : "")
    + (frisur === "welle" ? `<path d="M31 46 q3 3 1 6 q-2 3 1 6 M38 66 q3 -2 5 1" stroke="${P.h}" stroke-width="1.1" fill="none" stroke-linecap="round"/>` : "")
    + `<path d="M38.4 26.4 Q48.4 21.8 60.4 24.6 Q50.4 25.6 42.4 30.4Z" fill="${P.l}"/><path d="M44.6 23.2 Q55.4 21 64.4 26.4" stroke="${P.g}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>`
    + (str ? `<path d="M61 24 Q51.4 31 47.6 44" stroke="${str}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : "");
  const gr = frisur === "foehn" ? ` transform="translate(48 46) scale(1.08) translate(-48 -46)"` : "";
  return `<g class="rita-profil">${hinten}<path d="M44 66 L56 66 L56.6 80 Q50 82.6 43.4 80Z" fill="${F.hals}"/>`
    + `<path d="M41 70 C33 66 29.6 57 29.8 46 C30.2 31 40 23.4 52 23.4 C62.6 23.4 69.4 30.4 70.4 39.6 L70.8 44.2 Q71.6 47.8 74.6 51.4 Q76.6 53.6 74.2 54.6 L71.6 55.2 Q72.8 57 72 58.6 Q70.6 59.6 71.2 61.2 Q71.6 63.6 70 65.6 Q68.6 69.6 63.6 71.4 Q58.6 72.8 55.6 72 L55 78 L44 78Z" fill="${F.haut}"/>`
    + `<path d="M55.8 70.8 Q60 69.8 63.2 71.2" stroke="${F.haut2}" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".8"/>`
    + `<ellipse cx="46.6" cy="51" rx="3.4" ry="5" fill="${F.haut}"/><path d="M47.8 48 Q45.2 51 47.6 54" stroke="#D59F82" stroke-width=".8" fill="none" stroke-linecap="round"/>`
    + `<g${gr}><path d="${kappe}" fill="${P.v}"/>${glatt ? "" : `<path d="M28.4 40 Q26.6 52 29.4 62 Q32 68.8 37.4 70.6 Q33.8 64 33.4 54Z" fill="${P.h}"/>`}${vorn}</g>`
    + `<circle cx="48.6" cy="${glatt ? 58.8 : 65.4}" r="2.6" fill="none" stroke="#C9C3B6" stroke-width="1.3"/>`
    + `<path d="M59.8 42.2 Q63.6 40.4 67.6 41.8" stroke="#A89274" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
    + `<g class="augen"><path d="M60.6 46.9 Q62.9 45 65.8 46.5 Q63.5 48.4 60.6 46.9Z" fill="#FFFDF5"/><circle cx="64.1" cy="46.7" r="1.2" fill="#7C9DB4"/><circle cx="64.3" cy="46.7" r=".55" fill="#1C2620"/><path d="M60.3 46.7 Q63 44.3 66.1 46.3" stroke="#3A2A22" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M61.4 48.4 Q63.4 49.2 65.2 48.2" stroke="#D59F82" stroke-width=".6" fill="none" stroke-linecap="round"/></g>`
    + `<path d="M72.3 53.2 Q73.2 54.5 71.9 54.9" stroke="#D49A7C" stroke-width=".9" fill="none" stroke-linecap="round"/>`
    + `<path d="M68.2 60.4 Q70.4 61.4 71.7 59.6" stroke="#9A3A2E" stroke-width="1.3" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="62.4" cy="56.4" rx="3.6" ry="2.2" fill="#E98B6E" opacity=".4"/></g>`;
}
function fitKopfHinten() {
  const { frisur, P, str } = fitHaar(), F = FIT_F, glatt = ["dutt", "knoten", "pferd", "zopf"].includes(frisur);
  const form = glatt ? `M28.4 46 Q27.6 20.4 50 18.6 Q72.4 20.4 71.6 46 Q71.4 58 66.4 64 Q58 67.6 50 67.4 Q42 67.6 33.6 64 Q28.6 58 28.4 46Z`
    : `M27 46 Q26 19.6 50 18 Q74 19.6 73 46 Q74 62 70.4 70 Q60 73.4 50 72.6 Q40 73.4 29.6 70 Q26 62 27 46Z`;
  const extra = frisur === "dutt" ? `<circle cx="50" cy="24" r="9.4" fill="${P.h}"/><path d="M43 22 Q50 15.6 57 22" stroke="${P.v}" stroke-width="1.5" fill="none"/>`
    : frisur === "knoten" ? `<circle cx="50" cy="19" r="7.4" fill="${P.h}"/><path d="M50 25.6 L44.6 30 L45.4 23.6Z M50 25.6 L55.4 30 L54.6 23.6Z" fill="#B0303E"/>`
    : frisur === "pferd" ? `<path d="M46.6 30 Q44.6 46 47 62 Q50 66 53 62 Q55.4 46 53.4 30Z" fill="${P.v}"/><circle cx="50" cy="30" r="2.2" fill="#2F5E8E"/>`
    : frisur === "zopf" ? `<path d="M30 40 Q50 28 70 40" stroke="${P.l}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : frisur === "locken" ? [[28, 44], [30, 58], [38, 68], [50, 70], [62, 68], [70, 58], [72, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="${P.v}"/>`).join("") : "";
  return `<g class="rita-hinten"><path d="M43 64 L57 64 L57.6 80 L42.4 80Z" fill="${F.hals}"/><ellipse cx="28" cy="51" rx="3" ry="5" fill="${F.haut2}"/><ellipse cx="72" cy="51" rx="3" ry="5" fill="${F.haut2}"/>`
    + `<path d="${form}" fill="${P.v}"/><path d="${glatt ? "M33.6 62 Q50 67 66.4 62" : "M30 66 Q50 74 70 66"}" stroke="${P.h}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>`
    + `<path d="M36 26 Q50 19.6 64 26" stroke="${P.g}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/><path d="M50 21 V${glatt ? 40 : 50}" stroke="${P.h}" stroke-width=".8" opacity=".5"/>${extra}`
    + (str ? `<path d="M60 22 Q64 40 62 60" stroke="${str}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : "")
    + `<circle cx="28.6" cy="${glatt ? 58.6 : 71.4}" r="2.4" fill="none" stroke="#C9C3B6" stroke-width="1.2"/><circle cx="71.4" cy="${glatt ? 58.6 : 71.4}" r="2.4" fill="none" stroke="#C9C3B6" stroke-width="1.2"/></g>`;
}
function fitKopf(G, sicht) {
  const t = fitRad(G.t || 0), x = G.kopf[0] + Math.sin(t) * 1.6, y = G.kopf[1] - Math.cos(t) * 1.6; // etwas höher: Platz für den Hals
  const k = FIT_KOPF_K;
  if (sicht === "seite") return `<g class="fit-kopf-profil" transform="translate(${fitR(x)} ${fitR(y)}) rotate(${fitR((G.t || 0) * (G.kopfMit != null ? G.kopfMit : .85))}) scale(${k}) translate(-50 -49)">${fitKopfProfil()}</g>`;
  if (sicht === "hinten") return `<g class="fit-kopf-hinten" transform="translate(${fitR(x)} ${fitR(y)}) scale(${k}) translate(-50 -49)">${fitKopfHinten()}</g>`;
  const innen = typeof ritaSVG === "function" ? ritaSVG(40, { skin: fitKopfSkins(), nurKopf: true }) : "";
  return `<g class="fit-kopf-vorn" transform="translate(${fitR(x)} ${fitR(y)}) rotate(${fitR((G.t || 0) * .5)}) scale(${k} ${k}) translate(-50 -49)">${innen}</g>`;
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
/* Schulterblätter in der Rückansicht: Innenkante rückt am Gipfel ca. 1,5 Einheiten (2–3 cm) zur Wirbelsäule */
function fitSchulterblatt(G, s) { const p = fitRumpfP(G), m = 3.4 - 1.5 * (G.sb || 0); return { oben: p(.9, s * m), mitte: p(.7, s * (m - .3)), spitze: p(.52, s * (m + 1.6)), aussen: p(.86, s * (m + 3.6)), innen: m }; }
function fitRumpf(G, sicht, fein) {
  const F = FIT_F, p = fitRumpfP(G), L = (pts, f, b, d = 1) => `<path d="${fitGlatt(pts.map(x => p(...x)))}" stroke="${f}" stroke-width="${b}" fill="none" stroke-linecap="round" opacity="${d}"/>`;
  if (sicht !== "seite") {
    const halb = [[1.0, -3.4], [.99, -7.2], [.91, -8.9], [.74, -7.7], [.52, -6.5], [.32, -6.2], [.12, -6.9], [-.06, -6.9]];
    const um = [...halb, [-.09, 0], ...halb.slice().reverse().map(([s, w]) => [s, -w])], form = `<path d="${fitGlatt(um.map(x => p(...x)), true)}" fill="${F.shirt}"/>`;
    if (sicht === "hinten") {
      const sb = [-1, 1].map(s => { const b = fitSchulterblatt(G, s); return `<path class="fit-sb" d="M${fitP(b.aussen)} Q${fitP(b.oben)} ${fitP(b.oben)} Q${fitP(b.mitte)} ${fitP(b.spitze)}" stroke="${F.shirt2}" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".9"/>`; }).join("");
      return form + L([[.95, 0], [.6, 0], [.1, 0]], F.shirt2, .7, .7) + sb + L([[-.04, -6.6], [-.07, 0], [-.04, 6.6]], F.shirt2, .9, .9)
        + `<path d="M${fitP(p(1.0, -3.4))} Q${fitP(p(.97, 0))} ${fitP(p(1.0, 3.4))}" stroke="${F.saum}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    }
    return form + L([[.86, 8.2], [.6, 6.5], [.3, 6.0], [.04, 6.6]], F.shirt2, 1.6, .9)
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
/* Hände je nach Kontakt: „flach“ (Handfläche an der Wand, Finger nach oben), „greif“ (von oben um Lehne, Griff, Geländer),
   „auf“ (flach auf dem Oberschenkel), „huefte“, „offen“ (Handfläche nach vorn), „flasche“ (Faust um die Flasche), „locker“, „weg“ (verdeckt). */
function fitHand(G, i, fein, farbe, farbe2) {
  const art = G.hd[i] || "locker", hd = G.arme[i][1], e = G.arme[i][0], g = Math.atan2(hd[1] - e[1], hd[0] - e[0]) * 180 / Math.PI, vorn = G.sicht !== "seite";
  const roh = (inhalt, x, y, w) => `<g class="fit-hand fit-hand-${art}" transform="translate(${fitP([x, y])}) rotate(${fitR(w)})">${inhalt}</g>`;
  if (art === "weg") return "";
  if (art === "flach") { const x = FIT_WAND.x - 1.25; // Handfläche liegt an der Wand, das Handgelenk ist ca. 90° gestreckt
    return roh(`<path d="M-1.25 1 L-1.25 -5.6 Q-1.2 -7.6 0 -7.6 Q1.25 -7.6 1.25 -5.6 L1.25 1 Q0 2 -1.25 1Z" fill="${farbe}"/><ellipse cx="-1.6" cy="-1.6" rx="1" ry="1.9" fill="${farbe}" transform="rotate(-14 -1.6 -1.6)"/>`
      + (fein ? `<path d="M-.5 -4.6 V-6.8 M.4 -4.6 V-7" stroke="${farbe2}" stroke-width=".35" stroke-linecap="round"/>` : ""), x, hd[1], 0); }
  if (art === "greif") return roh(`<ellipse cx="1.4" cy=".2" rx="2.5" ry="1.9" fill="${farbe}"/><path d="M3.2 -.6 Q4.6 1 3.4 3 Q2.2 3.6 1.6 2.4" fill="${farbe}"/>`
      + (fein ? `<path d="M1.4 -1.2 Q2.8 -1.4 3.6 -.4 M.2 1.8 Q1.6 2.4 2.6 1.8" stroke="${farbe2}" stroke-width=".45" fill="none" stroke-linecap="round"/>` : ""), hd[0], hd[1], vorn ? 90 : 0);
  if (art === "auf") { const r = vorn ? 90 : Math.atan2(G.beine[i][0][1] - G.hue[i][1], G.beine[i][0][0] - G.hue[i][0]) * 180 / Math.PI;
    return roh(`<path d="M-.6 -1.3 Q2.6 -1.6 4.6 -.8 Q5.6 -.2 4.6 .6 Q2.4 1.4 -.6 1.2Z" fill="${farbe}"/>` + (fein ? `<path d="M2.6 -.5 H4.4 M2.6 .4 H4.2" stroke="${farbe2}" stroke-width=".35" stroke-linecap="round"/>` : ""), hd[0], hd[1], r); }
  if (art === "huefte") return roh(`<ellipse cx="1.6" rx="2.4" ry="1.5" fill="${farbe}"/>`, hd[0], hd[1], 200);
  if (art === "offen") return roh(`<ellipse cx="1.6" rx="2.2" ry="1.8" fill="${farbe}"/><path d="M3.2 -1.3 L5 -1.7 M3.6 -.4 L5.6 -.4 M3.6 .5 L5.4 .8 M3.2 1.3 L4.6 2" stroke="${farbe}" stroke-width="1" stroke-linecap="round"/><path d="M.6 -1.6 L1.8 -3.2" stroke="${farbe}" stroke-width="1.1" stroke-linecap="round"/>`, hd[0], hd[1], g);
  // locker (leicht geöffnet) und flasche (Faust)
  return roh(`<ellipse cx=".9" rx="${art === "flasche" ? 2.1 : 2.6}" ry="${art === "flasche" ? 1.7 : 1.45}" fill="${farbe}"/><ellipse cx="-.1" cy="-1.3" rx="1.1" ry=".7" fill="${farbe}"/>`
    + (fein ? `<path d="M-.7 1.1 Q.9 1.7 2.6 1" stroke="${farbe2}" stroke-width=".45" fill="none" stroke-linecap="round"/>` : ""), hd[0], hd[1], g);
}
function fitFigurSVG(G, sicht, mitFlasche, fein = true) {
  const F = FIT_F, seite = sicht === "seite";
  const bein = (i, hinten) => { const f = hinten ? F.hose2 : F.hose, f2 = hinten ? F.hoseS : F.hose2, fl = hinten ? F.hose : F.hoseL, hp = G.hue[i], k = G.beine[i][0], a = G.beine[i][1];
    const ob = G.sitz && !seite ? (sicht === "hinten" ? "" : fitKapsel(hp, k, 4.4, 4.2, f) + `<ellipse cx="${fitR(k[0])}" cy="${fitR(k[1] - .6)}" rx="3.3" ry="2.5" fill="${F.hoseL}" opacity=".85"/>`) : fitGliedForm(hp, k, 4.1, 2.9, f, f2, fl, fein);
    return ob + fitGliedForm(k, a, 2.9, 1.8, f, f2, fl, fein) + fitSchuh(a, G.fuss[i], hinten, sicht, fein); };
  // Arm: Haut (Oberarm, Unterarm, Hand je nach Kontakt), darüber der kurze Ärmel mit Saum bis zur Mitte des Oberarms
  const arm = (i, hinten, nur) => { const s0 = G.sch[i], e = G.arme[i][0], hd = G.arme[i][1], m = fitMisch(s0, e, .52), h = hinten ? "#E6B897" : F.haut, h2 = hinten ? "#D09A7C" : F.haut2;
    const sf = hinten ? F.shirt2 : F.shirt, { n } = fitNorm(s0, e), sm = fitMisch(s0, e, .47);
    const unter = fitGliedForm(e, hd, 1.75, 1.3, h, h2, F.hautL, fein) + (mitFlasche ? fitFlasche(hd, e) : "") + fitHand(G, i, fein, h, h2);
    if (nur === "unter") return unter;
    return fitGliedForm(s0, e, 2.2, 1.7, h, h2, F.hautL, fein) + (nur === "ober" ? "" : unter)
      + fitGliedForm(s0, m, 3.4, 2.8, sf, hinten ? F.shirtS : F.shirt2, hinten ? F.shirt : F.shirtL, fein)
      + `<path d="M${fitP([sm[0] + n[0] * 2.9, sm[1] + n[1] * 2.9])} L${fitP([sm[0] - n[0] * 2.9, sm[1] - n[1] * 2.9])}" stroke="${F.saum}" stroke-width=".8" stroke-linecap="round" opacity="${hinten ? .6 : .9}"/>`; };
  const hk = fitMisch(G.top, G.kopf, .45), hals = fitKapsel(G.top, hk, 2.6, 2.3, F.hals) + (fein ? fitKante(G.top, hk, 2.6, 2.3, seite ? -1 : 1, F.haut2, .7, .6, .3, .9) : "");
  const rumpf = fitRumpf(G, sicht, fein), kopf = fitKopf(G, sicht);
  if (sicht === "vorn") return `<g class="fit-rita" data-sicht="vorn">${bein(0)}${bein(1)}${hals}${rumpf}${arm(0)}${arm(1)}${kopf}</g>`;
  if (sicht === "hinten") return `<g class="fit-rita" data-sicht="hinten">${bein(0)}${bein(1)}${hals}${rumpf}${arm(0, false, "ober")}${arm(1, false, "ober")}${kopf}</g>`;
  return `<g class="fit-rita" data-sicht="seite">${bein(0, true)}${arm(0, true)}${bein(1)}${hals}${rumpf}${kopf}${arm(1)}</g>`;
}
/* Requisiten (hinter der Figur bzw. davor) */
function fitProps(art, q, G) {
  const holz = "#A0703F", holz2 = "#7A5230", metall = "#7E848C", boden = `<path d="M4 104.5 H116" stroke="#9A8F7C" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`;
  const stuhlY = y => `<g fill="${holz}"><rect x="36" y="${y}" width="25" height="3.6" rx="1.4"/><rect x="36.5" y="${y - 28.5}" width="3.6" height="${104.5 - y + 28.5}" rx="1.4"/><rect x="57" y="${y + 1.5}" width="3.2" height="${103 - y}" rx="1.2" fill="${holz2}"/><rect x="38" y="${y - 24.5}" width="2" height="22" fill="${holz2}" opacity=".5"/></g>`, stuhl = stuhlY(81.5);
  const vornStuhl = `<g><rect x="46" y="52" width="28" height="25" rx="3" fill="${holz2}"/><rect x="44" y="78" width="32" height="5" rx="2" fill="${holz}"/><rect x="45.5" y="83" width="3.4" height="21.5" rx="1.2" fill="${holz2}"/><rect x="71.1" y="83" width="3.4" height="21.5" rx="1.2" fill="${holz2}"/></g>`;
  switch (art) {
    case "stuhl": return { hinten: boden + stuhl, vorn: "" };
    case "stuhlHoch": return { hinten: boden + stuhlY(FIT_SITZ_HOCH + 1.5), vorn: "" }; // Aufstehen: etwas höherer Stuhl (leichter, Knie ~95°)
    case "stuhlVorn": return { hinten: boden + vornStuhl, vorn: "" };
    case "hocker": return { hinten: boden, vorn: `<g><rect x="46" y="78.6" width="28" height="4.4" rx="2" fill="${holz}"/><rect x="47.6" y="83" width="3.4" height="21.5" rx="1.2" fill="${holz2}"/><rect x="69" y="83" width="3.4" height="21.5" rx="1.2" fill="${holz2}"/><rect x="50" y="94" width="20" height="2.4" rx="1" fill="${holz2}"/></g>` };
    case "wandRuecken": { const x = fitR(FIT_WANDSITZ.wand); // Wand hinter dem Rücken (Figur schaut nach rechts), Sockelleiste, Wandfarbe wie beim Wandliegestütz
      return { hinten: boden + `<rect x="4" y="6" width="${fitR(x - 4)}" height="98.5" fill="#E3D8C2"/><path d="M4 76 H${x}" stroke="#CFDCCF" stroke-width="28" opacity=".7"/><rect x="4" y="100.6" width="${fitR(x - 4)}" height="3.9" fill="#CDBF9F"/><path d="M${x} 6 V104.5" stroke="#B9AC92" stroke-width="1.4"/>`, vorn: "" }; }
    case "wand": return { hinten: boden + `<rect x="${FIT_WAND.x}" y="6" width="30" height="98.5" fill="#E3D8C2"/><path d="M${FIT_WAND.x} 6 V104.5" stroke="#B9AC92" stroke-width="1.4"/><path d="M${FIT_WAND.x} 76 H117" stroke="#CFDCCF" stroke-width="28" opacity=".7"/>`, vorn: "" };
    case "lehne": { const [x, y] = FIT_LEHNE, o = y + 1.6;
      return { hinten: boden + `<g fill="${holz}"><rect x="${x - 2}" y="${o}" width="4" height="${104.5 - o}" rx="1.6"/><rect x="${x - 2}" y="81.5" width="25" height="3.6" rx="1.4"/><rect x="${x + 19.6}" y="83" width="3.2" height="21.5" rx="1.2" fill="${holz2}"/><rect x="${x - 1}" y="${o + 2.6}" width="1.2" height="20" fill="${holz2}" opacity=".45"/></g>`, vorn: "" }; }
    case "lehneVorn": return { hinten: boden + `<g><rect x="23" y="63" width="25" height="4" rx="2" fill="${holz}"/><rect x="24" y="65" width="3.4" height="39.5" rx="1.2" fill="${holz2}"/><rect x="43.6" y="65" width="3.4" height="39.5" rx="1.2" fill="${holz2}"/><rect x="24" y="81" width="23" height="3.6" rx="1.2" fill="${holz}"/></g>`, vorn: "" };
    case "treppe": { const T = FIT_TREPPE, stein = "#C9BFAE", kante = "#A99E89", st = [1, 2, 3, 4].map(n => { const x = T.kante + (n - 1) * T.tritt, y = fitStufeY(n);
        return `<rect x="${x}" y="${fitR(y)}" width="${fitR(122 - x)}" height="${fitR(fitStufeY(n - 1) - y)}" fill="${n % 2 ? stein : "#D3CABA"}"/><path d="M${x} ${fitR(y)} H122" stroke="${kante}" stroke-width="1.2"/>`; }).join("");
      const x0 = 44, stab = [x0, 72, 88, 104].map((x, i) => `<path d="M${x} ${fitR(i ? fitStufeY(Math.min(4, Math.floor((x - T.kante) / T.tritt) + 1)) : 104.5)} V${fitR(fitGelY(x))}" stroke="${i ? "#6A6F78" : "#4A4E58"}" stroke-width="${i ? 1.2 : 2.6}" stroke-linecap="round"/>`).join("");
      return { hinten: boden + st + `<g>${stab}<path d="M${x0 - 1.4} ${fitR(fitGelY(x0 - 1.4))} L120 ${fitR(fitGelY(120))}" stroke="#7A5230" stroke-width="2.2" stroke-linecap="round"/></g>`, vorn: "" }; }
    case "ergo": { const E = FIT_ERGO, p = q.p || 0, ped = a => [E.kurbel[0] + E.r * Math.sin(fitRad(a)), E.kurbel[1] - E.r * Math.cos(fitRad(a))], A = ped(p), B = ped(p + 180), [sx, sy] = E.sattel, [lx, ly] = E.lenker, [cx, cy] = E.kurbel;
      const rad = [cx + 24, cy - 2];
      return { hinten: boden + `<g><path d="M${cx - 22} 103 H${cx + 8} M${cx + 14} 103 H${cx + 36}" stroke="#3A3D46" stroke-width="3.4" stroke-linecap="round"/><path d="M${sx + 3} ${sy + 5} L${cx - 6} 102 M${cx} ${cy} L${lx + 3.4} ${ly + 6} M${sx + 1.6} ${sy + 4} L${cx} ${cy}" stroke="${metall}" stroke-width="4" stroke-linecap="round"/><path d="M${lx + 3.4} ${ly + 6} L${lx + 2.2} ${ly + 1.2} H${lx - 1.6}" stroke="#3A3D46" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="${rad[0]}" cy="${rad[1]}" r="11" fill="#C8462F"/><g transform="rotate(${fitR(p * 1.5)} ${rad[0]} ${rad[1]})"><circle cx="${rad[0]}" cy="${rad[1]}" r="8" fill="#4A4E58"/><path d="M${rad[0]} ${rad[1] - 7} V${rad[1] + 7} M${rad[0] - 7} ${rad[1]} H${rad[0] + 7}" stroke="#8A9098" stroke-width="1.4"/></g><circle cx="${rad[0]}" cy="${rad[1]}" r="2.2" fill="#E9DCC2"/>
        <ellipse cx="${sx}" cy="${fitR(sy + 3.3)}" rx="7" ry="2.4" fill="#3A3D46"/>${fitStrich([E.kurbel, B], "#5A6270", 2.2)}<rect x="${fitR(B[0] - 2.6)}" y="${fitR(B[1] - .4)}" width="5.2" height="1.6" rx=".6" fill="#5A6270"/></g>`,
        vorn: `${fitStrich([E.kurbel, A], "#3A3D46", 2.4)}<rect x="${fitR(A[0] - 2.8)}" y="${fitR(A[1] - .4)}" width="5.6" height="1.8" rx=".6" fill="#3A3D46"/><circle cx="${cx}" cy="${cy}" r="2.6" fill="#3A3D46"/>` }; }
  }
  return { hinten: boden, vorn: "" };
}
/* ---------- Hilfen nach dem Legenden-Konzept (nur große Ansicht, nie in den Listenbildern) ----------
   höchstens drei pro Bild, jede mit einer Bedeutung und einer Farbe; alles, was im Bild steht, steht auch in der Mini-Legende. */
function fitFerse(G, i) { const r = fitRad(G.fuss[i] || 0), a = G.beine[i][1]; return [a[0] - 1.6 * Math.cos(r) - 3.6 * Math.sin(r), a[1] - 1.6 * Math.sin(r) + 3.6 * Math.cos(r)]; }
function fitPunkt(G, wer) {
  const i = +wer.slice(-1), n = wer.replace(/\d$/, "");
  return n === "hand" ? G.arme[i][1] : n === "ellb" ? G.arme[i][0] : n === "fuss" ? G.beine[i][1] : n === "knie" ? G.beine[i][0] : n === "ferse" ? fitFerse(G, i)
    : n === "kopf" ? G.kopf : n === "schulter" ? G.sch[i] : G.h;
}
function fitQ(ex, x) { // x = Position in Keyframes (z. B. 1.5 = halb zwischen kf 1 und 2), weich ein- und ausgeblendet
  const kf = ex.kf, n = kf.length - 1, xx = clamp(x, 0, n), i = Math.min(n - 1, Math.floor(xx)), k = xx - i, e = k * k * (3 - 2 * k), a = kf[i], b = kf[i + 1] || a, q = {};
  for (const key of Object.keys(a)) q[key] = a[key] + ((b[key] ?? a[key]) - a[key]) * e;
  return q;
}
function fitTaktX(ex, ms) { const t = ex.takt || ex.kf.slice(1).map(() => 800); let r = ms; for (let i = 0; i < t.length; i++) { if (r <= t[i]) return i + r / t[i]; r -= t[i]; } return t.length; }
function fitInterp(ex, p) { const t = ex.takt || ex.kf.slice(1).map(() => 800), sum = t.reduce((a, b) => a + b, 0); return fitQ(ex, fitTaktX(ex, clamp(p, 0, 1) * sum)); }
function fitPfeilSVG(ex, anteil = 1) {
  const F = FIT_F, cfg = ex.pfeil || {}, zeichne = (pts, id) => {
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const min = cfg.min || 7; if (L < min && L > .01) { const a = pts[0], f = min / L; pts = pts.map(p => [a[0] + (p[0] - a[0]) * f, a[1] + (p[1] - a[1]) * f]); L = min; }
    const e = pts[pts.length - 1], v = fitNorm(pts[Math.max(0, pts.length - 3)], e).u, q = [-v[1], v[0]];
    const spitze = `M${fitP([e[0] - v[0] * 2.6 + q[0] * 1.9, e[1] - v[1] * 2.6 + q[1] * 1.9])} L${fitP([e[0] + v[0] * .5, e[1] + v[1] * .5])} L${fitP([e[0] - v[0] * 2.6 - q[0] * 1.9, e[1] - v[1] * 2.6 - q[1] * 1.9])}`;
    const pfad = fitGlatt(pts), Lr = fitR(L + 1), off = fitR((L + 1) * (1 - anteil)), sp = anteil >= .98 ? spitze : "";
    return `<path d="${pfad} ${sp}" stroke="${F.papier}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8" stroke-dasharray="${Lr} ${Lr}" stroke-dashoffset="${off}"/><path d="${pfad}" stroke="${F.hilfe}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-dasharray="${Lr} ${Lr}" stroke-dashoffset="${off}"/>${sp ? `<path d="${sp}" stroke="${F.hilfe}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ""}`;
  };
  let inhalt = "";
  if (cfg.kreis) { // Ergometer: ein Kreis um die Pedalbahn, im Uhrzeigersinn (vorwärts treten)
    const E = FIT_ERGO, r = E.r + 4.2, pts = []; for (let a = -160; a <= 150; a += 15) pts.push([E.kurbel[0] + r * Math.sin(fitRad(a)), E.kurbel[1] - r * Math.cos(fitRad(a))]);
    inhalt = zeichne(pts);
  } else {
    const bis = cfg.bis != null ? cfg.bis : ex.gipfel, wer = cfg.glied || "hand1", off = cfg.off || [0, 0], pts = [], pts2 = [];
    for (let k = 0; k <= 18; k++) { const G = fitGelenke(ex.pose(fitQ(ex, bis * k / 18)), ex.sicht), p = fitPunkt(G, wer); pts.push([p[0] + off[0], p[1] + off[1]]);
      if (cfg.beide) { const p2 = fitPunkt(G, wer.replace(/\d$/, "0")); pts2.push([p2[0] - off[0], p2[1] + off[1]]); } }
    inhalt = zeichne(pts) + (cfg.beide ? zeichne(pts2) : "");
  }
  return `<g class="fit-pfeil-bogen" data-hilfe="pfeil">${inhalt}</g>`;
}
function fitKontur(pts, rs) { // geschlossene Kontur um ein Glied (2–3 Punkte, Radius je Punkt)
  const n = pts.length, Lp = [], Rp = [];
  for (let i = 0; i < n; i++) {
    const nin = i > 0 ? fitNorm(pts[i - 1], pts[i]).n : null, nout = i < n - 1 ? fitNorm(pts[i], pts[i + 1]).n : null;
    let m = nin && nout ? [nin[0] + nout[0], nin[1] + nout[1]] : (nin || nout); const L = Math.hypot(...m) || 1; m = [m[0] / L, m[1] / L];
    const f = rs[i] / Math.max(.4, nin ? m[0] * nin[0] + m[1] * nin[1] : 1);
    Lp.push([pts[i][0] + m[0] * f, pts[i][1] + m[1] * f]); Rp.push([pts[i][0] - m[0] * f, pts[i][1] - m[1] * f]);
  }
  const ue = fitNorm(pts[n - 2], pts[n - 1]).u, ua = fitNorm(pts[1], pts[0]).u, ce = [pts[n - 1][0] + ue[0] * rs[n - 1] * 2, pts[n - 1][1] + ue[1] * rs[n - 1] * 2], ca = [pts[0][0] + ua[0] * rs[0] * 2, pts[0][1] + ua[1] * rs[0] * 2];
  return `M${Lp.map(fitP).join(" L")} Q${fitP(ce)} ${fitP(Rp[n - 1])} L${Rp.slice().reverse().map(fitP).join(" L")} Q${fitP(ca)} ${fitP(Lp[0])}Z`;
}
function fitEtikett(x, y, text, farbe, anker = "middle") {
  return `<text x="${fitR(x)}" y="${fitR(y)}" text-anchor="${anker}" font-size="3.9" font-weight="700" font-family="sans-serif" fill="${farbe}" stroke="${FIT_F.papier}" stroke-width="1.4" paint-order="stroke" stroke-linejoin="round">${text}</text>`;
}
function fitZielSVG(ex) {
  const G = fitGelenke(ex.pose(ex.kf[ex.gipfel]), ex.sicht), F = FIT_F; let o = "", lab = null;
  for (const z of ex.ziel || []) { const i = +z.slice(-1), arm = z.startsWith("arm"), pts = arm ? [G.sch[i], G.arme[i][0], G.arme[i][1]] : [G.hue[i], G.beine[i][0], G.beine[i][1]];
    o += `<path d="${fitKontur(pts, arm ? [2.6, 2.1, 2.4] : [4.4, 3.2, 2.6])}" fill="none" stroke="${F.ziel}" stroke-width=".6" stroke-dasharray="1.6 1.2" opacity=".75"/>`;
    if (!lab || i === 1) lab = pts[2]; }
  return `<g class="fit-ziel" data-hilfe="ziel">${o}${lab ? fitEtikett(lab[0] + (ex.sicht === "seite" ? -1 : 0), lab[1] - 4.4, "Ziel", F.ziel) : ""}</g>`;
}
function fitRueckenSVG(G) { // Stab am Rücken: berührt Hinterkopf, Brustwirbelsäule zwischen den Schulterblättern und Kreuzbein
  const p = fitRumpfP(G), a = p(-.14, -5.15), b = p(1.4, -5.15), F = FIT_F, l = p(.36, -7.4);
  return `<g class="fit-stab" data-hilfe="ruecken"><path d="M${fitP(a)} L${fitP(b)}" stroke="${F.stab}" stroke-width="1.3" stroke-dasharray=".1 2.3" stroke-linecap="round"/>${fitEtikett(l[0], l[1], "Rücken lang", F.stab, "end")}</g>`;
}
function fitLinieSVG(G) { const y = G.sch[0][1] - 1, F = FIT_F; return `<g class="fit-stab" data-hilfe="linie"><path d="M16 ${fitR(y)} L104 ${fitR(y)}" stroke="${F.stab}" stroke-width="1.3" stroke-dasharray=".1 2.3" stroke-linecap="round"/>${fitEtikett(104, y - 2, "nicht höher", F.stab, "end")}</g>`; }
/* Muskeln, anatomisch an der richtigen Stelle (Seitenansicht: vorn = Blickrichtung). Nie der Bauch. */
function fitVornSeite(G, a, b) {
  const t = fitRad(G.t || 0), F = [Math.cos(t), Math.sin(t)], U = [Math.sin(t), -Math.cos(t)], u = fitNorm(a, b).u, v = [F[0] + U[0] * .8, F[1] + U[1] * .8], d = v[0] * u[0] + v[1] * u[1], n = [v[0] - d * u[0], v[1] - d * u[1]], L = Math.hypot(...n) || 1;
  return [n[0] / L, n[1] / L];
}
function fitMuskelOrte(ex, G) {
  const p = fitRumpfP(G), t = fitRad(G.t || 0), F = [Math.cos(t), Math.sin(t)], U = [Math.sin(t), -Math.cos(t)], out = [];
  const am = (a, b, f, off, rx, ry, name) => { const n = fitVornSeite(G, a, b), m = fitMisch(a, b, f), c = [m[0] + n[0] * off, m[1] + n[1] * off], w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; out.push({ name, c, rx, ry, w }); };
  for (const m of ex.muskeln || []) { const i = +m.slice(-1), n = m.replace(/\d$/, "");
    if (n === "quad") am(G.hue[i], G.beine[i][0], .58, 1.6, 4.4, 2.4, m); // Oberschenkel vorn, Mitte zwischen Hüfte und Knie (nie im Schoß)
    else if (n === "hueftbeuger") am(G.hue[i], G.beine[i][0], .26, 1.8, 3.4, 2.2, m);
    else if (n === "wade") am(G.beine[i][0], G.beine[i][1], .3, -1.3, 4.6, 2.1, m);
    else if (n === "bizeps") am(G.sch[i], G.arme[i][0], .56, .9, 4.2, 1.8, m);
    else if (n === "trizeps") am(G.sch[i], G.arme[i][0], .5, -1, 4.4, 1.8, m);
    else if (n === "unterarm") am(G.arme[i][0], G.arme[i][1], .3, .5, 3.4, 1.4, m);
    else if (n === "gesaess") out.push({ name: m, c: [G.h[0] - F[0] * 3.2 - U[0] * .6, G.h[1] - F[1] * 3.2 - U[1] * .6], rx: 3.6, ry: 3, w: G.t });
    else if (n === "brust") out.push({ name: m, c: p(.8, 3.3), rx: 3.4, ry: 2.8, w: G.t });
    else if (n === "schulterVorn") out.push({ name: m, c: p(.97, 2.2), rx: 2.6, ry: 2.2, w: G.t });
    else if (n === "delta") { const c = fitMisch(G.sch[i], G.arme[i][0], .2); out.push({ name: m, c, rx: 3.6, ry: 2.6, w: Math.atan2(G.arme[i][0][1] - G.sch[i][1], G.arme[i][0][0] - G.sch[i][0]) * 180 / Math.PI }); }
    else if (n === "gesaessSeite") { const s = i ? 1 : -1; out.push({ name: m, c: [G.hue[i][0] + s * 4.4, G.hue[i][1] - 1.4], rx: 2.2, ry: 3, w: 0 }); } // seitlich außen an der Hüfte, nicht über dem Becken
    else if (n === "ruecken") out.push({ name: m, c: p(.74, 0), rx: 2.8, ry: 4.6, w: 90 });
    else if (n === "hSchulter") out.push({ name: m, c: fitMisch(G.sch[i], G.arme[i][0], .16), rx: 2.6, ry: 2.2, w: 90 });
  }
  return out;
}
function fitMuskelSVG(ex, G, deck) {
  const o = fitMuskelOrte(ex, G); if (!o.length) return "";
  return `<g class="fit-muskeln" data-hilfe="muskel" opacity="${fitR(deck * 100) / 100}">${o.map(m => `<ellipse class="fit-muskel" data-m="${m.name}" cx="${fitR(m.c[0])}" cy="${fitR(m.c[1])}" rx="${m.rx}" ry="${m.ry}" transform="rotate(${fitR(m.w)} ${fitR(m.c[0])} ${fitR(m.c[1])})" fill="url(#fit-mgl)"/>`).join("")}</g>`;
}
function fitAtemSVG(ex, G, text) { // kleine Sprechblase am Mund
  const t = fitRad(G.t || 0), k = G.kopf, seite = ex.sicht === "seite", m = seite ? [k[0] + Math.cos(t) * 6 + Math.sin(t) * 3, k[1] + Math.sin(t) * 6 - Math.cos(t) * 3 + 6] : [k[0] + 3, k[1] + 5];
  const w = text.length * 2.3 + 4.4, x = seite ? m[0] + 3.4 : m[0] + 6.6, y = m[1] - 13.6;
  return `<g class="fit-atem" data-hilfe="atem" data-text="${text}"><path d="M${fitR(x + 3)} ${fitR(y + 7.6)} L${fitR(m[0] + 1)} ${fitR(m[1] - 3)} L${fitR(x + 7)} ${fitR(y + 7.6)}Z" fill="${FIT_F.papier}" stroke="${FIT_F.hilfe}" stroke-width=".5"/><rect x="${fitR(x)}" y="${fitR(y)}" width="${fitR(w)}" height="7.8" rx="3.4" fill="${FIT_F.papier}" stroke="${FIT_F.hilfe}" stroke-width=".5"/><path d="M${fitR(x + 2.6)} ${fitR(y + 7.6)} H${fitR(x + 7.4)}" stroke="${FIT_F.papier}" stroke-width="1"/>`
    + `<text x="${fitR(x + w / 2)}" y="${fitR(y + 5.4)}" text-anchor="middle" font-size="4.2" font-weight="700" font-family="sans-serif" fill="#7A4A12">${text}</text></g>`;
}
function fitAtemText(ex, x) { if (ex.atemArt === "ruhig") return ex.atem && x >= ex.atem[0] - .05 && x <= ex.atem[1] + .05 ? "ruhig atmen" : ""; if (!ex.atem || x < ex.atem[0] || x > ex.atem[1] + (ex.atemArt === "einaus" ? 1 : 0)) return ""; return ex.atemArt === "einaus" ? (x <= ex.atem[1] ? "ein" : "aus") : "ausatmen"; }
function fitSzene(ex, q, opt = {}) {
  const P = ex.pose(q), G = fitGelenke(P, ex.sicht), pr = fitProps(ex.props, q, G);
  let hinten = "", vorn = "";
  if (opt.hilfe) {
    if (ex.ruecken) hinten += fitRueckenSVG(G);
    if (ex.linie === "schulter") hinten += fitLinieSVG(G);
    if (opt.ziel && ex.ziel) vorn += fitZielSVG(ex);
    if (opt.muskel) vorn += fitMuskelSVG(ex, G, opt.muskel);
    if (opt.pfeil) vorn += fitPfeilSVG(ex, opt.pfeil);
    if (opt.atem) vorn += fitAtemSVG(ex, G, opt.atem);
  }
  return pr.hinten + hinten + fitFigurSVG(G, ex.sicht, ex.flasche, !opt.klein) + pr.vorn + vorn;
}
/* Mini-Legende: eine Zeile, nur die Zeichen, die in dieser Übung vorkommen */
function fitLegendeTeile(ex) {
  const t = [["pfeil", "➜", "so bewegst du dich"]];
  if (ex.ziel) t.push(["ziel", "┄", "Ziel"]);
  if (ex.ruecken) t.push(["ruecken", "⋯", "Rücken lang"]);
  if (ex.linie) t.push(["linie", "⋯", "nicht höher"]);
  if ((ex.muskeln || []).length) t.push(["muskel", "●", "diese Muskeln arbeiten"]);
  if (ex.atem && ex.atemArt === "ruhig") t.push(["atem", "„ruhig atmen“", "= nicht pressen"]);
  else if (ex.atem) t.push(["atem", ex.atemArt === "einaus" ? "„ein“ · „aus“" : "„ausatmen“", ex.atemArt === "einaus" ? "= so atmest du" : "= dabei ausatmen"]);
  return t;
}
function fitLegendeHTML(ex) {
  const t = fitLegendeTeile(ex);
  return `<p class="fit-legende" data-sym="${t.map(x => x[0]).join(" ")}">${t.map(([k, z, w]) => `<span class="fl-teil"><span class="fl-z fl-${k}" aria-hidden="true">${z}</span> ${w}</span>`).join(`<span class="fl-trenn" aria-hidden="true"> · </span>`)}</p>`;
}
var FIT_DEFS = `<defs><radialGradient id="fit-mgl"><stop offset="0" stop-color="#FFC24A"/><stop offset=".55" stop-color="#FFA632" stop-opacity=".75"/><stop offset="1" stop-color="#FF9A2A" stop-opacity="0"/></radialGradient></defs>`;
/* Kleines Bild (Liste, Raum): die Figur in der Gipfel-Pose, ohne Hilfen */
function fitBildKlein(id, gr = 52) {
  const ex = FIT_UEB[fitUebId(id)]; if (!ex || !ex.pose) return "";
  const q = ex.kf[ex.gipfel], G = fitGelenke(ex.pose(q), ex.sicht), kopfR = 12, pts = [G.top, ...G.sch, ...G.hue, ...G.arme.flat(), ...G.beine.flat()];
  const x0 = Math.min(G.kopf[0] - kopfR, ...pts.map(p => p[0])), x1 = Math.max(G.kopf[0] + kopfR, ...pts.map(p => p[0])) + 4;
  const y0 = Math.min(G.kopf[1] - kopfR - 3, ...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])) + 4;
  const a = Math.max(64, x1 - x0 + 6, y1 - y0 + 6), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `<svg class="fit-mini" viewBox="${fitR(cx - a / 2)} ${fitR(cy - a / 2)} ${fitR(a)} ${fitR(a)}" width="${gr}" height="${gr}" aria-hidden="true">${fitSzene(ex, q, { klein: true })}</svg>`;
}
/* Große Ansicht: vor dem ersten Abspielen Startposition mit Pfeil und Ziel. „ruhig“: zwei Standbilder – Anfang (Pfeil, Ziel)
   und Dann (Gipfel, Muskeln statisch 40 %, Atem-Blase). */
function fitFigurHTML(id) {
  const ex = FIT_UEB[fitUebId(id)]; if (!ex) return "";
  if (REDUCED()) {
    const zwei = ex.zwei || [ex.kf[0], ex.kf[ex.gipfel]], xg = ex.atem ? ex.atem[0] + .5 : ex.gipfel;
    return `<div class="fit-fig fit-ruhig" role="img" aria-label="${esc(ex.name)}: Anfang und Ende der Bewegung"><figure><svg viewBox="4 4 116 104" aria-hidden="true">${FIT_DEFS}${fitSzene(ex, zwei[0], { hilfe: true, pfeil: 1, ziel: true })}</svg><figcaption>Anfang</figcaption></figure><span class="fit-pfeil" aria-hidden="true">→</span><figure><svg viewBox="4 4 116 104" aria-hidden="true">${FIT_DEFS}${fitSzene(ex, zwei[1], { hilfe: true, muskel: .4, atem: fitAtemText(ex, xg) })}</svg><figcaption>Dann</figcaption></figure></div>${fitLegendeHTML(ex)}`;
  }
  return `<button class="fit-fig" data-act="fit-vormachen" data-id="${fitUebId(id)}" data-fb="aktion" aria-label="${esc(ex.name)} – nochmal vormachen"><svg viewBox="4 4 116 104" aria-hidden="true">${FIT_DEFS}<g class="fit-szene">${fitSzene(ex, ex.kf[0], { hilfe: true, pfeil: 1, ziel: true })}</g></svg><span class="fit-fig-tipp">Antippen: nochmal</span></button>${fitLegendeHTML(ex)}`;
}
/* Einmal vormachen: 400 ms zeichnet sich der Pfeil auf, dann die Bewegung im echten Tempo (ohne Pfeil und Ziel), am Gipfel der ersten
   Wiederholung leuchten die Muskeln einmal warm auf (≤ 1,5 s), in der Anstrengungsphase steht „ausatmen“. Danach Startposition mit Pfeil. */
var FIT_LEUCHT_MS = 1200;
function fitVormachen(id) {
  const ex = FIT_UEB[fitUebId(id)], sh = aktuellesSheet(), g = sh && sh.querySelector(".fit-fig .fit-szene"); if (!ex || !g || !ex.pose) return;
  cancelAnimationFrame(FIT_ANIM);
  const fig = g.closest(".fit-fig");
  if (REDUCED()) { g.innerHTML = fitSzene(ex, ex.kf[0], { hilfe: true, pfeil: 1 }); return; }
  const t0 = performance.now(), VOR = 400, summe = (ex.takt || []).reduce((a, b) => a + b, 0) || 2400, lx = ex.leuchtBei != null ? ex.leuchtBei : ex.gipfel;
  let leucht = -1; fig.classList.add("laeuft"); fig.dataset.leuchten = "0";
  const schritt = now => {
    if (!g.isConnected) return;
    const ms = now - t0;
    if (ms < VOR) { g.innerHTML = fitSzene(ex, ex.kf[0], { hilfe: true, pfeil: Math.max(.02, ms / VOR) }); FIT_ANIM = requestAnimationFrame(schritt); return; }
    const m = ms - VOR;
    if (m < summe) {
      const x = fitTaktX(ex, m);
      if (leucht < 0 && (ex.muskeln || []).length && x >= lx - 1e-6) { leucht = now; fig.dataset.leuchten = "1"; fig.dataset.leuchtMs = String(FIT_LEUCHT_MS); }
      const dl = leucht >= 0 ? now - leucht : -1, deck = dl >= 0 && dl < FIT_LEUCHT_MS ? .6 * Math.sin(Math.PI * dl / FIT_LEUCHT_MS) : 0;
      g.innerHTML = fitSzene(ex, fitQ(ex, x), { hilfe: true, muskel: deck > .01 ? deck : 0, atem: fitAtemText(ex, x) });
      FIT_ANIM = requestAnimationFrame(schritt);
    } else {
      g.innerHTML = fitSzene(ex, ex.kf[0], { hilfe: true, pfeil: 1 }); fig.classList.remove("laeuft"); fig.dataset.fertig = String((Number(fig.dataset.fertig) || 0) + 1);
    }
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
  const knoepfe = [g.ueb && FIT_UEB[g.ueb] ? `<button class="knopf klein zweit" data-act="fit-uebung" data-id="${g.ueb}">${esc(g.ok === "nein" ? "Stattdessen: " + FIT_UEB[g.ueb].name : "Übung: " + FIT_UEB[g.ueb].name)}</button>` : "",
    g.knopf ? (g.knopf.act === "fit-flaschen" && fitFlaschenHeute() ? `<p class="fit-schon klein">${ic("haken")} Heute schon eingetragen.</p>` : `<button class="knopf klein zweit" data-act="${g.knopf.act}">${ic("flasche")} ${esc(g.knopf.text)}</button>`) : "",
    g.knopf2 ? `<button class="knopf klein leise" data-act="${g.knopf2.act}">${esc(g.knopf2.text)}</button>` : "",
    g.kuemmer && !fitS().k[g.kuemmer] ? `<button class="knopf klein zweit" data-act="fit-k" data-id="${g.kuemmer}">${ic("haken")} Hab ich im Blick</button>` : ""].filter(Boolean).join("");
  return `<div class="fit-info-kopf"><h3 style="margin:0">${esc(g.name)}</h3>${ok}</div><p style="margin:6px 0 0">${esc(g.text)}</p>${knoepfe ? `<div class="fit-info-knoepfe">${knoepfe}</div>` : ""}`;
}
function fitGeraetTipp(id) {
  FIT_INFO = id;
  const sh = aktuellesSheet(), info = sh && sh.querySelector("#fit-info"); if (info) { info.innerHTML = fitInfoHTML(id); armHaptics(); }
  const g = sh && sh.querySelector(`.fit-g[data-g="${id}"]`);
  if (g && !REDUCED()) { g.classList.remove("spielt"); void g.getBoundingClientRect(); g.classList.add("spielt"); clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove("spielt"), 1500); fitGlow(g); }
  if (id === "stepper") { fitHuhnHops(); if (typeof sag === "function") sag("Lieber die Stufe am Geländer – da hast du festen Halt.");
    clearTimeout(FIT_STEP_T); FIT_STEP_T = setTimeout(() => { const s = aktuellesSheet(); if (s && s.querySelector("#fit-info") && FIT_INFO === "stepper") fitUebungSheet("treppe"); }, 1400); }
}
var FIT_STEP_T = 0;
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
  { id: "hampel", t: "Arme hoch, Arme runter. Machst du mit?" },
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
  /* Sebastian-Gremium 29.12.: kleiner, ruhiger Kasten unter dem Trainingsplan statt großer Karte darüber. Der Haken ist ein
     Zweitknopf; der Spaß-Anruf wohnt jetzt bei den Kisten im Raumbild. Eingetragen wird überall dieselbe Tätigkeit „flaschen“. */
  return `<div class="bogen mulde fit-seb fit-seb-klein"><div class="fit-seb-kopf"><span class="fit-seb-bild fig-idle">${sebastianSVG(48)}</span><p style="margin:0">${esc(satz)}</p></div>
    <p class="klein fit-regel">Deine Regel: drei links, drei rechts. Lieber zweimal gehen als einmal schwer.</p>
    ${schon ? `<p class="fit-schon">${ic("haken")} Heute schon hochgetragen.</p>` : `<button class="knopf klein zweit" data-act="fit-flaschen">${ic("flasche")} Flaschen hochgetragen</button>`}</div>`;
}
/* „Meiner“ (Lücken-Team B2): Rita stellt sich aus den (bauchschonenden) Übungen selbst etwas zusammen. Die Dosis kommt aus
   ihrer Stufe (F.plan, sonst Start). F.plan bleibt eine der drei Stufen – „Meiner“ ist nur eine Auswahl obendrauf. */
function fitMein() { const F = fitS(); return Array.isArray(F.mein) ? [...new Set(F.mein.map(fitUebId))].filter(u => FIT_UEB[u] && !FIT_UEB[u].aus) : []; }
function fitMeinHTML() {
  const F = fitS(), mein = fitMein(), basis = F.plan || "start";
  const dosis = ex => ex.dosis[basis] || ex.dosis.aufbau || ex.dosis.weiter || "";
  const teile = ["auf", "kraft", "aus"].map(t => {
    const ids = fitUebIds().filter(u => FIT_UEB[u].teil === t && mein.includes(u)); if (!ids.length) return "";
    return `<h3 class="fit-teil">${FIT_TEIL[t]}</h3><div class="liste">${ids.map(u => { const ex = FIT_UEB[u];
      return `<button class="liste-zeile fit-zeile" data-act="fit-uebung" data-id="${u}"><span class="fit-mini-rund">${fitBildKlein(u, 50)}</span><span class="text"><span class="titel">${esc(ex.name)}</span><br><span class="unter">${esc(dosis(ex))}</span></span>${ic("pfeil", "pfeil")}</button>`; }).join("")}</div>`;
  }).join("");
  return `<p class="klein" style="margin:8px 0 0">${mein.length ? `<span style="font-weight:700">Dein eigener Plan</span> · ${mein.length} ${mein.length === 1 ? "Übung" : "Übungen"}, so oft wie bei ${esc(FIT_PLAENE[basis].name)}.` : "Stell dir deinen eigenen Plan zusammen: Tipp an, was du magst. Alles hier ist bauchschonend."}</p>
    ${teile}
    <h3 class="fit-teil">${mein.length ? "Dazunehmen oder rausnehmen" : "Aussuchen"}</h3><div class="chips fit-mein-wahl" role="group" aria-label="Übungen für deinen Plan">${fitUebIds().map(u => chip(mein.includes(u), FIT_UEB[u].name, `data-act="fit-mein" data-id="${u}"`)).join("")}</div>`;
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
/* Max 29.11.: Rita soll sehen, dass alles auf ihr Stoma abgestimmt ist. Ehrlich formuliert: abgestimmt und geprüft
   nach den Regeln für bauchschonendes Training – kein Ersatz für ärztlichen Rat. */
function fitStomaHinweisHTML() {
  return `<div class="bogen fit-stoma-hinweis"><p style="margin:0"><strong>Auf dein Stoma abgestimmt.</strong> Alle Übungen hier sind bauchschonend ausgewählt und Bewegung für Bewegung geprüft: kein Pressen, keine Bauchübungen, nichts über 5 kg.</p>
    <p class="klein" style="margin:6px 0 0">Zeig den Plan gern einmal deiner Stomatherapeutin – sie kennt deinen Bauch am besten.</p></div>`;
}
function fitRegelnHTML() {
  return `<div class="bogen mulde fit-regeln"><h3 style="margin:0 0 6px">Spielregeln – bauchschonend</h3><ul>
    <li>Ausatmen, wenn’s anstrengt. Nie pressen.</li><li>Bauch bleibt locker: keine Planks, Crunches, Sit-ups.</li>
    <li>Husten, Niesen, Heben: Hand auf den Bauch – schont die Naht ums Stoma.</li>
    <li>Spürst du Ziehen, Druck oder eine Vorwölbung am Bauch, hör auf und lass es mit deiner Stomatherapeutin anschauen.</li>
    <li>Nichts über 5 kg. Aufteilen: drei links, drei rechts. Zum Üben reichen Flaschen mit 0,5 bis 1,5 l.</li>
    <li>Aus dem Liegen über die Seite aufstehen.</li></ul>
    <p class="klein" style="margin:8px 0 0">Im Zweifel kurz mit deiner Ärztin oder der Stomatherapeutin abstimmen – zeig ihnen einfach den Plan.</p></div>`;
}
function fitKellerInhalt() {
  return `${fitRaumHTML()}${fitNaechstHTML()}${fitStomaHinweisHTML()}
    <section class="fit-abschnitt" id="fit-plan"><h2 class="fit-h">Mein Trainingsplan</h2>${typeof fkKarteHTML === "function" ? `<button class="fk-link" data-act="fk-zeig">${ic("glocke")}<span>Erinnerung im Kalender</span></button>` : ""}<div id="fit-plan-inhalt">${fitPlanHTML(FIT_PLAN_SICHT)}</div>${typeof fkKarteHTML === "function" ? fkKarteHTML() : ""}</section>
    <section class="fit-abschnitt">${fitSebastianHTML()}</section>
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
  id = fitUebId(id); const ex = FIT_UEB[id]; if (!ex || ex.aus) return;
  const stufen = FIT_PLAN_IDS.filter(p => ex.dosis[p]).map(p => `<li><span style="font-weight:700">${FIT_PLAENE[p].name}:</span> ${esc(ex.dosis[p])}</li>`).join("");
  const geraet = FIT_GERAETE.find(g => g.id === ex.geraet);
  sheet({ titel: ex.name, id: "fit-uebung", inhalt: `${fitFigurHTML(id)}
    <p style="margin-top:12px">${esc(ex.text)}</p>${ex.arbeitet ? `<p class="fit-arbeitet"><span style="font-weight:700">Das arbeitet:</span> ${esc(ex.arbeitet)}</p>` : ""}
    <h3 class="fit-teil">So oft</h3><ul class="fit-dosis">${stufen}</ul>
    <div class="bogen mulde fit-achte"><span class="c-kicker">Worauf achten</span><p style="margin:4px 0 0">${esc(ex.achte)}</p></div>
    ${ex.hinweis ? `<p class="fit-hinweis">${ic("herz")}<span>${esc(ex.hinweis)}</span></p>` : ""}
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
    case "fit-mein": { const F = fitS(); d = { ...d, id: fitUebId(d.id) }; if (!FIT_UEB[d.id]) return true; if (!Array.isArray(F.mein)) F.mein = [];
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
