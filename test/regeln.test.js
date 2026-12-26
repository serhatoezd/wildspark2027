const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const R = require('../welt/regeln.js'), { STARTER, LEGENDEN } = require('../welt/karte.js');
const zufall = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
// Eine Runde wie im Spiel: Zwang, Reihenfolge, Zustände, Rundenende
function runde(a, b, x, y, z) {
  x = R.zwang(a) || x; y = R.zwang(b) || y; const zug = [[x, a, b], [y, b, a]]; if (!R.zuerst(a, b, z, x, y)) zug.reverse();
  for (const [m, v, n] of zug) if (v.kp > 0 && n.kp > 0) { if (R.vorZug(v, z).darf && !m.pause) R.fuehreAus(m, v, n, z); }
  for (const [k, n] of [[b, a], [a, b]]) if (k.kp > 0 && n.kp > 0) R.rundenEnde(k);
  for (const k of [a, b]) { assert.ok(Number.isInteger(k.kp) && k.kp >= 0 && k.kp <= k.max, k.name + k.kp); for (const w of ['kraft', 'schutz', 'eile', 'blick']) assert.ok(Math.abs(k[w]) <= 3); } assert.ok(a.kp > 0 || b.kp > 0, 'beide erschöpft');
}
function kampf(s, st, y, z) {
  const ich = R.kaempfer(s, st.lvl, st.kp, R.ATTACKEN[s.id]), w = R.wildesMonster(y, z); let runden = 0;
  while (ich.kp > 0 && w.kp > 0) {
    runden++; assert.ok(runden < 80, 'Kampf endet nicht');
    const a = R.wirkung(ich.el, w.el) < 1 ? ich.att[0] : ich.att[1], b = R.wildWahl(w, ich, z);
    runde(ich, w, a, b, z);
  }
  return { sieg: ich.kp > 0, runden, kp: ich.kp, max: ich.max, lvl: w.lvl };
}
test('Wasser schlägt Feuer, Feuer schlägt Pflanze, Pflanze schlägt Wasser', () => {
  assert.ok(R.wirkung('wasser', 'feuer') > 1 && R.wirkung('feuer', 'pflanze') > 1 && R.wirkung('pflanze', 'wasser') > 1);
  assert.ok(R.wirkung('feuer', 'wasser') < 1 && R.wirkung('pflanze', 'feuer') < 1 && R.wirkung('wasser', 'pflanze') < 1 && R.wirkung('feuer', 'feuer') < 1); assert.equal(R.wirkung('normal', 'feuer'), 1);
});
test('jede Art hat vier Attacken, jedes wilde Monster ein Bild', () => {
  for (const s of STARTER) assert.equal(R.ATTACKEN[s.id].length, 4);
  for (const w of STARTER) for (const t of ['', '-hinten']) assert.ok(fs.existsSync(path.join(__dirname, '../welt/bilder', w.id + t + '.webp')), w.id + t);
});
test('Kämpfe auf der ersten Wiese sind mit vollem Partner gut zu schaffen', () => {
  for (const s of STARTER) { const z = zufall(42); let g = 0, r = 0, k = 0; for (let i = 0; i < 3000; i++) { const e = kampf(s, R.neuerStand(s), 16, z); g += e.sieg; r += e.runden; k += e.kp / e.max; }
    console.log(s.name, 'Siege', (g / 30).toFixed(1) + '%', 'Runden', (r / 3000).toFixed(1), 'KP übrig', (k / 30).toFixed(0) + '%');
    assert.ok(g / 3000 > .9, s.name + g); assert.ok(r / 3000 > 2 && r / 3000 < 7); }
});
test('Hilfsattacken wirken und sind begrenzt', () => {
  const s = STARTER.find(s => s.id === 'chompetal'), ich = R.kaempfer(s, 5, 5, R.ATTACKEN.chompetal), w = R.wildesMonster(16, () => .5), a = ich.att[3];
  assert.ok(R.fuehreAus(a, ich, w, Math.random).wert > 5); R.fuehreAus(a, ich, w, Math.random); assert.ok(ich.kp <= ich.max); assert.equal(R.fuehreAus(a, ich, w, Math.random).art, 'leer');
});
test('Erfahrung bringt Level und mehr KP, auch mehrere auf einmal', () => {
  const s = STARTER[0], st = R.neuerStand(s), kp = st.kp; assert.deepEqual(R.bekommeEP(s, st, R.epBis(5) - 1), []); assert.deepEqual(R.bekommeEP(s, st, 1), [6]); assert.equal(st.ep, 0); assert.ok(st.kp > kp);
  assert.deepEqual(R.bekommeEP(s, st, R.epBis(6) + R.epBis(7)), [7, 8]); R.bekommeEP(s, st, 1e6); assert.equal(st.lvl, R.MAX_LEVEL); assert.equal(st.ep, 0);
});
test('kaputte Spielstände werden repariert', () => {
  const s = STARTER[1]; for (const k of [undefined, null, {}, { lvl: 'x', ep: 0, kp: 3 }, { lvl: 999, ep: 0, kp: 1 }]) assert.deepEqual(R.heilerStand(s, k), R.neuerStand(s));
  assert.equal(R.heilerStand(s, { lvl: 6, ep: 3, kp: 9999 }).kp, R.maxKP(s.werte, 6)); assert.equal(R.heilerStand(s, { lvl: 6, ep: 3, kp: 12 }).kp, 12);
});
test('Fangen wird leichter, je müder das Monster ist', () => {
  const w = R.wildesMonster(16, () => .5), voll = R.fangChance(w); w.kp = Math.ceil(w.max / 2); const halb = R.fangChance(w); w.kp = 1; const kaum = R.fangChance(w);
  assert.ok(voll >= .15 && voll < .4 && halb > voll + .2 && kaum > .8 && kaum <= .95, [voll, halb, kaum].join());
});
test('das Team wird aus dem Spielstand richtig gelesen', () => {
  assert.deepEqual(R.heilesTeam(undefined, null), []); assert.deepEqual(R.heilesTeam(undefined, 'lunignis'), ['lunignis']);
  assert.deepEqual(R.heilesTeam(['tidrake', 'lunignis', 'tidrake', 'quatsch', 'mosskit'], 'lunignis'), ['tidrake', 'lunignis']);
});
test('gefangene Monster auf niedrigem Level steigen auch auf', () => { const s = R.artVon('chompetal'), st = R.neuerStand(s, 3); assert.deepEqual(R.bekommeEP(s, st, 8), [4]); assert.equal(R.heilerStand(s, st).lvl, 4); });
test('auch gefangene Monster können Kämpfe gewinnen', () => {
  for (const s of R.WILDE) { const z = zufall(7); let g = 0; for (let i = 0; i < 1500; i++) g += kampf(s, R.neuerStand(s), 16, z).sieg; console.log(s.name, 'Siege', (g / 15).toFixed(1) + '%'); assert.ok(g / 1500 > .8, s.name + g); }
});

test('Trainer nutzen den großen Angriff ab und zu, wilde Sparks nie', () => {
  const z = zufall(9), ich = R.kaempfer(R.artVon('chompetal'), 12, null, R.ATTACKEN.chompetal), anteil = (g, von = ich) => { let n = 0; for (let i = 0; i < 4000; i++) n += R.wildWahl(g, von, z) === g.att[2]; return n / 4000; };
  for (let i = 0; i < 300; i++) { const w = R.wildesMonster(5, z); assert.equal(w.att.length, 2); assert.ok(w.att.includes(R.wildWahl(w, ich, z))); }
  for (const id of Object.keys(R.ATTACKEN)) { const g = R.trainerMonster(id, 12), a = anteil(g); assert.equal(g.att[2].name, R.ATTACKEN[id][2].name); assert.ok(a > .08 && a < .4, id + a); g.zuletztAtt = g.att[2].name; assert.ok(anteil(g) < .14); }
  const l = R.trainerMonster('lunignis', 12); ich.zustand.brand = 2; assert.ok(anteil(l) > .65);
});

test('zurzeit entwickelt sich kein Spark, auch nicht auf dem höchsten Level', () => {
  assert.deepEqual(R.FORMEN, {}); for (const b of STARTER) { const t = R.neuerStand(b, 30); assert.equal(R.naechsteForm(b.id, t), null); assert.equal(R.entwickle(b.id, t), null); assert.equal(R.artVon(b.id, t), b); }
});
test('alte Spielstände mit gelöschten Sparks: der Starter bleibt mit Level, der Rest fällt weg', () => {
  const alt = { partner: 'tidrake', team: ['magmaroc', 'tidrake', 'leafhog'], stand: { tidrake: { lvl: 17, ep: 5, kp: 999, form: 2 }, leafhog: { lvl: 6, ep: 0, kp: 9 } } }, n = R.neueNamen(alt), t = R.heilesTeam(n.team, n.partner); assert.deepEqual(t, ['tidrake']);
  const b = R.artVon('tidrake'), st = R.heilerStand(b, n.stand.tidrake); assert.deepEqual(st, { lvl: 17, ep: 5, kp: R.maxKP(b.werte, 17) }); assert.equal(R.artVon('tidrake', st).id, 'tidrake');
});

test('zehn Typen: jeder ist gegen zwei oder drei stark, nie in beide Richtungen, jeder hat Gegner', () => {
  const t = Object.keys(R.SCHLAEGT); assert.equal(t.length, 10);
  for (const a of t) { assert.ok([2, 3].includes(R.SCHLAEGT[a].length)); assert.ok(R.ELEMENTE[a]); assert.ok(t.some(b => R.SCHLAEGT[b].includes(a)), a); for (const b of R.SCHLAEGT[a]) { assert.ok(!R.SCHLAEGT[b].includes(a), a + b); assert.ok(R.wirkung(a, b) > 1 && R.wirkung(b, a) < 1); } }
});
test('drei Sparks und eine Legende, alle mit Attacken, Bildern, Sprüchen und einer Stufe, und keine Bilder von anderen', () => {
  const alle = [...STARTER, ...LEGENDEN, ...Object.values(R.FORMEN).flat().filter(Boolean)]; assert.deepEqual(alle.map(s => s.id).sort(), ['chompetal', 'lunignis', 'noxtempest', 'tidrake']); assert.deepEqual(Object.keys(R.ATTACKEN).sort(), alle.map(s => s.id).sort());
  for (const s of alle) { assert.equal(R.ATTACKEN[s.id].length, 4, s.id); assert.equal(s.partner.length, 3, s.id); assert.ok(R.stufeVon(s.id), s.id); assert.ok(R.ELEMENTE[s.el]); }
  for (const o of ['bilder', 'pixel']) { const da = fs.readdirSync(path.join(__dirname, '../welt', o)); for (const s of alle) if (o === 'pixel' || !LEGENDEN.includes(s)) for (const t of ['', '-hinten', '-lauf', ...(o === 'pixel' ? ['-ruhig'] : [])]) assert.ok(da.includes(s.id + t + '.webp'), o + s.id + t); assert.equal(da.filter(f => f.endsWith('-hinten.webp')).length, o === 'pixel' ? 4 : 3); }
});
test('im hohen Gras leben Tidrake, Lunignis und Chompetal, etwa gleich oft', () => {
  const z = zufall(3), K = require('../welt/karte.js'); for (const g of K.GEBIETE) { assert.equal(R.gebietBei(g.von), g.id); assert.equal(R.gebietBei(g.bis - 1), g.id); }
  for (const y of [16, 60, 110, 165]) { const n = {}; for (let i = 0; i < 20000; i++) { const w = R.wildesMonster(y, z); n[w.id] = (n[w.id] || 0) + 1 / 20000; } assert.deepEqual(Object.keys(n).sort(), ['chompetal', 'lunignis', 'tidrake']); for (const a of Object.values(n)) assert.ok(a > .3 && a < .37); }
});

test('jeder Spark hat eine passende Größe beim Mitlaufen', () => {
  const t = fs.readFileSync(path.join(__dirname, '../welt/partner.js'), 'utf8').match(/GROESSE = (\{.*?\});/)[1], G = Function('return ' + t)(); assert.equal(Object.keys(G).length, 4);
  for (const [id, f] of Object.entries(R.FORMEN)) { let v = G[id][0]; const drache = id === 'lunignis'; assert.ok(v < (drache ? 1.65 : 1.35), id); for (const x of f.filter(Boolean)) { assert.ok(G[x.id][0] > v * (drache ? 1.18 : 1.3), x.id); // der Drache trägt schon klein ein hohes Horn
      v = G[x.id][0]; } }
});

const alleAttacken = () => { const m = new Map(); for (const l of Object.values(R.ATTACKEN)) for (const a of l) if (!m.has(a.name)) m.set(a.name, a); return [...m.values()]; };
test('jede Attacke hat eine eigene Wirkung, eigene Texte und eine eigene Animation', () => {
  const sig = new Map(), txt = new Set(), fx = fs.readFileSync(path.join(__dirname, '../welt/effekte.js'), 'utf8'), alle = alleAttacken(); assert.equal(alle.length, 16);
  for (const { name, el, staerke, trifft, kurz, text, mal, effekt, ...rest } of alle) { const k = (staerke ? 'Angriff ' : 'Hilfe ') + JSON.stringify(rest, (_, v) => typeof v === 'number' ? Math.sign(v) : v); // auch nur andere Zahlen zählen als dasselbe
    assert.ok(!sig.has(k), `${name} macht dasselbe wie ${sig.get(k)}: ${k}`); sig.set(k, name); assert.ok(Object.keys(rest).length, name); assert.ok(kurz && kurz.length <= 27 && text, name); assert.ok(!txt.has(text) && !txt.has(kurz), name); txt.add(text); txt.add(kurz); assert.match(fx.slice(fx.indexOf(staerke ? 'const ANGRIFF' : 'const HILFE')), new RegExp(`\\n    ${name}: `), 'keine Animation: ' + name); }
});
test('jeder Spark hat eine Attacke, die nur er kann, und gleiche Namen wirken überall gleich', () => {
  const wer = new Map(), wirkt = new Map(); for (const [id, l] of Object.entries(R.ATTACKEN)) for (const { staerke, ...a } of l) { wer.set(a.name, [...(wer.get(a.name) || []), id]); if (wirkt.has(a.name)) assert.deepEqual(a, wirkt.get(a.name), a.name); wirkt.set(a.name, a); }
  for (const [id, l] of Object.entries(R.ATTACKEN)) { assert.deepEqual(wer.get(l[2].name), [id], id); assert.equal(new Set(l.map(a => a.name)).size, 4, id); }
});
test('alle Attacken laufen in tausenden Kämpfen ohne Fehler, keine ist nutzlos oder übermächtig', () => {
  const z = zufall(11), ids = Object.keys(R.ATTACKEN), kosten = [];
  for (const id of ids) R.ATTACKEN[id].forEach((_, i) => { let siege = 0, n = 0; for (const g of ids) for (let q = 0; q < 6; q++) { const a = R.kaempfer(R.artVon(id), 14, null, R.ATTACKEN[id]), b = R.trainerMonster(g, 14); let r = 0; while (a.kp > 0 && b.kp > 0) { assert.ok(r++ < 200, id + g); const x = i === 3 ? (r < 2 ? a.att[3] : a.att[1]) : a.att[i]; runde(a, b, x, R.wildWahl(b, a, z), z); } n++; siege += a.kp > 0; } kosten.push([siege / n, id, R.ATTACKEN[id][i].name]); });
  for (const [p, id, n] of kosten) assert.ok(p > .04 && (p < .9 || LEGENDEN.some(l => l.id === id)), id + ' ' + n + ' ' + p); const grund = kosten.filter(k => !Object.values(R.FORMEN).flat().some(f => f?.id === k[1])).sort((a, b) => a[0] - b[0]); console.log('Siege je Attacke', grund.map(([p, , n]) => n + ' ' + (p * 100).toFixed(0)).join(', '));
});
test('Zustände: Schlaf kostet eine Runde, Brand macht den Flammenring stärker, Schild und Kraft gehen beim Wechseln weg', () => {
  const neu = id => R.kaempfer(R.artVon(id), 12, null, R.ATTACKEN[id]), f = () => .5; let a = neu('chompetal'); a.zustand.schlaf = 2; assert.ok(R.zwang(a).pause); assert.equal(R.vorZug(a, f).darf, false); assert.equal(R.zwang(a), null); assert.equal(R.vorZug(a, f).darf, true); assert.deepEqual(a.zustand, {});
  a = neu('lunignis'); let b = neu('tidrake'); const kalt = R.fuehreAus(a.att[2], a, b, f).wert; b = neu('tidrake'); b.zustand.brand = 3; assert.ok(R.fuehreAus(a.att[2], a, b, f).wert > kalt * 1.4);
  a.zustand.brand = 3; a.kraft = 2; R.frisch(a); assert.equal(a.kraft, 0); assert.equal(a.zustand.brand, 3); assert.ok(R.zuerst(neu('chompetal'), neu('lunignis'), f, null, { zuletzt: true }) && R.zuerst(neu('chompetal'), neu('lunignis'), f, { zuerst: true }));
});
test('Frieren macht Angriffe schwächer und geht vorbei', () => {
  const neu = () => R.kaempfer(R.artVon('chompetal'), 12, null, R.ATTACKEN.chompetal), f = () => .5; let a = neu(); const v = R.fuehreAus(a.att[0], a, neu(), f).wert; a = neu(); a.zustand.frost = 3; assert.ok(R.fuehreAus(a.att[0], a, neu(), f).wert < v); for (let i = 0; i < 3; i++) R.rundenEnde(a); assert.deepEqual(a.zustand, {});
});

test('ein Spark mit zwei Typen: beide zählen beim Schaden', () => {
  assert.equal(R.typText({ el: 'feuer', el2: 'psycho' }), 'Feuer und Psycho'); assert.equal(R.typText(R.artVon('lunignis')), 'Feuer');
  assert.equal(R.wirkung('wasser', 'feuer', 'psycho'), 1.5); assert.equal(R.wirkung('stein', 'feuer', 'psycho'), 1); assert.equal(R.wirkung('insekt', 'feuer', 'psycho'), 1); assert.equal(R.wirkung('erde', 'feuer', 'psycho'), .65); assert.equal(R.wirkung('normal', 'feuer', 'psycho'), 1);
});
test('alte Spielstände: aus Lavimp wird Lunignis, das Level bleibt, die Entwicklung fällt weg', () => {
  const st = { lvl: 17, ep: 5, kp: 40, form: 2 }, alt = { x: 1, partner: 'lavimp', folgt: 'lavimp', team: ['tidrake', 'lavimp'], stand: { lavimp: st, tidrake: { lvl: 6, ep: 0, kp: 9 } } }, n = R.neueNamen(alt);
  assert.equal(n.partner, 'lunignis'); assert.equal(n.folgt, 'lunignis'); assert.deepEqual(R.heilesTeam(n.team, n.partner), ['tidrake', 'lunignis']); const h = R.heilerStand(R.artVon('lunignis'), n.stand.lunignis); assert.deepEqual(h, { lvl: 17, ep: 5, kp: 40 }); assert.equal(R.artVon('lunignis', h).id, 'lunignis'); assert.equal(n.stand.lavimp, undefined); assert.equal(n.x, 1);
  const neu = { partner: 'tidrake', team: ['tidrake'] }; assert.deepEqual(R.neueNamen(neu), { ...neu, folgt: undefined }); assert.equal(R.neueNamen({}).partner, undefined);
});
test('schon gefangene Art: im Team bleibt nur der mit dem höheren Level', () => {
  const team = ['tidrake'], stand = { tidrake: { lvl: 7, ep: 4, kp: 9 } };
  assert.equal(R.nimmAuf(team, stand, 'tidrake', 6), 'schwaecher'); assert.equal(R.nimmAuf(team, stand, 'tidrake', 7), 'schwaecher'); assert.deepEqual(stand.tidrake, { lvl: 7, ep: 4, kp: 9 });
  assert.equal(R.nimmAuf(team, stand, 'tidrake', 10), 'staerker'); assert.deepEqual(stand.tidrake, R.neuerStand(R.artVon('tidrake'), 10)); assert.deepEqual(team, ['tidrake']);
  assert.equal(R.nimmAuf(team, stand, 'lunignis', 4), 'neu'); assert.deepEqual(team, ['tidrake', 'lunignis']); assert.equal(stand.lunignis.lvl, 4);
});

test('Noxtempest: nie im Gras, sehr schwer zu fangen, bleibt bis Level 40 und höher erhalten', () => {
  const z = zufall(5), K = require('../welt/karte.js'), l = LEGENDEN[0], w = R.legendaeresMonster(l.id, l.lvl); assert.equal(w.lvl, 40); assert.equal(w.att.length, 3); assert.equal(R.typText(l), 'Blitz und Wind'); assert.equal(R.stufeVon(l.id).name, 'Super legendär');
  for (const y of [16, 300, 600, K.TEMPEL + 11]) for (let i = 0; i < 3000; i++) assert.notEqual(R.wildesMonster(y, z).id, l.id);
  assert.ok(R.fangChance(w) < .03); w.kp = 1; const muede = R.fangChance(w); assert.ok(muede > .1 && muede < .13); w.zustand.brand = 2; assert.ok(R.fangChance(w) < .18);
  const team = ['tidrake'], stand = {}; assert.equal(R.nimmAuf(team, stand, l.id, 40), 'neu'); assert.deepEqual(R.heilerStand(l, stand[l.id]), R.neuerStand(l, 40)); assert.deepEqual(R.heilesTeam(team, 'tidrake'), ['tidrake', l.id]);
});
test('Noxtempest steht im Sonnensaal im Weg, bis er gefangen ist, und die Kiste dahinter bleibt erreichbar', () => {
  const K = require('../welt/karte.js'), l = LEGENDEN[0]; assert.equal(K.gebietVon(l.y).id, 'tempel'); assert.equal(K.frei(l.x, l.y), false); assert.equal(K.wasIst(l.x, l.y), l);
  const reihe = [[43, K.TEMPEL + 13]], da = new Set(reihe.map(String)); for (const [x, y] of reihe) for (const [a, b] of Object.values(K.DIR)) if (!da.has([x + a, y + b] + '') && K.frei(x + a, y + b)) { da.add([x + a, y + b] + ''); reihe.push([x + a, y + b]); } assert.ok(da.has([43, K.TEMPEL + 9] + ''));
  K.legendenWeg.add(l.id); assert.equal(K.frei(l.x, l.y), true); assert.equal(K.wasIst(l.x, l.y), undefined); K.legendenWeg.clear();
});
test('Kampf gegen Noxtempest: mit einem guten Team schwer, aber zu schaffen', () => {
  const z = zufall(8), quote = {}; for (const lvl of [18, 22, 26, 30]) { let siege = 0; for (let n = 0; n < 300; n++) { const b = R.legendaeresMonster('noxtempest', 40), team = ['chompetal', 'tidrake', 'lunignis'].map(id => R.kaempfer(R.artVon(id), lvl, null, R.ATTACKEN[id])); let r = 0; while (b.kp > 0 && team.some(k => k.kp > 0) && r++ < 300) { const a = team.find(k => k.kp > 0), x = a.id === 'chompetal' && b.kp > b.max * .4 ? a.att[2] : a.att[a.id === 'lunignis' && b.zustand.brand ? 2 : 1]; runde(a, b, x, R.wildWahl(b, a, z), z); } siege += b.kp <= 0; } quote[lvl] = siege / 300; } console.log('Siege gegen Noxtempest', quote);
  assert.ok(quote[18] < .5); assert.ok(quote[30] > .5);
});
