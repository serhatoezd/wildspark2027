// Karte aller Gebiete, ohne Anzeige. Läuft im Browser und in Node (Tests).
// Die Gebiete liegen in KARTE untereinander. Zu Fuß sind sie getrennt, durch die Tore geht es weiter: Tal, Flüsterwald mit Goldhain, Uferweg mit Perlhafen, Frostgipfel, Honigwiese mit Blütental (zweigt im Flüsterwald nach Westen ab), Blumenhain, Winterquell, Glutstein, Alte Mine, Sonnenbucht, Muschelinsel. Vom Meer geht es zurück ins Dorf: Die Insel ist ein Rundweg.
const KW = 30, KH = 690;
// Der Osten der Gebiete und die Höhlen von innen stehen in osten.js
if (typeof module !== 'undefined') Object.assign(globalThis, require('./osten.js'));
// tor: linkes Feld des Tors ganz oben, stil: Bilder und Farben, breit: Breite, wenn es mehr als KW Felder sind, wald: ab welcher Reihe Waldbäume stehen (sonst 23)
const GEBIETE = [{ id: 'gruen', stil: 'gruen', von: 0, bis: 44, tor: 20 }, { id: 'schnee', stil: 'schnee', von: 44, bis: 82 }, { id: 'weite', stil: 'gruen', von: 82, bis: 134, tor: 14, breit: 72 }, { id: 'see', stil: 'gruen', von: 134, bis: 184, tor: 14 }, { id: 'bluete', stil: 'gruen', von: 184, bis: 236 },
  { id: 'hain', stil: 'gruen', von: 236, bis: 282, tor: 14, wald: 0 }, { id: 'quell', stil: 'schnee', von: 282, bis: 334, tor: 14 }, { id: 'glut', stil: 'glut', von: 334, bis: 386 }, { id: 'mine', stil: 'glut', von: 386, bis: 430 }, { id: 'bucht', stil: 'gruen', von: 430, bis: 470 }, { id: 'meer', stil: 'gruen', von: 470, bis: 514 },
  { id: 'kristall', stil: 'schnee', von: 514, bis: 552, innen: true }, { id: 'stollen', stil: 'glut', von: 552, bis: 590, innen: true }, { id: 'wueste', stil: 'sand', von: 590, bis: 650 }, { id: 'tempel', stil: 'sand', von: 650, bis: 690, innen: true }], NORD = GEBIETE[1].von, WEITE = GEBIETE[2].von, SEE = GEBIETE[3].von, BLUETE = GEBIETE[4].von, [HAIN, QUELL, GLUT, MINE, BUCHT, MEER] = GEBIETE.slice(5).map(g => g.von);
const KRISTALL = 514, STOLLEN = 552, WUESTE = 590, TEMPEL = 650;
for (const g of GEBIETE) { const o = OSTEN[g.id] || HOEHLEN[g.id]; if (o) g.breit = o.breit; }
const gebietVon = y => GEBIETE.find(g => y < g.bis);
const HAEUSER = [
  { id: 'zuhause', name: 'Dein Zuhause', x: 5, y: 26, w: 5, h: 4, dach: '#d9705c', wand: '#f6e6c8', text: ['Dein Zuhause. Es riecht nach frischem Kuchen.', 'Hier kannst du dich immer ausruhen.'] },
  { id: 'labor', name: 'Labor', x: 20, y: 25, w: 6, h: 5, dach: '#5b86b8', wand: '#eef0e6', text: ['Das Labor von Dr. Linde. Drinnen summt und blubbert es.', 'Die Tür ist noch zu.'] },
  { id: 'heilhaus', name: 'Heilhaus', heil: true, x: 19, y: 34, w: 5, h: 4, dach: '#e2a24a', wand: '#fbeedd', text: ['Das Heilhaus. Hier werden müde Sparks wieder fit.'] },
  { id: 'huette', name: 'Holzhütte', teil: 'zuhause', x: 6, y: NORD + 25, w: 5, h: 4, text: ['Eine gemütliche Hütte. Drinnen knistert ein Kaminfeuer.', 'Auf einem Zettel steht: „Bin Holz holen. Bitte den Schneemann grüßen!“'] },
  { id: 'berghaus', name: 'Berg-Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: NORD + 25, w: 5, h: 4, text: ['Das Berg-Heilhaus. Es duftet nach heißem Kakao.'] },
  { id: 'hoehle', hinein: true, teil: 'hoehle', x: 19, y: NORD + 2, w: 6, h: 5, text: ['Eiskalte Luft weht aus der Höhle.', 'Tief drinnen schimmert etwas in bunten Farben ...'] },
  { id: 'strohhaus', name: 'Kuchenhaus', teil: 'strohhaus', x: 5, y: WEITE + 6, w: 5, h: 4, text: ['Aus dem Fenster duftet es nach Apfelkuchen.', 'Jemand ruft: „Einen Moment, der Kuchen ist noch heiß!“'] },
  { id: 'muehle', name: 'Mühlenbäckerei', teil: 'muehle', x: 19, y: WEITE + 6, w: 5, h: 4, text: ['Die Mühlenbäckerei von Goldhain. Es riecht nach warmem Brot.', 'An der Tür hängt ein Zettel: „Bin draußen am Marktstand. Korbin“'] },
  { id: 'werkstatt', name: 'Sparkball-Werkstatt', teil: 'ballwerkstatt', laden: true, x: 4, y: WEITE + 16, w: 6, h: 5, text: ['Die Sparkball-Werkstatt von Goldhain.', 'Drinnen rattern Maschinen. Hier werden die Sparkbälle gebaut.'] },
  { id: 'bauernhof', name: 'Kornhof', teil: 'strohhaus', x: 33, y: WEITE + 17, w: 5, h: 4, text: ['Der Kornhof. Von hier kommt das goldene Korn.', 'An der Tür steht: „Wer im Labyrinth steckt: einfach laut rufen!“'] },
  { id: 'museum', name: 'Museum', teil: 'labor', x: 52, y: WEITE + 16, w: 6, h: 5, text: ['Das Museum von Goldhain. Im Schaufenster liegt ein alter Stein mit Schriftzeichen.', 'Darunter steht: „Fundort unbekannt. Irgendwo im tiefen Wald.“'] },
  { id: 'gasthaus', name: 'Gasthaus', teil: 'zuhause', x: 61, y: WEITE + 17, w: 5, h: 4, text: ['Das Gasthaus „Zum müden Wanderer“. Es riecht nach Suppe.'] },
  { id: 'stadthaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: WEITE + 17, w: 5, h: 4, text: ['Das Heilhaus von Goldhain.'] },
  { id: 'fischerhaus', name: 'Fischerhaus', teil: 'fischerhaus', x: 5, y: SEE + 4, w: 5, h: 4, text: ['Vor der Tür trocknen Fischernetze.', 'Jemand ruft: „Heute beißen sie wieder richtig gut!“'] },
  { id: 'ballstube', name: 'Ballstube', teil: 'ballladen', laden: true, x: 19, y: SEE + 3, w: 6, h: 5, text: ['Die Ballstube von Perlhafen.'] },
  { id: 'leuchtturm', name: 'Leuchtturm', teil: 'leuchtturm', breit: 2.5, x: 11, y: SEE + 13, w: 3, h: 5, text: ['Der Leuchtturm von Perlhafen. Nachts sieht man sein Licht bis nach Goldhain.', 'An der Tür steht: „217 Stufen. Bitte nicht drängeln!“'] },
  { id: 'hafenhaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: SEE + 14, w: 5, h: 4, text: ['Das Heilhaus von Perlhafen. Von hier sieht man den ganzen Hafen.'] },
  { id: 'gewaechshaus', name: 'Gewächshaus', teil: 'labor', x: 4, y: BLUETE + 4, w: 6, h: 5, text: ['Das große Gewächshaus von Blütental. Durch die Glaskuppel scheint die Sonne.', 'Drinnen ist es warm wie im Sommer. Es riecht nach Erde und Rosen.'] },
  { id: 'bluetenmuehle', name: 'Blütenmühle', teil: 'muehle', x: 19, y: BLUETE + 5, w: 5, h: 4, text: ['Die Blütenmühle. Hier wird Honigbrot gebacken.', 'An der Tür steht: „Bitte nicht niesen, das Mehl fliegt sonst weg!“'] },
  { id: 'honighaus', name: 'Honighaus', teil: 'strohhaus', x: 5, y: BLUETE + 15, w: 5, h: 4, text: ['Das Honighaus. Hinter der Tür summt es leise.', 'Auf dem Fensterbrett stehen goldene Gläser in einer langen Reihe.'] },
  { id: 'bluetenhaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: BLUETE + 15, w: 5, h: 4, text: ['Das Heilhaus von Blütental. Auf jedem Tisch steht ein Blumenstrauß.'] },
  { id: 'eisstube', name: 'Kakaostube', teil: 'huette', x: 5, y: QUELL + 29, w: 5, h: 4, text: ['Die Kakaostube. Durch das Fenster siehst du viele dampfende Tassen.'] },
  { id: 'quellhaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: QUELL + 29, w: 5, h: 4, text: ['Das Heilhaus von Winterquell. Drinnen ist es schön warm.'] },
  { id: 'schlittenhaus', name: 'Schlittenhaus', teil: 'huette', x: 5, y: QUELL + 40, w: 5, h: 4, text: ['Vor der Tür lehnen fünf Schlitten.', 'Auf einem Zettel steht: „Wer zuletzt unten ist, macht Kakao!“'] },
  { id: 'eisballladen', name: 'Schneeballstube', teil: 'ballladen', laden: true, x: 19, y: QUELL + 39, w: 6, h: 5, text: ['Die Schneeballstube von Winterquell. Hier gibt es keine Schneebälle, sondern Sparkbälle!'] },
  { id: 'glutball', name: 'Glutballwerk', teil: 'ballwerkstatt', laden: true, x: 4, y: GLUT + 4, w: 6, h: 5, text: ['Das Glutballwerk. Hier werden die Sparkbälle über heißer Lava geschmiedet.'] },
  { id: 'schmiede', name: 'Schmiede', teil: 'zuhause', x: 19, y: GLUT + 5, w: 5, h: 4, text: ['Kling, klang! Drinnen hämmert jemand auf Eisen.', 'An der Tür steht: „Heute Hufeisen, morgen auch Hufeisen.“'] },
  { id: 'toepferei', name: 'Töpferei', teil: 'strohhaus', x: 5, y: GLUT + 15, w: 5, h: 4, text: ['Die Töpferei von Glutstein. Die Erde hier ist rot und weich.'] },
  { id: 'gluthaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: GLUT + 15, w: 5, h: 4, text: ['Das Heilhaus von Glutstein. Hier gibt es für alle kaltes Wasser.'] },
  { id: 'mine', hinein: true, teil: 'mine', x: 19, y: MINE + 11, w: 6, h: 5, text: ['Die Alte Mine. Ganz tief drinnen klopft etwas ...'] },
  { id: 'strandhaus', name: 'Strandhaus', teil: 'fischerhaus', x: 5, y: BUCHT + 5, w: 5, h: 4, text: ['Das Strandhaus. Überall liegt feiner Sand.', 'Im Fenster steht ein Glas voller Muscheln.'] },
  { id: 'buchthaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: BUCHT + 5, w: 5, h: 4, text: ['Das Heilhaus von Sonnenbucht. Man hört das Meer rauschen.'] },
  { id: 'eisdiele', name: 'Eisdiele', teil: 'strohhaus', x: 5, y: BUCHT + 15, w: 5, h: 4, text: ['Die Eisdiele! Heute gibt es Zitrone, Erdbeere und Blaubeere.'] },
  { id: 'wellenball', name: 'Wellenballstube', teil: 'ballladen', laden: true, x: 19, y: BUCHT + 14, w: 6, h: 5, text: ['Die Wellenballstube von Sonnenbucht.'] },
];
const tuer = h => ({ x: h.x + (h.w >> 1), y: h.y + h.h - 1 });
// Die Spielfigur Kael. Bild: pixel/<id>.webp
const HELD = 'held2';
const LEUTE = [
  { id: 'linde', name: 'Dr. Linde', x: 21, y: 30, dir: 'down', text: ['Ah, da bist du ja! Ich bin Dr. Linde und erforsche wilde Sparks.', 'Tidrake, Lunignis und Chompetal suchen jemanden, der mit ihnen auf Reise geht.', 'Such dir einen Partner aus. Lass dir ruhig Zeit!'] },
  { id: 'mila', name: 'Mila', x: 11, y: 33, dir: 'right', text: ['Hallo! Willkommen in Lichtenau.', 'Im Norden beginnt Route 1, die Raschelwiese. Im hohen Gras bewegt sich immer etwas ...'] },
  { id: 'bruno', name: 'Bruno', x: 8, y: 11, dir: 'up', text: ['Pssst! Du verscheuchst mir die Fische.', 'Im Silberbach glitzert es manchmal blau. Ob das ein Wasser-Spark ist?'] },
  { id: 'tara', name: 'Tara', x: 19, y: 4, dir: 'left', text: ['Hinter dem Waldtor beginnt Route 2, der Flüsterwald. Dort wohnt niemand, es ist richtige Wildnis!', 'Die wilden Sparks dort haben Level 8 bis 10. Auf der anderen Seite liegt die Stadt Goldhain.', 'Wenn du so weit bist, lauf einfach in das Tor hinein.'] },
  { id: 'korbin', name: 'Bäcker Korbin', x: 13, y: WEITE + 9, dir: 'down', text: ['Frisches Brot! Süße Kürbisse! Willkommen in Goldhain!', 'Früher war hier nur Wald. Dann hat jemand das goldene Korn gefunden, und plötzlich wollten alle hier wohnen.'] },
  { id: 'zara', name: 'Zara', x: 10, y: WEITE + 21, dir: 'down', text: ['Vorsicht, Funken! Ich bin Zara, die Sparkball-Werkstatt gehört mir.', 'Klopf an die Tür, wenn deine Tasche leer ist. Ich mache sie dir wieder voll!', 'Tipp: Je müder ein wilder Spark ist, desto leichter fängst du ihn.'] },
  { id: 'finn', name: 'Finn', x: 17, y: WEITE + 13, dir: 'left', text: ['Ich habe eine Münze in den Brunnen geworfen!', 'Ich habe mir einen eigenen Spark gewünscht. Aber pssst, sonst klappt es nicht.'] },
  { id: 'runa', name: 'Försterin Runa', heilt: true, x: 8, y: WEITE + 34, dir: 'left', text: ['Schön leise sein, der Wald hört zu. Ich bin Runa und passe hier auf.', 'Ihr seht müde aus. Hier, trinkt etwas vom Quellwasser!'] },
  { id: 'hauke', name: 'Kapitän Hauke', x: 6, y: SEE + 16, dir: 'down', text: ['Ahoi! Ich bin Kapitän Hauke.', 'Weit draußen auf dem See habe ich einmal einen Schatten gesehen, größer als mein Schiff. Ehrenwort!'] },
  { id: 'amira', name: 'Amira', x: 23, y: SEE + 8, dir: 'down', text: ['Willkommen in Perlhafen! Mir gehört die Ballstube.', 'Willst du hinauf in den Schnee? Dann nimm genug Sparkbälle mit. Klopf einfach an die Tür!'] },
  { id: 'pia', name: 'Pia', x: 10, y: SEE + 19, dir: 'up', text: ['Ich trage immer Gummistiefel. Man weiß ja nie!', 'Auf Route 3 kann man von den Kanten springen. Das macht Spaß!'] },
  { id: 'gregor', name: 'Bergsteiger Gregor', x: 16, y: NORD + 31, dir: 'left', text: ['Brrr! Du bist den ganzen Weg von Perlhafen hier hochgelaufen? Stark!', 'Oben in der Kristallhöhle leuchtet nachts etwas. Ich habe mich noch nicht näher herangetraut ...'] },
  { id: 'jara', bild: 'mila', name: 'Jara', x: 42, y: WEITE + 12, dir: 'down', text: ['Hinter mir ist das Kornlabyrinth! Das Korn ist höher als wir.', 'Ganz tief drinnen soll eine Kiste stehen. Ich habe mich schon dreimal verlaufen.'] },
  { id: 'theo', bild: 'korbin', name: 'Händler Theo', x: 42, y: WEITE + 16, dir: 'down', text: ['Willkommen auf dem Ostmarkt! Kürbisse, Äpfel, alles frisch.', 'Südlich vom Markt führt ein Tor in den Wald, direkt zum Mondsee.'] },
  { id: 'ida', bild: 'linde', name: 'Forscherin Ida', x: 54, y: WEITE + 21, dir: 'down', text: ['Ich erforsche die alte Ruine im Wald. Aber ich finde keinen Weg hinein!', 'In einem alten Buch steht: „Der Kreis aus Pilzen bringt dich hin.“ Was das wohl heißt?'] },
  { id: 'milo', bild: 'bruno', name: 'Angler Milo', x: 41, y: WEITE + 32, dir: 'down', text: ['Der Mondsee ist ganz still. Nachts spiegelt sich der Mond genau in der Mitte.', 'Über die Brücke kommst du auf die Insel.'] },
  // bild: sieht aus wie jemand, den es schon gibt
  { id: 'flora', bild: 'linde', name: 'Flora', x: 12, y: BLUETE + 9, dir: 'down', text: ['Hallo! Ich bin Flora und gieße jeden Morgen alle Blumen von Blütental.', 'Im Osten beginnt Route 6. Dort liegt der Blumenhain, der schönste Garten der Insel!'] },
  { id: 'emil', bild: 'korbin', name: 'Imker Emil', x: 13, y: BLUETE + 18, dir: 'down', text: ['Bssst! Keine Angst, meine Bienen sind ganz lieb.', 'Der Honig von der Honigwiese ist der beste der ganzen Insel.'] },
  { id: 'lotte', bild: 'mila', name: 'Lotte', x: 17, y: BLUETE + 14, dir: 'left', text: ['Ich zähle alle Blumen! Siebenundneunzig, achtundneunzig ...', 'Oh nein, jetzt habe ich mich verzählt.'] },
  { id: 'alma', bild: 'runa', name: 'Gärtnerin Alma', heilt: true, x: 13, y: HAIN + 31, dir: 'down', text: ['Willkommen im Blumenhain! Ich bin Alma und pflege die Beete.', 'Ihr habt einen langen Weg hinter euch. Riecht mal an den Blumen, das macht munter!'] },
  { id: 'jonte', bild: 'gregor', name: 'Jonte', x: 13, y: QUELL + 39, dir: 'down', text: ['Willkommen in Winterquell! Unsere Quelle friert nie zu, auch nicht im kältesten Winter.', 'Route 7 im Norden führt bis zur Kristallhöhle. Zieh dich warm an!'] },
  { id: 'smilla', bild: 'pia', name: 'Smilla', x: 10, y: QUELL + 35, dir: 'left', text: ['Ich will Schlittschuh laufen, aber Papa sagt, das Eis ist zu dünn.'] },
  { id: 'esra', bild: 'zara', name: 'Schmiedin Esra', x: 18, y: GLUT + 9, dir: 'down', text: ['Heiß hier, was? Ich bin Esra. Die Lava macht mein Schmiedefeuer an, ganz ohne Holz!', 'Im Osten geht Route 9 zur Alten Mine und weiter ans Meer. Die Sparks dort haben Level 16 bis 18.'] },
  { id: 'tomke', bild: 'finn', name: 'Tomke', x: 11, y: GLUT + 21, dir: 'up', text: ['Der Boden ist Lava! Der Boden ist Lava!', 'Na ja, nur dort, wo es orange leuchtet.'] },
  { id: 'kuno', bild: 'bruno', name: 'Bergmann Kuno', heilt: true, x: 18, y: MINE + 16, dir: 'down', text: ['Der Eingang der Mine ist wieder frei! Mein Bruder Karl ist hineingegangen und noch nicht zurück.', 'Setzt euch kurz zu mir. Ich habe Tee und belegte Brote dabei!'] },
  { id: 'marla', bild: 'amira', name: 'Marla', x: 13, y: BUCHT + 11, dir: 'down', text: ['Willkommen in Sonnenbucht! Hier scheint fast immer die Sonne.', 'Über den Steg im Süden kommst du auf Route 10 und zur Muschelinsel.'] },
  { id: 'ole', bild: 'finn', name: 'Ole', x: 9, y: BUCHT + 25, dir: 'down', text: ['Ich baue die größte Sandburg der Welt!', 'Bitte nicht drauftreten.'] },
  { id: 'fiete', bild: 'hauke', name: 'Fischer Fiete', x: 18, y: BUCHT + 27, dir: 'down', text: ['Moin! Die Stege auf Route 10 habe ich selbst gebaut.', 'Hinter der Muschelinsel kommt ihr wieder nach Lichtenau. Dann seid ihr einmal um die ganze Insel gelaufen!'] },
  { id: 'nele', bild: 'tara', name: 'Nele', heilt: true, x: 16, y: MEER + 20, dir: 'left', text: ['Besuch auf der Muschelinsel! Das ist selten.', 'Ruht euch ein bisschen im Schatten aus. Ich passe so lange auf.'] },
];
// Größere Dinge in Städten und Wildnis. x, y: linkes oberes Feld, w und h: belegte Felder, b: gemalte Breite
const licht = (y, l) => l.map(([a, b]) => ({ teil: 'laterne2', x: a, y: y + b, w: 1, h: 1, b: .8, text: ['Die Laterne leuchtet warm.'] }));
const schilf = l => l.map(([a, b]) => ({ teil: 'schilf', x: a, y: SEE + b, w: 1, h: 1, b: 1.25, text: ['Im Schilf quakt etwas. Oder war das ein Spark?'] }));
// Wo im Kornlabyrinth die Kiste steht
const KISTE = [34, 4];
const DINGE = [
  { teil: 'brunnen', x: 14, y: WEITE + 12, w: 2, h: 2, b: 2.5, text: ['Der Goldbrunnen. Auf dem Grund glitzern viele Münzen.'] },
  { teil: 'stand', x: 11, y: WEITE + 9, w: 2, h: 1, b: 2.4, text: ['Brot, Kürbisse und rote Äpfel. Alles aus Goldhain!'] },
  { teil: 'bank', x: 17, y: WEITE + 9, w: 2, h: 1, b: 1.8, text: ['Eine gemütliche Bank mit Blick auf den Brunnen.'] },
  // fund: Schatzkiste, die es nur einmal gibt. ep: Erfahrung für den Spark, der mitläuft
  { teil: 'faesser', fund: 'korn', ep: 60, x: KISTE[0], y: WEITE + KISTE[1], w: 1, h: 1, b: 1.9 },
  { teil: 'faesser', fund: 'lichtung', ep: 60, x: 33, y: WEITE + 39, w: 2, h: 1, b: 1.9 },
  { teil: 'faesser', fund: 'ruine', ep: 120, x: 63, y: WEITE + 27, w: 2, h: 1, b: 1.9 },
  { teil: 'stand', x: 44, y: WEITE + 15, w: 2, h: 1, b: 2.4, text: ['Rote Äpfel und dicke Kürbisse.'] }, { teil: 'stand', x: 49, y: WEITE + 15, w: 2, h: 1, b: 2.4, text: ['Hier gibt es frisches Brot aus goldenem Korn.'] },
  { teil: 'bank', x: 59, y: WEITE + 14, w: 2, h: 1, b: 1.8, text: ['Eine Bank im Schatten der Obstbäume.'] },
  { teil: 'brunnen', x: 46, y: WEITE + 36, w: 2, h: 2, b: 2.5, text: ['Der Mondbrunnen. Im Wasser siehst du dich und deinen Spark.', 'Auf dem Rand steht: „Wo Pilze im Kreis stehen, öffnet sich der Weg.“'] },
  { teil: 'boot', x: 38, y: WEITE + 36, w: 2, h: 1, b: 2.1, text: ['Milos Boot.'] },
  { teil: 'fels', x: 60, y: WEITE + 28, w: 2, h: 1, b: 1.8, text: ['Ein umgefallener Stein. Er ist voller Schriftzeichen, die niemand mehr lesen kann.'] },
  { teil: 'fels', x: 66, y: WEITE + 28, w: 2, h: 1, b: 1.8, text: ['Hier stand früher ein Turm.'] },
  { teil: 'fels', x: 59, y: WEITE + 32, w: 2, h: 1, b: 1.8, text: ['Der Stein ist warm. Seltsam ...'] },
  ...licht(WEITE, [[40, 14], [53, 14], [40, 23], [50, 23], [61, 30], [66, 31], [44, 35], [49, 35], [50, 44]]),
  ...licht(WEITE, [[12, 16], [17, 16], [13, 20], [16, 20], [13, 4]]),
  { teil: 'boot', x: 8, y: SEE + 14, w: 2, h: 1, b: 2.1, text: ['Das Boot heißt „Welle“. Es ist gut festgebunden.'] },
  { teil: 'boot', x: 2, y: SEE + 16, w: 2, h: 1, b: 2.1, text: ['Ein Ruderboot. Es schaukelt leise.'] },
  { teil: 'faesser', x: 2, y: SEE + 11, w: 2, h: 1, b: 1.9, text: ['Fässer und Kisten. Es riecht nach Fisch.'] },
  { teil: 'anker', x: 17, y: SEE + 13, w: 1, h: 1, b: 1.35, text: ['Ein alter Anker. Den hebt niemand so leicht hoch.'] },
  { teil: 'bank', x: 16, y: SEE + 16, w: 2, h: 1, b: 1.8, text: ['Von hier sieht man den Leuchtturm.'] },
  ...licht(SEE, [[13, 9], [16, 9], [13, 20], [16, 20], [13, 4]]),
  { teil: 'brunnen', x: 14, y: BLUETE + 13, w: 2, h: 2, b: 2.5, text: ['Der Rosenbrunnen. Auf dem Wasser schwimmen Blütenblätter.'] },
  { teil: 'bank', x: 14, y: BLUETE + 8, w: 2, h: 1, b: 1.8, text: ['Von dieser Bank aus sieht man die schönsten Blumen der Insel.'] },
  { teil: 'stand', x: 11, y: BLUETE + 17, w: 2, h: 1, b: 2.4, text: ['Honig, Blumensamen und Blütentee. Alles aus Blütental!'] },
  { teil: 'faesser', x: 3, y: BLUETE + 18, w: 2, h: 1, b: 1.9, text: ['Fässer voller Honig. Die Kisten kleben ein bisschen.'] },
  ...licht(BLUETE, [[12, 11], [17, 11], [12, 21], [17, 21], [13, 28], [13, 47]]),
  { teil: 'brunnen', x: 14, y: HAIN + 28, w: 2, h: 2, b: 2.5, text: ['Der Brunnen im Blumenhain. Kleine Vögel baden darin.'] },
  { teil: 'bank', x: 12, y: HAIN + 27, w: 2, h: 1, b: 1.8, text: ['Eine Bank mitten zwischen den Blumen.'] }, { teil: 'bank', x: 16, y: HAIN + 27, w: 2, h: 1, b: 1.8, text: ['Eine Bank mitten zwischen den Blumen.'] },
  { teil: 'brunnen', x: 14, y: QUELL + 37, w: 2, h: 2, b: 2.5, text: ['Die Winterquelle. Das Wasser ist warm und friert nie zu!'] },
  { teil: 'bank', x: 16, y: QUELL + 35, w: 2, h: 1, b: 1.8, text: ['Die Bank ist frisch vom Schnee befreit.'] },
  { teil: 'faesser', x: 10, y: GLUT + 18, w: 2, h: 1, b: 1.9, text: ['Kisten voller Tontöpfe. Vorsicht, zerbrechlich!'] },
  { teil: 'bank', x: 16, y: GLUT + 8, w: 2, h: 1, b: 1.8, text: ['Die Bank ist schön warm.'] },
  ...licht(GLUT, [[12, 11], [17, 11], [12, 21], [17, 21], [17, 46]]),
  { teil: 'faesser', x: 16, y: MINE + 15, w: 2, h: 1, b: 1.9, text: ['Alte Kisten aus der Mine. Es sind nur noch Steine drin.'] },
  ...licht(MINE, [[13, 6], [16, 38]]),
  { teil: 'stand', x: 11, y: BUCHT + 18, w: 2, h: 1, b: 2.4, text: ['Kokosnüsse, Melonen und kalte Limonade.'] },
  { teil: 'bank', x: 16, y: BUCHT + 18, w: 2, h: 1, b: 1.8, text: ['Von hier sieht man das Meer glitzern.'] },
  { teil: 'boot', x: 17, y: BUCHT + 31, w: 2, h: 1, b: 2.1, text: ['Fietes Boot. Es heißt „Möwe“.'] }, { teil: 'boot', x: 11, y: BUCHT + 33, w: 2, h: 1, b: 2.1, text: ['Ein kleines Ruderboot.'] },
  { teil: 'anker', x: 21, y: BUCHT + 25, w: 1, h: 1, b: 1.35, text: ['Ein Anker im Sand. Wo ist wohl das Schiff dazu?'] },
  ...licht(BUCHT, [[13, 8], [16, 8], [12, 21], [17, 21]]),
  { teil: 'boot', x: 9, y: MEER + 26, w: 2, h: 1, b: 2.1, text: ['Damit ist Nele hergerudert.'] },
  { teil: 'anker', x: 17, y: MEER + 30, w: 1, h: 1, b: 1.35, text: ['Der Anker ist voller Muscheln.'] },
  ...schilf([[19, 25], [17, 27], [16, 30], [16, 37], [17, 39], [19, 40], [21, 41], [25, 41]]),
];
const dingBei = (x, y) => DINGE.find(d => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h);
const SCHILDER = [
  { x: 13, y: 24, text: ['Route 1: Raschelwiese', 'Norden: Silberbach und Waldtor', 'Süden: Dorf Lichtenau'] },
  { x: 18, y: 31 - 1, text: ['Labor von Dr. Linde'] },
  { x: 11, y: 12, text: ['Silberbach. Bitte nicht vom Steg springen!'] },
  { x: 17, y: NORD + 32, text: ['Route 4: Frostgipfel', 'Im hohen Schneegras leben starke Sparks.', 'Norden: Spiegelsee und Kristallhöhle', 'Süden: zurück nach Perlhafen'] },
  { x: 13, y: NORD + 17, text: ['Spiegelsee. Das Eis ist dünn, bitte nicht betreten!'] },
  { x: 20, y: NORD + 9, text: ['Kristallhöhle. Bitte warm anziehen!'] },
  { x: 12, y: NORD + 27, teil: 'schneemann', text: ['Der Schneemann lächelt dich an.', 'War seine Nase vorhin nicht auf der anderen Seite?'] },
  ...[[13, 31], [16, 28], [23, 8]].map(([x, y]) => ({ x, y: NORD + y, teil: 'laterne', text: ['Die Laterne leuchtet warm.'] })),
  { x: 17, y: WEITE + 48, text: ['Route 2: Flüsterwald. Achtung, Wildnis!', 'Norden: Goldhain', 'Süden: Route 1 und Dorf Lichtenau'] },
  { x: 9, y: WEITE + 38, text: ['Der Wilde Bach. Über die Brücke geht es nach Goldhain.'] },
  { x: 17, y: WEITE + 23, text: ['Willkommen in Goldhain!', 'Links die blaue Sparkball-Werkstatt, rechts das rote Heilhaus.'] },
  { x: 17, y: WEITE + 4, text: ['Das Seetor. Dahinter führt Route 3, der Uferweg, nach Perlhafen.'] },
  { x: 17, y: SEE + 46, text: ['Route 3: Uferweg. Hier leben Sparks im hohen Gras.', 'Norden: Perlhafen', 'Süden: Goldhain'] },
  { x: 7, y: SEE + 33, text: ['Tipp: Von einer Kante kannst du nach unten springen. Hinauf musst du außen herum.'] },
  { x: 17, y: SEE + 21, text: ['Willkommen in Perlhafen, der Stadt am Wasser!'] },
  { x: 4, y: SEE + 11, text: ['Hafen von Perlhafen. Auf dem Steg bitte nicht rennen!'] },
  { x: 17, y: SEE + 4, text: ['Das Bergtor. Dahinter liegt Route 4: Schnee, so weit das Auge reicht.', 'Die Sparks oben sind stark, Level 12 bis 14!'] },
  { x: 25, y: WEITE + 11, text: ['Goldhain', 'Osten: Kornlabyrinth, Ostmarkt und Museum'] },
  { x: 45, y: WEITE + 11, text: ['Das große Kornlabyrinth. Eintritt frei!', 'Bitte nichts vom Korn abknicken.'] },
  { x: 49, y: WEITE + 26, text: ['Süden: Mondsee', 'Westen: Flüsterwald', 'Achtung, wilde Sparks im hohen Gras!'] },
  { x: 23, y: WEITE + 44, text: ['Osten: Mondsee und Tiefer Wald', 'Norden: Goldhain'] },
  { x: 54, y: WEITE + 44, text: ['Der Tiefe Wald. Hier sind die wilden Sparks stärker!'] },
  { x: 5, y: WEITE + 39, text: ['Kreuzung im Flüsterwald', 'Westen: Route 5 und Blütental', 'Norden: Goldhain', 'Süden: Route 1 und Dorf Lichtenau'] },
  { x: 17, y: BLUETE + 48, text: ['Route 5: Honigwiese. Hier leben Sparks im hohen Gras.', 'Norden: Blütental', 'Süden: zurück in den Flüsterwald'] },
  { x: 13, y: BLUETE + 38, text: ['Tipp: Vom Hang oben kannst du herunterspringen. Hinauf führt nur der Weg rechts außen herum.'] },
  { x: 17, y: BLUETE + 23, text: ['Willkommen in Blütental, der Stadt der Blumen!', 'Das rote Heilhaus findest du rechts am Weg.'] },
  { x: 25, y: BLUETE + 8, text: ['Osten: Route 6, Blumenhain und Winterquell'] },
  { x: 17, y: 41, text: ['Süden: Route 10 übers Meer zur Muschelinsel und nach Sonnenbucht'] },
  { x: 25, y: NORD + 20, text: ['Osten: Route 8 nach Glutstein', 'Norden: Kristallhöhle'] },
  { x: 4, y: NORD + 10, text: ['Westen: Route 7 nach Winterquell'] },
  { x: 17, y: HAIN + 41, text: ['Route 6. Hier leben Sparks im hohen Gras.', 'Norden: Blumenhain und Winterquell', 'Süden: Blütental'] },
  { x: 16, y: HAIN + 34, text: ['Der Blumenhain. Bitte nicht pflücken, nur riechen!'] },
  { x: 17, y: HAIN + 4, text: ['Hinter dem Tor liegt Winterquell. Ab hier wird es kalt!'] },
  { x: 17, y: QUELL + 47, text: ['Willkommen in Winterquell, der Stadt im Schnee!'] },
  { x: 17, y: QUELL + 23, text: ['Route 7', 'Norden: Kristallhöhle', 'Süden: Winterquell'] },
  { x: 11, y: QUELL + 32, teil: 'schneemann', text: ['Dieser Schneemann trägt einen Schal aus Winterquell.'] },
  ...[[13, 35], [13, 45], [16, 45], [13, 28]].map(([x, y]) => ({ x, y: QUELL + y, teil: 'laterne', text: ['Die Laterne leuchtet warm.'] })),
  { x: 13, y: GLUT + 47, text: ['Route 8. Vorsicht, heiß!', 'Norden: Glutstein', 'Süden: zurück in den Schnee'] },
  { x: 17, y: GLUT + 23, text: ['Willkommen in Glutstein! Hier ist der Boden immer warm.'] },
  { x: 25, y: GLUT + 8, text: ['Osten: Route 9, Alte Mine und Sonnenbucht'] },
  { x: 17, y: MINE + 6, text: ['Route 9', 'Norden: Glutstein', 'Süden: Alte Mine und Sonnenbucht'] },
  { x: 21, y: MINE + 18, text: ['Alte Mine. Vorsicht, dunkle Gänge!'] },
  { x: 17, y: MINE + 41, text: ['Süden: Sonnenbucht. Man riecht schon das Meer!'] },
  { x: 17, y: BUCHT + 4, text: ['Willkommen in Sonnenbucht, der Stadt am Strand!'] },
  { x: 13, y: BUCHT + 27, text: ['Route 10. Der Steg führt übers Meer zur Muschelinsel und nach Lichtenau.', 'Achtung, die Sparks dort sind richtig stark!'] },
  { x: 9, y: MEER + 17, text: ['Muschelinsel. Hier findet man die schönsten Muscheln.'] },
  { x: 17, y: MEER + 39, text: ['Süden: Dorf Lichtenau', 'Norden: Muschelinsel und Sonnenbucht'] },
];
const STARTER = [
  { id: 'tidrake', name: 'Tidrake', el: 'wasser', typ: 'Wasser', x: 11, y: 25, info: 'Ein fröhlicher kleiner Drache. Seine Flügel sind zwei Wellen, die nie ganz trocken werden.', werte: { Kraft: 3, Angriff: 3, Tempo: 4 },
    text: ['Tidrake spritzt dich mit seinen Wellenflügeln nass!'], partner: ['Tidrake planscht mit den Flügeln. Jetzt hast du nasse Füße.', 'Tidrake schaut neugierig zum Wasser.', 'Tidrake reibt den Kopf an deinem Bein.'] },
  { id: 'lunignis', name: 'Lunignis', el: 'feuer', typ: 'Feuer', x: 13, y: 27, info: 'Ein stolzer kleiner Drache mit einem Horn wie ein Mond. In Vollmondnächten glüht es.', werte: { Kraft: 2, Angriff: 5, Tempo: 3 },
    text: ['Lunignis schaut dich lange an. Dann nickt er.'], partner: ['Lunignis pustet einen kleinen Rauchring.', 'Lunignis wärmt dir die Hände.', 'Lunignis schaut zum Himmel. Sucht er den Mond?'] },
  { id: 'chompetal', name: 'Chompetal', el: 'pflanze', typ: 'Pflanze', x: 11, y: 29, info: 'Ein sanfter kleiner Dino. Nur seine Schnappblüte am Schwanz hat immer Hunger.', werte: { Kraft: 5, Angriff: 3, Tempo: 2 },
    text: ['Chompetal gähnt. Seine Schnappblüte schnappt nach einer Mücke.'], partner: ['Chompetal streckt sich gemütlich in der Sonne.', 'Die Schnappblüte zupft an deinem Rucksack. Riecht es da nach Kuchen?', 'Chompetal schnuppert an einer Blume.'] },
];
// Super legendäre Sparks: Es gibt jeden nur einmal. Sie leben nicht im Gras, sondern warten an ihrem Platz, bis man sie gefangen hat.
const LEGENDEN = [
  { id: 'noxtempest', name: 'Noxtempest', el: 'blitz', el2: 'wind', typ: 'Blitz und Wind', x: 43, y: TEMPEL + 11, lvl: 40, info: 'Der schwarze Drache der Mitternacht. Wenn er die Flügel öffnet, zieht ein Gewitter auf.', werte: { Kraft: 10, Angriff: 8, Tempo: 6 },
    text: ['Ein riesiger schwarzer Drache sitzt mitten im Saal. Die Luft knistert.', 'Seine Augen leuchten. Er hat dich längst bemerkt.', 'Das ist Noxtempest! Es gibt ihn nur ein einziges Mal. Willst du gegen ihn kämpfen?'],
    partner: ['Noxtempest schaut in den Himmel. In der Ferne donnert es.', 'Zwischen seinen Hörnern knistert ein kleiner Blitz.', 'Noxtempest legt einen Flügel über dich. Ganz schön warm darunter!'] },
];
const legendenWeg = new Set(); // schon gefangen, setzt welt.js
const wartende = () => LEGENDEN.filter(l => !legendenWeg.has(l.id));
// Sie sind groß und brauchen Platz: drei Felder breit, zwei tief
const legendeBei = (x, y) => wartende().find(l => Math.abs(x - l.x) <= 1 && (y === l.y || y === l.y + 1));
const ORTE = [
  // heil: Heilhaus, in dem man nach einer Niederlage aufwacht. Wo keins steht, gilt das letzte.
  { bis: 7, name: 'Vor dem Waldtor', route: 1 }, { bis: 11, name: 'Silberbach', route: 1 }, { bis: 22, name: 'Raschelwiese', route: 1 }, { bis: NORD - 1, name: 'Dorf Lichtenau', heil: 'heilhaus' },
  { bis: NORD + 9, name: 'Kristallhöhle', heil: 'berghaus' }, { bis: NORD + 22, name: 'Spiegelsee', route: 4, heil: 'berghaus' }, { bis: WEITE - 1, name: 'Frostgipfel', route: 4, heil: 'berghaus' },
  { bis: WEITE + 23, name: 'Goldhain', heil: 'stadthaus' }, { bis: SEE - 1, name: 'Flüsterwald', route: 2 },
  { bis: SEE + 21, name: 'Perlhafen', heil: 'hafenhaus' }, { bis: BLUETE - 1, name: 'Uferweg', route: 3 },
  { bis: BLUETE + 23, name: 'Blütental', heil: 'bluetenhaus' }, { bis: HAIN - 1, name: 'Honigwiese', route: 5 },
  { bis: HAIN + 24, name: 'Hainweg', route: 6 }, { bis: HAIN + 33, name: 'Blumenhain' }, { bis: QUELL - 1, name: 'Hainweg', route: 6 },
  { bis: QUELL + 25, name: 'Eispfad', route: 7 }, { bis: GLUT - 1, name: 'Winterquell', heil: 'quellhaus' },
  { bis: GLUT + 23, name: 'Glutstein', heil: 'gluthaus' }, { bis: MINE - 1, name: 'Ascheweg', route: 8 },
  { bis: MINE + 10, name: 'Minenpfad', route: 9 }, { bis: MINE + 19, name: 'Alte Mine' }, { bis: BUCHT - 1, name: 'Minenpfad', route: 9 },
  { bis: MEER - 1, name: 'Sonnenbucht', heil: 'buchthaus' },
  { bis: MEER + 15, name: 'Meeressteg', route: 10 }, { bis: MEER + 25, name: 'Muschelinsel' }, { bis: KRISTALL - 1, name: 'Meeressteg', route: 10 }, { bis: STOLLEN - 1, name: 'Kristallhöhle' }, { bis: WUESTE - 1, name: 'Alte Mine' }, { bis: WUESTE + 21, name: 'Dünenweg', route: 11, heil: 'wuestenhaus' }, { bis: WUESTE + 43, name: 'Sandrose', heil: 'wuestenhaus' }, { bis: TEMPEL - 1, name: 'Dünenweg', route: 11, heil: 'wuestenhaus' }, { bis: 999, name: 'Sonnentempel', heil: 'wuestenhaus' },
];

// Felder: . Wiese, # Weg, ~ Wasser, B Brücke, w hohes Gras, * Blumen, T Baum, S Stein, Z Zaun, H Haus, G Tor, A Ausgang zurück zum Tor, K Kante (nur nach unten springen), D Ding aus DINGE, b Blumenbeet, N O W Weg nach Norden, Osten, Westen ins nächste Gebiet, X Weg am Rand, nicht begehbar, k hohes Korn, P Q Pilzkreise, h Hecke, y Hecke mit Geheimtür, i Eis zum Rutschen, M Fels in den Höhlen
const FELSEN = { gruen: [['v', 1, 0, 7], ['v', 1, 12, 22], ['h', 3, 27, 1], ['h', 3, 12, 22], ['h', 17, 27, 22]], weite: [['v', 1, 0, 33], ['v', 1, 37, 38], ['v', 1, 43, 48], ['h', 3, 13, 1], ['h', 16, 69, 1], ['h', 3, 12, 24], ['h', 17, 44, 24], ['h', 49, 69, 24]], see: [['v', 1, 0, 11], ['v', 1, 20, 46], ['h', 3, 13, 1], ['h', 16, 27, 1], ['h', 3, 12, 22], ['h', 17, 27, 22]], schnee: [['h', 2, 27, 1]], bluete: [['v', 1, 0, 49], ['h', 3, 27, 1], ['h', 3, 12, 24], ['h', 17, 27, 24]],
  hain: [['v', 1, 0, 43], ['h', 3, 13, 1], ['h', 16, 27, 1]], quell: [['h', 2, 13, 1], ['h', 16, 27, 1]], glut: [['v', 1, 0, 49], ['h', 3, 27, 1], ['h', 3, 12, 24], ['h', 17, 27, 24]], mine: [['v', 1, 0, 41], ['h', 3, 13, 1], ['h', 16, 27, 1]], bucht: [['h', 3, 13, 1], ['h', 16, 27, 1]] };
function baueGruen() {
  const KH = GEBIETE[0].bis, k = Array.from({ length: KH }, () => Array(KW).fill('.'));
  const feld = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; };
  const zufall = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
  feld(0, 9, KW, 2, '~'); feld(0, 8, 6, 1, '~'); feld(22, 11, KW - 22, 1, '~');
  feld(5, 36, 6, 3, '~'); feld(6, 35, 4, 1, '~');
  feld(5, 16, 7, 5, 'w'); feld(4, 17, 1, 3, 'w'); feld(18, 13, 7, 5, 'w'); feld(19, 18, 5, 2, 'w'); feld(4, 4, 6, 3, 'w'); feld(24, 5, 3, 3, 'w');
  feld(14, 14, 2, 25, '#'); feld(12, 13, 4, 2, '#'); feld(12, 6, 2, 8, '#'); feld(12, 6, 10, 2, '#'); feld(20, 2, 2, 6, '#');
  feld(7, 31, 17, 2, '#'); feld(7, 30, 1, 1, '#'); feld(23, 30, 1, 1, '#'); feld(14, 38, 8, 1, '#');
  feld(12, 9, 2, 2, 'B');
  for (let x = 0; x < KW; x++) for (const y of [0, 1, KH - 2, KH - 1]) if (k[y][x] !== '~') k[y][x] = 'T';
  for (let y = 0; y < KH; y++) for (const x of [0, 1, KW - 2, KW - 1]) if (k[y][x] !== '~') k[y][x] = 'T';
  for (let y = 2; y < KH - 2; y++) { if (k[y][2] === '.' && zufall(2, y) > .35) k[y][2] = 'T'; if (k[y][KW - 3] === '.' && zufall(9, y) > .35) k[y][KW - 3] = 'T'; }
  feld(20, 1, 2, 1, 'G'); feld(14, 39, 2, 3, '#'); feld(14, KH - 2, 2, 2, 'A'); // Süden: Route 10
  for (let x = 2; x < KW - 2; x++) if (x < 13 || x > 16) k[22][x] = 'T';
  for (const x of [12, 13, 16, 17]) k[23][x] = 'Z';
  for (const [x, y] of [[16, 11], [17, 12], [9, 13], [6, 14], [26, 14], [26, 20], [16, 18], [13, 20], [15, 4], [16, 3], [10, 3], [23, 3], [4, 32], [26, 32], [25, 38], [4, 40], [17, 40], [12, 40], [26, 35]]) k[y][x] = 'T';
  for (const [x, y] of [[17, 8], [4, 12], [24, 21], [12, 18], [25, 40], [11, 4]]) k[y][x] = 'S';
  for (let y = 2; y < KH - 2; y++) for (let x = 2; x < KW - 2; x++) if (k[y][x] === '.' && zufall(x + 40, y) > (y > 23 ? .8 : .9)) k[y][x] = '*';
  return k;
}
// Im Schnee: ~ ist der zugefrorene See
function baueSchnee() {
  const KH = GEBIETE[1].bis - NORD, k = Array.from({ length: KH }, () => Array(KW).fill('.'));
  const feld = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; };
  const zufall = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
  feld(5, 14, 6, 6, '~'); feld(4, 15, 8, 4, '~');
  feld(4, 5, 9, 4, 'w'); feld(5, 9, 6, 1, 'w'); feld(18, 14, 8, 5, 'w'); feld(19, 19, 5, 2, 'w'); feld(5, 32, 6, 2, 'w'); feld(20, 32, 6, 2, 'w');
  feld(14, 11, 2, 25, '#'); feld(14, 11, 9, 2, '#'); feld(21, 7, 2, 5, '#'); feld(7, 29, 17, 2, '#');
  for (let x = 0; x < KW; x++) for (const y of [0, 1, KH - 2, KH - 1]) k[y][x] = 'T';
  for (let y = 0; y < KH; y++) for (const x of [0, 1, KW - 2, KW - 1]) k[y][x] = 'T';
  for (let y = 2; y < KH - 2; y++) { if (k[y][2] === '.' && zufall(5, y) > .3) k[y][2] = 'T'; if (k[y][KW - 3] === '.' && zufall(8, y) > .3) k[y][KW - 3] = 'T'; }
  feld(14, KH - 2, 2, 2, 'A'); feld(2, 11, 12, 2, '#'); feld(0, 11, 2, 2, 'W'); feld(16, 21, 12, 2, '#'); feld(28, 21, 1, 2, 'O'); feld(29, 21, 1, 2, 'X'); // Westen: Route 7, Osten: Route 8
  for (const x of [10, 11, 12, 13, 16, 17, 18, 19]) k[23][x] = 'Z';
  for (const [x, y] of [[4, 23], [6, 23], [8, 22], [21, 23], [25, 23], [12, 20], [17, 17], [9, 13], [17, 9], [16, 5], [14, 3], [10, 3], [6, 3], [18, 7], [26, 8], [26, 11], [25, 5], [12, 34], [19, 34], [4, 30], [25, 30], [26, 27]]) k[y][x] = 'T';
  for (const [x, y] of [[13, 9], [17, 13], [12, 14], [24, 10], [18, 4], [25, 3], [5, 21], [11, 34], [18, 31], [4, 27], [24, 31]]) k[y][x] = 'S';
  for (let y = 2; y < KH - 2; y++) for (let x = 2; x < KW - 2; x++) if (k[y][x] === '.' && zufall(x + 40, y) > .9) k[y][x] = '*';
  return k;
}
// Oben die Stadt Goldhain, unten der Flüsterwald
function baueWeite() {
  const KH = GEBIETE[2].bis - WEITE, k = Array.from({ length: KH }, () => Array(KW).fill('.'));
  const feld = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; };
  const zufall = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
  feld(0, 35, KW, 2, '~'); feld(20, 34, 10, 1, '~'); feld(12, 37, 8, 1, '~');
  // Wege: Stadt
  feld(14, 2, 2, 28, '#'); feld(6, 12, 17, 2, '#'); feld(11, 10, 8, 6, '#'); feld(7, 10, 1, 2, '#'); feld(21, 10, 1, 2, '#'); feld(6, 21, 17, 2, '#');
  // Weg durch die Wildnis
  feld(6, 28, 10, 2, '#'); feld(6, 28, 2, 14, '#'); feld(6, 40, 17, 2, '#'); feld(21, 40, 2, 7, '#'); feld(14, 45, 9, 2, '#'); feld(14, 45, 2, 5, '#');
  feld(6, 35, 2, 2, 'B'); feld(2, 42, 19, 1, 'K');
  // Hohes Gras, an zwei Stellen wächst es über den Weg
  feld(10, 31, 8, 3, 'w'); feld(20, 26, 7, 6, 'w'); feld(9, 28, 4, 2, 'w'); feld(11, 38, 8, 4, 'w'); feld(4, 43, 8, 5, 'w'); feld(24, 39, 3, 8, 'w'); feld(3, 31, 2, 3, 'w');
  for (let x = 0; x < KW; x++) for (const y of [0, 1, KH - 2, KH - 1]) k[y][x] = 'T';
  for (let y = 0; y < KH; y++) for (const x of [0, 1, KW - 2, KW - 1]) if (k[y][x] !== '~') k[y][x] = 'T';
  for (let y = 2; y < KH - 2; y++) { if (k[y][2] === '.' && zufall(3, y) > .4) k[y][2] = 'T'; if (k[y][KW - 3] === '.' && zufall(7, y) > .4) k[y][KW - 3] = 'T'; }
  feld(14, 1, 2, 1, 'G'); feld(14, KH - 2, 2, 2, 'A');
  for (let x = 2; x < KW - 2; x++) if (x < 13 || x > 16) k[24][x] = 'T';
  for (const x of [12, 13, 16, 17]) k[25][x] = 'Z';
  for (const [x, y] of [[4, 4], [11, 4], [18, 3], [25, 4], [26, 9], [4, 11], [26, 15], [3, 21]]) k[y][x] = 'T';
  for (const [x, y] of [[25, 11], [25, 22]]) k[y][x] = 'S';
  feld(0, 40, 6, 2, '#'); feld(0, 40, 2, 2, 'W'); // Kreuzung: nach Westen zweigt Route 5 ab
  return ostWeite(bepflanze(k, 26));
}
// Ab Zeile wild stehen viele Bäume, aber keiner verdeckt Weg, Gras oder Kante. In der Stadt darüber wachsen mehr Blumen.
function bepflanze(k, wild, ende = k.length - 2) {
  const KH = k.length, zufall = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
  for (let y = wild; y < ende; y++) for (let x = 3; x < KW - 3; x++) if (k[y][x] === '.' && k[y - 1][x] !== 'K' && ![0, 1, 2].some(j => [-1, 0, 1].some(i => '#w~BZKbWNO'.includes(k[y - j][x + i])))) { const z = zufall(x + 11, y); if (z > .55) k[y][x] = 'T'; else if (z > .45) k[y][x] = 'S'; }
  for (let y = 2; y < KH - 2; y++) for (let x = 2; x < KW - 2; x++) if (k[y][x] === '.' && zufall(x + 40, y) > (y < wild - 3 ? .78 : .9)) k[y][x] = '*';
  return k;
}
// Der Osten von Goldhain und Flüsterwald ab Spalte 28: Kornlabyrinth, Ostmarkt, Mondsee, Tiefer Wald. Die Ruine erreicht man nur durch den Pilzkreis (P und Q).
function ostWeite(k) {
  const B = GEBIETE[2].breit, KH = k.length, zufall = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
  for (let y = 0; y < KH; y++) for (let x = 28; x < B; x++) k[y][x] = y > 1 && y < 24 && x < B - 2 ? '.' : 'T';
  const feld = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; }, setz = (c, l) => { for (const [x, y] of l) k[y][x] = c; };
  // Runde Flächen mit unregelmäßigem Rand. nur: übermalt nur diese Felder
  const oval = (mx, my, a, b, c, nur) => { for (let y = Math.floor(my - b); y <= my + b; y++) for (let x = Math.floor(mx - a); x <= mx + a; x++) if (((x + .5 - mx) / a) ** 2 + ((y + .5 - my) / b) ** 2 < 1 + (zufall(x, y) - .5) * .3 && (!nur || nur.includes(k[y][x]))) k[y][x] = c; };
  for (let y = 2; y < 24; y++) for (const x of [26, 27]) if (k[y][x] === 'T') k[y][x] = '.';
  k[11][25] = '.';
  // Stadt: zwei Straßen, Markt und Obstgarten
  feld(22, 12, 45, 2, '#'); feld(22, 21, 45, 2, '#'); feld(46, 13, 2, 18, '#'); feld(41, 13, 12, 5, '#');
  for (const y of [4, 7, 10]) for (const x of [61, 64, 67]) k[y][x] = 'T';
  setz('T', [[30, 4], [28, 7], [30, 10], [29, 16], [31, 19], [39, 19], [59, 18], [68, 15], [68, 19], [27, 24]]); setz('S', [[28, 3], [50, 19], [59, 9]]);
  // Kornlabyrinth: k ist Korn, so hoch, dass man nicht hindurchkommt
  feld(33, 3, 25, 9, 'k'); { let n = 7; const z = () => (n = n * 16807 % 2147483647) / 2147483647, da = new Set(['5,3']), stapel = [[5, 3]]; k[10][44] = k[11][44] = k[11][45] = '.';
    while (stapel.length) { const [i, j] = stapel.at(-1), w = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => i + a >= 0 && i + a < 12 && j + b >= 0 && j + b < 4 && !da.has(`${i + a},${j + b}`)); if (!w.length) { stapel.pop(); continue; } const [a, b] = w[z() * w.length | 0]; k[4 + 2 * j + b][34 + 2 * i + a] = '.'; k[4 + 2 * (j + b)][34 + 2 * (i + a)] = '.'; da.add(`${i + a},${j + b}`); stapel.push([i + a, j + b]); } }
  // Wald: dicht, mit Lichtungen und Wegen dazwischen
  oval(46.5, 28.5, 8, 3.2, '.'); feld(46, 24, 2, 8, '#'); setz('Z', [[44, 25], [45, 25], [48, 25], [49, 25]]); feld(27, 29, 19, 2, '#'); oval(33, 28.5, 4, 1.8, '.', 'T');
  oval(47, 37, 12.5, 5.6, '~'); feld(28, 35, 8, 2, '~'); oval(47, 37, 4.6, 2.9, '.'); feld(46, 31, 2, 4, 'B'); feld(46, 39, 2, 4, 'B'); oval(41, 31.6, 2.6, 1.4, '.', 'T~');
  oval(47, 46.2, 9, 3.2, '.', 'T'); feld(23, 45, 37, 2, '#'); feld(46, 43, 2, 3, '#'); feld(38, 45, 2, 2, '#');
  oval(33.8, 40.4, 3.6, 2.4, '.', 'T'); setz('.', [[33, 42], [33, 43], [33, 44]]); // versteckte Lichtung
  oval(63, 45, 6.6, 3.6, '.', 'T'); feld(64, 40, 2, 5, '.'); oval(65, 38.6, 3.4, 2.2, '.', 'T'); // Tiefer Wald
  oval(63.8, 30.4, 6, 4.3, '.'); feld(61, 29, 6, 3, '#'); // Ruine
  for (const [x, y, a, b] of [[41.5, 27.6, 3, 1.7], [52, 29, 3, 2], [32, 27.8, 3, 1.4], [41, 47.4, 3.4, 1.6], [53, 47.6, 3, 1.6], [60.5, 43.6, 2.8, 1.7], [66.5, 47, 2.8, 1.6], [61, 47.6, 2.4, 1.4], [60, 30.4, 1.8, 1.6], [67.6, 30, 1.6, 2]]) oval(x, y, a, b, 'w', '.');
  setz('.', [[63, 33], [64, 33], [62, 33], [62, 34], [63, 34], [64, 34], [63, 32], [64, 37], [65, 37], [63, 37], [65, 38], [63, 38], [64, 39], [63, 39], [65, 39]]); k[38][64] = 'P'; k[30][64] = 'Q';
  for (let y = 0; y < KH; y++) for (const x of [B - 2, B - 1]) k[y][x] = 'T';
  for (let y = 2; y < KH - 2; y++) for (let x = 28; x < B - 2; x++) if (k[y][x] === '.' && !(y > 2 && y < 12 && x > 32 && x < 58)) { const z = zufall(x + 40, y); if (z > (y < 24 ? .82 : .86)) k[y][x] = '*'; }
  return k;
}
// Besondere Ecken in einem Gebiet, mit eigenem Namen. plus: so viel stärker sind die wilden Sparks dort
const ECKEN = [
  { x: 58, y: WEITE + 25, w: 14, h: 11, name: 'Vergessene Ruine', plus: 4 }, { x: 56, y: WEITE + 36, w: 16, h: 16, name: 'Tiefer Wald', plus: 2 }, { x: 34, y: WEITE + 31, w: 22, h: 12, name: 'Mondsee' },
  { x: 33, y: WEITE + 2, w: 25, h: 10, name: 'Kornlabyrinth' }, { x: 30, y: WEITE + 12, w: 42, h: 12, name: 'Goldhain Ost' },
];
const eckeVon = (x, y) => ECKEN.find(e => x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h);
// Oben die Hafenstadt Perlhafen, unten der Uferweg am großen See
function baueSee() {
  const KH = GEBIETE[3].bis - SEE, k = Array.from({ length: KH }, () => Array(KW).fill('.'));
  const feld = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; };
  feld(0, 12, 11, 7, '~'); feld(0, 19, 9, 1, '~'); feld(5, 12, 2, 5, 'B');
  feld(18, 27, 12, 13, '~'); feld(17, 29, 1, 9, '~'); feld(20, 26, 10, 1, '~'); feld(20, 40, 10, 1, '~');
  feld(14, 2, 2, 28, '#'); feld(5, 10, 19, 2, '#'); feld(7, 8, 1, 2, '#'); feld(22, 8, 1, 2, '#'); feld(12, 18, 12, 2, '#');
  feld(8, 28, 8, 2, '#'); feld(8, 28, 2, 10, '#'); feld(8, 38, 8, 2, '#'); feld(14, 38, 2, 10, '#');
  feld(10, 34, 7, 1, 'K');
  feld(10, 31, 7, 3, 'w'); feld(11, 35, 5, 2, 'w'); feld(10, 38, 4, 2, 'w'); feld(3, 25, 9, 2, 'w'); feld(3, 41, 9, 5, 'w'); feld(18, 42, 8, 4, 'w'); feld(3, 34, 3, 5, 'w');
  for (let x = 0; x < KW; x++) for (const y of [0, 1, KH - 2, KH - 1]) k[y][x] = 'T';
  for (let y = 0; y < KH; y++) for (const x of [0, 1, KW - 2, KW - 1]) if (k[y][x] !== '~') k[y][x] = 'T';
  feld(14, 1, 2, 1, 'G'); feld(14, KH - 2, 2, 2, 'A');
  for (let x = 2; x < KW - 2; x++) if (x < 13 || x > 16) k[22][x] = 'T';
  for (const x of [12, 13, 16, 17]) k[23][x] = 'Z';
  for (const [x, y] of [[3, 4], [11, 4], [26, 5], [26, 11], [26, 18], [3, 8]]) k[y][x] = 'T';
  for (const [x, y] of [[12, 7], [17, 7], [25, 13]]) k[y][x] = 'S';
  return bepflanze(k, 24);
}
// Oben Blütental mit seinen Beeten, unten die Honigwiese
function baueBluete() {
  const KH = GEBIETE[4].bis - BLUETE, k = Array.from({ length: KH }, () => Array(KW).fill('.'));
  const feld = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; };
  // Stadt: Wege, Platz und Beete
  feld(14, 9, 2, 22, '#'); feld(6, 9, 22, 2, '#'); feld(6, 19, 17, 2, '#'); feld(12, 12, 6, 4, '#');
  feld(11, 3, 7, 4, 'b'); feld(4, 11, 7, 3, 'b'); feld(19, 11, 7, 1, 'b'); feld(4, 21, 7, 2, 'b'); feld(19, 21, 7, 2, 'b');
  // Honigwiese: Der Weg windet sich den Hang hinauf
  feld(14, 29, 10, 2, '#'); feld(22, 29, 2, 9, '#'); feld(6, 36, 18, 2, '#'); feld(6, 36, 2, 10, '#'); feld(6, 44, 10, 2, '#'); feld(14, 44, 2, 8, '#');
  feld(2, 35, 20, 1, 'K');
  feld(9, 31, 9, 3, 'w'); feld(3, 28, 5, 4, 'w'); feld(18, 26, 8, 2, 'w'); feld(9, 39, 9, 4, 'w'); feld(20, 39, 7, 4, 'w'); feld(4, 47, 8, 2, 'w'); feld(25, 31, 2, 5, 'w');
  feld(19, 46, 7, 3, '~'); feld(20, 45, 5, 1, '~');
  feld(8, 26, 4, 2, 'b'); feld(3, 38, 2, 5, 'b');
  for (let x = 0; x < KW; x++) for (const y of [0, 1, KH - 2, KH - 1]) k[y][x] = 'T';
  for (let y = 0; y < KH; y++) for (const x of [0, 1, KW - 2, KW - 1]) k[y][x] = 'T';
  feld(14, KH - 2, 2, 2, 'A');
  for (let x = 2; x < KW - 2; x++) if (x < 13 || x > 16) k[24][x] = 'T';
  for (const x of [12, 13, 16, 17]) k[25][x] = 'Z';
  feld(28, 9, 1, 2, 'O'); feld(29, 9, 1, 2, 'X'); // Osten: Route 6
  for (const [x, y] of [[26, 4], [26, 13], [26, 17], [3, 15], [11, 14], [18, 14]]) k[y][x] = 'T';
  return bepflanze(k, 26);
}
// Ein leeres Gebiet mit Rand aus Bäumen und Helfern zum Füllen
function leer(n) {
  const KH = GEBIETE[n].bis - GEBIETE[n].von, k = Array.from({ length: KH }, (_, y) => Array.from({ length: KW }, (_, x) => x < 2 || y < 2 || x > KW - 3 || y > KH - 3 ? 'T' : '.'));
  return { k, KH, feld: (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; }, setz: (c, l) => { for (const [x, y] of l) k[y][x] = c; } };
}
// Route 6: unten Wildnis, in der Mitte der Blumenhain, oben das Tor nach Winterquell
function baueHain() {
  const { k, KH, feld, setz } = leer(5);
  feld(14, 33, 2, KH - 35, '#'); feld(14, KH - 2, 2, 2, 'A'); feld(14, 1, 2, 1, 'G');
  feld(6, 25, 18, 2, '#'); feld(6, 32, 18, 2, '#'); feld(6, 25, 2, 9, '#'); feld(22, 25, 2, 9, '#'); feld(14, 25, 2, 9, '#'); feld(12, 28, 6, 3, '#');
  feld(9, 28, 3, 3, 'b'); feld(18, 28, 3, 3, 'b'); feld(3, 26, 2, 8, 'b'); feld(25, 26, 2, 8, 'b');
  feld(22, 16, 2, 10, '#'); feld(6, 16, 18, 2, '#'); feld(6, 8, 2, 10, '#'); feld(6, 8, 10, 2, '#'); feld(14, 2, 2, 8, '#');
  feld(3, 24, 19, 1, 'K'); feld(9, 19, 11, 4, 'w'); feld(3, 19, 4, 4, 'w'); feld(10, 11, 14, 4, 'w'); feld(18, 4, 8, 5, 'w'); feld(3, 36, 9, 5, 'w'); feld(18, 36, 8, 4, 'w'); feld(3, 11, 2, 5, 'w'); feld(3, 3, 8, 3, 'w');
  setz('T', [[26, 24], [25, 11]]);
  return bepflanze(k, 2);
}
// Unten Winterquell, oben Route 7 zur Kristallhöhle. ~ ist Eis
function baueQuell() {
  const { k, KH, feld, setz } = leer(6);
  feld(14, 24, 2, KH - 26, '#'); feld(14, KH - 2, 2, 2, 'A'); feld(14, 1, 2, 1, 'G');
  feld(6, 33, 18, 2, '#'); feld(6, 44, 18, 2, '#'); feld(12, 36, 6, 4, '#'); feld(4, 36, 6, 2, '~');
  feld(14, 2, 2, 6, '#'); feld(14, 6, 10, 2, '#'); feld(22, 6, 2, 8, '#'); feld(6, 12, 18, 2, '#'); feld(6, 12, 2, 8, '#'); feld(6, 18, 10, 2, '#'); feld(14, 18, 2, 8, '#');
  feld(8, 17, 20, 1, 'K'); feld(9, 14, 13, 2, 'w'); feld(3, 4, 9, 6, 'w'); feld(18, 19, 8, 5, 'w'); feld(25, 5, 2, 7, 'w'); feld(3, 14, 2, 6, 'w'); feld(4, 21, 8, 3, 'w');
  for (let x = 2; x < KW - 2; x++) if (x < 13 || x > 16) k[25][x] = 'T';
  setz('Z', [[12, 26], [13, 26], [16, 26], [17, 26]]); setz('T', [[3, 28], [26, 28], [3, 42], [26, 37], [11, 47], [19, 48], [5, 48], [24, 47]]); setz('S', [[25, 35], [11, 41], [8, 47]]);
  return bepflanze(k, 2, 24);
}
// Oben Glutstein, unten Route 8. ~ ist hier Lava
function baueGlut() {
  const { k, KH, feld, setz } = leer(7);
  feld(14, 9, 2, 22, '#'); feld(6, 9, 22, 2, '#'); feld(28, 9, 1, 2, 'O'); feld(29, 9, 1, 2, 'X'); feld(6, 19, 17, 2, '#'); feld(12, 12, 6, 5, '#'); feld(14, 13, 2, 2, '~'); feld(12, 3, 5, 4, '~');
  feld(6, 29, 10, 2, '#'); feld(6, 29, 2, 9, '#'); feld(6, 36, 18, 2, '#'); feld(22, 36, 2, 10, '#'); feld(14, 44, 10, 2, '#'); feld(14, 44, 2, 6, '#'); feld(14, KH - 2, 2, 2, 'A');
  feld(8, 35, 20, 1, 'K'); feld(10, 32, 10, 2, 'w'); feld(22, 28, 5, 5, 'w'); feld(4, 26, 7, 2, 'w'); feld(10, 39, 10, 4, 'w'); feld(3, 39, 5, 5, 'w'); feld(18, 47, 8, 2, 'w'); feld(4, 46, 7, 3, '~'); feld(3, 31, 2, 4, 'w');
  for (let x = 2; x < KW - 2; x++) if (x < 13 || x > 16) k[24][x] = 'T';
  setz('Z', [[12, 25], [13, 25], [16, 25], [17, 25]]); setz('T', [[26, 5], [26, 14], [3, 14], [26, 21]]); setz('S', [[25, 17], [4, 22], [11, 13], [18, 13], [24, 22]]);
  return bepflanze(k, 26);
}
// Route 9: oben kommt man aus Glutstein, unten geht es zum Meer, dazwischen liegt die Alte Mine
function baueMine() {
  const { k, KH, feld, setz } = leer(8);
  feld(14, 1, 2, 1, 'N'); feld(14, 0, 2, 1, 'X'); feld(14, 2, 2, 8, '#'); feld(6, 8, 10, 2, '#'); feld(6, 8, 2, 10, '#'); feld(6, 16, 18, 2, '#'); feld(22, 16, 2, 12, '#'); feld(8, 26, 16, 2, '#'); feld(8, 26, 2, 10, '#'); feld(8, 34, 8, 2, '#'); feld(14, 34, 2, KH - 36, '#'); feld(14, KH - 2, 2, 2, 'A');
  feld(3, 25, 19, 1, 'K'); feld(18, 3, 8, 5, 'w'); feld(3, 3, 8, 4, 'w'); feld(9, 11, 6, 4, 'w'); feld(10, 19, 11, 4, 'w'); feld(3, 20, 5, 4, 'w'); feld(12, 29, 13, 4, 'w'); feld(3, 28, 4, 7, 'w'); feld(18, 36, 8, 4, 'w'); feld(3, 38, 9, 3, 'w'); feld(25, 20, 2, 5, '~');
  return bepflanze(k, 2);
}
// Sonnenbucht: oben die Stadt, unten Strand, Meer und Steg
function baueBucht() {
  const { k, KH, feld, setz } = leer(9);
  feld(14, 1, 2, 1, 'N'); feld(14, 0, 2, 1, 'X'); feld(14, 2, 2, 25, '#'); feld(6, 9, 18, 2, '#'); feld(6, 19, 18, 2, '#'); feld(4, 12, 7, 1, 'b'); feld(19, 12, 7, 1, 'b');
  feld(2, 24, 26, 4, '#'); feld(0, 28, KW, KH - 28, '~'); feld(0, 27, 4, 1, '~'); feld(25, 27, 5, 1, '~'); feld(5, 28, 5, 1, '#'); feld(20, 28, 3, 1, '#');
  feld(14, 28, 2, 9, 'B'); feld(12, 37, 6, 1, '#'); feld(14, KH - 2, 2, 2, 'A');
  setz('T', [[3, 4], [11, 4], [26, 4], [26, 14], [3, 14], [3, 21], [26, 21], [22, 23], [10, 22]]); setz('S', [[25, 25], [4, 25], [24, 3]]);
  return bepflanze(k, KH);
}
// Route 10: Stege und Sandbänke im Meer, in der Mitte die Muschelinsel, unten geht es nach Lichtenau
function baueMeer() {
  const { k, KH, feld, setz } = leer(10);
  feld(0, 0, KW, KH, '~');
  feld(11, 2, 8, 2, '#'); feld(14, 1, 2, 1, 'N'); feld(14, 0, 2, 1, 'X'); feld(14, 4, 2, 4, 'B'); feld(5, 8, 14, 4, '#'); feld(9, 8, 4, 3, 'w'); feld(7, 12, 2, 4, 'B');
  feld(4, 16, 22, 10, '.'); feld(4, 16, 2, 1, '~'); feld(24, 16, 2, 1, '~'); feld(4, 25, 1, 1, '~'); feld(25, 25, 1, 1, '~'); feld(5, 17, 20, 8, '.');
  feld(7, 16, 2, 6, '#'); feld(7, 20, 16, 2, '#'); feld(21, 20, 2, 6, '#'); feld(11, 17, 11, 2, 'w'); feld(6, 23, 13, 2, 'w');
  feld(21, 26, 2, 3, 'B'); feld(12, 29, 14, 5, '#'); feld(18, 30, 6, 2, 'w'); feld(14, 34, 2, 3, 'B'); feld(10, 37, 10, 5, '#'); feld(14, KH - 2, 2, 2, 'A');
  setz('T', [[5, 18], [5, 21], [24, 18], [24, 22], [13, 20 - 1], [18, 22]]); setz('S', [[6, 9], [24, 32], [11, 38], [18, 41], [12, 2], [13, 31]]);
  return bepflanze(k, KH);
}
for (const g of GEBIETE) {
  const o = OSTEN[g.id] || HOEHLEN[g.id], hin = l => (l || []).map(d => ({ ...d, y: d.y + g.von })); if (!o) continue;
  HAEUSER.push(...hin(o.haeuser)); LEUTE.push(...hin(o.leute)); SCHILDER.push(...hin(o.schilder)); ECKEN.push(...hin(o.ecken));
  DINGE.push(...hin(o.dinge), ...licht(g.von, o.laternen || []), ...(o.schilf || []).map(([x, y]) => ({ teil: 'schilf', x, y: g.von + y, w: 1, h: 1, b: 1.25, text: ['Im Schilf quakt etwas. Oder war das ein Spark?'] })), ...(o.kisten || []).map(([fund, x, y, ep]) => ({ teil: 'faesser', fund, ep, x, y: g.von + y, w: 1, h: 1, b: 1.9 })));
  for (const [art, a, b, c] of o.felsen || []) { const f = (FELSEN[g.id] ||= []).find(f => f[0] === 'h' && f[2] === 27 && f[3] === c); if (f && a === 28) f[2] = b; else FELSEN[g.id].push([art, a, b, c]); }
}
const KARTE = [...baueGruen(), ...baueSchnee(), ...baueWeite(), ...baueSee(), ...baueBluete(), ...baueHain(), ...baueQuell(), ...baueGlut(), ...baueMine(), ...baueBucht(), ...baueMeer(), ...Object.values(HOEHLEN).flatMap(h => { const k = Array.from({ length: h.hoch }, () => Array(h.breit).fill(h.voll || 'M')); h.bau(werkzeug(k, h.breit, 'M')); return k; })];
for (const g of GEBIETE) if (OSTEN[g.id]) baueOsten(g, OSTEN[g.id]);
// Setzt den Osten rechts an ein Gebiet an und nimmt an den offenen Stellen den alten Rand weg
function baueOsten(g, o) {
  const B = o.breit, k = KARTE.slice(g.von, g.bis), KH = k.length, naß = y => o.meer != null && y >= o.meer;
  k.forEach((r, y) => { for (let x = 28; x < B; x++) r[x] = naß(y) ? '~' : 'T'; });
  for (const [a, b] of o.offen) for (let y = a; y <= b; y++) for (const x of [26, 27]) if (k[y][x] === 'T') k[y][x] = '.';
  o.bau(werkzeug(k, B)); for (const [x, y, w, h] of o.planken || []) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (k[j][i] === '~') k[j][i] = 'B';
  for (let y = 0; y < KH; y++) for (let x = 28; x < B; x++) { if ((x > B - 3 || y < 2 || y > KH - 3) && k[y][x] !== '~') k[y][x] = 'T'; else if (k[y][x] === '.' && zufallFeld(x + 40, y) > .84) k[y][x] = '*'; }
  if (o.osttor) for (let y = o.osttor[0]; y < o.osttor[0] + o.osttor[1]; y++) { k[y][B - 2] = 'O'; k[y][B - 1] = 'X'; }
}
// Felsen: h = Kante von x bis x in Reihe y, v = Grat ab x von y bis y. Wege, Wasser und Tore bleiben frei.
for (const g of GEBIETE) for (const [art, a, b, c] of FELSEN[g.id] || []) { const F = (x, y) => { if ('T.*'.includes(KARTE[g.von + y][x])) KARTE[g.von + y][x] = 'F'; }; if (art === 'h') for (let x = a; x <= b; x++) { F(x, c); if (c === 1) F(x, 0); } else for (let y = b; y <= c; y++) { F(a, y); F(a + 1, y); } }
for (const h of HAEUSER) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) KARTE[y][x] = 'H';
for (const d of DINGE) for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) if (KARTE[y][x] !== '~') KARTE[y][x] = 'D';
const START = { x: 7, y: 31, dir: 'down' };
// Wohin Tor (G), Ausgang (A) und die Wege N, O, W eines Gebiets führen. erst: geht nur, wenn man dieses Gebiet schon von der anderen Seite kennt, zu: Text davor
const WEGE = {
  gruen: { A: { x: 14, y: MEER + 40, dir: 'up', erst: 'meer', zu: ['Hier beginnt Route 10, der Weg übers Meer. Die Wellen sind noch viel zu hoch!', 'Auf einem Zettel steht: „Der Steg ist nur von Sonnenbucht aus sicher. Fischer Fiete“'] }, G: { x: 14, y: WEITE + 47, dir: 'up' } },
  weite: { P: { x: 64, y: WEITE + 31, dir: 'down' }, Q: { x: 64, y: WEITE + 39, dir: 'down' }, W: { x: 14, y: BLUETE + 48, dir: 'up' }, A: { x: 20, y: 3, dir: 'down' }, G: { x: 14, y: SEE + 45, dir: 'up' } },
  see: { A: { x: 14, y: WEITE + 3, dir: 'down' }, G: { x: 14, y: NORD + 32, dir: 'up' } },
  kristall: { A: { x: 22, y: NORD + 7, dir: 'down' } }, stollen: { A: { x: 22, y: MINE + 16, dir: 'down' } },
  schnee: { H: { x: 14, y: KRISTALL + 34, dir: 'up' }, W: { x: 14, y: QUELL + 3, dir: 'down' }, O: { x: 14, y: GLUT + 48, dir: 'up' }, A: { x: 14, y: SEE + 3, dir: 'down' } },
  hain: { P: { x: 42, y: HAIN + 34, dir: 'down' }, Q: { x: 54, y: HAIN + 13, dir: 'down' }, A: { x: 63, y: BLUETE + 9, dir: 'left' }, G: { x: 14, y: QUELL + 48, dir: 'up' } },
  quell: { A: { x: 14, y: HAIN + 3, dir: 'down' }, G: { x: 3, y: NORD + 11, dir: 'right' } },
  glut: { A: { x: 63, y: NORD + 21, dir: 'left' }, O: { x: 14, y: MINE + 3, dir: 'down' } },
  mine: { H: { x: 14, y: STOLLEN + 34, dir: 'up' }, N: { x: 63, y: GLUT + 9, dir: 'left' }, A: { x: 14, y: BUCHT + 3, dir: 'down' } },
  // Platten im Tempel: 3 und dann 7 führen in den Sonnensaal
  wueste: { W: { x: 63, y: BUCHT + 9, dir: 'left' }, H: { x: 14, y: TEMPEL + 36, dir: 'up' }, U: { x: 47, y: TEMPEL + 31, dir: 'down' } },
  tempel: { A: { x: 39, y: WUESTE + 51, dir: 'down' }, 1: { x: 10, y: TEMPEL + 18, dir: 'up' }, 2: { x: 15, y: TEMPEL + 29, dir: 'up' }, 3: { x: 24, y: TEMPEL + 18, dir: 'up' }, 4: { x: 32, y: TEMPEL + 29, dir: 'up' }, 5: { x: 9, y: TEMPEL + 7, dir: 'up' }, 6: { x: 10, y: TEMPEL + 18, dir: 'up' }, 7: { x: 43, y: TEMPEL + 14, dir: 'up' }, 8: { x: 32, y: TEMPEL + 29, dir: 'up' }, 9: { x: 32, y: TEMPEL + 29, dir: 'up' }, 0: { x: 15, y: TEMPEL + 29, dir: 'up' } },
  bucht: { O: { x: 3, y: WUESTE + 30, dir: 'right' }, N: { x: 14, y: MINE + 40, dir: 'up' }, A: { x: 14, y: MEER + 3, dir: 'down' } },
  meer: { N: { x: 14, y: BUCHT + 36, dir: 'up' }, A: { x: 14, y: 40, dir: 'up' } },
  bluete: { O: { x: 14, y: HAIN + 42, dir: 'up' }, A: { x: 3, y: WEITE + 40, dir: 'right' } },
};
// Was man beim ersten Mal in einem Gebiet liest
const GRUSS = {
  hain: ['Das ist Route 6. Der Weg führt durch den Blumenhain bis nach Winterquell.', 'Die wilden Sparks hier haben Level 11 bis 13.'],
  quell: ['Brrr, auf einmal liegt überall Schnee! Vor dir liegt die Stadt Winterquell.', 'Dahinter führt Route 7 zur Kristallhöhle.'],
  glut: ['Puh, ist das heiß! Der Schnee ist weg, und der Boden glüht. Das ist Route 8.', 'Im Norden liegt die Stadt Glutstein. Die wilden Sparks haben Level 14 bis 16.'],
  mine: ['Das ist Route 9. Hier wurde früher nach Edelsteinen gegraben.', 'Vorbei an der Alten Mine kommst du ans Meer. Die wilden Sparks haben Level 16 bis 18.'],
  bucht: ['Das Meer! Vor dir liegt Sonnenbucht, die Stadt am Strand.'],
  kristall: ['Es ist ganz still. Überall an den Wänden leuchten Kristalle!', 'In der Höhle gibt es kein hohes Gras. Wilde Sparks können hier überall auftauchen, mit Level 14 bis 16.'],
  stollen: ['Alte Gänge führen in alle Richtungen. Von irgendwo hörst du ein Klopfen.', 'Wilde Sparks können hier überall auftauchen, mit Level 18 bis 20.'],
  wueste: ['Sand, so weit du schauen kannst! Das ist Route 11, der Dünenweg.', 'Folge dem Weg nach Osten bis zur Oasenstadt Sandrose. Die wilden Sparks haben Level 20 bis 22.'],
  tempel: ['Im Sonnentempel ist es kühl und still. Auf dem Boden leuchten seltsame Platten.', 'Wilde Sparks können hier überall auftauchen, mit Level 22 bis 24.'],
  meer: ['Du läufst übers Meer! Das ist Route 10. Die wilden Sparks haben Level 19 bis 21.', 'Folge den Stegen über die Muschelinsel, dann kommst du zurück nach Lichtenau.'],
};
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// Der gewählte Starter steht nicht mehr auf der Wiese, sondern läuft mit
let partnerId = null;
const setzePartner = id => { partnerId = STARTER.some(s => s.id === id) ? id : null; };
const aufWiese = () => STARTER.filter(s => s.id !== partnerId);
// Ohne Partner geht es am Zaun nicht weiter nach Norden
const gesperrt = (x, y) => !partnerId && y === 22 && KARTE[y][x] !== 'T';
const amOrt = (liste, x, y) => liste.find(o => o.x === x && o.y === y);
// Felder, die einen woanders hinbringen, sobald man darauf tritt
const TRITT = 'AWNOPQU0123456789';
const frei = (x, y) => x > 0 && y >= 0 && y < KH - 1 && x < KARTE[y].length && ('.#B w*iyq' + TRITT).includes(KARTE[y][x]) && ![LEUTE, SCHILDER, aufWiese()].some(l => amOrt(l, x, y)) && !legendeBei(x, y);
// Über eine Kante springt man nach unten, wenn dahinter Platz ist
const sprungVon = (x, y, d) => d === 'down' && KARTE[y + 1]?.[x] === 'K' && frei(x, y + 2);
// Was steht auf diesem Feld zum Ansprechen?
function wasIst(x, y) {
  const o = amOrt(LEUTE, x, y) || amOrt(aufWiese(), x, y) || legendeBei(x, y) || amOrt(SCHILDER, x, y);
  if (o) return o;
  const d = dingBei(x, y); if (d) return d;
  const h = HAEUSER.find(h => tuer(h).x === x && tuer(h).y === y);
  if (h) return h;
  if (KARTE[y]?.[x] === 'G') return { tor: true, text: ['Das Tor ist fest verschlossen.'] };
  if (KARTE[y]?.[x] === 'k') return { text: ['Goldenes Korn, höher als du. Hier kommst du nicht durch.'] };
  if (KARTE[y]?.[x] === 'h') return { text: ['Eine dichte Hecke, sauber geschnitten.'] };
  if (KARTE[y]?.[x] === 'M') return { text: [gebietVon(y).id === 'tempel' ? 'Eine Wand aus altem Sandstein. Jemand hat Sonnen hineingeritzt.' : 'Harter Fels.'] };
  if (KARTE[y]?.[x] === 'b') return { text: ['Ein Blumenbeet. Es duftet süß, und überall summt es.'] };
  if (KARTE[y]?.[x] === '~') return { text: [{ schnee: 'Das Eis ist spiegelglatt. Du siehst dein eigenes Gesicht darin.', glut: 'Heiße Lava! Bloß nicht anfassen!' }[gebietVon(y).stil] || 'Das Wasser ist klar und kalt.'] };
}
const ortVon = (y, x) => { const o = ORTE.find(o => y <= o.bis), e = x != null && eckeVon(x, y); return e ? { ...e, heil: o.heil } : o; };
// Die Weltkarte (pixel/region.webp, gemalt mit werkzeug/region.js): Städte sind Felder, dazwischen liegen die Routen, runde Punkte sind besondere Orte.
// von/bis = Reihen in KARTE, wild = Reihen, deren Level gilt, linie = Weg auf dem Bild, see = Stück davon übers Wasser, punkt = Feld oder Punkt, schild = Platz des Namens.
// bald: Den Ort gibt es im Spiel noch nicht.
const INSEL = {
  breite: 1500, hoehe: 1050,
  orte: [
    { name: 'Dorf Lichtenau', stadt: true, von: 23, bis: NORD - 1, schild: [275, 874], punkt: [275, 825], linie: [[275, 835], [275, 825]], info: 'Hier hat deine Reise angefangen. Mit Heilhaus und Labor' },
    { name: 'Raschelwiese', route: 1, von: 0, bis: 22, wild: [15, 4], schild: [340, 704], linie: [[275, 825], [275, 650]] },
    { name: 'Flüsterwald', route: 2, von: WEITE + 24, bis: SEE - 1, wild: [WEITE + 39], schild: [413, 493], linie: [[275, 650], [275, 450], [575, 450]] },
    { name: 'Goldhain', stadt: true, von: WEITE, bis: WEITE + 23, schild: [575, 499], punkt: [575, 450], linie: [[575, 450], [590, 450]], info: 'Stadt mit Heilhaus und Sparkball-Werkstatt' },
    { name: 'Uferweg', route: 3, von: SEE + 22, bis: BLUETE - 1, wild: [SEE + 43], schild: [750, 493], linie: [[575, 450], [900, 450], [900, 625]] },
    { name: 'Perlhafen', stadt: true, von: SEE, bis: SEE + 21, schild: [900, 674], punkt: [900, 625], linie: [[900, 625], [900, 615]], info: 'Hafenstadt mit Heilhaus und Ballstube' },
    { name: 'Frostgipfel', route: 4, von: NORD + 10, bis: WEITE - 1, wild: [NORD + 32], schild: [1155, 313], linie: [[900, 450], [1100, 450], [1100, 175]] },
    { name: 'Kristallhöhle', von: NORD, bis: NORD + 9, schild: [1100, 215], punkt: [1100, 175], linie: [[1100, 180], [1100, 170]], info: 'Leuchtende Kristalle und ein Eisrätsel', innen: [KRISTALL, STOLLEN - 1] },
    { name: 'Honigwiese', route: 5, von: BLUETE + 24, bis: HAIN - 1, wild: [BLUETE + 40], schild: [220, 350], linie: [[275, 450], [275, 225]] },
    { name: 'Blütental', stadt: true, von: BLUETE, bis: BLUETE + 23, schild: [275, 274], punkt: [275, 225], linie: [[275, 225], [275, 215]], info: 'Stadt der Blumen mit Heilhaus und Gewächshaus' },
    { name: 'Blumenhain', von: HAIN + 25, bis: HAIN + 33, schild: [450, 265], punkt: [450, 225], linie: [[408, 225], [497, 225]], info: 'Der schönste Garten der Insel' },
    { name: 'Hainweg', route: 6, von: HAIN, bis: QUELL - 1, wild: [HAIN + 36], schild: [547, 135], linie: [[275, 225], [550, 225], [550, 175], [725, 175]] },
    { name: 'Winterquell', stadt: true, von: QUELL + 26, bis: GLUT - 1, schild: [725, 224], punkt: [725, 175], linie: [[725, 175], [735, 175]], info: 'Stadt im Schnee mit Heilhaus und Schneeballstube' },
    { name: 'Eispfad', route: 7, von: QUELL, bis: QUELL + 25, wild: [QUELL + 5], schild: [912, 130], linie: [[725, 175], [1100, 175]] },
    { name: 'Ascheweg', route: 8, von: GLUT + 24, bis: MINE - 1, wild: [GLUT + 40], schild: [1158, 493], linie: [[1100, 450], [1300, 450]] },
    { name: 'Glutstein', stadt: true, von: GLUT, bis: GLUT + 23, schild: [1300, 499], punkt: [1300, 450], linie: [[1300, 450], [1300, 440]], info: 'Heiße Stadt mit Heilhaus und Glutballwerk' },
    { name: 'Alte Mine', von: MINE + 11, bis: MINE + 19, schild: [1310, 722], punkt: [1300, 675], linie: [[1300, 726], [1300, 610]], info: 'Alte Gänge, ein Labyrinth und Kristalle', innen: [STOLLEN, WUESTE - 1] },
    { name: 'Minenpfad', route: 9, von: MINE, bis: BUCHT - 1, wild: [MINE + 30], schild: [1168, 706], linie: [[1100, 875], [1100, 750], [1300, 750], [1300, 450]] },
    { name: 'Sonnenbucht', stadt: true, von: BUCHT, bis: MEER - 1, schild: [1100, 924], punkt: [1100, 875], linie: [[1100, 875], [1100, 865]], info: 'Stadt am Strand mit Heilhaus und Wellenballstube' },
    { name: 'Muschelinsel', von: MEER + 16, bis: MEER + 25, schild: [675, 965], punkt: [675, 925], linie: [[583, 925], [787, 925]], info: 'Eine kleine Insel mitten im Meer' },
    { name: 'Meeressteg', route: 10, von: MEER, bis: KRISTALL - 1, wild: [MEER + 30], schild: [537, 882], linie: [[275, 825], [275, 925], [430, 925], [925, 925], [925, 875], [1100, 875]], see: 3 },
    { name: 'Sandrose', stadt: true, von: WUESTE + 22, bis: WUESTE + 43, schild: [1345, 924], punkt: [1345, 875], linie: [[1199, 875], [1335, 875]], info: 'Stadt an der Oase mit Heilhaus und Sandballstube' },
    { name: 'Dünenweg', route: 11, von: WUESTE, bis: TEMPEL - 1, wild: [WUESTE + 30], schild: [1222, 906], linie: [[1100, 875], [1360, 875], [1360, 770]] },
    { name: 'Sonnentempel', von: 9999, bis: 9999, schild: [1345, 830], punkt: [1360, 780], linie: [[1360, 790], [1360, 770]], info: 'Uralter Tempel mit leuchtenden Platten', innen: [TEMPEL, KH - 1] },
    { name: 'Waldtor', schild: [354, 640], punkt: [275, 650], info: 'Das Tor zwischen Route 1 und Route 2' },
  ],
};
const inselOrt = y => INSEL.orte.find(o => (y >= o.von && y <= o.bis) || (o.innen && y >= o.innen[0] && y <= o.innen[1]));
const mitRoute = o => o.route && !o.bald ? `Route ${o.route} · ${o.name}` : o.name;
// Wo der Held auf der Insel steht: Er wandert gleichmäßig die Linie seines Ortes entlang
function inselPunkt(x, y) {
  if (gebietVon(y).innen) return inselOrt(y).punkt;
  const { linie: l, von, bis } = inselOrt(y), lang = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1]));
  let rest = (bis - y) / (bis - von) * lang.reduce((a, b) => a + b, 0), i = 0; while (i < lang.length - 1 && rest > lang[i]) rest -= lang[i++];
  const t = Math.min(1, rest / lang[i]); return [l[i][0] + (l[i + 1][0] - l[i][0]) * t, l[i][1] + (l[i + 1][1] - l[i][1]) * t];
}
if (typeof module !== 'undefined') module.exports = { GEBIETE, NORD, WEITE, SEE, BLUETE, HAIN, QUELL, GLUT, MINE, BUCHT, MEER, KRISTALL, STOLLEN, WUESTE, TEMPEL, TRITT, GRUSS, ECKEN, eckeVon, sprungVon, WEGE, gebietVon, HELD, KW, KH, KARTE, HAEUSER, DINGE, LEUTE, SCHILDER, STARTER, LEGENDEN, legendenWeg, START, DIR, tuer, frei, wasIst, ortVon, INSEL, inselOrt, inselPunkt, mitRoute, setzePartner, aufWiese, gesperrt };
