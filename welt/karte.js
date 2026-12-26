// Karte aller Gebiete, ohne Anzeige. Läuft im Browser und in Node (Tests).
// Die Gebiete liegen in KARTE untereinander. Zu Fuß sind sie getrennt, durch die Tore geht es weiter: Tal, Flüsterwald mit Goldhain, Uferweg mit Perlhafen, Frostgipfel, Honigwiese mit Blütental (zweigt im Flüsterwald nach Westen ab).
const KW = 30, KH = 236;
// tor: linkes Feld des Tors ganz oben, stil: Bilder und Farben
const GEBIETE = [{ id: 'gruen', stil: 'gruen', von: 0, bis: 44, tor: 20 }, { id: 'schnee', stil: 'schnee', von: 44, bis: 82 }, { id: 'weite', stil: 'gruen', von: 82, bis: 134, tor: 14 }, { id: 'see', stil: 'gruen', von: 134, bis: 184, tor: 14 }, { id: 'bluete', stil: 'gruen', von: 184, bis: 236 }], NORD = GEBIETE[1].von, WEITE = GEBIETE[2].von, SEE = GEBIETE[3].von, BLUETE = GEBIETE[4].von;
const gebietVon = y => GEBIETE.find(g => y < g.bis);
const HAEUSER = [
  { id: 'zuhause', name: 'Dein Zuhause', x: 5, y: 26, w: 5, h: 4, dach: '#d9705c', wand: '#f6e6c8', text: ['Dein Zuhause. Es riecht nach frischem Kuchen.', 'Hier kannst du dich immer ausruhen.'] },
  { id: 'labor', name: 'Labor', x: 20, y: 25, w: 6, h: 5, dach: '#5b86b8', wand: '#eef0e6', text: ['Das Labor von Dr. Linde. Drinnen summt und blubbert es.', 'Die Tür ist noch zu.'] },
  { id: 'heilhaus', name: 'Heilhaus', heil: true, x: 19, y: 34, w: 5, h: 4, dach: '#e2a24a', wand: '#fbeedd', text: ['Das Heilhaus. Hier werden müde Sparks wieder fit.'] },
  { id: 'huette', name: 'Holzhütte', teil: 'zuhause', x: 6, y: NORD + 25, w: 5, h: 4, text: ['Eine gemütliche Hütte. Drinnen knistert ein Kaminfeuer.', 'Auf einem Zettel steht: „Bin Holz holen. Bitte den Schneemann grüßen!“'] },
  { id: 'berghaus', name: 'Berg-Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: NORD + 25, w: 5, h: 4, text: ['Das Berg-Heilhaus. Es duftet nach heißem Kakao.'] },
  { id: 'hoehle', teil: 'hoehle', x: 19, y: NORD + 2, w: 6, h: 5, text: ['Eiskalte Luft weht aus der Höhle.', 'Dicke Eiszapfen versperren den Weg. Tief drinnen schimmert etwas in bunten Farben ...'] },
  { id: 'strohhaus', name: 'Kuchenhaus', teil: 'strohhaus', x: 5, y: WEITE + 6, w: 5, h: 4, text: ['Aus dem Fenster duftet es nach Apfelkuchen.', 'Jemand ruft: „Einen Moment, der Kuchen ist noch heiß!“'] },
  { id: 'muehle', name: 'Mühlenbäckerei', teil: 'muehle', x: 19, y: WEITE + 6, w: 5, h: 4, text: ['Die Mühlenbäckerei von Goldhain. Es riecht nach warmem Brot.', 'An der Tür hängt ein Zettel: „Bin draußen am Marktstand. Korbin“'] },
  { id: 'werkstatt', name: 'Sparkball-Werkstatt', teil: 'ballwerkstatt', laden: true, x: 4, y: WEITE + 16, w: 6, h: 5, text: ['Die Sparkball-Werkstatt von Goldhain.', 'Drinnen rattern Maschinen. Hier werden die Sparkbälle gebaut.'] },
  { id: 'stadthaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: WEITE + 17, w: 5, h: 4, text: ['Das Heilhaus von Goldhain.'] },
  { id: 'fischerhaus', name: 'Fischerhaus', teil: 'fischerhaus', x: 5, y: SEE + 4, w: 5, h: 4, text: ['Vor der Tür trocknen Fischernetze.', 'Jemand ruft: „Heute beißen sie wieder richtig gut!“'] },
  { id: 'ballstube', name: 'Ballstube', teil: 'ballladen', laden: true, x: 19, y: SEE + 3, w: 6, h: 5, text: ['Die Ballstube von Perlhafen.'] },
  { id: 'leuchtturm', name: 'Leuchtturm', teil: 'leuchtturm', breit: 2.5, x: 11, y: SEE + 13, w: 3, h: 5, text: ['Der Leuchtturm von Perlhafen. Nachts sieht man sein Licht bis nach Goldhain.', 'An der Tür steht: „217 Stufen. Bitte nicht drängeln!“'] },
  { id: 'hafenhaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: SEE + 14, w: 5, h: 4, text: ['Das Heilhaus von Perlhafen. Von hier sieht man den ganzen Hafen.'] },
  { id: 'gewaechshaus', name: 'Gewächshaus', teil: 'labor', x: 4, y: BLUETE + 4, w: 6, h: 5, text: ['Das große Gewächshaus von Blütental. Durch die Glaskuppel scheint die Sonne.', 'Drinnen ist es warm wie im Sommer. Es riecht nach Erde und Rosen.'] },
  { id: 'bluetenmuehle', name: 'Blütenmühle', teil: 'muehle', x: 19, y: BLUETE + 5, w: 5, h: 4, text: ['Die Blütenmühle. Hier wird Honigbrot gebacken.', 'An der Tür steht: „Bitte nicht niesen, das Mehl fliegt sonst weg!“'] },
  { id: 'honighaus', name: 'Honighaus', teil: 'strohhaus', x: 5, y: BLUETE + 15, w: 5, h: 4, text: ['Das Honighaus. Hinter der Tür summt es leise.', 'Auf dem Fensterbrett stehen goldene Gläser in einer langen Reihe.'] },
  { id: 'bluetenhaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 19, y: BLUETE + 15, w: 5, h: 4, text: ['Das Heilhaus von Blütental. Auf jedem Tisch steht ein Blumenstrauß.'] },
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
];
// Größere Dinge in Städten und Wildnis. x, y: linkes oberes Feld, w und h: belegte Felder, b: gemalte Breite
const licht = (y, l) => l.map(([a, b]) => ({ teil: 'laterne2', x: a, y: y + b, w: 1, h: 1, b: .8, text: ['Die Laterne leuchtet warm.'] }));
const schilf = l => l.map(([a, b]) => ({ teil: 'schilf', x: a, y: SEE + b, w: 1, h: 1, b: 1.25, text: ['Im Schilf quakt etwas. Oder war das ein Spark?'] }));
const DINGE = [
  { teil: 'brunnen', x: 14, y: WEITE + 12, w: 2, h: 2, b: 2.5, text: ['Der Goldbrunnen. Auf dem Grund glitzern viele Münzen.'] },
  { teil: 'stand', x: 11, y: WEITE + 9, w: 2, h: 1, b: 2.4, text: ['Brot, Kürbisse und rote Äpfel. Alles aus Goldhain!'] },
  { teil: 'bank', x: 17, y: WEITE + 9, w: 2, h: 1, b: 1.8, text: ['Eine gemütliche Bank mit Blick auf den Brunnen.'] },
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
  ...schilf([[19, 25], [17, 27], [16, 30], [16, 37], [17, 39], [19, 40], [21, 41], [25, 41]]),
];
const dingBei = (x, y) => DINGE.find(d => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h);
const SCHILDER = [
  { x: 13, y: 24, text: ['Route 1: Raschelwiese', 'Norden: Silberbach und Waldtor', 'Süden: Dorf Lichtenau'] },
  { x: 18, y: 31 - 1, text: ['Labor von Dr. Linde'] },
  { x: 11, y: 12, text: ['Silberbach. Bitte nicht vom Steg springen!'] },
  { x: 17, y: NORD + 32, text: ['Route 4: Frostgipfel', 'Im hohen Schneegras leben starke Sparks.', 'Norden: Spiegelsee und Kristallhöhle', 'Süden: zurück nach Perlhafen'] },
  { x: 13, y: NORD + 17, text: ['Spiegelsee. Das Eis ist dünn, bitte nicht betreten!'] },
  { x: 20, y: NORD + 9, text: ['Kristallhöhle. Achtung, Eiszapfen!'] },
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
  { x: 5, y: WEITE + 39, text: ['Kreuzung im Flüsterwald', 'Westen: Route 5 und Blütental', 'Norden: Goldhain', 'Süden: Route 1 und Dorf Lichtenau'] },
  { x: 17, y: BLUETE + 48, text: ['Route 5: Honigwiese. Hier leben Sparks im hohen Gras.', 'Norden: Blütental', 'Süden: zurück in den Flüsterwald'] },
  { x: 13, y: BLUETE + 38, text: ['Tipp: Vom Hang oben kannst du herunterspringen. Hinauf führt nur der Weg rechts außen herum.'] },
  { x: 17, y: BLUETE + 23, text: ['Willkommen in Blütental, der Stadt der Blumen!', 'Das rote Heilhaus findest du rechts am Weg.'] },
  { x: 25, y: BLUETE + 8, text: ['Hier geht es bald weiter: Route 6 zum Blumenhain und nach Winterquell.', 'Der Weg ist noch zugewachsen.'] },
];
const STARTER = [
  { id: 'tidrake', name: 'Tidrake', el: 'wasser', typ: 'Wasser', x: 11, y: 25, info: 'Ein fröhlicher kleiner Drache. Seine Flügel sind zwei Wellen, die nie ganz trocken werden.', werte: { Kraft: 3, Angriff: 3, Tempo: 4 },
    text: ['Tidrake spritzt dich mit seinen Wellenflügeln nass!'], partner: ['Tidrake planscht mit den Flügeln. Jetzt hast du nasse Füße.', 'Tidrake schaut neugierig zum Wasser.', 'Tidrake reibt den Kopf an deinem Bein.'] },
  { id: 'lunignis', name: 'Lunignis', el: 'feuer', typ: 'Feuer', x: 13, y: 27, info: 'Ein stolzer kleiner Drache mit einem Horn wie ein Mond. In Vollmondnächten glüht es.', werte: { Kraft: 2, Angriff: 5, Tempo: 3 },
    text: ['Lunignis schaut dich lange an. Dann nickt er.'], partner: ['Lunignis pustet einen kleinen Rauchring.', 'Lunignis wärmt dir die Hände.', 'Lunignis schaut zum Himmel. Sucht er den Mond?'] },
  { id: 'chompetal', name: 'Chompetal', el: 'pflanze', typ: 'Pflanze', x: 11, y: 29, info: 'Ein sanfter kleiner Dino. Nur seine Schnappblüte am Schwanz hat immer Hunger.', werte: { Kraft: 5, Angriff: 3, Tempo: 2 },
    text: ['Chompetal gähnt. Seine Schnappblüte schnappt nach einer Mücke.'], partner: ['Chompetal streckt sich gemütlich in der Sonne.', 'Die Schnappblüte zupft an deinem Rucksack. Riecht es da nach Kuchen?', 'Chompetal schnuppert an einer Blume.'] },
];
const ORTE = [
  // heil: Heilhaus, in dem man nach einer Niederlage aufwacht. Wo keins steht, gilt das letzte.
  { bis: 7, name: 'Vor dem Waldtor', route: 1 }, { bis: 11, name: 'Silberbach', route: 1 }, { bis: 22, name: 'Raschelwiese', route: 1 }, { bis: NORD - 1, name: 'Dorf Lichtenau', heil: 'heilhaus' },
  { bis: NORD + 9, name: 'Kristallhöhle', heil: 'berghaus' }, { bis: NORD + 22, name: 'Spiegelsee', route: 4, heil: 'berghaus' }, { bis: WEITE - 1, name: 'Frostgipfel', route: 4, heil: 'berghaus' },
  { bis: WEITE + 23, name: 'Goldhain', heil: 'stadthaus' }, { bis: SEE - 1, name: 'Flüsterwald', route: 2 },
  { bis: SEE + 21, name: 'Perlhafen', heil: 'hafenhaus' }, { bis: BLUETE - 1, name: 'Uferweg', route: 3 },
  { bis: BLUETE + 23, name: 'Blütental', heil: 'bluetenhaus' }, { bis: 999, name: 'Honigwiese', route: 5 },
];

// Felder: . Wiese, # Weg, ~ Wasser, B Brücke, w hohes Gras, * Blumen, T Baum, S Stein, Z Zaun, H Haus, G Tor, A Ausgang zurück zum Tor, K Kante (nur nach unten springen), D Ding aus DINGE, b Blumenbeet, W Weg nach Westen ins nächste Gebiet
const FELSEN = { gruen: [['v', 1, 0, 7], ['v', 1, 12, 22], ['h', 3, 27, 1], ['h', 3, 12, 22], ['h', 17, 27, 22]], weite: [['v', 1, 0, 33], ['v', 1, 37, 38], ['v', 1, 43, 48], ['h', 3, 13, 1], ['h', 16, 27, 1], ['h', 3, 12, 24], ['h', 17, 27, 24]], see: [['v', 1, 0, 11], ['v', 1, 20, 46], ['h', 3, 13, 1], ['h', 16, 27, 1], ['h', 3, 12, 22], ['h', 17, 27, 22]], schnee: [['h', 2, 27, 1]], bluete: [['v', 1, 0, 49], ['h', 3, 27, 1], ['h', 3, 12, 24], ['h', 17, 27, 24]] };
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
  feld(20, 1, 2, 1, 'G');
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
  feld(14, KH - 2, 2, 2, 'A');
  for (const x of [10, 11, 12, 13, 16, 17, 18, 19]) k[23][x] = 'Z';
  for (const [x, y] of [[4, 23], [6, 23], [8, 22], [21, 23], [23, 22], [25, 23], [12, 20], [17, 21], [17, 17], [12, 12], [9, 11], [17, 9], [16, 5], [14, 3], [10, 3], [6, 3], [18, 7], [26, 8], [26, 11], [25, 5], [12, 34], [19, 34], [4, 30], [25, 30], [26, 27]]) k[y][x] = 'T';
  for (const [x, y] of [[13, 9], [17, 13], [4, 12], [12, 14], [24, 10], [18, 4], [25, 3], [5, 21], [11, 34], [18, 31], [4, 27], [24, 31]]) k[y][x] = 'S';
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
  return bepflanze(k, 26);
}
// Ab Zeile wild stehen viele Bäume, aber keiner verdeckt Weg, Gras oder Kante. In der Stadt darüber wachsen mehr Blumen.
function bepflanze(k, wild) {
  const KH = k.length, zufall = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
  for (let y = wild; y < KH - 2; y++) for (let x = 3; x < KW - 3; x++) if (k[y][x] === '.' && k[y - 1][x] !== 'K' && ![0, 1, 2].some(j => [-1, 0, 1].some(i => '#w~BZKbW'.includes(k[y - j][x + i])))) { const z = zufall(x + 11, y); if (z > .55) k[y][x] = 'T'; else if (z > .45) k[y][x] = 'S'; }
  for (let y = 2; y < KH - 2; y++) for (let x = 2; x < KW - 2; x++) if (k[y][x] === '.' && zufall(x + 40, y) > (y < wild - 3 ? .78 : .9)) k[y][x] = '*';
  return k;
}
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
  feld(14, 9, 2, 22, '#'); feld(6, 9, 20, 2, '#'); feld(6, 19, 17, 2, '#'); feld(12, 12, 6, 4, '#');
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
  for (const [x, y] of [[26, 4], [26, 13], [26, 17], [3, 15], [11, 14], [18, 14]]) k[y][x] = 'T';
  return bepflanze(k, 26);
}
const KARTE = [...baueGruen(), ...baueSchnee(), ...baueWeite(), ...baueSee(), ...baueBluete()];
// Felsen: h = Kante von x bis x in Reihe y, v = Grat ab x von y bis y. Wege, Wasser und Tore bleiben frei.
for (const g of GEBIETE) for (const [art, a, b, c] of FELSEN[g.id]) { const F = (x, y) => { if ('T.*'.includes(KARTE[g.von + y][x])) KARTE[g.von + y][x] = 'F'; }; if (art === 'h') for (let x = a; x <= b; x++) { F(x, c); if (c === 1) F(x, 0); } else for (let y = b; y <= c; y++) { F(a, y); F(a + 1, y); } }
for (const h of HAEUSER) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) KARTE[y][x] = 'H';
for (const d of DINGE) for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) if (KARTE[y][x] !== '~') KARTE[y][x] = 'D';
const START = { x: 7, y: 31, dir: 'down' };
// Wohin Tor (G), Ausgang (A) und Westweg (W) eines Gebiets führen
const WEGE = {
  gruen: { G: { x: 14, y: WEITE + 47, dir: 'up' } },
  weite: { W: { x: 14, y: BLUETE + 48, dir: 'up' }, A: { x: 20, y: 3, dir: 'down' }, G: { x: 14, y: SEE + 45, dir: 'up' } },
  see: { A: { x: 14, y: WEITE + 3, dir: 'down' }, G: { x: 14, y: NORD + 32, dir: 'up' } },
  schnee: { A: { x: 14, y: SEE + 3, dir: 'down' } },
  bluete: { A: { x: 3, y: WEITE + 40, dir: 'right' } },
};
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// Der gewählte Starter steht nicht mehr auf der Wiese, sondern läuft mit
let partnerId = null;
const setzePartner = id => { partnerId = STARTER.some(s => s.id === id) ? id : null; };
const aufWiese = () => STARTER.filter(s => s.id !== partnerId);
// Ohne Partner geht es am Zaun nicht weiter nach Norden
const gesperrt = (x, y) => !partnerId && y === 22 && KARTE[y][x] !== 'T';
const amOrt = (liste, x, y) => liste.find(o => o.x === x && o.y === y);
const frei = (x, y) => x > 0 && y >= 0 && x < KW && y < KH - 1 && '.#B w*AW'.includes(KARTE[y][x]) && ![LEUTE, SCHILDER, aufWiese()].some(l => amOrt(l, x, y));
// Über eine Kante springt man nach unten, wenn dahinter Platz ist
const sprungVon = (x, y, d) => d === 'down' && KARTE[y + 1]?.[x] === 'K' && frei(x, y + 2);
// Was steht auf diesem Feld zum Ansprechen?
function wasIst(x, y) {
  const o = amOrt(LEUTE, x, y) || amOrt(aufWiese(), x, y) || amOrt(SCHILDER, x, y);
  if (o) return o;
  const d = dingBei(x, y); if (d) return d;
  const h = HAEUSER.find(h => tuer(h).x === x && tuer(h).y === y);
  if (h) return h;
  if (KARTE[y]?.[x] === 'G') return { tor: true, text: ['Das Tor ist fest verschlossen.'] };
  if (KARTE[y]?.[x] === 'b') return { text: ['Ein Blumenbeet. Es duftet süß, und überall summt es.'] };
  if (KARTE[y]?.[x] === '~') return { text: [gebietVon(y).id !== 'schnee' ? 'Das Wasser ist klar und kalt.' : 'Das Eis ist spiegelglatt. Du siehst dein eigenes Gesicht darin.'] };
}
const ortVon = y => ORTE.find(o => y <= o.bis);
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
    { name: 'Kristallhöhle', von: NORD, bis: NORD + 9, schild: [1100, 215], punkt: [1100, 175], linie: [[1100, 180], [1100, 170]], info: 'Dicke Eiszapfen versperren den Eingang' },
    { name: 'Honigwiese', route: 5, von: BLUETE + 24, bis: KH - 1, wild: [BLUETE + 40], schild: [220, 350], linie: [[275, 450], [275, 225]] },
    { name: 'Blütental', stadt: true, von: BLUETE, bis: BLUETE + 23, schild: [275, 274], punkt: [275, 225], linie: [[275, 225], [275, 215]], info: 'Stadt der Blumen mit Heilhaus und Gewächshaus' },
    { name: 'Waldtor', schild: [354, 640], punkt: [275, 650], info: 'Das Tor zwischen Route 1 und Route 2' },
    { name: 'Winterquell', stadt: true, bald: true, schild: [725, 224], punkt: [725, 175] },
    { name: 'Glutstein', stadt: true, bald: true, schild: [1300, 499], punkt: [1300, 450] }, { name: 'Sonnenbucht', stadt: true, bald: true, schild: [1100, 924], punkt: [1100, 875] },
    { name: 'Route 6', route: 6, bald: true, schild: [547, 135], linie: [[275, 225], [550, 225], [550, 175], [725, 175]] },
    { name: 'Route 7', route: 7, bald: true, schild: [912, 130], linie: [[725, 175], [1100, 175]] }, { name: 'Route 8', route: 8, bald: true, schild: [1158, 493], linie: [[1100, 450], [1300, 450]] },
    { name: 'Route 9', route: 9, bald: true, schild: [1168, 706], linie: [[1300, 450], [1300, 750], [1100, 750], [1100, 875]] },
    { name: 'Route 10', route: 10, bald: true, schild: [537, 882], linie: [[1100, 875], [925, 875], [925, 925], [430, 925], [275, 925], [275, 825]], see: 3 },
    { name: 'Blumenhain', bald: true, schild: [450, 265], punkt: [450, 225] }, { name: 'Alte Mine', bald: true, schild: [1310, 722], punkt: [1300, 675] }, { name: 'Muschelinsel', bald: true, schild: [675, 965], punkt: [675, 925] },
  ],
};
const inselOrt = y => INSEL.orte.find(o => y >= o.von && y <= o.bis);
const mitRoute = o => o.route && !o.bald ? `Route ${o.route} · ${o.name}` : o.name;
// Wo der Held auf der Insel steht: Er wandert gleichmäßig die Linie seines Ortes entlang
function inselPunkt(x, y) {
  const { linie: l, von, bis } = inselOrt(y), lang = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1]));
  let rest = (bis - y) / (bis - von) * lang.reduce((a, b) => a + b, 0), i = 0; while (i < lang.length - 1 && rest > lang[i]) rest -= lang[i++];
  const t = Math.min(1, rest / lang[i]); return [l[i][0] + (l[i + 1][0] - l[i][0]) * t, l[i][1] + (l[i + 1][1] - l[i][1]) * t];
}
if (typeof module !== 'undefined') module.exports = { GEBIETE, NORD, WEITE, SEE, BLUETE, sprungVon, WEGE, gebietVon, HELD, KW, KH, KARTE, HAEUSER, DINGE, LEUTE, SCHILDER, STARTER, START, DIR, tuer, frei, wasIst, ortVon, INSEL, inselOrt, inselPunkt, mitRoute, setzePartner, aufWiese, gesperrt };
