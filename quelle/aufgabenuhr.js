/* ============================================================
   Kleine Uhr (Auftrag 27.12.2026, Punkt 8, Team IDEEN) – der bisherige Ruhe-Timer geht darin auf.
   Rita: „bin angespannt, keine innere Ruhe – wenn ich’s mache, tut’s gut.“ Darum zählt schon das Anfangen:
   - Start mit 5 oder 10 Minuten (länger geht weiter, als kleine Wahl), +AT_BONUS Taler beim START,
     höchstens AT_BONUS_TAG-mal am Tag (S.atimer = { tag, n }). Am Ende die normale Belohnung über den Eintrag.
     (Die alten +2 Taler am ENDE – auch nach Sekunden – sind weg, main.js timerBeenden.)
   - Einstiege: Ideen-Fach „Kleine Uhr“ und jeder alte „Timer stellen“-Knopf (timer-neu) → neues Blatt;
     Ideen-Blatt: bei passenden Ideen „5 Min.“ / „10 Min.“ statt „Mit Timer: n Min.“;
     Eintragen-Blatt (Lesen, Tagebuch, Malen, Aufräumen …): „Noch nicht gemacht? Mit kleiner Uhr anfangen“.
   - Laufende Uhr: ruhiger, dünner Ring, eine leise Frage je Tätigkeit; am Ende füllt sich der Ring und glimmt einmal
     (≤ 1,2 s, unter „ruhig“ nicht). Ton nur, wenn Ton an ist (oder ein Gong gekauft wurde) – und dann ein weicher.
     Vibration wie bisher (haptik), Bildschirm bleibt an (wachHalten in main.js, Fehler abgefangen).
   Lade-Reihenfolge: nach main.js (ersetzt timerNeuSheet/timerNeuInhalt/timerAnsicht aus views.js per Zuweisung).
   ============================================================ */
const AT_BONUS = 2, AT_BONUS_TAG = 3;
/* Tätigkeiten, bei denen eine kleine Uhr hilft (drinnen, ruhig, gut in 5–10 Minuten anzufangen) */
const AT_ARTEN = new Set(["lesen", "hoerbuch", "tagebuch", "handarbeit", "brief", "erinnern", "raetsel", "ordnung", "ruhe", "dehnen", "zimmer", "musik", "gelernt", "tanzplanen", "sitztanz", "waerme", "papier", "radio"]);

/* Läuft in migrieren() (main.js start) – darf keine const dieser Datei brauchen */
function atMigrieren() {
  const a = S.atimer && typeof S.atimer === "object" && !Array.isArray(S.atimer) ? S.atimer : {};
  S.atimer = { tag: typeof a.tag === "string" && /^\d{4}-\d{2}-\d{2}$/.test(a.tag) ? a.tag : "", n: Number.isFinite(a.n) ? Math.max(0, Math.min(9, Math.floor(a.n))) : 0 };
  if (S.timer && typeof S.timer === "object" && "bonus" in S.timer && !Number.isFinite(S.timer.bonus)) delete S.timer.bonus;
}
function atBonusRest() { const a = S.atimer || {}; return a.tag === heute() ? Math.max(0, AT_BONUS_TAG - (a.n || 0)) : AT_BONUS_TAG; }
function atPasst(t, v) {
  if (v && v.uhr === false) return false;
  if (v && v.uhr === true) return true;
  const tt = tat(t || "frei");
  return AT_ARTEN.has(tt.id) && !tt.draussen && !(v && /unterwegs|draußen/.test(v.haltung || ""));
}
const atZeit = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/* Bonus-Zeile unter den Startknöpfen */
function atBonusSatz() {
  const r = atBonusRest();
  return r ? `Schon fürs Anfangen gibt’s ${AT_BONUS} Taler${r < AT_BONUS_TAG ? ` (heute noch ${r === 1 ? "einmal" : "zweimal"})` : ""}, am Ende kommt der Eintrag dazu.`
    : "Die Anfangs-Taler für heute sind verteilt. Die Minuten zählen trotzdem, am Ende wie immer.";
}
function atKnoepfe(t, name, extra = "", kurz = false) {
  const k = m => `<button class="knopf ${m === 5 ? "haupt" : "zweit"} at-start" data-act="timer-start" data-t="${esc(t)}" data-min="${m}" data-name="${esc(name)}">${ic("uhr")} ${m} Min.</button>`;
  if (kurz) return `<div class="at-knoepfe">${k(5)}${k(10)}</div>${atBonusRest() ? `<p class="klein at-bonus">+${AT_BONUS} Taler schon fürs Anfangen</p>` : ""}`;
  return `<div class="at-knoepfe">${k(5)}${k(10)}</div>${extra}<p class="klein at-bonus">${esc(atBonusSatz())}</p>`;
}

/* ---------- Vorlagen: Schreiben, Aufräumen, Musik dazu; Malen nach vorn ---------- */
(function () {
  const V = D.timerVorlagen; if (!Array.isArray(V)) return;
  const dazu = (id, name, nach) => { if (V.some(v => v.id === id)) return; const i = V.findIndex(v => v.id === nach); V.splice(i < 0 ? V.length : i + 1, 0, { id, name, min: 10 }); };
  dazu("tagebuch", "Schreiben", "lesen"); dazu("ordnung", "Aufräumen", "handarbeit"); dazu("musik", "Musik hören", "hoerbuch");
  const r = V.find(v => v.id === "ruhe"); if (r) r.name = "Stillsitzen";
  const h = V.findIndex(v => v.id === "handarbeit"); if (h > 1) V.splice(1, 0, V.splice(h, 1)[0]);
  V.forEach(v => { v.min = 10; });
})();

/* ---------- Das Blatt zum Anfangen (ersetzt „Timer stellen“) ---------- */
timerNeuSheet = function (tid = "lesen", min = 10) {
  if (S.timer) { timerSheet(); return; }
  E = { t: D.timerVorlagen.some(v => v.id === tid) ? tid : "lesen", min, klang: "" };
  sheet({ titel: "Kleine Uhr", inhalt: timerNeuInhalt(), id: "timerneu" });
};
timerNeuInhalt = function () {
  const v = D.timerVorlagen.find(x => x.id === E.t), name = v ? v.name : tat(E.t).name;
  return `<p class="at-einstieg">Fünf Minuten sind kurz genug zum Anfangen. Und wenn es dann guttut, wer hält dich auf?</p>
    <label class="feld">Was magst du machen?</label><div class="chips">${D.timerVorlagen.map(x => chip(E.t === x.id, x.name, `data-act="setz" data-f="t" data-v="${x.id}"`)).join("")}</div>
    ${typeof klangWahl === "function" ? klangWahl() : ""}
    <div class="at-anfang">${atKnoepfe(E.t, name, `<p class="klein at-laenger">Lieber länger: ${[15, 20, 30].map(m => `<button class="link-knopf" data-act="timer-start" data-t="${esc(E.t)}" data-min="${m}" data-name="${esc(name)}">${m} Min.</button>`).join(" · ")}</p>`)}</div>
    <p class="klein" style="margin-top:12px">Ist das Handy gesperrt, läuft die Zeit trotzdem weiter. Aufhören geht jederzeit, die Minuten bis dahin zählen.</p>`;
};

/* Start: Bonus buchen (nur wenn die Uhr wirklich neu läuft), Klang aus dem Blatt mitnehmen */
(function () {
  const alt = timerStarten;
  timerStarten = function (tid, min, name, klang) {
    const vorher = S.timer;
    if (!klang && typeof E === "object" && E && E.klang && E.t === tid) klang = E.klang;
    const r = alt.call(this, tid, min, name, klang);
    if (!vorher && S.timer && atBonusRest() > 0) {
      const a = S.atimer = S.atimer && S.atimer.tag === heute() ? S.atimer : { tag: heute(), n: 0 };
      a.n++; S.taler = (Number(S.taler) || 0) + AT_BONUS; S.timer.bonus = AT_BONUS; speichern();
      try { render({ halteScroll: true, ohneAnim: true }); } catch (e) { }
      const el = document.getElementById("timer-ansicht"); if (el) { el.innerHTML = timerAnsicht(); armHaptics(); }
      toast(`Angefangen. +${AT_BONUS} Taler fürs Anfangen.`, { erfolg: true });
    }
    return r;
  };
})();

/* ---------- Die laufende Uhr ---------- */
const AT_FRAGE = {
  lesen: "Wohin trägt dich das Buch heute?", hoerbuch: "Hörst du, wie die Stimme den Raum füllt?", handarbeit: "Was wird es, wenn die Hände einfach weitermachen?",
  tagebuch: "Was möchte als Nächstes aufs Papier?", brief: "Für wen ist der nächste Satz?", ordnung: "Welches Ding darf als Nächstes an seinen Platz?",
  ruhe: "Spürst du, wie die Schultern ein Stück sinken?", musik: "Welcher Ton bleibt hängen?", raetsel: "Welches Kästchen füllt sich als Nächstes?", dehnen: "Wohin möchte sich der Rücken heute strecken?"
};
timerAnsicht = function () {
  const T = S.timer; if (!T) return "<p>Gerade läuft keine Uhr.</p>";
  const rest = timerRest(), ges = T.min * 60, R = 46, U = 2 * Math.PI * R, fertig = rest <= 0;
  const frage = AT_FRAGE[T.t] || "Nur diese eine Sache, die Uhr passt auf.";
  const kreis = `<div class="timer-kreis at-kreis${fertig ? " at-fertig" : ""}${T.pause ? " at-pause" : ""}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--mulde)" stroke-width="3.5"/>
      <circle class="at-ring" cx="50" cy="50" r="${R}" fill="none" stroke="var(--at-ring, var(--moos))" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${U}" stroke-dashoffset="${fertig ? 0 : U * (rest / ges)}" style="transition:stroke-dashoffset 1s linear"/></svg>
      <div class="mitte"><div class="rest zahl" role="timer" aria-live="off">${fertig ? "Fertig" : atZeit(rest)}</div><div class="was">${esc(T.name)}</div></div></div>`;
  const bonus = T.bonus ? `<p class="klein at-bonus-da">${MUENZE()} +${T.bonus} Taler fürs Anfangen sind schon da.</p>` : "";
  if (fertig) return `${kreis}<p class="at-frage">Die ${T.min} Minuten sind um. Magst du noch ein bisschen bleiben, oder ist es gut so?</p>
    <div class="stapel"><button class="knopf haupt voll" data-act="timer-ende">${ic("haken")} Eintragen</button><button class="knopf zweit voll" data-act="timer-weiter">Noch ${T.min} Minuten</button></div>${bonus}`;
  return `${kreis}<p class="at-frage">${esc(T.pause ? "Kurz Pause. Die Uhr wartet." : frage)}</p>
    <div class="stapel"><button class="knopf zweit voll" data-act="${T.pause ? "timer-fort" : "timer-pause"}">${T.pause ? "Weiter" : "Pause"}</button><button class="knopf leise" data-act="timer-ende">Ich höre auf – Zeit eintragen</button></div>${bonus}`;
};
/* Abschluss: weicher Ton statt der zwei hellen „ende“-Töne (nur wenn Ton an ist; gekaufte Gongs bleiben, wie sie sind) */
function atSanft() {
  if (!S.ton || !audio()) return;
  const t0 = AC.currentTime + .02;
  [[523.25, 0, .05], [659.25, .5, .035]].forEach(([f, d, v]) => {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(v, t0 + d + .35); g.gain.exponentialRampToValueAtTime(.0004, t0 + d + 2.6);
    o.connect(g).connect(AC.destination); o.start(t0 + d); o.stop(t0 + d + 2.7);
  });
}
(function () { const alt = ton; ton = function (art) { if (art === "ende" && S.timer) return atSanft(); return alt.apply(this, arguments); }; })();
/* Glimmen am Ende: einmal, nur ohne „ruhig“ */
(function () {
  const altTick = timerTick;
  timerTick = function () {
    const r = altTick.apply(this, arguments);
    clearInterval(window._atIv);
    window._atIv = setInterval(() => {
      if (!S.timer) { clearInterval(window._atIv); return; }
      const k = document.querySelector("#timer-ansicht .at-fertig");
      if (k && !k.dataset.glimmt) { k.dataset.glimmt = "1"; if (!REDUCED()) { k.classList.add("at-glimmt"); setTimeout(() => k.classList.remove("at-glimmt"), 1300); } }
    }, 500);
    return r;
  };
})();
/* Blatt der laufenden Uhr heißt „Kleine Uhr“ */
timerSheet = function () { sheet({ titel: "Kleine Uhr", inhalt: `<div id="timer-ansicht">${timerAnsicht()}</div>`, id: "timer", voll: false }); timerTick(); };
/* Karte auf „Heute“ heißt jetzt wie das Blatt */
(function () { if (typeof timerKarte !== "function") return; const alt = timerKarte; timerKarte = function () { return alt.apply(this, arguments).replace("<h3>Timer: ", "<h3>Kleine Uhr: ").replace("Timer öffnen", "Uhr öffnen"); }; })();
/* Ideen-Fach „Timer“ → „Kleine Uhr“ */
(function () { if (typeof cFunde !== "function") return; const alt = cFunde; cFunde = function () { const f = alt.apply(this, arguments); const t = f.find(x => x && x.id === "timer"); if (t) { t.titel = "Kleine Uhr"; t.text = "Fünf oder zehn Minuten für eine Sache"; } return f; }; })();

/* ---------- Ideen-Blatt: 5 / 10 Min. bei passenden Ideen ---------- */
(function () {
  if (typeof ideeSheet !== "function") return;
  const alt = ideeSheet;
  ideeSheet = function (id) {
    const r = alt.apply(this, arguments);
    try {
      const v = (D.stattDaddeln || []).find(x => x.id === id), sh = aktuellesSheet(); if (!v || !sh) return r;
      const b = sh.querySelector('[data-act="timer-start"]');
      if (!atPasst(v.t, v) || S.timer) { if (b) b.remove(); return r; }
      const box = document.createElement("div"); box.className = "at-idee";
      box.innerHTML = `<p class="klein at-idee-kopf">Mit kleiner Uhr anfangen:</p>${atKnoepfe(tat(v.t || "frei").id, v.titel)}`;
      if (b) b.replaceWith(box); else { const st = sh.querySelector(".stapel"); if (st) st.prepend(box); }
      armHaptics();
    } catch (e) { console.warn(e); }
    return r;
  };
})();

/* ---------- Eintragen-Blatt: „Noch nicht gemacht?“ ---------- */
(function () {
  if (typeof eintragenInhalt !== "function") return;
  const alt = eintragenInhalt;
  eintragenInhalt = function () {
    const h = alt.apply(this, arguments);
    try {
      if (S.timer || !E || E._alt || !atPasst(E.t)) return h;
      const t = tat(E.t);
      return `<div class="bogen mulde at-eintrag"><p class="at-eintrag-kopf">Noch nicht gemacht? Mit kleiner Uhr anfangen:</p>${atKnoepfe(t.id, t.name, "", true)}</div>` + h;
    } catch (e) { return h; }
  };
})();
