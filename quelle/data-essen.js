/* ============================================================
   Tagesmodus, Essensplan und Einkauf – Inhalte (Logik in essen.js, Gestaltung in essen.css). Stand 28.11.2026.
   Steht am Ende von DATA: setzt die Schlüssel tagesmodi, gerichte, pausenIdeen und hängt die Tätigkeit „einkauf“ an.
   ============================================================ */

/* ---------- Tagesmodus (Morgenfrage auf „Heute“) ----------
   Gespeichert wird wie bisher die Tagesform S.tf[tag] = "A".."D" (alle Vorschläge, Sterne und Filter bleiben gleich).
   Die beiden großen Knöpfe sind die Mitte (B) und merken sich zusätzlich S.tm[tag] = "sport" | "pause".
   Alte Tage ohne S.tm bleiben lesbar (B = „Gemächlich“, D = „Sparflamme“). */
D.tagesmodi = [
  { id: "sport", tf: "B", gross: true, icon: "arme", kurz: "Wichtiges und Sport", name: "Wichtiges und Sport obendrauf", text: "Erledigungen, dazu Training oder Laufen" },
  { id: "pause", tf: "B", gross: true, icon: "tasse", kurz: "Normaler Tag", name: "Ein normaler Tag mit Erledigungen", text: "Wichtiges erledigen, zwischendurch Pausen" },
  { id: "A", tf: "A", icon: "sonne", name: "Bäume ausreißen" },
  { id: "C", tf: "C", icon: "lampe", name: "Ruhiger Tag" }
];

/* Pause-Ideen für „Ein normaler Tag mit Erledigungen“ (eine am Tag, unter der Wahl) */
D.pausenIdeen = [
  "Nach dem Einkauf erst Tee, dann Auspacken. Die Nudeln laufen nicht weg.",
  "Zwischen zwei Wegen auf eine Bank setzen und fünf Minuten Leute gucken.",
  "Füße hoch und ein Kapitel Krimi. Der Kommissar wartet so lange.",
  "Kurz hinlegen, Wecker auf 20 Minuten. Mehr nicht, sonst wird’s Mittagsschlaf.",
  "Ein Lied auflegen und dabei gar nichts tun. Nur das eine Lied.",
  "Ans Fenster stellen und zählen, wie viele Vögel vorbeikommen.",
  "Schultern dreimal kreisen lassen, einmal strecken, dann weiter.",
  "Auf dem Balkon einmal tief Winterluft holen, dann zurück ins Warme."
];

/* ---------- Einfache Gerichte (meist 10–25 Minuten; was länger dauert, steht im Blatt unter „Mit etwas mehr Zeit“) ----------
   halt: wie lange die Zutaten nach dem Einkauf gut bleiben
     frisch = schnell verbrauchen (früh in der Einkaufsrunde) · mittel = hält 2–3 Tage · lang = hält lange (Vorrat, später in der Runde)
   z: Zutaten für die Einkaufsliste (Grundzutaten wie Salz, Öl, Butter stehen nicht drauf). IDs nie löschen, nur verstecken (aus: true). */
D.gerichte = [
  { id: "ge-lachs", name: "Gebratener Lachs mit Dillkartoffeln", min: 25, halt: "frisch", z: ["Lachsfilet", "Kartoffeln", "TK-Dill", "Zitrone"] },
  { id: "ge-tomoz", name: "Überbackenes Tomate-Mozzarella-Baguette", min: 15, halt: "frisch", z: ["Baguette", "Tomaten", "Mozzarella", "Italienische Kräuter (getrocknet)"] },
  { id: "ge-haehnchen", name: "Hähnchenbrust mit Gurken-Tomaten-Salat", min: 20, halt: "frisch", z: ["Hähnchenbrust", "Gurke", "Tomaten", "Zitrone"] },
  { id: "ge-omelett", name: "Omelett mit Champignons", min: 15, halt: "frisch", z: ["Eier", "Champignons", "Reibekäse", "TK-Schnittlauch"] },
  { id: "ge-quark", name: "Pellkartoffeln mit Quark und Gurke", min: 25, halt: "mittel", z: ["Kartoffeln", "Quark", "Gurke"] },
  { id: "ge-ruehrei", name: "Rührei mit Brot", min: 10, halt: "mittel", z: ["Eier", "TK-Schnittlauch", "Brot"] },
  { id: "ge-abendbrot", name: "Schwedisches Abendbrot", min: 10, halt: "mittel", z: ["Knäckebrot", "Schnittkäse", "Gurke", "Eier"] },
  { id: "ge-couscous", name: "Couscous-Salat mit Feta", min: 15, halt: "mittel", z: ["Couscous", "Gurke", "Tomaten", "Feta", "Zitrone"] },
  { id: "ge-bratkartoffeln", name: "Bratkartoffeln aus Pellkartoffeln, mit Rührei", min: 20, halt: "mittel", z: ["Kartoffeln", "Eier", "Zwiebeln"] },
  { id: "ge-spaghetti", name: "Spaghetti mit Tomatensoße", min: 15, halt: "lang", z: ["Spaghetti", "Passierte Tomaten", "Zwiebeln", "Reibekäse"] },
  { id: "ge-pesto", name: "Nudeln mit Pesto und Erbsen", min: 15, halt: "lang", z: ["Nudeln", "Pesto", "TK-Erbsen", "Reibekäse"] },
  { id: "ge-gnocchi", name: "Gnocchi mit Rahmspinat", min: 15, halt: "lang", z: ["Gnocchi", "TK-Rahmspinat", "Reibekäse"] },
  { id: "ge-tortellini", name: "Tortellini in Brühe", min: 10, halt: "lang", z: ["Tortellini", "Gemüsebrühe", "TK-Kräuter"] },
  { id: "ge-gemuesereis", name: "Gemüsepfanne mit Reis", min: 20, halt: "lang", z: ["TK-Gemüsepfanne", "Reis", "Sojasoße"] },
  { id: "ge-fischstaebchen", name: "Fischstäbchen mit Püree und Erbsen", min: 20, halt: "lang", z: ["TK-Fischstäbchen", "Kartoffelpüree", "TK-Erbsen"] },
  { id: "ge-linsen", name: "Linsensuppe mit Würstchen", min: 10, halt: "lang", z: ["Linsensuppe (Dose)", "Wiener Würstchen", "Brot"] },
  { id: "ge-pfannkuchen", name: "Pfannkuchen mit Apfelmus", min: 20, halt: "lang", z: ["Mehl", "Eier", "H-Milch", "Apfelmus"] },
  { id: "ge-milchreis", name: "Milchreis mit Kirschen", min: 35, halt: "lang", z: ["Milchreis", "H-Milch", "Kirschen (Glas)", "Zimt"] }
];
D.gerichtHalt = {
  frisch: { kurz: "schnell verbrauchen", lang: "Frisch: am besten in den ersten zwei Tagen nach dem Einkauf." },
  mittel: { kurz: "hält 2–3 Tage", lang: "Hält gut zwei, drei Tage." },
  lang: { kurz: "hält lange", lang: "Vorrat: passt auch ans Ende einer Einkaufsrunde." }
};

/* ---------- Tätigkeit „Eingekauft“ ----------
   Einkaufen ist Arbeit. Die Einkaufsliste trägt sie einmal am Tag ein, wenn eine Einkaufsrunde abgehakt ist (essen.js);
   steht sie heute schon drin, zählt die Liste diesen Eintrag mit (keine doppelten Taler). */
if (!D.taetigkeiten.some(t => t.id === "einkauf")) D.taetigkeiten.push({ id: "einkauf", name: "Eingekauft (Wocheneinkauf, Besorgungen)", kurz: "Einkauf", art: "fest", w: 12, feld: "sorge", bild: "quelle", tf: "ABC", icon: "tasche",
  info: ["Eingekauft. Jetzt ist der Kühlschrank wieder voll.", "Alles nach Hause geschleppt. Das zählt.", "Einkauf erledigt. Jetzt erst mal hinsetzen."] });
(function () { const g = (D.gruppen || []).find(x => x.ids.includes("arzt")); if (g && !g.ids.includes("einkauf")) g.ids.splice(g.ids.indexOf("arzt") + 1, 0, "einkauf"); })();
