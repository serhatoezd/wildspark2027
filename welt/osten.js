// Der Osten der Gebiete: alles ab Spalte 28, dazu die beiden Höhlen von innen. karte.js setzt das an die alten Karten an.
// Alle Reihen (y) zählen ab dem Anfang des Gebiets. breit: Breite des ganzen Gebiets, bau(h): malt die Felder, planken: Brücken und Decks aus Holz [x, y, Breite, Höhe]
// Kisten: [id, x, y, Erfahrung]. ecken: Orte mit eigenem Namen, plus: so viel stärker sind die wilden Sparks dort
const zufallFeld = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
function werkzeug(k, B, rand = 'S') {
  const KH = k.length, feld = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) k[j][i] = c; };
  return {
    k, B, KH, feld, setz: (c, l) => { for (const [x, y] of l) k[y][x] = c; },
    // Runde Flächen mit unregelmäßigem Rand. nur: übermalt nur diese Felder
    oval: (mx, my, a, b, c, nur) => { for (let y = Math.max(0, Math.floor(my - b)); y <= Math.min(KH - 1, my + b); y++) for (let x = Math.floor(mx - a); x <= Math.min(B - 1, mx + a); x++) if (((x + .5 - mx) / a) ** 2 + ((y + .5 - my) / b) ** 2 < 1 + (zufallFeld(x, y) - .5) * .3 && (!nur || nur.includes(k[y][x]))) k[y][x] = c; },
    // Weg aus geraden Stücken, zwei Felder breit
    weg: (l, c = '#', b = 2) => { for (let i = 1; i < l.length; i++) { const [x, y] = l[i - 1], [u, v] = l[i]; feld(Math.min(x, u), Math.min(y, v), Math.abs(x - u) + b, Math.abs(y - v) + b, c); } },
    // Irrgarten aus n × m Feldern, die Wände sind c. tor: Öffnungen als [x, y]
    irrgarten: (x0, y0, n, m, c, saat, tor, start = [0, 0]) => {
      feld(x0, y0, n * 2 + 1, m * 2 + 1, c); const z = () => (saat = saat * 16807 % 2147483647) / 2147483647, da = new Set([start + '']), st = [start]; k[y0 + 1 + 2 * start[1]][x0 + 1 + 2 * start[0]] = '.';
      while (st.length) { const [i, j] = st.at(-1), w = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => i + a >= 0 && i + a < n && j + b >= 0 && j + b < m && !da.has([i + a, j + b] + '')); if (!w.length) { st.pop(); continue; } const [a, b] = w[z() * w.length | 0]; k[y0 + 1 + 2 * j + b][x0 + 1 + 2 * i + a] = '.'; k[y0 + 1 + 2 * (j + b)][x0 + 1 + 2 * (i + a)] = '.'; da.add([i + a, j + b] + ''); st.push([i + a, j + b]); }
      for (const [x, y] of tor) k[y][x] = '.';
    },
    // Eisfläche mit Steinen, ausgerechnet: immer lösbar, und man bleibt nie stecken
    eis: ([w, h, ex, gx, steine], x0, y0) => { feld(x0 - 1, y0 - 1, w + 2, h + 2, rand); feld(x0, y0, w, h, 'i'); for (const [x, y] of steine) k[y0 + y][x0 + x] = 'S'; k[y0 + h][x0 + ex] = '.'; k[y0 - 1][x0 + gx] = '.'; },
  };
}
const EIS = {
  gross: [16, 12, 7, 10, [[4, 10], [15, 4], [9, 3], [4, 6], [7, 1], [1, 2], [4, 1], [2, 5], [8, 5], [9, 9], [9, 1], [14, 0], [3, 6], [15, 7], [6, 4], [0, 2], [15, 3], [2, 8], [9, 11], [8, 8], [13, 1]]],
  klein: [12, 9, 5, 3, [[1, 0], [6, 7], [2, 7], [1, 4], [10, 5], [6, 8], [7, 1], [1, 1], [4, 6], [2, 8], [2, 2], [0, 1], [7, 3]]],
  mittel: [14, 10, 6, 9, [[2, 1], [6, 7], [10, 0], [1, 5], [8, 6], [2, 2], [11, 2], [8, 5], [7, 2], [4, 5], [3, 3], [2, 0], [3, 4], [12, 0], [7, 9], [10, 1], [1, 1]]],
};
const OSTEN = {
  // Lichtenau und Raschelwiese
  gruen: { breit: 62, offen: [[3, 7], [13, 20], [24, 41]],
    bau({ feld, setz, oval, weg }) {
      feld(28, 9, 12, 2, '~'); feld(28, 11, 4, 1, '~'); oval(42, 10, 7, 3.6, '~');
      oval(36, 5, 8.5, 3, '.', 'T'); oval(53, 6.4, 6.6, 4, '.', 'T'); feld(43, 3, 6, 3, '.'); feld(26, 14, 9, 6, '.'); oval(38, 17, 10, 3.8, '.', 'T'); oval(53, 16, 6.6, 4.6, '.', 'T'); feld(49, 9, 3, 6, '.');
      for (const [x, y, a, b] of [[33, 5, 3, 1.8], [40.5, 4, 2.4, 1.4], [54, 8, 3, 1.6], [37, 17.6, 4, 2], [55, 17, 3, 2.2], [46, 16.6, 2.4, 1.6], [30, 17, 2, 1.8]]) oval(x, y, a, b, 'w', '.');
      setz('T', [[51, 5], [58, 5], [43, 18], [50, 17]]); setz('S', [[38, 14], [47, 13], [29, 13]]);
      feld(28, 24, 32, 17, '.'); weg([[24, 31], [56, 31]]); weg([[45, 31], [45, 38]]); weg([[45, 38], [48, 38]]); feld(33, 30, 1, 1, '#');
      oval(53, 37, 5, 2.8, '~'); feld(31, 34, 9, 1, 'b'); feld(31, 36, 9, 1, 'b'); feld(31, 38, 9, 1, 'b');
      setz('T', [[28, 26], [30, 26], [37, 28], [38, 25], [47, 26], [57, 26], [58, 33], [42, 35], [42, 39], [29, 34], [29, 38], [58, 40]]); setz('S', [[47, 34], [36, 29], [57, 30]]);
    },
    felsen: [['h', 28, 59, 1], ['h', 28, 59, 22]],
    haeuser: [
      { id: 'schule', name: 'Dorfschule', teil: 'strohhaus', x: 31, y: 27, w: 5, h: 4, text: ['Die Dorfschule. An der Tafel steht: „Wasser schlägt Feuer, Feuer schlägt Pflanze, Pflanze schlägt Wasser.“'] },
      { id: 'omahaus', name: 'Oma Gretes Haus', teil: 'fischerhaus', x: 40, y: 27, w: 5, h: 4, text: ['Oma Gretes Haus. Auf der Fensterbank schläft eine Katze.'] },
      { id: 'baumhaus', name: 'Haus am Teich', teil: 'zuhause', x: 50, y: 27, w: 5, h: 4, text: ['Aus dem Haus klingt Gelächter.', 'Auf dem Türschild steht: „Bitte klopfen, wir spielen gerade Verstecken.“'] },
    ],
    leute: [
      { id: 'grete', bild: 'linde', name: 'Oma Grete', x: 41, y: 33, dir: 'down', text: ['Na, mein Schatz? Meine Kürbisse wachsen dieses Jahr prächtig.', 'Früher bin ich um die ganze Insel gewandert. In den Wäldern stehen alte Kisten, die ich damals versteckt habe!'] },
      { id: 'benno', bild: 'finn', name: 'Benno', x: 47, y: 36, dir: 'right', text: ['Die Enten im Teich heißen alle Frida.', 'Kommst du über die Raschelwiese zur alten Eiche? Da habe ich etwas glitzern sehen!'] },
    ],
    dinge: [
      { teil: 'bank', x: 48, y: 37, w: 2, h: 1, b: 1.8, text: ['Eine Bank am Ententeich.'] }, { teil: 'stand', x: 38, y: 33, w: 2, h: 1, b: 2.4, text: ['Oma Gretes Gemüse. „Nimm dir, was du brauchst“, steht auf dem Schild.'] },
      { teil: 'stumpf', x: 53, y: 5, w: 1, h: 1, b: 1.4, text: ['Ein alter Baumstumpf mit vielen Ringen. Er war bestimmt 200 Jahre alt.'] },
    ],
    laternen: [[30, 33], [47, 30], [57, 33]], schilf: [[38, 12], [47, 7], [48, 11], [51, 34]], kisten: [['wiese', 56, 5, 40], ['silber', 32, 19, 40]],
    schilder: [{ x: 25, y: 30, text: ['Osten: Dorfschule und Ententeich'] }, { x: 52, y: 12, text: ['Silbersee', 'Hier endet der Silberbach.'] }],
    ecken: [{ x: 36, y: 7, w: 14, h: 7, name: 'Silbersee' }, { x: 28, y: 23, w: 34, h: 19, name: 'Lichtenau Ost' }] },
  // Frostgipfel: Rutschsee und Schneewald
  schnee: { breit: 66, offen: [[21, 22], [31, 33]], osttor: [21, 2],
    bau({ feld, setz, oval, weg, eis }) {
      weg([[16, 21], [63, 21]]); eis(EIS.gross, 34, 5); feld(39, 2, 10, 2, '.'); feld(40, 18, 4, 3, '.');
      oval(58, 10, 5.6, 7.4, '.', 'T'); feld(57, 16, 2, 6, '.'); oval(30.5, 16, 2.4, 5, '.', 'T'); feld(30, 19, 2, 3, '.');
      oval(37, 29.4, 9, 4.4, '.', 'T'); oval(53, 29.4, 9, 4.6, '.', 'T'); feld(44, 28, 4, 3, '.'); feld(35, 23, 2, 4, '.'); feld(54, 23, 2, 4, '.'); feld(26, 31, 5, 2, '.'); feld(58, 31, 4, 1, '.'); setz('.', [[61, 32], [61, 33], [62, 33]]); oval(52, 31, 3.4, 1.8, '~');
      for (const [x, y, a, b] of [[34, 28, 3, 1.8], [40, 31.6, 3, 1.5], [57, 28, 3, 2], [60, 11, 2, 3], [55, 12, 1.6, 2], [30.5, 15, 1.6, 2.4], [48.6, 27, 2.4, 1.2]]) oval(x, y, a, b, 'w', '.');
    },
    felsen: [['h', 28, 63, 1]],
    haeuser: [{ id: 'eishuette', name: 'Eishütte', teil: 'huette', x: 55, y: 4, w: 5, h: 4, text: ['Eine kleine Hütte. Drinnen hängen viele Schlittschuhe an der Wand.'] }],
    leute: [
      { id: 'lasse', bild: 'finn', name: 'Lasse', x: 43, y: 20, dir: 'up', text: ['Der Rutschsee ist spiegelglatt! Wer losläuft, rutscht bis zum nächsten Stein.', 'Ganz oben steht eine Kiste. Mama sagt, man muss erst denken und dann rutschen.'] },
      { id: 'signe', bild: 'runa', name: 'Signe', heilt: true, x: 56, y: 8, dir: 'down', text: ['Komm rein in die gute Luft! Ich bin Signe.', 'Ihr seid ja ganz durchgefroren. Hier, heißer Tee!'] },
    ],

    kisten: [['rutschsee', 41, 2, 120], ['schneewald', 62, 32, 80]],
    schilder: [{ x: 40, y: 20, text: ['Rutschsee. Betreten auf eigene Gefahr, sehr glatt!'] }, ...[[36, 31], [38, 33], [35, 33]].map(([x, y]) => ({ x, y, teil: 'schneemann', text: ['Ein Schneemann aus der Schneemannfamilie.', 'Einer fehlt. Der steht wohl unten am Berg-Heilhaus.'] })), { x: 58, y: 20, text: ['Osten: Route 8 nach Glutstein'] }],
    ecken: [{ x: 33, y: 2, w: 18, h: 17, name: 'Rutschsee' }, { x: 28, y: 23, w: 38, h: 13, name: 'Schneewald', plus: 1 }] },
  // Perlhafen und Uferweg
  see: { breit: 68, offen: [[3, 20], [46, 47]],
    bau({ feld, setz, oval, weg }) {
      feld(26, 2, 40, 20, '.'); weg([[24, 10], [62, 10]]); weg([[24, 18], [46, 18]]); weg([[45, 10], [45, 18]]); feld(49, 14, 19, 8, '~'); feld(47, 15, 2, 5, '#');
      setz('T', [[28, 4], [37, 4], [37, 14], [52, 4], [63, 5], [28, 15], [39, 15], [41, 21], [64, 8]]); setz('S', [[46, 6], [38, 21], [29, 7]]);
      oval(41, 33, 15, 7.6, '~'); feld(28, 27, 7, 13, '~'); oval(37.6, 30.4, 4.6, 2.5, '.'); oval(44.6, 36, 5, 2.4, '.'); oval(60, 33.4, 5.6, 9.4, '.', 'T'); oval(44, 44.6, 18, 3.4, '.', 'T'); feld(16, 47, 44, 1, '#'); feld(18, 46, 42, 1, '#'); feld(55, 41, 5, 4, '.');
      feld(42, 40, 6, 1, '~'); feld(44, 41, 2, 1, '.'); setz('.', [[39, 31], [40, 31], [39, 32], [40, 32], [40, 35], [41, 35], [40, 36], [41, 36], [42, 36], [48, 35], [49, 35], [48, 36], [49, 36], [57, 35], [57, 36], [44, 42], [45, 42], [44, 37], [45, 37]]);
      for (const [x, y, a, b] of [[36, 30, 2.4, 1.6], [46, 35.4, 1.4, 1], [61, 30, 3, 2.6], [60, 38, 2.6, 2], [34, 44.4, 4, 1.5], [52, 44.4, 3, 1.4]]) oval(x, y, a, b, 'w', '.');
    },
    planken: [[40, 32, 2, 4], [49, 35, 8, 2], [44, 38, 2, 5], [56, 13, 2, 5]], felsen: [['h', 28, 65, 1], ['h', 28, 65, 22]],
    haeuser: [
      { id: 'netzhaus', name: 'Netzmacherei', teil: 'fischerhaus', x: 30, y: 6, w: 5, h: 4, text: ['Die Netzmacherei. Hier werden Fischernetze geflickt.'] },
      { id: 'seemann', name: 'Seemannsheim', teil: 'zuhause', x: 39, y: 6, w: 5, h: 4, text: ['Das Seemannsheim. Jemand erzählt drinnen von Seeungeheuern.'] },
      { id: 'braterei', name: 'Fischbraterei', teil: 'strohhaus', x: 57, y: 6, w: 5, h: 4, text: ['Die Fischbraterei. Hier riecht es richtig gut!'] },
      { id: 'kapitaenshaus', name: 'Kapitänshaus', teil: 'fischerhaus', x: 31, y: 14, w: 5, h: 4, text: ['Kapitän Haukes Haus. Über der Tür hängt ein altes Steuerrad.'] },
    ],
    leute: [
      { id: 'jette', bild: 'amira', name: 'Jette', x: 48, y: 13, dir: 'left', text: ['Frischer Fisch! Fangfrisch vom Steg!', 'Auf den Inseln im großen See leben Sparks, die man sonst nicht so oft sieht.'] },
      { id: 'knut', bild: 'bruno', name: 'Knut', heilt: true, x: 43, y: 35, dir: 'down', text: ['Pst! Auf dieser Insel ist es so schön ruhig.', 'Setzt euch zu mir und ruht euch aus.'] },
    ],
    dinge: [
      { teil: 'stand', x: 49, y: 8, w: 2, h: 1, b: 2.4, text: ['Muscheln, Krabben und frische Zitronen.'] }, { teil: 'stand', x: 52, y: 8, w: 2, h: 1, b: 2.4, text: ['Der Fischmarkt von Perlhafen.'] }, { teil: 'faesser', x: 47, y: 14, w: 2, h: 1, b: 1.9, text: ['Fässer voller Salz.'] },
      { teil: 'boot', x: 52, y: 15, w: 2, h: 1, b: 2.1, text: ['Dieses Boot heißt „Krabbe“.'] }, { teil: 'boot', x: 59, y: 16, w: 2, h: 1, b: 2.1, text: ['Dieses Boot heißt „Sturmvogel II“. Was ist wohl mit dem ersten passiert?'] }, { teil: 'boot', x: 62, y: 13 + 1, w: 2, h: 1, b: 2.1, text: ['Ein kleines Segelboot ohne Segel.'] },
      { teil: 'anker', x: 47, y: 20, w: 1, h: 1, b: 1.35, text: ['Ein schwerer Anker.'] },
    ],
    laternen: [[44, 12], [47, 9], [55, 12], [44, 20], [46, 44]], schilf: [[33, 31], [42, 30], [35, 27], [49, 37], [47, 40], [55, 30]], kisten: [['insel', 34, 30, 60], ['ufer', 62, 27, 60]],
    schilder: [{ x: 25, y: 9, text: ['Osten: Fischmarkt und Hafen'] }, { x: 26, y: 45, text: ['Osten: Seeufer und die Inseln im großen See'] }],
    ecken: [{ x: 28, y: 2, w: 40, h: 20, name: 'Fischmarkt' }, { x: 30, y: 25, w: 25, h: 16, name: 'Großer See', plus: 1 }] },
  // Blütental und Honigwiese
  bluete: { breit: 66, offen: [[2, 22], [36, 37], [43, 46]], osttor: [9, 2],
    bau({ feld, setz, oval, weg, irrgarten }) {
      feld(26, 2, 38, 21, '.'); weg([[24, 9], [63, 9]]); irrgarten(31, 12, 11, 5, 'h', 21, [[42, 12]], [5, 0]); setz('y', [[36, 20]]);
      weg([[57, 10], [57, 20]]); weg([[57, 20], [59, 20]]); feld(48, 3, 6, 3, 'b'); feld(37, 3, 5, 3, 'b'); setz('T', [[29, 4], [62, 4], [29, 14], [29, 19], [55, 13], [62, 14], [55, 18]]); setz('S', [[61, 12], [30, 11]]);
      weg([[24, 29], [30, 29]]); oval(38, 31, 8.4, 4.2, '.', 'T'); oval(54, 31.4, 8.4, 5, '.', 'T'); feld(45, 30, 4, 3, '.'); oval(39, 43.4, 9.4, 4.6, '.', 'T'); oval(55, 44, 8, 4.4, '.', 'T'); feld(53, 35, 3, 6, '.'); feld(46, 42, 4, 3, '.'); feld(26, 43, 6, 3, '.'); oval(56, 44.4, 3.6, 2, '~');
      for (const [x, y, a, b] of [[36, 32.4, 3.4, 1.8], [42, 29.6, 2, 1.6], [57, 33, 3, 2], [51, 29.4, 2.6, 1.6], [37, 45, 3.6, 1.8], [43, 41.6, 2.4, 1.6], [50, 46, 2.4, 1.4]]) oval(x, y, a, b, 'w', '.');
    },
    felsen: [['h', 28, 63, 1], ['h', 28, 63, 24]],
    haeuser: [
      { id: 'teehaus', name: 'Teehaus', teil: 'strohhaus', x: 32, y: 5, w: 5, h: 4, text: ['Das Teehaus. Heute gibt es Rosentee und Hagebuttentee.'] },
      { id: 'blumenladen', name: 'Blumenladen', teil: 'zuhause', x: 43, y: 5, w: 5, h: 4, text: ['Der Blumenladen. Vor der Tür stehen Töpfe in allen Farben.'] },
      { id: 'gaertnerei', name: 'Gärtnerei', teil: 'fischerhaus', x: 55, y: 5, w: 5, h: 4, text: ['Die Gärtnerei. Hier werden die Hecken für den Heckengarten gezogen.'] },
    ],
    leute: [
      { id: 'rosalie', bild: 'mila', name: 'Rosalie', x: 44, y: 11, dir: 'down', text: ['Das ist der Heckengarten! Mein Opa hat ihn gepflanzt.', 'Er sagt, irgendwo gibt es eine geheime Tür. Dort blüht die Hecke weiß.'] },
      { id: 'gustav', bild: 'korbin', name: 'Imker Gustav', heilt: true, x: 40, y: 33, dir: 'down', text: ['Willkommen im Bienenwald! Emil ist mein Bruder.', 'Ein Löffel Honig, und ihr seid wieder munter.'] },
    ],
    dinge: [{ teil: 'bank', x: 59, y: 19, w: 2, h: 1, b: 1.8, text: ['Eine ruhige Bank hinter dem Heckengarten.'] }, ...[[34, 29], [38, 28], [56, 28], [59, 31]].map(([x, y]) => ({ teil: 'stumpf', x, y, w: 1, h: 1, b: 1.4, text: ['Ein hohler Baumstumpf. Drinnen summen Bienen.'] }))],
    laternen: [[41, 11], [56, 15], [47, 11]], schilf: [[52, 45], [59, 42]], kisten: [['hecke', 36, 19, 100], ['bienen', 60, 47, 60]],
    schilder: [{ x: 40, y: 11, text: ['Der Heckengarten von Blütental'] }, { x: 26, y: 28, text: ['Osten: Bienenwald'] }, { x: 61, y: 8, text: ['Osten: Route 6, Blumenhain und Winterquell'] }],
    ecken: [{ x: 31, y: 12, w: 23, h: 11, name: 'Heckengarten' }, { x: 28, y: 25, w: 38, h: 26, name: 'Bienenwald', plus: 1 }] },
  // Blumenhain: Schmetterlingswiese und Feensee
  hain: { breit: 60, offen: [[16, 17], [34, 35]],
    bau({ feld, setz, oval, weg }) {
      weg([[24, 16], [32, 16]]); oval(40, 13, 11.4, 7.6, '.', 'T'); feld(39, 19, 3, 8, '.'); oval(42, 33, 13, 8, '.', 'T'); feld(26, 34, 5, 2, '.'); oval(42, 33.6, 7.6, 4.2, '~'); oval(42.5, 33.5, 2.8, 1.9, '.');
      setz('.', [[41, 32], [42, 32], [43, 32], [41, 33], [42, 33], [43, 33], [42, 34], [43, 34], [41, 34]]); setz('Q', [[42, 33]]); oval(54, 12, 3.6, 3.4, '.', 'T'); feld(49, 12, 4, 1, '.'); setz('.', [[54, 12], [54, 13], [53, 12], [55, 12], [54, 11]]); setz('P', [[54, 12]]);
      for (const [x, y, w] of [[34, 9, 4], [42, 9, 5], [34, 13, 3], [43, 14, 4], [38, 11, 3], [37, 17, 4], [44, 17, 3]]) feld(x, y, w, 1, 'b');
      for (const [x, y, a, b] of [[47, 11, 2, 1.6], [33, 30, 2.4, 2], [51, 34, 2, 3], [42, 39.4, 4, 1.2], [38, 7.6, 3, 1.2]]) oval(x, y, a, b, 'w', '.');
    },
    felsen: [['h', 28, 57, 1]], pilz: [[54, 13], [42, 34]],
    haeuser: [], leute: [{ id: 'smaragd', bild: 'pia', name: 'Fee? Nein, Finja!', x: 36, y: 14, dir: 'right', text: ['Ich spiele Fee! Hier gibt es so viele Schmetterlinge.', 'Auf die Insel im Feensee kommt man nicht zu Fuß. Aber im Osten steht ein Kreis aus Pilzen ...'] }],
    dinge: [{ teil: 'bank', x: 40, y: 27, w: 2, h: 1, b: 1.8, text: ['Von hier sieht man die kleine Insel im Feensee.'] }], laternen: [[38, 25], [43, 26]], schilf: [[35, 31], [48, 36], [36, 37]], kisten: [['fee', 41, 32, 100]],
    schilder: [{ x: 24, y: 15, text: ['Osten: Schmetterlingswiese und Feensee'] }],
    ecken: [{ x: 28, y: 3, w: 32, h: 18, name: 'Schmetterlingswiese' }, { x: 28, y: 24, w: 32, h: 19, name: 'Feensee', plus: 1 }] },
  // Winterquell und Eispfad
  quell: { breit: 64, offen: [[18, 24], [27, 48]],
    bau({ feld, setz, oval, weg, eis }) {
      feld(26, 27, 36, 23, '.'); weg([[24, 33], [58, 33]]); weg([[24, 44], [58, 44]]); weg([[44, 33], [44, 44]]); feld(48, 36, 11, 7, 'i');
      setz('T', [[28, 29], [39, 28], [46, 29], [60, 30], [28, 38], [40, 38], [46, 47], [36, 48], [60, 47], [56, 48], [30, 48]]); setz('S', [[42, 41], [38, 36], [33, 47]]);
      oval(34, 20.4, 8, 3.8, '.', 'T'); oval(53, 20, 8, 4.2, '.', 'T'); feld(41, 19, 5, 3, '.'); eis(EIS.mittel, 46, 6); feld(52, 2, 6, 3, '.'); feld(51, 16, 3, 2, '.'); oval(35, 8.6, 6.6, 6, '.', 'T'); feld(34, 14, 2, 4, '.'); oval(36, 8, 2.6, 1.8, '~');
      for (const [x, y, a, b] of [[32, 20, 3, 1.8], [56, 20.6, 3, 2], [32, 6.6, 2, 2.4], [38, 12, 2, 1.4], [38, 21, 1.6, 1.4]]) oval(x, y, a, b, 'w', '.');
      for (let x = 26; x < 62; x++) for (const y of [25, 26]) setz('T', [[x, y]]);
    },
    felsen: [['h', 28, 61, 1]],
    haeuser: [
      { id: 'bibliothek', name: 'Bibliothek', teil: 'huette', x: 31, y: 29, w: 5, h: 4, text: ['Die Bibliothek von Winterquell. In einem Buch steht:', '„In der Kristallhöhle wachsen Steine, die von selbst leuchten.“'] },
      { id: 'schlittschuh', name: 'Schlittschuhverleih', teil: 'huette', x: 51, y: 29, w: 5, h: 4, text: ['Der Schlittschuhverleih. Alle Größen, auch für Sparks!'] },
      { id: 'strickstube', name: 'Strickstube', teil: 'huette', x: 32, y: 40, w: 5, h: 4, text: ['Die Strickstube. Klick, klack, klick, klack machen die Nadeln.'] },
    ],
    leute: [
      { id: 'nils', bild: 'finn', name: 'Nils', x: 47, y: 38, dir: 'right', text: ['Juhu, die Eisbahn ist offen! Einfach loslaufen und rutschen.'] },
      { id: 'inga', bild: 'zara', name: 'Inga', x: 38, y: 45, dir: 'up', text: ['Im Norden, im Eiswald, gibt es ein schwieriges Eisrätsel.', 'Tipp: Schau zuerst, an welchem Stein du stehen bleibst.'] },
    ],
    dinge: [{ teil: 'bank', x: 46, y: 36, w: 2, h: 1, b: 1.8, text: ['Hier zieht man die Schlittschuhe an.'] }], kisten: [['eiswald', 53, 2, 120], ['tanne', 38, 5, 60]],
    schilder: [...[[43, 35], [43, 43], [46, 35], [46, 43]].map(([x, y]) => ({ x, y, teil: 'laterne', text: ['Die Laterne leuchtet warm.'] })), { x: 47, y: 35, text: ['Eisbahn Winterquell'] }, { x: 24, y: 18, text: ['Osten: Eiswald'] }, { x: 58, y: 34 + 1, teil: 'schneemann', text: ['Der Schneemann schaut bei der Eisbahn zu.'] }],
    ecken: [{ x: 47, y: 35, w: 13, h: 9, name: 'Eisbahn' }, { x: 28, y: 2, w: 36, h: 23, name: 'Eiswald', plus: 1 }] },
  // Glutstein und Ascheweg
  glut: { breit: 66, offen: [[2, 22], [36, 37]], osttor: [9, 2],
    bau({ feld, setz, oval, weg }) {
      feld(26, 2, 38, 21, '.'); weg([[24, 9], [63, 9]]); weg([[23, 19], [60, 19]]); weg([[43, 9], [43, 19]]); feld(50, 2, 3, 21, '~');
      setz('T', [[28, 4], [38, 5], [38, 14], [62, 4], [47, 6], [47, 14], [62, 17], [28, 16], [40, 22]]); setz('S', [[40, 12], [55, 4], [47, 22], [61, 12], [30, 12]]);
      oval(46, 37.4, 17, 11.4, '~'); weg([[24, 36], [32, 36], [32, 31], [40, 31], [40, 42], [34, 42]]); weg([[40, 36], [50, 36], [50, 30], [57, 30], [57, 36]]); weg([[50, 36], [50, 44], [56, 44]]);
      oval(33.6, 43, 3.6, 2, '.'); oval(58, 36.6, 3, 2.6, '.'); oval(57.6, 44.4, 3.4, 2, '.'); oval(41, 30.6, 3, 1.8, '.', '~');
      for (const [x, y, a, b] of [[33, 43, 2.4, 1.2], [58.6, 36.6, 2, 1.8], [41.6, 30.4, 2, 1]]) oval(x, y, a, b, 'w', '.');
    },
    planken: [[50, 9, 3, 2], [50, 19, 3, 2]], felsen: [['h', 28, 63, 1], ['h', 28, 63, 24]],
    haeuser: [
      { id: 'glasblaeserei', name: 'Glasbläserei', teil: 'zuhause', x: 31, y: 5, w: 5, h: 4, text: ['Die Glasbläserei. Hier entstehen bunte Kugeln aus Sand und Hitze.'] },
      { id: 'steinhaus', name: 'Steinmuseum', teil: 'labor', x: 55, y: 4, w: 6, h: 5, text: ['Das Steinmuseum. Im Fenster liegt ein blauer Kristall aus der Alten Mine.'] },
      { id: 'badehaus', name: 'Badehaus', teil: 'strohhaus', x: 31, y: 15, w: 5, h: 4, text: ['Das Badehaus. Aus dem Schornstein steigt heißer Dampf.'] },
      { id: 'bergmannhaus', name: 'Bergmannshaus', teil: 'zuhause', x: 55, y: 15, w: 5, h: 4, text: ['An der Wand lehnt eine alte Spitzhacke.', 'Auf dem Schild steht: „Familie von Kuno und Karl“'] },
    ],
    leute: [
      { id: 'elif', bild: 'amira', name: 'Elif', x: 45, y: 12, dir: 'left', text: ['Vorsicht am Lavakanal! Zum Glück gibt es die Brücken.', 'Unten am Ascheweg führt ein Steinpfad mitten durch den Lavasee. Trau dich!'] },
      { id: 'hanna', bild: 'mila', name: 'Hanna', x: 54, y: 17, dir: 'down', text: ['Mein Onkel Karl ist in die Alte Mine gegangen und nicht zurückgekommen.', 'Kannst du nachsehen? Kuno sagt, der Eingang ist wieder frei.'] },
    ],
    dinge: [{ teil: 'faesser', x: 36, y: 18, w: 2, h: 1, b: 1.9, text: ['Kisten mit bunten Glaskugeln.'] }], laternen: [[42, 12], [42, 18], [49, 8], [53, 8], [49, 18], [53, 18]], kisten: [['lava', 58, 43, 120], ['asche', 34, 41, 80]],
    schilder: [{ x: 21, y: 38, text: ['Osten: Lavasee. Bitte auf dem Pfad bleiben!'] }, { x: 61, y: 11, text: ['Osten: Route 9, Alte Mine und Sonnenbucht'] }],
    ecken: [{ x: 28, y: 25, w: 38, h: 25, name: 'Lavasee', plus: 2 }] },
  // Minenpfad: Steinbruch
  mine: { breit: 62, offen: [[26, 27]],
    bau({ feld, setz, oval, weg }) {
      weg([[23, 26], [42, 26]]); feld(31, 4, 28, 21, '.'); feld(40, 24, 4, 3, '#'); feld(31, 19, 24, 1, 'K'); feld(35, 14, 24, 1, 'K'); feld(31, 9, 24, 1, 'K');
      oval(46, 34, 13, 5.6, '.', 'T'); feld(41, 27, 2, 4, '#'); oval(50, 35, 3.6, 1.8, '~');
      setz('S', [[34, 21], [48, 22], [57, 17], [44, 16], [38, 11], [50, 12], [33, 6], [54, 6], [39, 33], [44, 37]]); setz('T', [[31, 23], [58, 23], [58, 5], [32, 12]]);
      for (const [x, y, a, b] of [[38, 21.6, 3.4, 1.4], [53, 22, 3, 1.4], [49, 16.6, 4, 1.4], [44, 11.6, 4, 1.4], [40, 6, 4, 1.4], [38, 35.6, 3, 2], [54, 32, 3, 1.4]]) oval(x, y, a, b, 'w', '.');
    },
    felsen: [['h', 28, 59, 1]], haeuser: [],
    leute: [{ id: 'rocco', bild: 'gregor', name: 'Rocco', x: 40, y: 23, dir: 'down', text: ['Willkommen im Steinbruch! Drei Stufen geht es hinauf.', 'Runter kommst du mit einem Sprung, hoch nur an den Seiten.'] }],
    dinge: [...[[41, 35], [53, 36], [47, 31]].map(([x, y]) => ({ teil: 'kristall', x, y, w: 1, h: 1, b: 1.4, text: ['Ein blauer Kristall. Er schimmert von innen.'] })), { teil: 'faesser', x: 46, y: 23, w: 2, h: 1, b: 1.9, text: ['Kisten voller Steine.'] }], laternen: [[39, 24], [44, 27]], kisten: [['steinbruch', 56, 4, 100], ['kristallfeld', 57, 33, 80]],
    schilder: [{ x: 25, y: 28, text: ['Osten: Steinbruch und Kristallfeld'] }],
    ecken: [{ x: 28, y: 3, w: 34, h: 22, name: 'Steinbruch', plus: 1 }, { x: 28, y: 28, w: 34, h: 14, name: 'Kristallfeld', plus: 2 }] },
  // Sonnenbucht: Promenade und Leuchtturminsel
  bucht: { breit: 66, offen: [[2, 27]], meer: 28, osttor: [9, 2],
    bau({ feld, setz, oval, weg, KH }) {
      feld(26, 2, 38, 25, '.'); weg([[24, 9], [63, 9]]); weg([[24, 19], [60, 19]]); weg([[38, 9], [38, 26]]); feld(28, 24, 36, 4, '#'); feld(26, 24, 2, 3, '#'); feld(28, 28, 38, KH - 28, '~'); feld(25, 27, 5, 1, '~'); feld(36, 28, 6, 1, '#'); feld(54, 28, 7, 2, '#'); feld(56, 30, 4, 1, '#');
      oval(48.5, 34.6, 7, 3.6, '#'); setz('#', [[45, 31], [46, 31], [45, 32], [46, 32]]); feld(41, 12, 8, 1, 'b'); feld(41, 14, 8, 1, 'b'); feld(53, 12, 8, 1, 'b');
      setz('T', [[28, 4], [36, 4], [47, 4], [62, 6], [36, 14], [50, 15], [62, 15], [32, 22], [45, 22], [56, 22], [62, 22]]); setz('S', [[58, 25], [33, 25], [53, 34], [44, 35], [50, 4]]);
    },
    planken: [[45, 27, 2, 5]], felsen: [['h', 28, 63, 1]],
    haeuser: [
      { id: 'surfladen', name: 'Wellenladen', teil: 'fischerhaus', x: 30, y: 5, w: 5, h: 4, text: ['Der Wellenladen. Hier gibt es Schwimmreifen und Sonnenhüte.'] },
      { id: 'hotel', name: 'Hotel Sonne', teil: 'zuhause', x: 41, y: 5, w: 5, h: 4, text: ['Das Hotel Sonne. Alle Zimmer mit Blick aufs Meer.'] },
      { id: 'muschelhaus', name: 'Muschelhaus', teil: 'strohhaus', x: 55, y: 5, w: 5, h: 4, text: ['Das Muschelhaus. Die Wände sind voller bunter Muscheln.'] },
      { id: 'strandcafe', name: 'Strandcafé', teil: 'strohhaus', x: 41, y: 15, w: 5, h: 4, text: ['Das Strandcafé. Heute gibt es Pfannkuchen!'] },
      { id: 'leuchtturm2', name: 'Alter Leuchtturm', teil: 'leuchtturm', breit: 2.5, x: 49, y: 30, w: 3, h: 5, text: ['Der alte Leuchtturm. Oben brennt noch Licht.', 'An der Tür steht: „Achtung vor dem Wrack im Osten!“'] },
    ],
    leute: [
      { id: 'yusuf', bild: 'bruno', name: 'Leuchtturmwärter Yusuf', x: 47, y: 35, dir: 'left', text: ['Früher ist hier ein großes Schiff gesunken, die „Sturmvogel“.', 'Das Wrack liegt draußen an Route 10. Dort soll noch ein Schatz sein!'] },
      { id: 'mara', bild: 'pia', name: 'Mara', x: 41, y: 25, dir: 'down', text: ['Ich sammle Muscheln. Schon 42 Stück!'] },
    ],
    dinge: [{ teil: 'stand', x: 49, y: 18, w: 2, h: 1, b: 2.4, text: ['Kalte Limonade mit Minze.'] }, { teil: 'bank', x: 52, y: 18, w: 2, h: 1, b: 1.8, text: ['Eine Bank an der Promenade.'] }, { teil: 'bank', x: 56, y: 18, w: 2, h: 1, b: 1.8, text: ['Eine Bank an der Promenade.'] }, { teil: 'boot', x: 34, y: 31, w: 2, h: 1, b: 2.1, text: ['Ein Ruderboot.'] }, { teil: 'boot', x: 62, y: 33, w: 2, h: 1, b: 2.1, text: ['Ein Fischerboot. Es schaukelt.'] }],
    laternen: [[37, 12], [40, 18], [37, 23], [52, 21], [60, 18], [44, 26]], kisten: [['leuchtturm', 52, 36, 80]],
    schilder: [{ x: 25, y: 8, text: ['Osten: Promenade und Leuchtturminsel'] }, { x: 48, y: 26, text: ['Steg zur Leuchtturminsel'] }, { x: 61, y: 11, text: ['Osten: Route 11 in die Wüste', 'Bitte genug Wasser mitnehmen!'] }],
    ecken: [{ x: 28, y: 2, w: 38, h: 26, name: 'Promenade' }, { x: 40, y: 28, w: 18, h: 12, name: 'Leuchtturminsel' }] },
  // Meeressteg: noch mehr Inseln und das Wrack
  meer: { breit: 66, offen: [], meer: 0,
    bau({ feld, setz, oval }) {
      feld(26, 0, 40, 44, '~'); oval(33, 9.4, 7, 4, '.'); oval(34, 21.4, 6.4, 3.8, '.'); oval(54, 20.6, 7.6, 4.8, '.'); oval(54, 8, 8, 4.6, '.'); feld(26, 9, 4, 2, '.'); feld(24, 20, 3, 2, '.'); feld(28, 20, 4, 2, '.'); feld(46, 20, 3, 2, '.'); feld(38, 20, 3, 2, '.'); feld(46, 8, 3, 2, '.'); feld(38, 8, 2, 2, '.'); feld(33, 12, 2, 2, '.'); feld(33, 17, 2, 2, '.'); feld(53, 11, 2, 2, '.'); feld(53, 16, 2, 2, '.'); feld(53, 24, 2, 2, '.');
      oval(33, 35, 6, 4, '#'); oval(33, 35, 3.6, 2, '.');
      setz('T', [[29, 7], [37, 11], [30, 23], [38, 23], [50, 23], [58, 18], [60, 21], [49, 6], [58, 10]]); setz('S', [[35, 7], [56, 23], [52, 5], [30, 37], [36, 32]]);
      for (const [x, y, a, b] of [[33, 10, 2.6, 1.8], [35, 22.4, 3, 1.4], [57, 20, 2.4, 2], [51, 19.4, 2, 1.4], [55, 8.4, 3, 2], [33, 35, 3, 1.6]]) oval(x, y, a, b, 'w', '.');
    },
    planken: [[19, 9, 7, 2], [33, 14, 2, 4], [26, 20, 2, 2], [41, 20, 5, 2], [40, 8, 6, 2], [53, 13, 2, 4], [53, 26, 2, 6], [48, 32, 13, 4], [39, 34, 9, 2]],
    haeuser: [],
    leute: [{ id: 'piet', bild: 'hauke', name: 'Kapitän Piet', heilt: true, x: 50, y: 33, dir: 'down', text: ['Ahoi! Das war einmal mein Schiff, die „Sturmvogel“. Jetzt wohne ich hier.', 'Den Schatz darfst du gern haben. Gold kann man nicht essen!'] }],
    dinge: [{ teil: 'faesser', x: 48, y: 32, w: 2, h: 1, b: 1.9, text: ['Nasse Fässer. Hier drin ist nur noch Salzwasser.'] }, { teil: 'anker', x: 60, y: 34, w: 1, h: 1, b: 1.35, text: ['Der Anker der „Sturmvogel“.'] }, { teil: 'boot', x: 45, y: 37, w: 2, h: 1, b: 2.1, text: ['Das Rettungsboot der „Sturmvogel“.'] }],
    laternen: [[52, 32], [56, 32]], schilf: [[28, 12], [60, 24], [47, 23]], kisten: [['wrack', 58, 32, 200], ['nordinsel', 58, 6, 120]],
    schilder: [{ x: 28, y: 8, text: ['Osten: Vogelinseln und das Wrack der „Sturmvogel“'] }],
    ecken: [{ x: 45, y: 29, w: 17, h: 9, name: 'Wrack der Sturmvogel', plus: 1 }, { x: 26, y: 2, w: 40, h: 24, name: 'Vogelinseln', plus: 1 }] },
};
// Die Höhlen von innen. M ist Fels
const HOEHLEN = { // auch die Wüste: Gebiete ohne alten Teil. voll: womit das Gebiet erst mal gefüllt ist
  kristall: { breit: 56, hoch: 38,
    bau({ feld, setz, oval, weg, eis, KH }) {
      weg([[14, KH - 3], [14, 28]], '.'); oval(15, 27, 7, 4, '.'); weg([[20, 26], [30, 26]], '.'); oval(33, 27, 6, 4.6, '.'); oval(12, 14, 8, 5.6, '.'); weg([[12, 18], [12, 24]], '.'); oval(12, 13.6, 4.4, 2.6, '~'); weg([[19, 13], [24, 13]], '.');
      oval(26, 13, 3.6, 3, '.'); eis(EIS.klein, 34, 12); weg([[38, 21], [38, 24]], '.'); feld(35, 22, 6, 3, '.'); oval(40, 7, 9, 3.4, '.'); feld(36, 9, 3, 3, '.'); setz('.', [[37, 11], [39, 21], [39, 22]]);
      weg([[38, 28], [47, 28]], '.'); oval(48, 27, 4.6, 5.6, '.'); oval(49, 25, 2, 1.4, '~'); setz('S', [[10, 27], [30, 24], [45, 31], [24, 12]]); feld(14, KH - 2, 2, 2, 'A');
    },
    dinge: [...[[10, 25], [19, 29], [29, 29], [36, 30], [6, 12], [17, 10], [8, 18], [27, 11], [33, 6], [36, 5], [44, 5], [47, 7], [45, 24], [51, 29], [46, 31]].map(([x, y]) => ({ teil: 'kristall', x, y, w: 1, h: 1, b: 1.4, text: ['Ein Kristall. Er leuchtet ganz von allein.'] })), { teil: 'kristall', x: 40, y: 5, w: 2, h: 1, b: 1.4, text: ['Der größte Kristall von allen! Er summt leise, wenn dein Spark näher kommt.'] }],
    leute: [{ id: 'gisela', bild: 'linde', name: 'Kristallforscherin Gisela', heilt: true, x: 17, y: 25, dir: 'down', text: ['Oh, Besuch! Die Eiszapfen am Eingang sind endlich geschmolzen.', 'Ruht euch aus. Ganz hinten, hinter dem Eis, leuchtet es am hellsten.'] }],
    kisten: [['kristall', 43, 7, 200], ['hoehlensee', 5, 15, 100]], schilder: [{ x: 13, y: 30, text: ['Kristallhöhle', 'Hier können überall wilde Sparks auftauchen!'] }] },
  stollen: { breit: 56, hoch: 38,
    bau({ feld, setz, oval, weg, irrgarten, KH }) {
      weg([[14, KH - 3], [14, 26]], '.'); weg([[6, 26], [26, 26]], '.'); oval(8, 26, 4, 3, '.'); weg([[14, 26], [14, 20]], '.'); irrgarten(5, 5, 10, 7, 'M', 77, [[14, 19], [15, 19], [25, 12]], [4, 6]); setz('.', [[14, 18], [15, 18]]);
      weg([[26, 12], [32, 12]], '.'); setz('.', [[26, 12]]); oval(36, 12, 6, 5, '.'); oval(37, 12, 2.4, 1.8, '~'); weg([[26, 26], [40, 26]], '.'); oval(43, 27, 7, 4.6, '.'); weg([[36, 16], [36, 22], [44, 22], [44, 24]], '.'); weg([[41, 10], [47, 10]], '.'); oval(48, 9, 4, 4, '.'); setz('S', [[42, 30], [47, 25], [10, 28], [33, 9]]); feld(14, KH - 2, 2, 2, 'A');
    },
    dinge: [{ teil: 'faesser', x: 5, y: 25, w: 2, h: 1, b: 1.9, text: ['Alte Kisten. Darauf steht: „Kuno und Karl“'] }, { teil: 'faesser', x: 45, y: 29, w: 2, h: 1, b: 1.9, text: ['Kisten voller Kristalle.'] }, ...[[9, 24], [40, 25], [48, 28], [34, 15], [40, 14], [45, 8], [50, 11], [20, 25]].map(([x, y]) => ({ teil: 'kristall', x, y, w: 1, h: 1, b: 1.4, text: ['Ein Kristall steckt im Fels.'] }))],
    leute: [{ id: 'karl', bild: 'gregor', name: 'Bergmann Karl', heilt: true, x: 48, y: 8, dir: 'down', text: ['Klopf, klopf, klopf ... Oh! Du hast mich gehört?', 'Ich bin Karl, Kunos Bruder. Ich habe eine Kristallader gefunden und ganz die Zeit vergessen!', 'Sag Hanna, dass ich zum Abendessen komme.'] }],
    kisten: [['stollen', 50, 8, 200], ['ader', 45, 27, 120], ['irrstollen', 8, 10, 120]], schilder: [{ x: 17, y: 27, text: ['Alte Mine', 'Links: Lager. Geradeaus: alte Gänge. Rechts: Kristallader'] }] },
  // Die Wüste östlich von Sonnenbucht. oase: grüne Flächen [x, y, Halbmesser, Halbmesser]. q ist Treibsand: Er zieht nach unten. U ist ein Loch, das in den Tempel führt
  wueste: { breit: 78, hoch: 60, voll: '.', oase: [[38, 36.4, 11.5, 6.4], [9, 51, 5, 3.4]],
    bau({ k, KH, feld, setz, oval, weg }) {
      feld(0, 58, 78, 2, 'F'); feld(0, 30, 2, 2, 'W'); weg([[2, 30], [54, 30]]); weg([[39, 18], [39, 30]]); weg([[45, 30], [45, 51]]); weg([[45, 41], [53, 41]]); weg([[39, 51], [45, 51]]); weg([[54, 24], [54, 46]]); weg([[54, 23], [73, 23]]); weg([[54, 45], [73, 45]]);
      oval(38, 36.4, 7.4, 3.2, '~'); oval(9, 51, 2.8, 1.7, '~');
      // Dünen im Nordwesten: Stufen, von denen man nach unten springt
      feld(3, 9, 16, 1, 'K'); feld(8, 15, 15, 1, 'K'); feld(3, 21, 15, 1, 'K'); feld(5, 26, 13, 1, 'K');
      for (const [x, y, a, b] of [[10, 6, 4, 1.8], [18, 12.4, 3.4, 1.6], [8, 18.4, 4, 1.8], [19, 24, 3, 1.8], [8, 36, 4, 2.4], [17, 41, 4, 2.4], [7, 44, 3, 1.8], [19, 52, 3.4, 2.6], [30, 8, 4, 2.4], [44, 14, 5, 2.4], [57, 7, 5, 2.6], [67, 15, 5, 2.6], [32, 17, 3, 1.6], [62, 51, 4.4, 2.4], [70, 54, 3.4, 2]]) oval(x, y, a, b, 'w', '.');
      // Treibsand: Steine halten auf, dann kann man zur Seite
      feld(57, 25, 17, 20, 'q'); feld(60, 33, 2, 2, '.'); feld(65, 39, 2, 2, '.');
      setz('S', [[60, 31], [61, 31], [59, 35], [69, 29], [69, 30], [68, 35], [64, 28], [72, 33], [58, 40], [63, 37], [71, 41], [66, 27], [62, 40]]); setz('U', [[69, 38]]);
      setz('T', [[29, 33], [28, 36], [29, 39], [33, 41], [43, 41], [47, 35], [50, 34], [5, 49], [13, 49], [5, 53], [12, 53]]);
      setz('S', [[5, 13], [21, 7], [15, 12], [21, 19], [4, 29], [12, 34], [21, 36], [4, 40], [13, 46], [21, 46], [16, 56], [28, 48], [34, 56], [28, 12], [36, 6], [49, 7], [52, 17], [63, 11], [70, 8], [60, 18], [50, 46], [51, 53], [57, 49], [66, 49], [73, 50], [66, 56], [58, 56], [49, 25], [25, 24]]);
      for (let y = 2; y < KH - 2; y++) for (let x = 2; x < 76; x++) if (k[y][x] === '.' && zufallFeld(x + 40, y) > .94) k[y][x] = '*';
    },
    felsen: [['h', 0, 77, 1], ['v', 0, 2, 28], ['v', 0, 33, 57], ['v', 76, 2, 57], ['h', 0, 77, 59], ['h', 26, 38, 21], ['h', 41, 52, 21], ['h', 26, 35, 45], ['v', 24, 3, 19], ['h', 47, 53, 48]],
    haeuser: [
      { id: 'wuestenhaus', name: 'Heilhaus', teil: 'heilhaus', heil: true, x: 27, y: 26, w: 5, h: 4, text: ['Das Heilhaus von Sandrose. Drinnen ist es angenehm kühl.'] },
      { id: 'karawane', name: 'Karawanenzelt', teil: 'zelt', x: 34, y: 26, w: 5, h: 4, text: ['Das große Karawanenzelt. Hier ruhen sich Reisende aus.'] },
      { id: 'sandball', name: 'Sandballstube', teil: 'ballladen', laden: true, x: 47, y: 25, w: 6, h: 5, text: ['Die Sandballstube von Sandrose.'] },
      { id: 'teppichhaus', name: 'Teppichhaus', teil: 'lehmhaus', x: 49, y: 37, w: 5, h: 4, text: ['Das Teppichhaus. Auf jedem Teppich ist ein anderer Spark zu sehen.'] },
      { id: 'tempel', hinein: true, teil: 'tempel', x: 35, y: 46, w: 8, h: 5, text: ['Der Sonnentempel.'] },
    ],
    leute: [
      { id: 'safiya', bild: 'zara', name: 'Safiya', x: 33, y: 32, dir: 'down', text: ['Willkommen in Sandrose, der Stadt an der Oase!', 'Im Norden tobt immer ein Sandsturm. Dort sind die wilden Sparks besonders stark.'] },
      { id: 'idris', bild: 'gregor', name: 'Idris', x: 56, y: 24, dir: 'down', text: ['Vorsicht, Treibsand! Er zieht dich immer nach unten.', 'Vor einem Stein bleibst du stehen. Dann kannst du zur Seite gehen.', 'Einmal bin ich in ein Loch gefallen. Du glaubst nicht, wo ich gelandet bin!'] },
      { id: 'noor', bild: 'mila', name: 'Noor', x: 31, y: 41, dir: 'up', text: ['Das Wasser der Oase kommt tief aus der Erde.', 'Meine Oma sagt, unter dem Sand liegt eine ganze Stadt.'] },
      { id: 'tarik', bild: 'bruno', name: 'Tarik', x: 6, y: 32, dir: 'up', text: ['Puh, so viel Sand! Folge dem festen Weg nach Osten, dann kommst du nach Sandrose.', 'Von den Dünen im Norden kannst du herunterspringen. Ganz oben steht eine alte Kiste.'] },
    ],
    dinge: [{ teil: 'stand', x: 41, y: 29, w: 2, h: 1, b: 2.4, text: ['Datteln, Feigen und kühler Tee.'] }, { teil: 'bank', x: 36, y: 32, w: 2, h: 1, b: 1.8, text: ['Eine Bank mit Blick auf die Oase.'] }, { teil: 'kruege', x: 47, y: 40, w: 2, h: 1, b: 1.8, text: ['Große Krüge mit kühlem Wasser.'] }, { teil: 'kruege', x: 33, y: 43, w: 2, h: 1, b: 1.8, text: ['Damit holen die Leute Wasser aus der Oase.'] },
      ...[[29, 14], [66, 20], [9, 40], [54, 51]].map(([x, y]) => ({ teil: 'knochen', x, y, w: 3, h: 1, b: 3.2, text: ['Alte Knochen. Wie lange die wohl schon hier liegen?'] })),
      ...[[31, 53], [47, 55], [63, 48], [40, 11]].map(([x, y]) => ({ teil: 'saeulen', x, y, w: 2, h: 1, b: 2.2, text: ['Eine zerbrochene Säule. Hier stand früher eine große Stadt.'] })),
      ...[[34, 51], [44, 50]].map(([x, y]) => ({ teil: 'feuer', x, y, w: 1, h: 1, b: 1.1, text: ['Das Feuer brennt, obwohl niemand Holz nachlegt.'] })),
      ...[[34, 5], [47, 5], [55, 12], [63, 5], [71, 18], [61, 54], [73, 47], [15, 36], [6, 24]].map(([x, y]) => ({ teil: 'fels', x, y, w: 2, h: 1, b: 1.8, text: ['Ein großer Stein, vom Wind ganz glatt geschliffen.'] }))],
    laternen: [[26, 29], [43, 29], [42, 32], [47, 43], [38, 24]], schilf: [[31, 34], [44, 38], [36, 39], [11, 50]],
    kisten: [['duene', 5, 4, 120], ['sturm', 72, 4, 200], ['sandinsel', 61, 33, 160], ['felsental', 73, 56, 160], ['quelle', 4, 51, 100]],
    schilder: [{ x: 5, y: 29, text: ['Route 11: Dünenweg', 'Osten: Sandrose, die Stadt an der Oase', 'Westen: zurück nach Sonnenbucht'] }, { x: 41, y: 23, text: ['Norden: Sturmwüste. Augen zu und durch!'] }, { x: 56, y: 22, text: ['Osten: Treibsand', 'Betreten auf eigene Gefahr!'] }, { x: 47, y: 50, text: ['Westen: Sonnentempel'] }],
    ecken: [{ x: 25, y: 2, w: 53, h: 19, name: 'Sturmwüste', plus: 2, sturm: true }, { x: 55, y: 22, w: 23, h: 25, name: 'Treibsand' }, { x: 50, y: 47, w: 28, h: 12, name: 'Felsental', plus: 2 }, { x: 0, y: 22, w: 24, h: 22, name: 'Dünenweg', route: 11 }, { x: 24, y: 44, w: 26, h: 15, name: 'Vor dem Sonnentempel' }] },
  // Der Sonnentempel: Die Platten 1 bis 9 bringen einen in andere Räume (WEGE.tempel)
  tempel: { breit: 56, hoch: 40,
    bau({ KH, feld, setz, oval, weg }) {
      weg([[14, KH - 3], [14, 30]], '.'); feld(8, 25, 14, 8, '.'); setz('S', [[10, 27], [19, 27], [10, 30], [19, 30]]); weg([[21, 28], [28, 28]], '.'); feld(28, 25, 9, 7, '.');
      setz('1', [[29, 26]]); setz('2', [[32, 26]]); setz('3', [[35, 26]]);
      feld(5, 13, 10, 7, '.'); setz('4', [[6, 14]]); setz('5', [[13, 14]]); setz('S', [[9, 16], [10, 16]]);
      feld(21, 13, 10, 7, '.'); setz('6', [[22, 14]]); setz('7', [[29, 14]]); setz('S', [[25, 14], [26, 18]]);
      feld(5, 4, 8, 5, '.'); setz('8', [[6, 5]]);
      oval(43, 11, 8.6, 6.4, '.'); setz('9', [[43, 16]]); setz('S', [[39, 11], [47, 11], [39, 14], [47, 14]]);
      feld(43, 27, 9, 7, '.'); setz('0', [[50, 32]]);
      feld(14, KH - 2, 2, 2, 'A');
    },
    dinge: [...[[8, 25], [21, 25], [28, 31], [36, 31], [5, 19], [14, 19], [21, 19], [30, 19], [12, 8], [40, 7], [46, 7], [37, 11], [49, 11], [43, 27], [51, 27]].map(([x, y]) => ({ teil: 'feuer', x, y, w: 1, h: 1, b: 1.1, text: ['Eine Feuerschale. Wer hat sie wohl angezündet?'] }))],
    leute: [{ id: 'amina', bild: 'amira', name: 'Forscherin Amina', heilt: true, x: 17, y: 26, dir: 'down', text: ['Unglaublich, oder? Dieser Tempel ist uralt!', 'Die leuchtenden Platten bringen dich in andere Räume. Aber nicht jede ist die richtige.', 'Ruht euch erst mal aus.'] }],
    kisten: [['tempelraum', 9, 5, 160], ['sonne', 43, 8, 300], ['kammer', 47, 28, 240]], schilder: [{ x: 13, y: 31, text: ['Sonnentempel', 'An der Wand steht: „Zweimal die Sonne von rechts, dann öffnet sich ihr Saal.“'] }] },
};
if (typeof module !== 'undefined') module.exports = { OSTEN, HOEHLEN, EIS, werkzeug, zufallFeld };
