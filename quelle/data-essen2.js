/* ============================================================
   Essen, zweiter Teil (Auftrag 27.12.2026): leichtere Hausmannskost, Farbmarken, kcal, Zutaten-Hinweise, kurze Rezepte.
   Steht nach data-essen.js. Logik in essen.js, Gestaltung in essen.css.
   Fachlich geprüft 27.12. (Prüfteam Essen-Fach, Quellen: /home/claude/review/qa/essen-fach/quellen.md):
   DGE 2024, DGE-Eiweiß ab 65 (1,0 g/kg), Deutsche Leberhilfe/Leberstiftung, Lipid-Liga, BfR „Sicher verpflegt“ + Listerien-Tipps,
   NVL Hypertonie (Salz ≤ 6 g), Stoma-Hinweise (betanet, Uniklinik Freiburg), Grapefruit-Liste (aponet).
   Felder je Gericht (alle freiwillig):
     mark: "gut" (grünes Blatt: leicht, gut für Leber und Cholesterin) | "selten" (ocker: lieber ab und zu) | fehlt = neutral
     kcal: grob pro Portion, nachgerechnet aus den Mengen in „so“ (nur sichtbar, wenn der kcal-Schalter an ist; Standard aus)
     suess: true → Süßes (Hühnchen „Finger weg …“, höchstens selten, essen.js)
     tipp: ein Satz (bei „gut“ als „Tipp:“, sonst als „Leichter:“) · alt: id eines leichteren Gerichts zum Tauschen
     art: "klein" → fürs Frühstück oder Abendbrot (eigene Gruppe im Auswahlblatt)
     fuer: für wie viele Portionen das Rezept gedacht ist · so: kurze Schritte mit Mengen, Garzeiten und Temperaturen
   Lebensmittelsicherheit (immunsupprimiert): nichts Rohes (kein rohes Ei, kein roher, kalt geräucherter oder roh eingelegter Fisch,
   kein Hack roh), Fleisch/Fisch/Ei ganz durchgaren (Kern 72 °C), Käse aus pasteurisierter Milch, Feta/Mozzarella und Reibekäse
   aus der Tüte nur erhitzt, Tiefgekühltes (auch TK-Kräuter) immer mitgekocht, rohe Kräuter frisch und gewaschen.
   Kein Alkohol als Zutat. Keine fremden Küchen. Salz sparsam (Brühe 1 TL, „eine Prise“). IDs nie löschen, nur verstecken (aus: true).
   ============================================================ */

/* ---------- Bestehende Gerichte: Marke, kcal, Tipp, Rezept ---------- */
(function () {
  const INFO = {
    "ge-lachs": { mark: "gut", kcal: 480, fuer: 1, so: [
      "250 g Kartoffeln schälen, vierteln und in Salzwasser etwa 20 Minuten weich kochen.",
      "125 g Lachsfilet trocken tupfen und in 1 TL Öl bei mittlerer Hitze je Seite 4–5 Minuten braten, bis er innen nicht mehr glasig ist.",
      "1 EL TK-Dill in der heißen Pfanne 2 Minuten mitbraten, die Kartoffeln darin schwenken, ein Spritzer Zitrone drüber."] },
    "ge-tomoz": { kcal: 510, fuer: 1, tipp: "Mit einem Vollkornbrötchen und leichtem Mozzarella, und die Tomaten dürfen doppelt drauf.", so: [
      "Backofen auf 200 °C vorheizen (Umluft 180 °C). Ein halbes Baguette (125 g) längs aufschneiden.",
      "2 Tomaten in Scheiben und eine halbe Kugel Mozzarella (60 g) in Stücken darauflegen, Kräuter drüber.",
      "Etwa 10 Minuten backen, bis der Käse ganz geschmolzen ist und blubbert."] },
    "ge-haehnchen": { mark: "gut", kcal: 310, fuer: 1, tipp: "Eine Scheibe Vollkornbrot dazu, dann hält es bis zum Abend.", so: [
      "Eine Hähnchenbrust (150 g) in 1 TL Öl bei mittlerer Hitze je Seite 5–6 Minuten braten, bis sie innen weiß ist und der Saft klar läuft.",
      "Eine halbe Gurke und 2 Tomaten waschen, selbst klein schneiden, mit Zitronensaft, 1 TL Öl und Pfeffer anmachen.",
      "Das Fleisch in Scheiben schneiden und warm neben den Salat legen."] },
    "ge-omelett": { kcal: 320, fuer: 1, bauch: "pilz", tipp: "Ruhig mehr Pilze und dafür nur ein Löffel Käse.", so: [
      "150 g Champignons putzen, klein schneiden und in 1 TL Öl etwa 5 Minuten braten.",
      "2 Eier mit 2 EL Milch, 1 EL TK-Schnittlauch, Pfeffer und einer Prise Salz verquirlen und darübergießen, 20 g Reibekäse darüberstreuen.",
      "Deckel drauf und bei kleiner Hitze 6–8 Minuten stocken lassen, bis oben nichts Flüssiges mehr ist."] },
    "ge-quark": { mark: "gut", kcal: 380, fuer: 1, z: ["Kartoffeln", "Magerquark", "Gurke"], tipp: "Magerquark mit einem Schuss Mineralwasser wird schön cremig.", so: [
      "300 g Kartoffeln waschen, mit Schale 20–25 Minuten kochen und pellen.",
      "150 g Magerquark mit einem Schuss Milch oder Wasser glatt rühren, ein Stück Gurke fein würfeln oder raspeln und unterheben.",
      "Mit Pfeffer und wenig Salz abschmecken. Wer mag, gibt 1 TL Leinöl darüber."] },
    "ge-ruehrei": { kcal: 410, fuer: 1, tipp: "Eine Tomate mit in die Pfanne, Vollkornbrot dazu, und das Rührei schön fest werden lassen.", so: [
      "2 Eier mit 2 EL Milch, 1 EL TK-Schnittlauch und einer Prise Salz verquirlen.",
      "In 1 TL Öl bei mittlerer Hitze 3–4 Minuten rühren, bis nichts Flüssiges mehr zu sehen ist.",
      "Mit 2 Scheiben Brot essen."] },
    "ge-abendbrot": { art: "klein", kcal: 420, fuer: 1, z: ["Knäckebrot", "Frischkäse light", "Schnittkäse", "Gurke", "Eier"], tipp: "Knäcke mit Hüttenkäse statt Schnittkäse: viel Eiweiß, wenig Fett.", so: [
      "Ein Ei 10 Minuten hart kochen und abschrecken.",
      "3 Scheiben Knäckebrot dünn mit Frischkäse light bestreichen und mit 2 Scheiben Käse, Gurke und dem Ei in Scheiben belegen.",
      "Dazu eine Kanne Tee, dann wird es auch im Winter gemütlich."] },
    "ge-couscous": { aus: true, kcal: 430, fuer: 1, tipp: "Halb so viel Feta und doppelt so viel Gurke.", so: [
      "60 g Couscous mit 100 ml kochendem Wasser übergießen und zugedeckt 5 Minuten quellen lassen.",
      "Gurke und eine Tomate selbst klein würfeln, mit Zitronensaft und 1 TL Öl untermischen.",
      "50 g Feta aus der Packung würfeln und in einer kleinen Pfanne 2–3 Minuten erhitzen, bis er weich und heiß ist, dann darüber."] },
    "ge-bratkartoffeln": { mark: "", kcal: 480, bauch: "zwiebel", fuer: 1, tipp: "Eine Paprika oder Tomaten mit in die Pfanne, dann ist es fast schon die Bauernpfanne.", alt: "ge2-bauernpfanne", so: [
      "300 g gekochte Pellkartoffeln vom Vortag in Scheiben schneiden, eine halbe Zwiebel würfeln.",
      "In einer beschichteten Pfanne mit 1 EL Öl bei mittlerer Hitze 10–12 Minuten goldbraun braten, die Zwiebel nach 5 Minuten dazu.",
      "2 Eier verquirlen, darübergießen und rühren, bis sie ganz fest sind."] },
    "ge-spaghetti": { kcal: 540, fuer: 1, z: ["Spaghetti", "Passierte Tomaten", "Zwiebeln", "Parmesan am Stück"], tipp: "Vollkornspaghetti und eine Möhre in die Soße gerieben.", so: [
      "100 g Spaghetti in Salzwasser nach Packung garen (8–10 Minuten).",
      "Eine halbe Zwiebel fein würfeln und in 1 TL Öl glasig dünsten, 200 g passierte Tomaten dazu, 5 Minuten köcheln, mit Kräutern und Pfeffer würzen.",
      "Mit 1 EL frisch geriebenem Parmesan essen."] },
    "ge-pesto": { mark: "selten", kcal: 620, fuer: 1, z: ["Nudeln", "Pesto", "TK-Erbsen", "Parmesan am Stück"], tipp: "Ein Löffel Pesto reicht für den Geschmack, die Erbsen dürfen mehr werden.", alt: "ge2-erbsensuppe", so: [
      "100 g Nudeln nach Packung kochen, 3 Minuten vor Schluss 100 g TK-Erbsen mit in den Topf geben.",
      "Abgießen, 1 gehäuften EL Pesto und einen Schluck Nudelwasser unterrühren.",
      "Mit 1 EL frisch geriebenem Parmesan essen."] },
    "ge-gnocchi": { mark: "selten", kcal: 620, fuer: 1, tipp: "TK-Blattspinat mit einem Löffel leichtem Frischkäse statt Rahmspinat.", alt: "ge2-spinat", so: [
      "Eine halbe Packung TK-Rahmspinat (225 g) bei mittlerer Hitze unter Rühren auftauen und richtig durchkochen.",
      "250 g Gnocchi aus dem Kühlregal 2 Minuten in Salzwasser ziehen lassen, bis sie oben schwimmen, und unter den Spinat mischen.",
      "20 g Reibekäse darüber, Deckel drauf und bei kleiner Hitze 3 Minuten ziehen lassen, bis der Käse ganz geschmolzen ist."] },
    "ge-tortellini": { kcal: 380, fuer: 1, tipp: "Eine Handvoll TK-Erbsen oder Möhrenscheiben mitkochen, dann ist mehr Gemüse im Teller.", so: [
      "400 ml Wasser mit ½ TL Gemüsebrühe aufkochen.",
      "125 g Tortellini darin nach Packung garen (frische 2–4 Minuten, getrocknete 10–12).",
      "1 EL TK-Kräuter die letzten 2 Minuten mitkochen."] },
    "ge-gemuesereis": { mark: "gut", kcal: 550, fuer: 1, z: ["TK-Gemüsepfanne", "Reis", "Eier", "TK-Petersilie"], tipp: "Naturreis braucht etwas länger und hält dafür länger satt.", so: [
      "60 g Reis nach Packung kochen (weißer etwa 15, Naturreis etwa 25 Minuten).",
      "300 g TK-Gemüsepfanne ohne Soße in 1 TL Öl 8–10 Minuten braten, bis alles richtig heiß und gar ist.",
      "Mit Pfeffer und Paprika edelsüß würzen, 1 EL TK-Petersilie 2 Minuten mitbraten.",
      "2 Eier verquirlen, in der Pfanne mitrühren, bis sie ganz fest sind, und den Reis untermischen."] },
    "ge-fischstaebchen": { mark: "", kcal: 580, fuer: 1, tipp: "Zwei Stäbchen weniger und dafür doppelt so viele Erbsen.", alt: "ge2-seelachs", so: [
      "Backofen auf 220 °C vorheizen (Umluft 200 °C), 5 Fischstäbchen auf Backpapier 15–18 Minuten backen, einmal wenden.",
      "Püree nach Packung mit fettarmer Milch statt Butter anrühren.",
      "100 g TK-Erbsen in wenig Wasser 4–5 Minuten kochen."] },
    "ge-linsen": { mark: "selten", kcal: 580, fuer: 1, tipp: "Linsen ja, die Würstchen lieber weg oder Geflügelwürstchen.", alt: "ge2-linsen", so: [
      "Die Hälfte einer großen Dose Linsensuppe (400 g) unter Rühren erhitzen, bis sie richtig kocht.",
      "Ein Wiener Würstchen in Scheiben schneiden und 5 Minuten in der Suppe heiß werden lassen.",
      "Mit einer Scheibe Brot essen."] },
    "ge-pfannkuchen": { mark: "selten", kcal: 500, suess: true, fuer: 1, z: ["Mehl", "Eier", "Fettarme Milch", "Apfelmus"], tipp: "Mit fettarmer Milch und dünn ausgebacken, das Apfelmus ohne Zuckerzusatz.", alt: "ge2-apfelquark", so: [
      "60 g Mehl, ein Ei, 125 ml fettarme Milch und eine Prise Salz glatt rühren und 5 Minuten ruhen lassen.",
      "In einer beschichteten Pfanne mit je ½ TL Öl zwei dünne Pfannkuchen backen, je Seite etwa 2 Minuten, bis sie ganz durch sind.",
      "Mit 100 g Apfelmus und etwas Zimt essen."] },
    "ge-milchreis": { mark: "selten", kcal: 530, suess: true, fuer: 2, z: ["Milchreis", "Fettarme Milch", "Kirschen (Glas)", "Zimt"], tipp: "Mit fettarmer Milch und Zimt statt Zucker, die Kirschen bringen genug Süße.", alt: "ge2-gruetze", so: [
      "500 ml fettarme Milch mit 125 g Milchreis und 1 EL Zucker aufkochen, dann bei kleinster Hitze zugedeckt 30 Minuten quellen lassen, ab und zu umrühren.",
      "Ein Glas Kirschen abtropfen lassen und die Kirschen in etwas Saft kurz erhitzen.",
      "Mit Zimt und den warmen Kirschen essen. Der Rest hält im Kühlschrank bis morgen."] }
  };
  for (const g of D.gerichte || []) if (INFO[g.id]) Object.assign(g, INFO[g.id]);
})();

/* ---------- Neue leichte Gerichte: warm, einfach, deutsch oder nordisch, höchstens 30 Minuten am Herd ----------
   min = Zeit am Herd (aktiv). Was im Ofen oder Topf von allein gart, steht in „dauer“ dazu. kcal pro Portion. */
D.gerichte.push(
  { id: "ge2-haferbrei", art: "klein", name: "Warmer Haferbrei mit Apfel und Zimt", min: 10, halt: "lang", mark: "gut", kcal: 380, fuer: 1, z: ["Haferflocken", "Fettarme Milch", "Äpfel", "Magerquark", "Zimt"],
    tipp: "Statt Apfel geht auch eine reife Birne.", so: [
      "50 g Haferflocken mit 250 ml fettarmer Milch aufkochen und unter Rühren 3–4 Minuten köcheln lassen.",
      "Einen halben Apfel schälen, fein würfeln oder reiben und kurz mitkochen.",
      "Vom Herd nehmen, 2 EL Magerquark unterrühren und mit Zimt bestreuen."] },
  { id: "ge2-kabeljau", name: "Kabeljau mit Senfsoße und Salzkartoffeln", kat: "fisch", min: 25, halt: "frisch", mark: "gut", kcal: 400, fuer: 1, z: ["Kabeljau oder Seelachs (TK)", "Kartoffeln", "Senf", "Fettarme Milch", "TK-Dill"], so: [
      "250 g Kartoffeln schälen, vierteln und in Salzwasser etwa 20 Minuten kochen.",
      "150 ml fettarme Milch mit 2 gestrichenen TL Speisestärke verrühren und aufkochen, 1–2 TL Senf und 1 EL TK-Dill einrühren, 2 Minuten köcheln, mit einer Prise Salz und Pfeffer abschmecken.",
      "150 g Fischfilet (TK am Vortag im Kühlschrank aufgetaut) in die Soße legen und mit Deckel bei kleiner Hitze 8–10 Minuten ziehen lassen, bis er innen weiß ist und sich in Blättchen teilt."] },
  { id: "ge2-seelachs", name: "Seelachs mit Schmorgurken und Dill", kat: "fisch", min: 25, halt: "frisch", mark: "gut", kcal: 360, fuer: 1, z: ["Seelachsfilet (TK)", "Schmorgurke", "Kartoffeln", "TK-Dill", "Zitrone"], so: [
      "250 g Kartoffeln schälen und etwa 20 Minuten kochen.",
      "Eine halbe Schmorgurke schälen, entkernen, in Stücke schneiden und in 1 TL Öl mit einem Schluck Wasser 10 Minuten weich schmoren, 1 EL TK-Dill dazu. Mit einer Salatgurke geht es auch, dann nur 5 Minuten schmoren.",
      "150 g Seelachs auf die Gurken legen, Deckel drauf und 8–10 Minuten garen, bis er innen weiß ist. TK-Seelachs geht auch gefroren, dann 15 Minuten. Ein Spritzer Zitrone drüber."] },
  { id: "ge2-fischsuppe", name: "Nordische Fischsuppe mit Lauch und Möhren", kat: "fisch", min: 25, halt: "frisch", mark: "gut", kcal: 360, fuer: 2, z: ["Kabeljau oder Seelachs (TK)", "Lauch", "Möhren", "Kartoffeln", "Fettarme Milch", "TK-Dill"], so: [
      "Eine Stange Lauch in Ringe, 2 Möhren und 2 Kartoffeln (300 g) in kleine Würfel schneiden und in 1 TL Öl kurz andünsten.",
      "600 ml Wasser mit 1 TL Brühe dazugießen und 12 Minuten köcheln, bis das Gemüse weich ist, dann 200 ml fettarme Milch dazu.",
      "300 g Fischfilet (TK am Vortag im Kühlschrank aufgetaut) in Würfeln und 2 EL TK-Dill hineingeben und 5–6 Minuten leise ziehen lassen, bis der Fisch ganz weiß ist.",
      "Den Rest am nächsten Tag einmal richtig aufkochen."] },
  { id: "ge2-hering", name: "Hering in Tomatensoße mit Pellkartoffeln", kat: "fisch", min: 25, halt: "lang", mark: "gut", kcal: 380, fuer: 1, z: ["Hering in Tomatensoße (Dose)", "Kartoffeln", "Gurke"], so: [
      "250 g Kartoffeln mit Schale ohne Salz 20–25 Minuten kochen und pellen.",
      "Eine halbe Dose Hering mit Soße (100 g) in einem kleinen Topf sanft erwärmen. Den Rest umgefüllt kühlen und in 2 Tagen essen.",
      "Gurke in Scheiben dazu."] },
  { id: "ge2-huehnersuppe", name: "Hühnersuppe mit Gemüse und Nudeln", kat: "suppe", min: 30, halt: "mittel", mark: "gut", kcal: 340, fuer: 2, z: ["Hähnchenbrust", "Suppengrün", "Suppennudeln", "TK-Petersilie", "Lorbeerblatt"],
    tipp: "Für den Rest die Nudeln getrennt kochen, sonst quellen sie über Nacht auf.", so: [
      "Ein Bund Suppengrün putzen und klein schneiden, mit 1 Liter Wasser, 1 TL Brühe und einem Lorbeerblatt aufkochen.",
      "250 g Hähnchenbrust im Ganzen hineinlegen und 15–20 Minuten leise köcheln, bis sie innen ganz weiß ist, herausnehmen und klein zupfen.",
      "80 g Suppennudeln nach Packung in der Suppe garen, Fleisch und 2 EL TK-Petersilie zurück in den Topf und 2 Minuten mitkochen, das Lorbeerblatt herausnehmen."] },
  { id: "ge2-geschnetzeltes", name: "Puten-Geschnetzeltes mit Champignons und Reis", kat: "gefluegel", bauch: "pilz", min: 25, halt: "frisch", mark: "gut", kcal: 520, fuer: 1, z: ["Putenbrust", "Champignons", "Zwiebeln", "Fettarme Milch", "Reis"], so: [
      "60 g Reis nach Packung kochen.",
      "125 g Putenbrust in feine Streifen schneiden und in 1 TL Öl 4–5 Minuten rundherum braten, bis nichts Rosa mehr zu sehen ist, herausnehmen.",
      "Eine halbe Zwiebel und 150 g Champignons klein geschnitten 5 Minuten braten, 150 ml fettarme Milch mit 1 TL Speisestärke dazu, aufkochen, das Fleisch 2 Minuten mitköcheln. Mit Pfeffer, Paprika edelsüß und einer Prise Salz abschmecken."] },
  { id: "ge2-putenbaellchen", name: "Putenbällchen in heller Soße mit Preiselbeeren", kat: "gefluegel", min: 30, halt: "frisch", mark: "gut", kcal: 520, fuer: 2, z: ["Putenhack", "Haferflocken", "Zwiebeln", "Kartoffeln", "Fettarme Milch", "Preiselbeeren (Glas)"], so: [
      "500 g Kartoffeln schälen und etwa 20 Minuten kochen.",
      "2 EL Haferflocken in 3 EL Milch 5 Minuten einweichen. 250 g Putenhack mit den Flocken, einer halben fein gewürfelten Zwiebel, Pfeffer und einer Prise Salz verkneten, mit nassen Händen walnussgroße Bällchen formen. Danach Hände und Brett gründlich waschen.",
      "400 ml Wasser mit 1 TL Brühe aufkochen, die Bällchen hineinlegen und 12 Minuten leise ziehen lassen, bis sie innen nicht mehr rosa sind.",
      "200 ml fettarme Milch mit 1 EL Speisestärke einrühren und aufkochen. Mit einem Löffel Preiselbeeren essen."] },
  { id: "ge2-kohlrabi", name: "Kohlrabi in heller Soße, Kartoffeln und Putenschnitzel", kat: "gefluegel", min: 25, halt: "mittel", mark: "gut", kcal: 490, fuer: 1, z: ["Kohlrabi", "Kartoffeln", "Putenschnitzel", "Fettarme Milch", "TK-Petersilie"], so: [
      "250 g Kartoffeln schälen und in wenig Salzwasser aufsetzen. Einen Kohlrabi schälen, in Stifte schneiden und nach 10 Minuten zu den Kartoffeln in denselben Topf geben, zusammen noch 10 Minuten weich kochen.",
      "Ein Putenschnitzel (125 g) in 1 TL Öl je Seite 3–4 Minuten braten, bis es innen weiß ist.",
      "100 ml Kochwasser und 100 ml fettarme Milch mit 1 TL Speisestärke aufkochen, Kohlrabi und 1 EL TK-Petersilie hinein, 2 Minuten köcheln."] },
  { id: "ge2-blumenkohl", name: "Blumenkohl mit Petersilien-Kartoffeln", kat: "ohne", min: 25, halt: "mittel", mark: "gut", kcal: 430, fuer: 1, z: ["Blumenkohl", "Kartoffeln", "TK-Petersilie", "Fettarme Milch", "Reibekäse"],
    tipp: "Ein gekochtes Ei dazu bringt mehr Eiweiß. Die andere Hälfte Blumenkohl hält 4–5 Tage, gleich ein zweites Mal einplanen, oder TK-Blumenkohl nehmen.", so: [
      "Einen halben Blumenkohl (400 g) in Röschen teilen und mit 250 g geschälten Kartoffelstücken in Salzwasser 15–20 Minuten weich kochen.",
      "150 ml fettarme Milch mit 1 TL Speisestärke aufkochen, 1 EL TK-Petersilie hinein und 2 Minuten köcheln, 20 g Reibekäse darin schmelzen lassen, bis die Soße glatt ist.",
      "Kartoffeln und Blumenkohl abgießen, die Soße darüber."] },
  { id: "ge2-spinat", name: "Spinat mit Salzkartoffeln und Ei", kat: "ohne", min: 20, halt: "lang", mark: "gut", kcal: 450, fuer: 1, z: ["Gehackter TK-Spinat", "Kartoffeln", "Eier", "Zwiebeln"],
    tipp: "Ein Klecks Magerquark im Spinat macht ihn cremig, ganz ohne Sahne.", so: [
      "250 g Kartoffeln schälen und etwa 20 Minuten kochen, 2 Eier 10 Minuten hart kochen.",
      "Eine halbe Zwiebel fein würfeln und in 1 TL Öl glasig dünsten, 300 g gehackten TK-Spinat dazu und mit Deckel 8–10 Minuten garen, bis er richtig heiß ist.",
      "Mit Pfeffer, Muskat und wenig Salz würzen, die Eier pellen und halbieren."] },
  { id: "ge2-bauernpfanne", name: "Kartoffel-Gemüse-Pfanne mit Spiegelei", kat: "ohne", min: 25, halt: "mittel", mark: "gut", kcal: 520, fuer: 1, z: ["Kartoffeln", "Paprika", "Zwiebeln", "Eier", "TK-Schnittlauch"], so: [
      "300 g gekochte Kartoffeln vom Vortag würfeln, eine Paprika und eine halbe Zwiebel klein schneiden.",
      "Die Kartoffeln in 2 TL Öl in einer beschichteten Pfanne 8 Minuten braten, Paprika und Zwiebel dazu und mit Deckel 6–8 Minuten schmoren, bis die Paprika ganz weich ist.",
      "1 EL TK-Schnittlauch unter die Kartoffeln rühren, 2 Eier daneben in die Pfanne schlagen, Deckel drauf und etwa 5 Minuten braten, bis auch das Eigelb fest ist."] },
  { id: "ge2-linsen", name: "Möhren-Linsen-Eintopf", kat: "suppe", min: 25, halt: "lang", mark: "gut", kcal: 390, fuer: 2, z: ["Rote Linsen", "Möhren", "Kartoffeln", "Zwiebeln", "Gemüsebrühe"], so: [
      "Eine Zwiebel würfeln, 2 Möhren und 2 Kartoffeln (300 g) klein schneiden und in 1 TL Öl andünsten.",
      "125 g rote Linsen im Sieb abspülen, mit 700 ml Wasser und 1 TL Brühe dazugeben und 12–15 Minuten köcheln, bis alles weich ist.",
      "Wer mag, die Hälfte mit dem Pürierstab sämig mixen. Mit Pfeffer und einem Spritzer Zitrone abschmecken."] },
  { id: "ge2-erbsensuppe", name: "Schnelle grüne Erbsensuppe", kat: "suppe", min: 20, halt: "lang", mark: "gut", kcal: 310, fuer: 2, z: ["TK-Erbsen", "Kartoffeln", "Zwiebeln", "Gemüsebrühe", "Magerquark"], so: [
      "Eine Zwiebel und eine Kartoffel (150 g) würfeln und in 1 TL Öl andünsten.",
      "450 g TK-Erbsen und 600 ml Wasser mit 1 TL Brühe dazu und 10 Minuten kochen.",
      "Fein pürieren, 100 g Magerquark einrühren und noch einmal heiß werden lassen. Majoran oder Petersilie 2 Minuten mitkochen, wenn welche da ist."] },
  { id: "ge2-kartoffelsuppe", name: "Kartoffelsuppe mit Majoran, ohne Speck", kat: "suppe", min: 30, halt: "lang", mark: "gut", kcal: 310, fuer: 2, z: ["Kartoffeln", "Möhren", "Lauch", "Magerquark", "Gemüsebrühe", "Majoran"],
    tipp: "Eine Scheibe Vollkornbrot mit Hüttenkäse dazu.", so: [
      "600 g Kartoffeln, eine Möhre und eine halbe Stange Lauch klein schneiden und in 1 TL Öl andünsten.",
      "800 ml Wasser mit 1 TL Brühe dazugießen und 20 Minuten köcheln, bis alles weich ist.",
      "Grob stampfen oder halb pürieren, mit 1 TL Majoran und Pfeffer würzen.",
      "Zum Schluss 150 g Magerquark einrühren, nicht mehr kochen."] },
  { id: "ge2-haferbratlinge", name: "Haferbratlinge mit Möhren und Kräuterquark", kat: "ohne", min: 25, halt: "mittel", mark: "gut", kcal: 420, fuer: 2, z: ["Haferflocken", "Möhren", "Zwiebeln", "Eier", "Magerquark", "Frischer Schnittlauch"], so: [
      "120 g zarte Haferflocken mit 200 ml heißem Wasser und ½ TL Brühe übergießen und 10 Minuten quellen lassen.",
      "Eine Möhre fein reiben, eine halbe Zwiebel fein würfeln, beides mit einem Ei unter die Flocken kneten und 6 flache Bratlinge fest andrücken.",
      "In einer beschichteten Pfanne mit 1 EL Öl je Seite 4–5 Minuten braten, erst wenden, wenn sie unten braun sind, bis sie fest und innen durch sind.",
      "250 g Magerquark mit etwas Wasser glatt rühren, gewaschenen Schnittlauch klein schneiden und unterrühren."] },
  { id: "ge2-ofenkartoffel", dauerWo: "im Ofen", name: "Ofenkartoffel mit Kräuterquark und Brokkoli", kat: "ohne", tipp: "Gleich zwei backen, die zweite gibt morgen Bratkartoffeln.", min: 10, dauer: 50, halt: "mittel", mark: "gut", kcal: 390, fuer: 1, z: ["Große Kartoffeln", "Magerquark", "Brokkoli", "Frischer Schnittlauch"], so: [
      "Backofen auf 200 °C vorheizen (Umluft 180 °C). Eine große Kartoffel (300 g) waschen, mehrmals einstechen und 45–60 Minuten backen, bis sie innen weich ist.",
      "200 g Brokkoli in Röschen in wenig Salzwasser 6–8 Minuten garen.",
      "150 g Magerquark mit einem Schuss Wasser, gewaschenem Schnittlauch, Pfeffer und einer Prise Salz glatt rühren, die Kartoffel aufschneiden und füllen."] },
  { id: "ge2-graupen", dauerWo: "im Topf", name: "Graupeneintopf mit Wurzelgemüse und Hähnchen", kat: "suppe", min: 15, dauer: 40, halt: "mittel", mark: "gut", kcal: 380, fuer: 2, z: ["Perlgraupen", "Möhren", "Sellerie", "Lauch", "Hähnchenbrust", "Gemüsebrühe"], so: [
      "2 Möhren, ein Stück Sellerie (100 g) und eine halbe Stange Lauch klein schneiden und in 1 TL Öl andünsten.",
      "100 g Perlgraupen und 1 Liter Wasser mit 1 TL Brühe dazu, zugedeckt 35–40 Minuten leise köcheln, bis die Graupen weich sind. 250 g Hähnchenbrust in Würfeln die letzten 15 Minuten mitköcheln, bis sie innen weiß sind.",
      "Wer mag, Petersilie 2 Minuten mitkochen, mit Pfeffer abschmecken. Der Rest hält im Kühlschrank bis morgen, dann einmal richtig aufkochen."] },
  { id: "ge2-wirsing", name: "Wirsing-Kartoffel-Topf mit Hähnchen", kat: "suppe", tipp: "Der halbe Wirsing, der übrig bleibt, hält 4–5 Tage im Kühlschrank. Gleich ein zweites Mal einplanen?", min: 30, halt: "mittel", mark: "gut", kcal: 370, fuer: 2, z: ["Wirsing", "Kartoffeln", "Hähnchenbrust", "Zwiebeln", "Gemüsebrühe"], so: [
      "Einen halben Wirsing (400 g) in feine Streifen, 400 g Kartoffeln in Würfel und eine Zwiebel klein schneiden.",
      "250 g Hähnchenbrust in Würfeln in 1 TL Öl 5 Minuten rundherum anbraten, die Zwiebel dazu.",
      "Kartoffeln, Wirsing, 400 ml Wasser mit 1 TL Brühe und eine Prise Kümmel dazu, zugedeckt 15–20 Minuten köcheln, bis alles weich und das Fleisch durch ist."] },
  { id: "ge2-bratapfel", dauerWo: "im Ofen", art: "klein", name: "Bratapfel mit Haferflocken und Zimt", min: 10, dauer: 25, halt: "lang", mark: "gut", kcal: 300, fuer: 1, z: ["Äpfel", "Haferflocken", "Zimt", "Rosinen", "Magerquark"], so: [
      "Backofen auf 180 °C vorheizen (Umluft 160 °C). Einen großen Apfel waschen und das Kerngehäuse ausstechen.",
      "1 EL Haferflocken, 1 TL Rosinen, Zimt und wer mag 1 TL Honig mischen und in den Apfel füllen.",
      "In einer kleinen Form mit einem Schluck Wasser 25 Minuten backen, bis der Apfel weich ist.",
      "Mit 150 g Magerquark essen, mit etwas Milch glatt gerührt."] },
  /* Wintergebäck. Ohne Rum, Guss aus Puderzucker und Zitronensaft statt rohem Eiweiß, Mandeln gehackt (Stoma: gut kauen). Ein Blech, etwa 30 Stücke. */
  { id: "ge2-berlinerbrot", dauerWo: "im Ofen", name: "Berliner Brot (ein Blech Wintergebäck)", min: 30, dauer: 25, halt: "lang", mark: "selten", kcal: 120, kcalStueck: true, suess: true, fuer: 0, bauch: "nuss",
    z: ["Mehl", "Zucker", "Eier", "Gehackte Mandeln", "Kakao", "Zimt", "Lebkuchengewürz", "Backpulver", "Fettarme Milch", "Puderzucker", "Zitrone"],
    tipp: "Klein geschnitten reicht ein Stück zum Kaffee, und mit etwas weniger Zucker im Teig schmeckt es immer noch nach Winter.", alt: "ge2-bratapfel", so: [
      "Backofen auf 180 °C vorheizen (Umluft 160 °C). 2 Eier mit 200 g Zucker schaumig rühren.",
      "250 g Mehl, 1 TL Backpulver, 2 EL Kakao, 1 TL Zimt, 2 TL Lebkuchengewürz, 200 g gehackte Mandeln und 3–4 EL Milch unterkneten. Genascht wird erst, wenn es gebacken ist.",
      "Den Teig auf Backpapier etwa 1 cm dick ausrollen und 20–25 Minuten backen.",
      "150 g Puderzucker mit 2–3 EL Zitronensaft glatt rühren, auf das noch warme Gebäck streichen, abkühlen lassen und in etwa 30 Stücke schneiden."] },
  /* Ergänzt vom Prüfteam Essen-Fach (27.12.): eiweißreiche kleine Mahlzeiten und ein Klassiker mit heller Soße */
  { id: "ge2-apfelquark", art: "klein", name: "Magerquark mit warmem Apfel-Zimt-Kompott", min: 10, halt: "mittel", mark: "gut", kcal: 280, fuer: 1, z: ["Magerquark", "Äpfel", "Zimt"], so: [
      "Einen Apfel schälen, würfeln und mit einem Schluck Wasser und Zimt 5 Minuten weich dünsten.",
      "200 g Magerquark mit etwas Milch oder Wasser cremig rühren.",
      "Das warme Kompott darübergeben, wer mag mit 1 EL Haferflocken."] },
  { id: "ge2-huettenbrot", art: "klein", name: "Vollkornbrot mit Hüttenkäse und Tomate", min: 5, halt: "mittel", mark: "gut", kcal: 330, fuer: 1, z: ["Vollkornbrot (fein gemahlen)", "Hüttenkäse", "Tomaten", "Frischer Schnittlauch"], so: [
      "2 Scheiben Vollkornbrot mit einem halben Becher Hüttenkäse (100 g) bestreichen.",
      "Eine Tomate in Scheiben darauflegen, gewaschenen Schnittlauch drüberschneiden, ein wenig Pfeffer.",
      "Den angebrochenen Hüttenkäse gut verschlossen kühlen und in zwei Tagen aufbrauchen."] },
  { id: "ge2-frikassee", name: "Leichtes Hühnerfrikassee mit Reis", kat: "gefluegel", bauch: "pilz", min: 30, halt: "frisch", mark: "gut", kcal: 510, fuer: 2, z: ["Hähnchenbrust", "Champignons", "TK-Erbsen und Möhren", "Fettarme Milch", "Reis", "Zitrone"], so: [
      "120 g Reis nach Packung kochen.",
      "300 g Hähnchenbrust in Würfeln in 350 ml Wasser mit 1 TL Brühe 10 Minuten leise köcheln, bis das Fleisch innen weiß ist.",
      "200 g Champignons klein geschnitten und 150 g TK-Erbsen und Möhren dazu und 5 Minuten mitkochen.",
      "200 ml fettarme Milch mit 2 EL Speisestärke verrühren, einrühren und aufkochen, bis die Soße bindet. Mit Zitronensaft, Pfeffer, Muskat und wenig Salz abschmecken."] },
  /* Runde 2 (27.12. abends, Gremium): Klassiker, die Rita kennt. Eiweiß im Rezept, höchstens 30 Minuten am Herd. */
  { id: "ge2-senfeier", name: "Senfeier mit Salzkartoffeln", min: 25, halt: "mittel", mark: "", kcal: 430, fuer: 1, z: ["Eier", "Kartoffeln", "Senf", "Fettarme Milch", "TK-Petersilie"],
    tipp: "Ein Ei und dafür ein Klecks Magerquark in die Soße.", so: [
      "250 g Kartoffeln schälen, vierteln und in wenig Salzwasser etwa 20 Minuten kochen. 2 Eier 10 Minuten hart kochen, abschrecken und pellen.",
      "250 ml fettarme Milch mit 2 gestrichenen TL Speisestärke verrühren und unter Rühren aufkochen.",
      "2 TL mittelscharfen Senf und 1 EL TK-Petersilie einrühren und 2 Minuten leise köcheln, mit Pfeffer und einer Prise Zucker abschmecken.",
      "Die Eier halbieren und in der Soße warm werden lassen."] },
  { id: "ge2-putenbouletten", name: "Putenbouletten mit warmem Kartoffelsalat", kat: "gefluegel", bauch: "zwiebel", min: 30, halt: "frisch", mark: "gut", kcal: 500, fuer: 2,
    z: ["Putenhack", "Kartoffeln", "Eier", "Haferflocken", "Zwiebeln", "Senf", "TK-Schnittlauch"], so: [
      "600 g Kartoffeln mit Schale etwa 20 Minuten kochen. 2 EL Haferflocken in 3 EL Wasser 5 Minuten einweichen.",
      "250 g Putenhack mit den Flocken, einem Ei, 1 TL Senf, Pfeffer und einer Prise Salz verkneten und 4 flache Bouletten formen. Danach Hände und Brett gründlich waschen.",
      "In 2 TL Öl bei mittlerer Hitze je Seite 5–6 Minuten braten, bis sie innen nicht mehr rosa sind.",
      "Eine Zwiebel fein würfeln und in 150 ml Wasser mit ½ TL Brühe 3 Minuten kochen, 1 EL TK-Schnittlauch 2 Minuten mitkochen, dann 2 EL Essig und 1 EL Öl dazu. Die Kartoffeln pellen, in Scheiben schneiden und warm untermischen."] },
  { id: "ge2-rotbarsch", kurz: "Fischfilet", name: "Rotbarsch- oder Schollenfilet natur mit Gurkensalat", kat: "fisch", min: 25, halt: "frisch", mark: "gut", kcal: 380, fuer: 1,
    z: ["Rotbarsch- oder Schollenfilet", "Kartoffeln", "Gurke", "Joghurt 1,5 %", "Zitrone", "Frischer Dill"], so: [
      "200 g Kartoffeln schälen, vierteln und in wenig Salzwasser etwa 20 Minuten kochen.",
      "Eine halbe Gurke waschen, selbst in dünne Scheiben schneiden und mit 3 EL Joghurt, einem Spritzer Zitrone, Pfeffer und gewaschenem, klein geschnittenem Dill anmachen.",
      "150 g Fischfilet trocken tupfen, leicht salzen und in 1 TL Öl bei mittlerer Hitze je Seite 3–4 Minuten braten, bis es innen weiß ist und sich in Blättchen teilt."] },
  { id: "ge2-steckrueben", name: "Steckrübeneintopf mit Möhren und Hähnchen", kat: "suppe", min: 30, halt: "mittel", mark: "gut", kcal: 380, fuer: 2,
    z: ["Steckrübe", "Möhren", "Kartoffeln", "Hähnchenbrust", "Zwiebeln", "Gemüsebrühe", "TK-Petersilie"], so: [
      "Eine kleine Steckrübe (500 g) schälen und würfeln, 2 Möhren und 300 g Kartoffeln klein schneiden, eine Zwiebel würfeln.",
      "250 g Hähnchenbrust in Würfeln in 1 TL Öl 5 Minuten rundherum anbraten, die Zwiebel kurz mit.",
      "Das Gemüse und 500 ml Wasser mit 1 TL Brühe dazu und zugedeckt 20 Minuten köcheln, bis alles weich und das Fleisch innen weiß ist.",
      "Mit dem Stampfer ein paar Mal grob untereinanderdrücken, 1 EL TK-Petersilie 2 Minuten mitkochen, mit Pfeffer und Muskat abschmecken."] },
  { id: "ge2-gruetze", art: "klein", name: "Warme Rote Grütze mit Magerquark", min: 10, halt: "lang", mark: "gut", kcal: 220, fuer: 1, z: ["TK-Beerenmischung", "Magerquark"], so: [
      "150 g TK-Beerenmischung mit 50 ml Wasser aufkochen und 2 Minuten richtig sprudelnd kochen lassen.",
      "1 gestrichenen TL Speisestärke in 1 EL kaltem Wasser glatt rühren, einrühren und kurz aufkochen, bis die Grütze bindet. Wer mag, 1 TL Zucker dazu.",
      "150 g Magerquark mit etwas Milch cremig rühren und die warme Grütze darübergeben."] }
);
/* Zwischenzeilen in „Leicht und warm“ (essen.js esKat): fisch, gefluegel, suppe, ohne */
(function () { const K = { "ge-lachs": "fisch", "ge-haehnchen": "gefluegel", "ge-quark": "ohne", "ge-gemuesereis": "ohne" };
  for (const g of D.gerichte || []) if (K[g.id] && !g.kat) g.kat = K[g.id]; })();

/* ---------- Zutaten: ein Satz beim Antippen (erste passende Regel zählt, deshalb Besonderes vor Allgemeinem) ---------- */
D.zutatInfo = [
  [/grapefruit|pomelo/i, "Grapefruit und Pomelo vertragen sich mit manchen Tabletten nicht, auch mit manchen Cholesterinsenkern. Magst du in der Apotheke fragen, ob deine dazugehören?"],
  [/haferflocken|^hafer/i, "Haferflocken bringen Beta-Glucan mit, einen Ballaststoff, der im Darm ein wenig Cholesterin abfängt."],
  [/graupen|gerste/i, "Graupen sind Gerste und haben denselben Ballaststoff wie Hafer, der beim Cholesterin mithilft."],
  [/rote linsen/i, "Rote Linsen bringen viel Eiweiß mit, zerfallen in 12 Minuten und sind von allen Hülsenfrüchten meist die sanftesten für den Bauch."],
  [/suppe \(dose\)|linsensuppe|dosensuppe/i, "Suppe aus der Dose ist schon durchgegart. Ein Blick aufs Etikett lohnt sich, oft steckt viel Salz drin."],
  [/tk-gemüse|gemüsepfanne|tk-erbsen und/i, "Tiefgekühltes Gemüse immer richtig durchgaren, dann ist es für dich sicher. Ohne fertige Soße ist es am leichtesten."],
  [/linsen|erbsen|bohnen/i, "Hülsenfrüchte bringen Eiweiß und Ballaststoffe mit und halten lange satt, fast ohne Fett."],
  [/matjes|rollmops|bismarck/i, "Matjes und Rollmops sind roh eingelegt. Für dich lieber Hering aus der Dose oder gebratenen Fisch."],
  [/hering/i, "Hering ist ein fetter Seefisch mit Omega-3-Fetten. Aus der Dose ist er schon durchgegart, Matjes und Rollmops dagegen sind roh eingelegt."],
  [/kabeljau|seelachs|fischfilet|scholle|rotbarsch/i, "Kabeljau, Seelachs und Scholle sind mager und voller Eiweiß. Durchgegart ist der Fisch, wenn er innen weiß ist und sich in Blättchen teilt."],
  [/lachs|makrele/i, "Fetter Seefisch bringt Omega-3-Fette mit. Für dich am besten gebraten oder gedünstet, Räucherlachs nur erhitzt."],
  [/fischstäbchen/i, "Die Panade saugt in der Pfanne viel Fett auf. Im Ofen bleibt sie knusprig und leichter."],
  [/magerquark|hüttenkäse/i, "Viel Eiweiß, kaum Fett. Angebrochen gut gekühlt in zwei, drei Tagen aufbrauchen."],
  [/quark/i, "Magerquark statt Sahnequark: Das Eiweiß bleibt, das Fett geht."],
  [/putenhack|hackfleisch|hack\b/i, "Hack ganz durchgaren, bis innen nichts Rosa mehr ist, und danach Hände und Brett gründlich waschen."],
  [/hähnchen|puten|huhn/i, "Geflügelbrust ist mager und reich an Eiweiß. Gar ist sie, wenn sie innen weiß ist und der Saft klar läuft."],
  [/würstchen|wurst|speck|kasseler/i, "Wurst bringt viel verstecktes Fett und Salz mit. Geflügelwürstchen sind etwas leichter."],
  [/^eier?$|eier\b/i, "Eier bringen viel gutes Eiweiß. Das Cholesterin sitzt im Eigelb, ein paar Eier in der Woche passen trotzdem gut. Immer ganz fest werden lassen."],
  [/rahmspinat/i, "Rahmspinat hat Sahne drin. Blattspinat mit einem Löffel leichtem Frischkäse schmeckt fast genauso."],
  [/spinat/i, "Spinat bringt Folsäure mit und braucht nur ein paar Minuten. Gehackter ist besonders zart."],
  [/kohl|brokkoli|kohlrabi|wirsing|rosenkohl/i, "Kohlgemüse bringt Ballaststoffe und Vitamin C mit. Weich gegart und mit einer Prise Kümmel bläht es weniger."],
  [/möhre|karotte|suppengrün|sellerie|\blauch/i, "Wurzelgemüse und Lauch geben Suppen Tiefe, ganz ohne Fett."],
  [/kartoffelpüree/i, "Püree aus der Tüte, mit fettarmer Milch statt Butter angerührt, wird leichter."],
  [/kartoffel/i, "Kartoffeln sind fast fettfrei. Ob sie es bleiben, entscheidet die Pfanne."],
  [/apfelmus/i, "Apfelmus ohne Zuckerzusatz ist süß genug."],
  [/äpfel|apfel/i, "Äpfel bringen Pektin mit, einen Ballaststoff, der beim Cholesterin ein bisschen mithilft. Geschält sind sie sanfter für den Bauch."],
  [/kirsch/i, "Kirschen aus dem Glas sind meist gezuckert. Mit etwas Saft erwärmt reicht eine kleine Portion."],
  [/preiselbeer/i, "Preiselbeeren aus dem Glas sind gezuckert. Ein Löffel bringt schon den ganzen Wald mit."],
  [/zitrone/i, "Ein Spritzer Zitrone macht Fisch und Gemüse frisch, dann braucht es weniger Salz."],
  [/tk-(dill|petersilie|schnittlauch|kräuter)/i, "Tiefgekühlte Kräuter kurz mitkochen, nicht roh darüberstreuen. So sind sie für dich sicher."],
  [/frisch(er|e)? (schnittlauch|petersilie|dill|kräuter)/i, "Frische Kräuter gründlich waschen, dann dürfen sie roh in den Quark. Sie bringen Geschmack ohne Salz."],
  [/dill|petersilie|schnittlauch|kräuter|majoran/i, "Kräuter bringen Geschmack ohne Fett und ohne Salz."],
  [/senf/i, "Senf bringt Würze für fast keine Kalorien."],
  [/parmesan|hartkäse/i, "Parmesan am Stück ist lange gereift und für dich gut geeignet. Frisch gerieben reicht ein Löffel für viel Geschmack."],
  [/reibekäse/i, "Käse aus der Tüte gehört für dich in die heiße Soße oder in den Ofen, nicht kalt obendrauf. Ein kräftiger in kleiner Menge schmeckt mehr als viel milder."],
  [/feta|mozzarella/i, "Feta und Mozzarella am besten aus der verschlossenen Packung und warm, überbacken oder kurz in der Pfanne."],
  [/käse/i, "Käse am besten aus pasteurisierter Milch. Ein kräftiger in kleiner Menge schmeckt mehr als viel milder."],
  [/pesto/i, "Pesto ist vor allem Öl und Käse. Ein Löffel reicht für den Geschmack."],
  [/milchreis/i, "Milchreis wird auch mit fettarmer Milch cremig, er braucht nur etwas Geduld."],
  [/milch|sahne/i, "In hellen Soßen kann fettarme Milch mit etwas Stärke die Sahne ersetzen."],
  [/knäcke|vollkorn|brot|baguette/i, "Vollkornbrot und Knäcke halten länger satt als helles Brot. Fein gemahlenes ist oft bekömmlicher als grobes mit ganzen Körnern."],
  [/gnocchi/i, "Gnocchi sind aus Kartoffeln und schnell gar. Mit viel Gemüse dazu werden sie leichter."],
  [/couscous/i, "Couscous ist in fünf Minuten fertig. Die Vollkornsorte hält länger satt."],
  [/nudeln|spaghetti|tortellini/i, "Vollkornnudeln bringen mehr Ballaststoffe mit und halten länger satt."],
  [/reis\b|reis$/i, "Naturreis braucht etwas länger, hält aber länger satt. Gekochten Reis schnell abkühlen und bis morgen essen."],
  [/champignon|pilz/i, "Pilze bringen viel Geschmack für wenig Kalorien. Klein geschnitten, gut durchgegart und gut gekaut sind sie am bekömmlichsten."],
  [/tomate/i, "Tomaten bringen Lycopin mit, gekocht nimmt der Körper es sogar besser auf."],
  [/paprika/i, "Rote Paprika hat mehr Vitamin C als eine Zitrone. Weich geschmort wird auch die Haut zart."],
  [/schmorgurke/i, "Schmorgurken werden geschält und weich geschmort, ganz mild und fast ohne Kalorien."],
  [/gurke/i, "Gurke ist fast nur Wasser, frisch und knackig. Selbst geschnitten ist sie sicherer als fertig geschnittener Salat."],
  [/zwiebel/i, "Zwiebeln geben jeder Soße Tiefe, ganz ohne Fett."],
  [/brühe/i, "Brühe ist oft recht salzig. Ein Teelöffel reicht für einen halben Liter."],
  [/sojasoße/i, "Sojasoße ist sehr salzig, ein Schuss reicht."],
  [/mandeln|nüsse|walnüsse/i, "Nüsse und Mandeln haben gute Fette, eine kleine Handvoll ist genug. Gehackt und gut gekaut sind sie leichter für den Bauch."],
  [/tk-beeren|beerenmischung/i, "Tiefgekühlte Beeren 2 Minuten sprudelnd kochen, dann sind sie für dich sicher und schmecken nach Sommer."],
  [/steckrübe/i, "Steckrüben sind ein Berliner Winterklassiker, mild, satt machend und fast ohne Fett."],
  [/kakao/i, "Backkakao ist ungesüßt. Die Süße im Gebäck kommt vom Zucker."],
  [/zucker|schokolade/i, "Viel Zucker, besonders in süßen Getränken, macht auch der Leber zu schaffen. Zimt täuscht die Zunge ein bisschen."],
  [/zimt|lebkuchengewürz/i, "Zimt schmeckt süß, ohne Zucker zu sein."],
  [/rosinen/i, "Rosinen sind kleine Süßigkeiten aus der Natur, ein Teelöffel reicht für den Bratapfel."]
];

/* Auf der Einkaufsliste frei eingetragen: ein Satz, wenn etwas für dich heikel ist (essen.js ekNeu). Nur Sicherheit und Wechselwirkung. */
D.ekRisiko = [
  [/grapefruit|pomelo/i, "Grapefruit und Pomelo vertragen sich mit manchen Tabletten nicht, auch mit manchen Cholesterinsenkern. Magst du in der Apotheke fragen, ob deine dazugehören?"],
  [/räucherlachs|graved|geräuchert|räucherfisch|stremel|bückling|makrele geräuchert/i, "Geräucherter Fisch ist für dich kalt heikel. Warm im Rührei oder kurz in der Pfanne ist er gut."],
  [/matjes|rollmops|bismarck/i, "Matjes und Rollmops sind roh eingelegt. Hering aus der Dose ist durchgegart und schmeckt auch."],
  [/mett|tatar|hackepeter/i, "Rohes Hack ist für dich heikel. Gut durchgebraten ist es in Ordnung."],
  [/rohmilch/i, "Rohmilch und Käse daraus lieber nicht, außer lange gereiftem Hartkäse wie Parmesan."],
  [/sprossen|keimlinge/i, "Rohe Sprossen sind für dich heikel. Mitgekocht in der Pfanne sind sie in Ordnung."],
  [/tk-beeren|tiefkühlbeeren|tk-himbeer|tk-erdbeer|tk-heidelbeer|beerenmischung/i, "Tiefgekühlte Beeren einmal aufkochen, als warmes Kompott sind sie für dich sicher."],
  [/salatmischung|pflücksalat|fertigsalat|krautsalat|geschnittener salat/i, "Fertig geschnittener Salat aus der Tüte ist für dich heikel. Ein ganzer Salatkopf, selbst gewaschen, ist sicherer."]
];

/* Kurz und leise unter der Gerichteliste („Gut zu wissen“, aufklappbar) */
D.essenWissen = [
  "Fisch, Fleisch und Eier ganz durchgaren, Tiefgekühltes kochen. Lieber nicht: kalter Räucherfisch, Matjes, Mett, Rohmilchkäse, Sprossen.",
  "Grapefruit und Pomelo vertragen sich mit manchen Tabletten nicht. Eine Orange schmeckt fast genauso winterlich.",
  "Ein bisschen Eiweiß zu jeder Mahlzeit, ob Quark, Fisch, Ei oder Linsen, hält die Muskeln bei Kräften.",
  "Butter, Sahne, Wurst und fetter Käse treiben das Cholesterin eher hoch als ein Ei. In die Pfanne lieber Raps- oder Olivenöl.",
  "Salz steckt vor allem in Brot, Wurst, Käse und Fertigem. Mit Kräutern, Zitrone und Senf reicht weniger.",
  "Über den Tag gut 1,5 Liter trinken, Wasser oder Tee. Bei einem Dünndarm-Stoma gilt beim Salz und Trinken manchmal anderes, das weiß deine Stomaberatung.",
  "Süße Getränke und Säfte machen der Leber zu schaffen, Wein und Bier noch mehr, am besten lässt du sie weg. Kaffee darf bleiben, gern ohne viel Zucker.",
  "Pilze, Nüsse, Paprika und Orangen klein schneiden und gut kauen, dann hat es der Bauch leichter.",
  "Reste schnell in den Kühlschrank und innerhalb von ein, zwei Tagen richtig heiß aufgewärmt essen."
];

/* Süßes: Hühnchen tritt dir ab und zu auf die Füße (essen.js esHuhnSuess). Höchstens einmal am Tag, mit Pause dazwischen. */
D.suessRe = "schoko|keks|kuchen|torte|gummibär|fruchtgummi|praline|bonbon|lakritz|marzipan|nougat|nutella|süßigkeit|naschzeug|naschi|lebkuchen|plätzchen|spekulatius|stollen|dominostein|waffel|\\beis\\b|eiscreme|berliner|krapfen|donut|muffin|zimtschnecke|kanelbulle|schaumkuss|karamell|toffee|kekse|printen|pfeffernüsse|baumkuchen";
D.suessNicht = "zwiebelkuchen|fischkuchen|kartoffelkuchen|pfannkuchen";
D.huhnSuess = [
  "Ich pass auf die Tüte auf. Ganz streng, mit einem Auge zu.",
  "Ein Stück, und den Rest bewach ich für dich.",
  "Wie wär’s mit einem Bratapfel? Der ist auch süß und nicht so frech.",
  "Ich sag’s ja nur, weil ich dich mag.",
  "Ein Stück, und dann geht die Dose wieder zu?"
];
/* Bauch (Stoma): Hülsenfrüchte, Kohl, Blumenkohl, Brokkoli können blähen – das Blatt bleibt, dazu ein leiser Hinweis (Blindtest 27.12.).
   Kein Verbot, keine Diagnose. Eigene Gerichte: nach Name und Zutaten (D.blaehtRe). */
D.blaehtIds = ["ge-linsen", "ge2-linsen", "ge2-erbsensuppe", "ge2-wirsing", "ge2-blumenkohl", "ge2-ofenkartoffel", "ge2-kohlrabi"];
D.blaehtRe = "linsen|erbsen|bohnen|kichererbsen|wirsing|kohl|kraut|blumenkohl|brokkoli|rosenkohl|zwiebelsuppe|zwiebelkuchen";
D.blaehtKurz = "kann blähen";
D.blaehtSatz = "Kann den Bauch blähen: lieber eine kleine Portion, gut kauen und ein wenig Kümmel mitkochen.";
/* Runde 2 (Blindtest): Welle auch bei Pilzen, Mandeln und viel Zwiebel. Feld bauch am Gericht: "pilz" | "nuss" | "zwiebel" (essen.js esBauch) */
D.bauchArten = {
  pilz: { kurz: "gut kauen", satz: "Pilze klein schneiden und gut kauen, dann hat es der Bauch leichter." },
  nuss: { kurz: "gut kauen", satz: "Mandeln gehackt nehmen und gut kauen, dann hat es der Bauch leichter." },
  zwiebel: { kurz: "kann blähen", satz: "Viel Zwiebel kann blähen: lieber etwas weniger nehmen und weich dünsten." }
};
/* Süßes, wenn Hühnchens großes „Finger weg“ gerade Pause hat: eine leise Zeile in der Meldung (Blindtest B3) */
D.huhnSuessLeise = [
  "Hühnchen guckt kurz über den Rand: „Schon wieder was Süßes?“",
  "Hühnchen: „Und dazu ein Stück Obst?“",
  "Hühnchen räuspert sich ganz leise.",
  "Hühnchen: „Morgen wieder was Herzhaftes?“"
];
/* Süße Hauptgerichte (Pfannkuchen, Milchreis, eigene wie Kaiserschmarrn): kein „ein Stück“, eigener Ruf und Satz (Blindtest 27.12.) */
D.suessHauptRe = "milchreis|grießbrei|griesbrei|kaiserschmarrn|eierkuchen|pfannkuchen mit|arme ritter|dampfnudel|germknödel|quarkkeulchen|kartoffelpuffer mit apfelmus";
D.huhnSuessHauptRuf = "Süß statt herzhaft?";
D.huhnSuessHaupt = [
  "Dann mit viel Obst und wenig Zucker. Und morgen wieder was Herzhaftes?",
  "Ein Teller macht satt. Bleibt die Pfanne danach zu?",
  "Mit fettarmer Milch und Zimt guck ich nur ein bisschen streng.",
  "Und am Nachmittag dann ohne Kuchen, abgemacht?"
];
