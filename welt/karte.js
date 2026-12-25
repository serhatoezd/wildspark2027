// Karte aller Gebiete, ohne Anzeige. Läuft im Browser und in Node (Tests).
// Die Gebiete liegen in KARTE untereinander. Zu Fuß sind sie getrennt, durch die Tore geht es weiter: Tal, Flüsterwald mit Goldhain, Frostgipfel.
const KW = 30, KH = 134;
// tor: linkes Feld des Tors ganz oben, stil: Bilder und Farben
const GEBIETE = [{ id: 'gruen', stil: 'gruen', von: 0, bis: 44, tor: 20 }, { id: 'schnee', stil: 'schnee', von: 44, bis: 82 }, { id: 'weite', stil: 'gruen', von: 82, bis: 134, tor: 14 }], NORD = GEBIETE[1].von, WEITE = GEBIETE[2].von;
const gebietVon = y => GEBIETE.find(g => y < g.bis);
const HAEUSER = [
  { id: 'zuhause', x: 5, y: 26, w: 5, h: 4, dach: '#d9705c', wand: '#f6e6c8', text: ['Dein Zuhause. Es riecht nach frischem Kuchen.', 'Möchtest du dich umziehen und jemand anderes sein?'], frage: ['Ja, umziehen', 'Nein, passt so'] },
  { id: 'labor', x: 20, y: 25, w: 6, h: 5, dach: '#5b86b8', wand: '#eef0e6', text: ['Das Labor von Dr. Linde. Drinnen summt und blubbert es.', 'Die Tür ist noch zu.'] },
  { id: 'heilhaus', heil: true, x: 19, y: 34, w: 5, h: 4, dach: '#e2a24a', wand: '#fbeedd', text: ['Das Heilhaus. Hier werden müde Sparks wieder fit.'] },
  { id: 'huette', teil: 'zuhause', x: 6, y: NORD + 25, w: 5, h: 4, text: ['Eine gemütliche Hütte. Drinnen knistert ein Kaminfeuer.', 'Auf einem Zettel steht: „Bin Holz holen. Bitte den Schneemann grüßen!“'] },
  { id: 'berghaus', teil: 'heilhaus', heil: true, x: 19, y: NORD + 25, w: 5, h: 4, text: ['Das Berg-Heilhaus. Es duftet nach heißem Kakao.'] },
  { id: 'hoehle', teil: 'hoehle', x: 19, y: NORD + 2, w: 6, h: 5, text: ['Eiskalte Luft weht aus der Höhle.', 'Dicke Eiszapfen versperren den Weg. Tief drinnen schimmert etwas in bunten Farben ...'] },
  { id: 'lilahaus', teil: 'zuhause', dach: 'lila', x: 5, y: WEITE + 6, w: 5, h: 4, text: ['Aus dem Fenster duftet es nach Apfelkuchen.', 'Jemand ruft: „Einen Moment, der Kuchen ist noch heiß!“'] },
  { id: 'gruenhaus', teil: 'zuhause', dach: 'gruen', x: 19, y: WEITE + 6, w: 5, h: 4, text: ['An der Tür hängt eine Karte vom Flüsterwald.', 'Jemand hat daneben geschrieben: „Im hohen Gras immer leise sein!“'] },
  { id: 'werkstatt', teil: 'labor', x: 4, y: WEITE + 16, w: 6, h: 5, text: ['Die Sparkball-Werkstatt von Goldhain.', 'Drinnen rattern Maschinen. Hier werden die Sparkbälle gebaut.'] },
  { id: 'stadthaus', teil: 'heilhaus', heil: true, x: 19, y: WEITE + 17, w: 5, h: 4, text: ['Das Heilhaus von Goldhain.'] },
];
const tuer = h => ({ x: h.x + (h.w >> 1), y: h.y + h.h - 1 });
// Spielfiguren zur Auswahl. Bilder: bilder/<id>.webp
const HELDEN = [
  { id: 'held1', name: 'Jaro', info: 'Immer gut gelaunt und nie müde.', farbe: '#f4b9a0' },
  { id: 'held2', name: 'Kael', info: 'Bleibt cool, egal was passiert.', farbe: '#a9d3ee' },
  { id: 'held3', name: 'Rusk', info: 'Wild, mutig und immer hungrig.', farbe: '#bfdc9a' },
  { id: 'held4', name: 'Nox', info: 'Redet wenig, sieht alles.', farbe: '#cbbbe6' },
  { id: 'held5', name: 'Zeph', info: 'Schnell wie der Blitz.', farbe: '#f8dc86' },
  { id: 'held6', name: 'Luma', info: 'Ruhig, klug und lieb zu Sparks.', farbe: '#bfe6ea' },
];
const LEUTE = [
  { id: 'linde', name: 'Dr. Linde', x: 21, y: 30, dir: 'down', text: ['Ah, da bist du ja! Ich bin Dr. Linde und erforsche wilde Sparks.', 'Tidrake, Lavimp und Chompetal suchen jemanden, der mit ihnen auf Reise geht.', 'Such dir einen Partner aus. Lass dir ruhig Zeit!'] },
  { id: 'mila', name: 'Mila', x: 11, y: 33, dir: 'right', text: ['Hallo! Willkommen in Lichtenau.', 'Im Norden liegt die Raschelwiese. Im hohen Gras bewegt sich immer etwas ...'] },
  { id: 'bruno', name: 'Bruno', x: 8, y: 11, dir: 'up', text: ['Pssst! Du verscheuchst mir die Fische.', 'Im Silberbach glitzert es manchmal blau. Ob das ein Wasser-Spark ist?'] },
  { id: 'tara', name: 'Tara', x: 19, y: 4, dir: 'left', text: ['Hinter dem Waldtor beginnt der Flüsterwald. Dort wohnt niemand, es ist richtige Wildnis!', 'Die wilden Sparks dort haben Level 8 bis 10. Auf der anderen Seite liegt die Stadt Goldhain.', 'Wenn du so weit bist, lauf einfach in das Tor hinein.'] },
];
const SCHILDER = [
  { x: 13, y: 24, text: ['Norden: Raschelwiese und Silberbach', 'Süden: Dorf Lichtenau'] },
  { x: 18, y: 31 - 1, text: ['Labor von Dr. Linde'] },
  { x: 11, y: 12, text: ['Silberbach. Bitte nicht vom Steg springen!'] },
  { x: 17, y: NORD + 32, text: ['Willkommen auf den Frostgipfeln!', 'Norden: Spiegelsee und Kristallhöhle', 'Süden: zurück nach Goldhain'] },
  { x: 13, y: NORD + 17, text: ['Spiegelsee. Das Eis ist dünn, bitte nicht betreten!'] },
  { x: 20, y: NORD + 9, text: ['Kristallhöhle. Achtung, Eiszapfen!'] },
  { x: 12, y: NORD + 27, teil: 'schneemann', text: ['Der Schneemann lächelt dich an.', 'War seine Nase vorhin nicht auf der anderen Seite?'] },
  ...[[13, 31], [16, 28], [23, 8]].map(([x, y]) => ({ x, y: NORD + y, teil: 'laterne', text: ['Die Laterne leuchtet warm.'] })),
  { x: 17, y: WEITE + 48, text: ['Flüsterwald. Achtung, Wildnis!', 'Norden: Goldhain', 'Süden: Raschelwiese und Dorf Lichtenau'] },
  { x: 9, y: WEITE + 38, text: ['Der Wilde Bach. Über die Brücke geht es nach Goldhain.'] },
  { x: 17, y: WEITE + 23, text: ['Willkommen in Goldhain!', 'Links die Sparkball-Werkstatt, rechts das Heilhaus.'] },
  { x: 17, y: WEITE + 4, text: ['Das Bergtor. Dahinter liegt Schnee, so weit das Auge reicht.', 'Die Sparks oben sind stark, Level 12 bis 14!'] },
];
const STARTER = [
  { id: 'tidrake', name: 'Tidrake', el: 'wasser', typ: 'Wasser', x: 11, y: 25, info: 'Ein fröhlicher kleiner Drache. Seine Flügel sind zwei Wellen, die nie ganz trocken werden.', werte: { Kraft: 3, Angriff: 3, Tempo: 4 },
    text: ['Tidrake spritzt dich mit seinen Wellenflügeln nass!'], partner: ['Tidrake planscht mit den Flügeln. Jetzt hast du nasse Füße.', 'Tidrake schaut neugierig zum Wasser.', 'Tidrake reibt den Kopf an deinem Bein.'] },
  { id: 'lavimp', name: 'Lavimp', el: 'feuer', typ: 'Feuer', x: 13, y: 27, info: 'Ein frecher Kobold aus Vulkangestein. Je mehr er lacht, desto heller glüht sein Bauch.', werte: { Kraft: 2, Angriff: 5, Tempo: 3 },
    text: ['Lavimp grinst frech. Auf seinem Kopf knistert ein Flämmchen.'], partner: ['Lavimp kichert und lässt Funken sprühen.', 'Lavimp wärmt dir die Hände.', 'Lavimp hüpft von einem Bein aufs andere. Er will los!'] },
  { id: 'chompetal', name: 'Chompetal', el: 'pflanze', typ: 'Pflanze', x: 11, y: 29, info: 'Ein sanfter kleiner Dino. Nur seine Schnappblüte am Schwanz hat immer Hunger.', werte: { Kraft: 5, Angriff: 3, Tempo: 2 },
    text: ['Chompetal gähnt. Seine Schnappblüte schnappt nach einer Mücke.'], partner: ['Chompetal streckt sich gemütlich in der Sonne.', 'Die Schnappblüte zupft an deinem Rucksack. Riecht es da nach Kuchen?', 'Chompetal schnuppert an einer Blume.'] },
];
const ORTE = [
  // heil: Heilhaus, in dem man nach einer Niederlage aufwacht. Wo keins steht, gilt das letzte.
  { bis: 7, name: 'Vor dem Waldtor' }, { bis: 11, name: 'Silberbach' }, { bis: 22, name: 'Raschelwiese' }, { bis: NORD - 1, name: 'Dorf Lichtenau', heil: 'heilhaus' },
  { bis: NORD + 9, name: 'Kristallhöhle', heil: 'berghaus' }, { bis: NORD + 22, name: 'Spiegelsee', heil: 'berghaus' }, { bis: WEITE - 1, name: 'Frostgipfel', heil: 'berghaus' },
  { bis: WEITE + 23, name: 'Goldhain', heil: 'stadthaus' }, { bis: 999, name: 'Flüsterwald' },
];

// Felder: . Wiese, # Weg, ~ Wasser, B Brücke, w hohes Gras, * Blumen, T Baum, S Stein, Z Zaun, H Haus, G Tor, A Ausgang zurück zum Tor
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
  feld(14, 2, 2, 28, '#'); feld(6, 12, 17, 2, '#'); feld(7, 10, 1, 2, '#'); feld(21, 10, 1, 2, '#'); feld(6, 21, 17, 2, '#');
  // Weg durch die Wildnis
  feld(6, 28, 10, 2, '#'); feld(6, 28, 2, 14, '#'); feld(6, 40, 17, 2, '#'); feld(21, 40, 2, 7, '#'); feld(14, 45, 9, 2, '#'); feld(14, 45, 2, 5, '#');
  feld(6, 35, 2, 2, 'B');
  // Hohes Gras, an zwei Stellen wächst es über den Weg
  feld(10, 31, 8, 3, 'w'); feld(20, 26, 7, 6, 'w'); feld(9, 28, 4, 2, 'w'); feld(11, 38, 8, 4, 'w'); feld(4, 43, 8, 5, 'w'); feld(24, 39, 3, 8, 'w'); feld(3, 31, 2, 3, 'w');
  for (let x = 0; x < KW; x++) for (const y of [0, 1, KH - 2, KH - 1]) k[y][x] = 'T';
  for (let y = 0; y < KH; y++) for (const x of [0, 1, KW - 2, KW - 1]) if (k[y][x] !== '~') k[y][x] = 'T';
  for (let y = 2; y < KH - 2; y++) { if (k[y][2] === '.' && zufall(3, y) > .4) k[y][2] = 'T'; if (k[y][KW - 3] === '.' && zufall(7, y) > .4) k[y][KW - 3] = 'T'; }
  feld(14, 1, 2, 1, 'G'); feld(14, KH - 2, 2, 2, 'A');
  for (let x = 2; x < KW - 2; x++) if (x < 13 || x > 16) k[24][x] = 'T';
  for (const x of [12, 13, 16, 17]) k[25][x] = 'Z';
  for (const [x, y] of [[4, 4], [11, 4], [18, 3], [25, 4], [26, 9], [4, 11], [26, 15], [12, 17], [17, 18], [3, 21]]) k[y][x] = 'T';
  for (const [x, y] of [[12, 7], [17, 10], [25, 11], [11, 15], [18, 15], [25, 22]]) k[y][x] = 'S';
  // Im Flüsterwald stehen viele Bäume, aber keiner verdeckt Weg oder Gras
  for (let y = 26; y < KH - 2; y++) for (let x = 3; x < KW - 3; x++) if (k[y][x] === '.' && ![0, 1, 2].some(j => [-1, 0, 1].some(i => '#w~BZ'.includes(k[y - j][x + i])))) { const z = zufall(x + 11, y); if (z > .55) k[y][x] = 'T'; else if (z > .45) k[y][x] = 'S'; }
  for (let y = 2; y < KH - 2; y++) for (let x = 2; x < KW - 2; x++) if (k[y][x] === '.' && zufall(x + 40, y) > (y < 23 ? .78 : .9)) k[y][x] = '*';
  return k;
}
const KARTE = [...baueGruen(), ...baueSchnee(), ...baueWeite()];
for (const h of HAEUSER) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) KARTE[y][x] = 'H';
const START = { x: 7, y: 31, dir: 'down' };
// Wohin Tor (G) und Ausgang (A) eines Gebiets führen
const WEGE = {
  gruen: { G: { x: 14, y: WEITE + 47, dir: 'up' } },
  weite: { A: { x: 20, y: 3, dir: 'down' }, G: { x: 14, y: NORD + 32, dir: 'up' } },
  schnee: { A: { x: 14, y: WEITE + 3, dir: 'down' } },
};
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// Der gewählte Starter steht nicht mehr auf der Wiese, sondern läuft mit
let partnerId = null;
const setzePartner = id => { partnerId = STARTER.some(s => s.id === id) ? id : null; };
const aufWiese = () => STARTER.filter(s => s.id !== partnerId);
// Ohne Partner geht es am Zaun nicht weiter nach Norden
const gesperrt = (x, y) => !partnerId && y === 22 && KARTE[y][x] !== 'T';
const amOrt = (liste, x, y) => liste.find(o => o.x === x && o.y === y);
const frei = (x, y) => x >= 0 && y >= 0 && x < KW && y < KH - 1 && '.#B w*A'.includes(KARTE[y][x]) && ![LEUTE, SCHILDER, aufWiese()].some(l => amOrt(l, x, y));
// Was steht auf diesem Feld zum Ansprechen?
function wasIst(x, y) {
  const o = amOrt(LEUTE, x, y) || amOrt(aufWiese(), x, y) || amOrt(SCHILDER, x, y);
  if (o) return o;
  const h = HAEUSER.find(h => tuer(h).x === x && tuer(h).y === y);
  if (h) return h;
  if (KARTE[y]?.[x] === 'G') return { tor: true, text: ['Das Tor ist fest verschlossen.'] };
  if (KARTE[y]?.[x] === '~') return { text: [gebietVon(y).id !== 'schnee' ? 'Das Wasser ist klar und kalt.' : 'Das Eis ist spiegelglatt. Du siehst dein eigenes Gesicht darin.'] };
}
const ortVon = y => ORTE.find(o => y <= o.bis);
if (typeof module !== 'undefined') module.exports = { GEBIETE, NORD, WEITE, WEGE, gebietVon, HELDEN, KW, KH, KARTE, HAEUSER, LEUTE, SCHILDER, STARTER, START, DIR, tuer, frei, wasIst, ortVon, setzePartner, aufWiese, gesperrt };
