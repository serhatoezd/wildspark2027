const test = require('node:test'), assert = require('node:assert');
const { KARTE, KW, KH, HAEUSER, LEUTE, SCHILDER, STARTER, DRAUSSEN, START, DIR, tuer, frei, wasIst } = require('../welt/karte.js');
const erreicht = new Set([START.x + ',' + START.y]), offen = [START];
while (offen.length) { const p = offen.pop(); for (const [a, b] of Object.values(DIR)) { const x = p.x + a, y = p.y + b, s = x + ',' + y; if (frei(x, y) && !erreicht.has(s)) { erreicht.add(s); offen.push({ x, y }); } } }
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
