const test = require('node:test'), assert = require('node:assert');
const { GEBIETE, NORD, ANKUNFT, gebietVon, KARTE, KW, KH, HAEUSER, LEUTE, SCHILDER, STARTER, DRAUSSEN, START, DIR, tuer, frei, wasIst } = require('../welt/karte.js');
const laufe = (...von) => {
  const da = new Set(von.map(p => p.x + ',' + p.y)), offen = [...von];
  while (offen.length) { const p = offen.pop(); for (const [a, b] of Object.values(DIR)) { const x = p.x + a, y = p.y + b, s = x + ',' + y; if (frei(x, y) && !da.has(s)) { da.add(s); offen.push({ x, y }); } } }
  return da;
};
const tal = laufe(START), schnee = laufe(ANKUNFT.schnee), erreicht = new Set([...tal, ...schnee]);
const daneben = o => Object.values(DIR).some(([a, b]) => erreicht.has((o.x + a) + ',' + (o.y + b)));
test('Karte hat überall die richtige Größe', () => { assert.equal(KARTE.length, KH); assert.ok(KARTE.every(r => r.length === KW)); });
test('Start ist begehbar', () => assert.ok(frei(START.x, START.y)));
test('alle Leute, Schilder, Starter und Türen sind erreichbar und haben Text', () => {
  for (const o of [...LEUTE, ...SCHILDER, ...STARTER, ...DRAUSSEN, ...HAEUSER.map(tuer)]) { assert.ok(daneben(o), JSON.stringify(o)); const w = wasIst(o.x, o.y); assert.ok((w.text || w.vor).length); }
});
test('niemand steht in Wand, Wasser oder Baum', () => { for (const o of [...LEUTE, ...SCHILDER, ...STARTER, ...DRAUSSEN]) assert.ok('.*#'.includes(KARTE[o.y][o.x]), JSON.stringify(o)); });
test('jedes hohe Gras und das Tor sind erreichbar', () => { KARTE.forEach((r, y) => r.forEach((c, x) => { if (c === 'w') assert.ok(erreicht.has(x + ',' + y), x + ',' + y); })); assert.ok(daneben({ x: 20, y: 1 })); });
test('man kann die Karte nicht verlassen', () => { for (const s of erreicht) { const [x, y] = s.split(',').map(Number); assert.ok(x > 0 && y > 0 && x < KW - 1 && y < KH - 1); } });
test('ohne Partner ist der Weg nach Norden zu, mit Partner offen', () => {
  const { setzePartner, gesperrt, aufWiese } = require('../welt/karte.js');
  assert.ok(gesperrt(14, 22) && gesperrt(15, 22)); assert.equal(aufWiese().length, 3);
  setzePartner('lavimp'); assert.ok(!gesperrt(14, 22)); assert.equal(aufWiese().length, 2); assert.ok(frei(13, 27)); assert.equal(wasIst(13, 27), undefined);
  setzePartner('quatsch'); assert.ok(gesperrt(14, 22)); assert.equal(aufWiese().length, 3);
});
test('nur die Lücke im Zaun führt nach Norden', () => { for (let x = 0; x < KW; x++) if (frei(x, 22)) assert.ok(x >= 13 && x <= 16); });

test('sechs Spielfiguren mit eigenem Bild und Namen', () => {
  const { HELDEN } = require('../welt/karte.js'), fs = require('node:fs'), path = require('node:path');
  assert.equal(HELDEN.length, 6); assert.equal(new Set(HELDEN.map(h => h.name)).size, 6);
  for (const h of HELDEN) { assert.ok(h.info); assert.ok(fs.existsSync(path.join(__dirname, '../welt/bilder', h.id + '.webp')), h.id); }
});

test('Tal und Schnee sind zu Fuß getrennt, jedes Gebiet bleibt für sich', () => {
  for (const [weg, id] of [[tal, 'gruen'], [schnee, 'schnee']]) for (const s of weg) assert.equal(gebietVon(+s.split(',')[1]).id, id, s);
  assert.equal(GEBIETE[0].bis, NORD); assert.equal(GEBIETE[1].bis, KH);
});
test('beide Ankunftsplätze sind frei und der Ausgang im Schnee ist erreichbar', () => {
  for (const a of Object.values(ANKUNFT)) assert.ok(frei(a.x, a.y)); assert.ok(tal.has(ANKUNFT.gruen.x + ',' + ANKUNFT.gruen.y));
  assert.ok([...schnee].some(s => { const [x, y] = s.split(',').map(Number); return KARTE[y][x] === 'A'; }));
});
test('jedes Gebiet hat ein Heilhaus', () => { for (const g of GEBIETE) { const h = HAEUSER.filter(h => h.heil && gebietVon(h.y) === g); assert.equal(h.length, 1); assert.ok(frei(tuer(h[0]).x, tuer(h[0]).y + 1)); } });
