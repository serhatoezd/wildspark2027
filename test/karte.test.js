const test = require('node:test'), assert = require('node:assert');
const { GEBIETE, NORD, WEITE, SEE, BLUETE, MEER, sprungVon, WEGE, gebietVon, KARTE, KW, KH, HAEUSER, DINGE, LEUTE, SCHILDER, STARTER, START, DIR, tuer, frei, wasIst, ortVon, INSEL, inselOrt, inselPunkt } = require('../welt/karte.js');
const laufe = (...von) => {
  const da = new Set(von.map(p => p.x + ',' + p.y)), offen = [...von];
  while (offen.length) { const p = offen.pop(); for (const [a, b] of Object.values(DIR)) { const x = p.x + a, y = p.y + b, s = x + ',' + y; if (frei(x, y) && !da.has(s)) { da.add(s); offen.push({ x, y }); } } }
  return da;
};
const tal = laufe(START), schnee = laufe(WEGE.see.G), see = laufe(WEGE.weite.G), weite = laufe(WEGE.gruen.G, WEGE.weite.P), bluete = laufe(WEGE.weite.W), hain = laufe(WEGE.bluete.O), quell = laufe(WEGE.hain.G), glut = laufe(WEGE.schnee.O), mine = laufe(WEGE.glut.O), bucht = laufe(WEGE.mine.A), meer = laufe(WEGE.bucht.A), erreicht = new Set([tal, schnee, weite, see, bluete, hain, quell, glut, mine, bucht, meer].flatMap(s => [...s]));
const daneben = o => Object.values(DIR).some(([a, b]) => erreicht.has((o.x + a) + ',' + (o.y + b)));
test('Karte hat überall die richtige Größe', () => { assert.equal(KARTE.length, KH); assert.ok(GEBIETE.every(g => KARTE.slice(g.von, g.bis).every(r => r.length === (g.breit || KW)))); });
test('Start ist begehbar', () => assert.ok(frei(START.x, START.y)));
test('alle Leute, Schilder, Starter und Türen sind erreichbar und haben Text', () => {
  for (const o of [...LEUTE, ...SCHILDER, ...STARTER, ...HAEUSER.map(tuer)]) { assert.ok(daneben(o), JSON.stringify(o)); const w = wasIst(o.x, o.y); assert.ok(w.text.length); }
});
test('niemand steht in Wand, Wasser oder Baum', () => { for (const o of [...LEUTE, ...SCHILDER, ...STARTER]) assert.ok('.*#B'.includes(KARTE[o.y][o.x]), JSON.stringify(o)); });
test('jedes hohe Gras und das Tor sind erreichbar', () => { KARTE.forEach((r, y) => r.forEach((c, x) => { if (c === 'w') assert.ok(erreicht.has(x + ',' + y), x + ',' + y); })); assert.ok(daneben({ x: 20, y: 1 })); });
test('man kann die Karte nicht verlassen', () => { for (const s of erreicht) { const [x, y] = s.split(',').map(Number); assert.ok(x > 0 && y > 0 && x < KARTE[y].length - 1 && y < KH - 1); } });
test('ohne Partner ist der Weg nach Norden zu, mit Partner offen', () => {
  const { setzePartner, gesperrt, aufWiese } = require('../welt/karte.js');
  assert.ok(gesperrt(14, 22) && gesperrt(15, 22)); assert.equal(aufWiese().length, 3);
  setzePartner('lunignis'); assert.ok(!gesperrt(14, 22)); assert.equal(aufWiese().length, 2); assert.ok(frei(13, 27)); assert.equal(wasIst(13, 27), undefined);
  setzePartner('quatsch'); assert.ok(gesperrt(14, 22)); assert.equal(aufWiese().length, 3);
});
test('nur die Lücke im Zaun führt nach Norden', () => { for (let x = 0; x < KW; x++) if (frei(x, 22)) assert.ok(x >= 13 && x <= 16); });

test('die Spielfigur Kael hat ihr Laufbild', () => {
  const { HELD } = require('../welt/karte.js'), fs = require('node:fs'), path = require('node:path');
  for (const ordner of ['bilder', 'pixel']) assert.ok(fs.existsSync(path.join(__dirname, '../welt', ordner, HELD + '.webp')), ordner);
});

const WELT = [['gruen', tal], ['schnee', schnee], ['weite', weite], ['see', see], ['bluete', bluete], ['hain', hain], ['quell', quell], ['glut', glut], ['mine', mine], ['bucht', bucht], ['meer', meer]];
test('die Gebiete sind zu Fuß getrennt und liegen lückenlos untereinander', () => {
  for (const [id, weg] of WELT) for (const s of weg) assert.equal(gebietVon(+s.split(',')[1]).id, id, s);
  GEBIETE.forEach((g, i) => assert.equal(g.von, i ? GEBIETE[i - 1].bis : 0)); assert.equal(GEBIETE.at(-1).bis, KH); assert.equal(GEBIETE[1].von, NORD); assert.equal(GEBIETE[2].von, WEITE); assert.equal(GEBIETE[4].von, BLUETE);
});
test('Reihenfolge: Tal, Flüsterwald, Goldhain, Uferweg, Perlhafen, dann erst Schnee', () => {
  assert.equal(gebietVon(WEGE.gruen.G.y).id, 'weite'); assert.equal(gebietVon(WEGE.weite.G.y).id, 'see'); assert.equal(gebietVon(WEGE.see.G.y).id, 'schnee'); assert.equal(gebietVon(WEGE.see.A.y).id, 'weite'); assert.equal(GEBIETE[3].von, SEE); assert.equal(gebietVon(WEGE.weite.A.y).id, 'gruen'); assert.equal(gebietVon(WEGE.schnee.A.y).id, 'see');
  assert.equal(ortVon(WEGE.gruen.G.y).name, 'Flüsterwald'); assert.equal(ortVon(WEGE.schnee.A.y).name, 'Perlhafen');
  assert.equal(ortVon(WEGE.weite.W.y).name, 'Honigwiese'); assert.equal(ortVon(WEGE.bluete.A.y).name, 'Flüsterwald'); assert.equal(ortVon(BLUETE + 10).name, 'Blütental');
});
test('jedes Tor und jeder Ausgang ist erreichbar, jede Ankunft frei', () => {
  for (const [id, weg] of WELT) for (const [feld, a] of Object.entries(WEGE[id])) { assert.ok(frei(a.x, a.y)); assert.ok([...weg].some(s => { const [x, y] = s.split(',').map(Number); return KARTE[y][x] === feld || KARTE[y - 1]?.[x] === feld; }), id + feld); }
});
test('von Lichtenau einmal um die Insel und zurück, jeder Weg führt auch wieder heraus', () => {
  let id = 'gruen'; const folge = []; for (const t of 'GWOGGOOAAA') { folge.push(id); const z = WEGE[id][t]; assert.ok(z, id + t); id = gebietVon(z.y).id; } assert.equal(id, 'gruen'); assert.deepEqual(folge, ['gruen', 'weite', 'bluete', 'hain', 'quell', 'schnee', 'glut', 'mine', 'bucht', 'meer']);
  for (const [a, w] of Object.entries(WEGE)) for (const z of Object.values(w)) assert.ok(Object.values(WEGE[gebietVon(z.y).id]).some(r => gebietVon(r.y).id === a), a);
  assert.equal(WEGE.gruen.A.erst, 'meer');
});
test('jedes Gebiet mit einer Stadt hat ein Heilhaus mit freiem Platz davor, in den anderen heilt jemand', () => { for (const g of GEBIETE) { if (['hain', 'mine', 'meer'].includes(g.id)) { assert.ok(LEUTE.some(l => l.heilt && gebietVon(l.y) === g)); continue; } const h = HAEUSER.filter(h => h.heil && gebietVon(h.y) === g); assert.equal(h.length, 1); assert.ok(frei(tuer(h[0]).x, tuer(h[0]).y + 1)); } });
test('die Ruine erreicht man nur durch den Pilzkreis, dort sind die Sparks stärker', () => {
  const { eckeVon } = require('../welt/karte.js'), zuFuss = laufe(WEGE.gruen.G); assert.ok(!zuFuss.has(WEGE.weite.P.x + ',' + WEGE.weite.P.y)); assert.ok(zuFuss.has(WEGE.weite.Q.x + ',' + WEGE.weite.Q.y)); assert.equal(eckeVon(WEGE.weite.P.x, WEGE.weite.P.y).plus, 4);
});
test('Kanten: nur nach unten, und man landet nie in einer Falle', () => {
  let n = 0; KARTE.forEach((r, y) => r.forEach((c, x) => { if (c !== 'K') return; assert.ok(!frei(x, y)); for (const d of ['up', 'left', 'right']) assert.ok(!sprungVon(x, y - 1, d)); if (erreicht.has(x + ',' + (y - 1)) && sprungVon(x, y - 1, 'down')) { n++; assert.ok(erreicht.has(x + ',' + (y + 2 - 1)), x + ',' + y); } })); assert.ok(n > 10);
});
test('jedes Ding ist erreichbar und überlappt nichts', () => {
  const alle = new Set(); for (const d of DINGE) { let nah = false; for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) { assert.ok('D~'.includes(KARTE[y][x]), d.teil); assert.ok(!alle.has(x + ',' + y)); alle.add(x + ',' + y); assert.ok(wasIst(x, y).fund ? wasIst(x, y).ep > 0 : wasIst(x, y).text.length); for (const [a, b] of Object.values(DIR)) nah ||= erreicht.has((x + a) + ',' + (y + b)); } if (d.teil !== 'boot') assert.ok(nah, JSON.stringify(d)); }
});

test('Weltkarte: jede Reihe hat einen Ort und einen Platz auf der Insel, der Weg macht keine Sprünge', () => {
  for (const g of GEBIETE) { let vorher = null; for (let y = g.von; y < g.bis; y++) {
    const o = inselOrt(y), [x, z] = inselPunkt(15, y); assert.ok(o, 'Reihe ' + y); assert.ok(x > 100 && x < 1400 && z > 100 && z < 950, `Reihe ${y}: ${x},${z}`);
    if (vorher) assert.ok(Math.hypot(x - vorher[0], z - vorher[1]) < 40, 'Sprung bei Reihe ' + y); vorher = [x, z];
  } }
  // Auch durch die Tore geht es auf der Insel ohne großen Sprung weiter. Route 4 zweigt vor Perlhafen von Route 3 ab.
  for (const [a, b, weit] of [['gruen', 'weite', 30], ['weite', 'see', 30], ['see', 'schnee', 200]]) { const p = inselPunkt(15, GEBIETE.find(g => g.id === a).von), q = inselPunkt(15, GEBIETE.find(g => g.id === b).bis - 1); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) < weit, `${a} → ${b}`); }
  for (const o of INSEL.orte) assert.ok(o.info || o.wild || o.bald, o.name);
});
test('zehn Routen verbinden die Städte, Karte und Ortsnamen im Spiel stimmen überein', () => {
  assert.deepEqual(INSEL.orte.filter(o => o.route && !o.bald).map(o => o.route).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (let y = 0; y < KH; y++) assert.equal(ortVon(y).route, inselOrt(y).route, 'Reihe ' + y);
});
