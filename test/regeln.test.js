const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const R = require('../welt/regeln.js'), { STARTER } = require('../welt/karte.js');
const zufall = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
function kampf(s, st, y, z) {
  const ich = R.kaempfer(s, st.lvl, st.kp, R.ATTACKEN[s.id]), w = R.wildesMonster(y, z); let runden = 0;
  while (ich.kp > 0 && w.kp > 0) {
    runden++; assert.ok(runden < 80, 'Kampf endet nicht');
    const a = R.wirkung(ich.el, w.el) < 1 ? ich.att[0] : ich.att[1], b = R.wildWahl(w, ich, z);
    const zug = R.zuerst(ich, w, z) ? [[a, ich, w], [b, w, ich]] : [[b, w, ich], [a, ich, w]];
    for (const [x, v, n] of zug) if (v.kp > 0) R.fuehreAus(x, v, n, z);
    assert.ok(ich.kp >= 0 && w.kp >= 0);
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
  assert.deepEqual(R.heilesTeam(undefined, null), []); assert.deepEqual(R.heilesTeam(undefined, 'lavimp'), ['lavimp']);
  assert.deepEqual(R.heilesTeam(['mosskit', 'lavimp', 'mosskit', 'quatsch', 'tidrake'], 'lavimp'), ['mosskit', 'lavimp']);
});
test('gefangene Monster auf niedrigem Level steigen auch auf', () => { const s = R.artVon('leafhog'), st = R.neuerStand(s, 3); assert.deepEqual(R.bekommeEP(s, st, 8), [4]); assert.equal(R.heilerStand(s, st).lvl, 4); });
test('auch gefangene Monster können Kämpfe gewinnen', () => {
  for (const s of R.WILDE) { const z = zufall(7); let g = 0; for (let i = 0; i < 1500; i++) g += kampf(s, R.neuerStand(s), 16, z).sieg; console.log(s.name, 'Siege', (g / 15).toFixed(1) + '%'); assert.ok(g / 1500 > .8, s.name + g); }
});

test('Trainer und Arena sind mit passendem Team zu schaffen, aber nicht geschenkt', () => {
  const { TRAINER } = require('../welt/karte.js'), z = zufall(5);
  // Team: Starter und zwei gefangene, alle etwa so stark wie das stärkste Monster des Trainers
  const spiele = (t, s, l, d = 0) => { const eigen = l + 1 - d, f = R.FORMEN[s.id][eigen >= 16 ? 2 : eigen >= 9 ? 1 : 0], ich = [[f ? f.id : s.id, eigen], ['bubbletoad', l - 1 - d], ['embermoth', l - 1 - d]].map(([id, n]) => R.kaempfer(R.artVon(id), n, null, R.ATTACKEN[id])), er = t.team.map(([id, n]) => R.trainerMonster(id, n)); let r = 0;
    while (ich.length && er.length && r++ < 300) { let a = ich[0], b = er[0]; const x = R.wirkung(a.el, b.el) < 1 ? a.att[0] : a.att[1], y = R.wildWahl(b, a, z), zug = R.zuerst(a, b, z) ? [[x, a, b], [y, b, a]] : [[y, b, a], [x, a, b]]; for (const [m, v, n] of zug) if (v.kp > 0) R.fuehreAus(m, v, n, z); if (a.kp <= 0) ich.shift(); if (b.kp <= 0) er.shift(); } return er.length === 0; };
  for (const t of TRAINER) { const l = Math.max(...t.team.map(x => x[1])), q = STARTER.map(s => { let g = 0; for (let i = 0; i < 800; i++) g += spiele(t, s, l); return g / 800; }); const k = STARTER.map(s => { let g = 0; for (let i = 0; i < 400; i++) g += spiele(t, s, l, 3); return g / 400; }); console.log('Trainer', t.nr + 1, 'Siege', q.map(x => (x * 100).toFixed(0) + '%').join(' '), '· drei Level schwächer', k.map(x => (x * 100).toFixed(0) + '%').join(' ')); assert.ok(Math.min(...q) > .7, 'Trainer ' + t.nr); }
});

test('Starter entwickeln sich mit Level 9 und 16, der Stand bleibt lesbar', () => {
  for (const s of STARTER) {
    const st = R.neuerStand(s, 8); assert.equal(R.naechsteForm(s.id, st), null); st.lvl = 9; st.kp = 20; const f = R.entwickle(s.id, st); assert.equal(f.stufe, 1); assert.ok(st.kp > 0 && st.kp <= R.maxKP(f.werte, 9)); assert.equal(R.naechsteForm(s.id, st), null);
    st.lvl = 16; const g = R.entwickle(s.id, st); assert.equal(g.stufe, 2); assert.equal(R.naechsteForm(s.id, st), null); assert.equal(R.artVon(s.id, st).id, g.id); assert.deepEqual(R.heilerStand(s, st), { lvl: 16, ep: 0, kp: st.kp, form: 2 });
    for (const x of [f, g]) { assert.equal(R.ATTACKEN[x.id].length, 4); assert.equal(R.artVon(x.id), x); for (const t of ['', '-hinten', '-lauf']) assert.ok(fs.existsSync(path.join(__dirname, '../welt/bilder', x.id + t + '.webp')), x.id + t); }
  }
  assert.equal(R.naechsteForm('leafhog', { lvl: 30 }), null); assert.equal(R.heilerStand(R.artVon('leafhog'), { lvl: 9, ep: 0, kp: 9, form: 2 }).form, undefined);
});
