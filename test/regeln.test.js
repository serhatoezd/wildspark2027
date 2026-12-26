const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const R = require('../welt/regeln.js'), { STARTER } = require('../welt/karte.js');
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
  for (const s of [...STARTER, ...R.WILDE]) assert.equal(R.ATTACKEN[s.id].length, 4);
  for (const w of [...STARTER, ...R.WILDE]) for (const t of ['', '-hinten']) assert.ok(fs.existsSync(path.join(__dirname, '../welt/bilder', w.id + t + '.webp')), w.id + t);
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
  assert.deepEqual(R.heilesTeam(['mosskit', 'lunignis', 'mosskit', 'quatsch', 'tidrake'], 'lunignis'), ['mosskit', 'lunignis']);
});
test('gefangene Monster auf niedrigem Level steigen auch auf', () => { const s = R.artVon('leafhog'), st = R.neuerStand(s, 3); assert.deepEqual(R.bekommeEP(s, st, 8), [4]); assert.equal(R.heilerStand(s, st).lvl, 4); });
test('auch gefangene Monster können Kämpfe gewinnen', () => {
  for (const s of R.WILDE) { const z = zufall(7); let g = 0; for (let i = 0; i < 1500; i++) g += kampf(s, R.neuerStand(s), 16, z).sieg; console.log(s.name, 'Siege', (g / 15).toFixed(1) + '%'); assert.ok(g / 1500 > .8, s.name + g); }
});

test('Trainer nutzen den großen Angriff ab und zu, wilde Sparks nie', () => {
  const z = zufall(9), ich = R.kaempfer(R.artVon('mudpup'), 12, null, R.ATTACKEN.mudpup), anteil = (g, von = ich) => { let n = 0; for (let i = 0; i < 4000; i++) n += R.wildWahl(g, von, z) === g.att[2]; return n / 4000; };
  for (let i = 0; i < 300; i++) { const w = R.wildesMonster(5, z); assert.equal(w.att.length, 2); assert.ok(w.att.includes(R.wildWahl(w, ich, z))); }
  for (const id of Object.keys(R.ATTACKEN)) { const g = R.trainerMonster(id, 12), a = anteil(g); assert.equal(g.att[2].name, R.ATTACKEN[id][2].name); assert.ok(a > .08 && a < .4, id + a); g.zuletztAtt = g.att[2].name; assert.ok(anteil(g) < .14); }
  const l = R.trainerMonster('lunignis', 12); ich.zustand.brand = 2; assert.ok(anteil(l) > .65);
});

test('Starter entwickeln sich mit Level 9 und 16, der Stand bleibt lesbar', () => {
  for (const s of STARTER) {
    const st = R.neuerStand(s, 8); assert.equal(R.naechsteForm(s.id, st), null); st.lvl = 9; st.kp = 20; const f = R.entwickle(s.id, st); assert.equal(f.stufe, 1); assert.ok(st.kp > 0 && st.kp <= R.maxKP(f.werte, 9)); assert.equal(R.naechsteForm(s.id, st), null);
    st.lvl = 16; const g = R.entwickle(s.id, st); assert.equal(g.stufe, 2); assert.equal(R.naechsteForm(s.id, st), null); assert.equal(R.artVon(s.id, st).id, g.id); assert.deepEqual(R.heilerStand(s, st), { lvl: 16, ep: 0, kp: st.kp, form: 2 });
    for (const x of [f, g]) { assert.equal(R.ATTACKEN[x.id].length, 4); assert.equal(R.artVon(x.id), x); for (const t of ['', '-hinten', '-lauf']) assert.ok(fs.existsSync(path.join(__dirname, '../welt/bilder', x.id + t + '.webp')), x.id + t); }
  }
  assert.equal(R.heilerStand(R.artVon('leafhog'), { lvl: 9, ep: 0, kp: 9, form: 3 }).form, undefined);
  for (const s of [...STARTER, ...R.WILDE]) { const f = R.FORMEN[s.id]; assert.equal(f.length, 3, s.id); assert.ok(f[1].ab < f[2].ab && f[2].ab <= 20 && f[1].stufe === 1 && f[2].stufe === 2, s.id); }
});

test('zehn Typen: jeder ist gegen zwei oder drei stark, nie in beide Richtungen, jeder hat Gegner', () => {
  const t = Object.keys(R.SCHLAEGT); assert.equal(t.length, 10);
  for (const a of t) { assert.ok([2, 3].includes(R.SCHLAEGT[a].length)); assert.ok(R.ELEMENTE[a]); assert.ok(t.some(b => R.SCHLAEGT[b].includes(a)), a); for (const b of R.SCHLAEGT[a]) { assert.ok(!R.SCHLAEGT[b].includes(a), a + b); assert.ok(R.wirkung(a, b) > 1 && R.wirkung(b, a) < 1); } }
});
test('57 Sparks, alle mit Attacken, Bildern, Sprüchen und einer Stufe', () => {
  const alle = [...STARTER, ...R.WILDE, ...Object.values(R.FORMEN).flat().filter(Boolean)]; assert.equal(alle.length, 57); assert.equal(new Set(alle.map(s => s.id)).size, 57);
  for (const s of alle) { assert.equal(R.ATTACKEN[s.id].length, 4, s.id); assert.equal(s.partner.length, 3, s.id); assert.ok(R.stufeVon(s.id), s.id); assert.ok(R.ELEMENTE[s.el]); for (const t of ['', '-hinten', '-lauf']) assert.ok(fs.existsSync(path.join(__dirname, '../welt/bilder', s.id + t + '.webp')), s.id + t); }
});
test('Seltene kommen seltener und sind schwerer zu fangen', () => {
  const z = zufall(3), n = {}; for (let i = 0; i < 40000; i++) { const w = R.wilderFund(z); n[w.id] = (n[w.id] || 0) + 1 / 40000; } assert.equal(Object.keys(n).length, R.WILDE.filter(w => !w.ort).length); console.log(Object.entries(n).map(([k, v]) => k + ' ' + (v * 100).toFixed(1) + '%').join(' '));
  assert.ok(n.leafhog > n.mosskit * 1.5 && n.mosskit > n.galewisp * 1.3); const w = id => ({ id, kp: 5, max: 10, lvl: 5 }); assert.ok(R.fangChance(w('leafhog')) > R.fangChance(w('mosskit')) && R.fangChance(w('mosskit')) > R.fangChance(w('embermoth')));
});
test('auch wilde Sparks entwickeln sich', () => {
  const st = R.neuerStand(R.artVon('leafhog'), 12); assert.equal(R.entwickle('leafhog', st).id, 'bramblehog'); assert.equal(R.naechsteForm('leafhog', st), null); assert.equal(R.naechsteForm('leafhog', { ...st, lvl: 18 }).id, 'bristleclaw'); assert.equal(R.naechsteForm('leafhog', { ...st, form: 2, lvl: 30 }), null); assert.equal(R.heilerStand(R.artVon('leafhog'), st).form, 1); assert.equal(R.ursprung('magmaroc'), 'coalchick'); assert.equal(R.stufeVon('stormferret').name, 'Selten');
});

test('jede Entwicklung ist beim Mitlaufen deutlich größer als die Form davor', () => {
  const t = fs.readFileSync(path.join(__dirname, '../welt/partner.js'), 'utf8').match(/GROESSE = (\{.*?\});/)[1], G = Function('return ' + t)(); assert.equal(Object.keys(G).length, 57);
  for (const [id, f] of Object.entries(R.FORMEN)) { let v = G[id][0]; const drache = id === 'lunignis'; assert.ok(v < (drache ? 1.65 : 1.35), id); for (const x of f.filter(Boolean)) { assert.ok(G[x.id][0] > v * (drache ? 1.18 : 1.3), x.id); // der Drache trägt schon klein ein hohes Horn
      v = G[x.id][0]; } }
});

const alleAttacken = () => { const m = new Map(); for (const l of Object.values(R.ATTACKEN)) for (const a of l) if (!m.has(a.name)) m.set(a.name, a); return [...m.values()]; };
test('jede Attacke hat eine eigene Wirkung, eigene Texte und eine eigene Animation', () => {
  const sig = new Map(), txt = new Set(), fx = fs.readFileSync(path.join(__dirname, '../welt/effekte.js'), 'utf8'), alle = alleAttacken(); assert.equal(alle.length, 89);
  for (const { name, el, staerke, trifft, kurz, text, mal, effekt, ...rest } of alle) { const k = (staerke ? 'Angriff ' : 'Hilfe ') + JSON.stringify(rest, (_, v) => typeof v === 'number' ? Math.sign(v) : v); // auch nur andere Zahlen zählen als dasselbe
    assert.ok(!sig.has(k), `${name} macht dasselbe wie ${sig.get(k)}: ${k}`); sig.set(k, name); assert.ok(Object.keys(rest).length, name); assert.ok(kurz && kurz.length <= 27 && text, name); assert.ok(!txt.has(text) && !txt.has(kurz), name); txt.add(text); txt.add(kurz); const m = fx.match(new RegExp(`\\n    '?${name}'?: \\{ (?:t: '(\\w+)', )?b: \\[(.*?)\\], async ${staerke ? 'f' : 'h'}\\(`)); assert.ok(m, 'keine Animation: ' + name); for (const n of [m[1], ...(m[2].match(/\w+/g) || [])]) if (n) assert.ok(fs.existsSync(path.join(__dirname, `../welt/pixel/fx-${n}.webp`)), name + ' ohne Bild ' + n); }
});
test('jeder Spark hat eine Attacke, die nur er kann, und gleiche Namen wirken überall gleich', () => {
  const wer = new Map(), wirkt = new Map(); for (const [id, l] of Object.entries(R.ATTACKEN)) for (const { staerke, ...a } of l) { wer.set(a.name, [...(wer.get(a.name) || []), id]); if (wirkt.has(a.name)) assert.deepEqual(a, wirkt.get(a.name), a.name); wirkt.set(a.name, a); }
  for (const [id, l] of Object.entries(R.ATTACKEN)) { assert.deepEqual(wer.get(l[2].name), [id], id); assert.equal(new Set(l.map(a => a.name)).size, 4, id); }
});
test('alle Attacken laufen in tausenden Kämpfen ohne Fehler, keine ist nutzlos oder übermächtig', () => {
  const z = zufall(11), ids = Object.keys(R.ATTACKEN), kosten = [];
  for (const id of ids) R.ATTACKEN[id].forEach((_, i) => { let siege = 0, n = 0; for (const g of ids) for (let q = 0; q < 6; q++) { const a = R.kaempfer(R.artVon(id), 14, null, R.ATTACKEN[id]), b = R.trainerMonster(g, 14); let r = 0; while (a.kp > 0 && b.kp > 0) { assert.ok(r++ < 200, id + g); const x = i === 3 ? (r < 2 ? a.att[3] : a.att[1]) : a.att[i]; runde(a, b, x, R.wildWahl(b, a, z), z); } n++; siege += a.kp > 0; } kosten.push([siege / n, id, R.ATTACKEN[id][i].name]); });
  for (const [p, id, n] of kosten) assert.ok(p > .04 && (p < .9 || R.ursprung(id) !== id), id + ' ' + n + ' ' + p); const grund = kosten.filter(k => !Object.values(R.FORMEN).flat().some(f => f?.id === k[1])).sort((a, b) => a[0] - b[0]); console.log('Siege je Attacke', grund.map(([p, , n]) => n + ' ' + (p * 100).toFixed(0)).join(', '));
});
test('Zustände: Schlaf kostet eine Runde, Laden trifft danach, Schutzhaus blockt, Schneide geht durch', () => {
  const neu = id => R.kaempfer(R.artVon(id), 12, null, R.ATTACKEN[id]), f = () => .5; let a = neu('fizzferret'), b = neu('pebbladillo');
  const d = a.att[2]; assert.equal(R.fuehreAus(d, a, b, f).art, 'laden'); assert.equal(R.zwang(a), d); assert.equal(R.fuehreAus(d, a, b, f).art, 'treffer'); assert.equal(R.zwang(a), null);
  a = neu('mosskit'); a.zustand.schlaf = 2; assert.ok(R.zwang(a).pause); assert.equal(R.vorZug(a, f).darf, false); assert.equal(R.zwang(a), null); assert.equal(R.vorZug(a, f).darf, true); assert.deepEqual(a.zustand, {});
  a = neu('swirlsnail'); b = neu('leafhog'); R.fuehreAus(a.att[3], a, b, f); assert.equal(R.fuehreAus(b.att[1], b, a, f).art, 'daneben'); assert.equal(R.fuehreAus(b.att[1], b, a, f).art, 'treffer'); R.fuehreAus(a.att[3], a, b, f); const c = neu('chompetal'); assert.equal(R.fuehreAus(c.att[1], c, a, f).art, 'treffer');
  a = neu('lunignis'); a.zustand.brand = 3; a.kraft = 2; R.frisch(a); assert.equal(a.kraft, 0); assert.equal(a.zustand.brand, 3); assert.ok(R.zuerst(neu('pebbladillo'), neu('fizzferret'), f, null, { zuletzt: true }) && R.zuerst(neu('pebbladillo'), neu('fizzferret'), f, { zuerst: true }));
});

test('Wasser- und Eis-Sparks leben nur am Uferweg und im Schnee, dort aber oft', () => {
  const z = zufall(5), K = require('../welt/karte.js'); for (const g of K.GEBIETE) { assert.equal(R.gebietBei(g.von), g.id); assert.equal(R.gebietBei(g.bis - 1), g.id); }
  for (const [y, ort] of [[16, 'gruen'], [60, 'schnee'], [110, 'weite'], [165, 'see']]) { const n = {}; for (let i = 0; i < 20000; i++) { const w = R.wildesMonster(y, z); n[w.id] = (n[w.id] || 0) + 1 / 20000; }
    const da = R.WILDE.filter(w => !w.ort || w.ort === ort); assert.deepEqual(Object.keys(n).sort(), da.map(w => w.id).sort()); console.log(ort, da.filter(w => w.ort).map(w => w.id + ' ' + (n[w.id] * 100).toFixed(1) + '%').join(' ')); for (const w of da) if (w.ort) assert.ok(n[w.id] > .05, w.id); }
});
test('Frieren macht Angriffe schwächer, geht vorbei und trifft keine Eis-Sparks', () => {
  const neu = id => R.kaempfer(R.artVon(id), 12, null, R.ATTACKEN[id]), f = () => .5; let a = neu('mudpup'), b = neu('mudpup'); const v = R.fuehreAus(a.att[0], a, b, f).wert; a = neu('mudpup'); b = neu('mudpup'); a.zustand.frost = 3; assert.ok(R.fuehreAus(a.att[0], a, b, f).wert < v);
  for (let i = 0; i < 3; i++) R.rundenEnde(a); assert.deepEqual(a.zustand, {}); const h = neu('frostbun'), e = neu('shagling'), m = neu('mudpup'), oft = () => .1; R.fuehreAus(h.att[1], h, e, oft); assert.equal(e.zustand.frost, undefined); R.fuehreAus(h.att[1], h, m, oft); assert.equal(m.zustand.frost, 3);
});

test('Oraclyre hat zwei Typen, beide zählen beim Schaden', () => {
  const o = R.artVon('oraclyre'), k = R.kaempfer(o, 16, null, R.ATTACKEN.oraclyre); assert.equal(k.el2, 'psycho'); assert.equal(R.typText(o), 'Feuer und Psycho'); assert.equal(R.typText(R.artVon('lunignis')), 'Feuer');
  assert.equal(R.wirkung('wasser', 'feuer', 'psycho'), 1.5); assert.equal(R.wirkung('stein', 'feuer', 'psycho'), 1); assert.equal(R.wirkung('insekt', 'feuer', 'psycho'), 1); assert.equal(R.wirkung('erde', 'feuer', 'psycho'), .65); assert.equal(R.wirkung('normal', 'feuer', 'psycho'), 1);
  assert.deepEqual(R.ATTACKEN.oraclyre.map(a => a.el), ['normal', 'feuer', 'psycho', 'psycho']);
  const f = () => .5, b = R.kaempfer(R.artVon('mudpup'), 16, null, R.ATTACKEN.mudpup); assert.equal(R.fuehreAus(k.att[2], k, b, f).wirkung, 1.5);
});
test('alte Spielstände: aus Lavimp wird Lunignis, Level und Entwicklung bleiben', () => {
  const st = { lvl: 17, ep: 5, kp: 40, form: 2 }, alt = { x: 1, partner: 'lavimp', folgt: 'lavimp', team: ['mosskit', 'lavimp'], stand: { lavimp: st, mosskit: { lvl: 6, ep: 0, kp: 9 } } }, n = R.neueNamen(alt);
  assert.equal(n.partner, 'lunignis'); assert.equal(n.folgt, 'lunignis'); assert.deepEqual(R.heilesTeam(n.team, n.partner), ['mosskit', 'lunignis']); const h = R.heilerStand(R.artVon('lunignis'), n.stand.lunignis); assert.deepEqual(h, st); assert.equal(R.artVon('lunignis', h).id, 'oraclyre'); assert.equal(n.stand.lavimp, undefined); assert.equal(n.x, 1);
  const neu = { partner: 'tidrake', team: ['tidrake'] }; assert.deepEqual(R.neueNamen(neu), { ...neu, folgt: undefined }); assert.equal(R.neueNamen({}).partner, undefined);
});
