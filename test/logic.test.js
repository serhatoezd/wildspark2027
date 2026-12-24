const test = require('node:test'), assert = require('node:assert/strict');
const L = require('../logic.js');
const mid = () => 0.5;
const fight = (mine = ['emberpup', 'leafhog', 'splashotter'], foe = { team: ['leafhog', 'bubbletoad'], level: 1 }) => L.createBattle(mine, 1, foe);
const hit = (b, move) => L.takeTurn(b, 'you', { type: 'attack', move }, mid).find(e => e.type === 'damage');

test('Elemente bilden einen Kreis', () => {
  for (const [a, b] of [['fire', 'plant'], ['plant', 'water'], ['water', 'fire']]) {
    assert.ok(L.effect(a, b) > 1); assert.ok(L.effect(b, a) < 1); assert.equal(L.effect(a, a), 1);
  }
});
test('Entwicklung ab Level 3 und 5 macht stärker', () => {
  const a = L.createMonster('emberpup', 2), b = L.createMonster('emberpup', 3);
  assert.equal(a.name, 'Emberpup'); assert.equal(b.name, 'Blazehound');
  assert.ok(b.max > a.max && b.atk > a.atk);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(L.formOf), [0, 0, 1, 1, 2, 2]);
  const c = L.createMonster('emberpup', 5), d = L.createMonster('emberpup', 4);
  assert.equal(c.name, 'Magmastiff'); assert.ok(c.max > d.max && c.atk > d.atk);
  for (const m of Object.values(L.MONSTERS)) assert.equal(new Set(m.forms).size, 3);
});
test('Angriff 1 trifft immer, Angriff 2 kann verfehlen', () => {
  const b = fight();
  assert.ok(L.takeTurn(b, 'you', { type: 'attack', move: 0 }, () => 0.99).some(e => e.type === 'damage'));
  const hp = L.active(b.foe).hp;
  assert.ok(L.takeTurn(b, 'you', { type: 'attack', move: 1 }, () => 0.99).some(e => e.type === 'miss'));
  assert.equal(L.active(b.foe).hp, hp);
});
test('Schutz halbiert genau einen Treffer', () => {
  const b = fight(), normal = hit(fight(), 0).amount;
  L.takeTurn(b, 'foe', { type: 'guard' });
  assert.ok(Math.abs(hit(b, 0).amount - normal / 2) <= 1);
  assert.equal(hit(b, 0).amount, normal);
});
test('Schutz verstärkt den nächsten Angriff', () => {
  const b = fight(), normal = hit(fight(), 0).amount;
  L.takeTurn(b, 'you', { type: 'guard' });
  assert.ok(hit(b, 0).amount > normal);
  assert.equal(hit(b, 0).amount, normal);
});
test('Wechsel nur zu wachen, anderen Monstern', () => {
  const b = fight(); b.you.team[1].hp = 0;
  assert.throws(() => L.takeTurn(b, 'you', { type: 'switch', to: 0 }));
  assert.throws(() => L.takeTurn(b, 'you', { type: 'switch', to: 1 }));
  L.takeTurn(b, 'you', { type: 'switch', to: 2 });
  assert.equal(L.active(b.you).id, 'splashotter');
});
test('Besiegtes Monster wird ersetzt, das letzte beendet den Kampf', () => {
  const b = fight(); b.foe.team[0].hp = 1; hit(b, 0);
  assert.equal(L.active(b.foe).id, 'bubbletoad'); assert.equal(b.winner, null);
  b.foe.team[1].hp = 1; hit(b, 0);
  assert.equal(b.winner, 'you');
  assert.deepEqual(L.takeTurn(b, 'foe', { type: 'guard' }), []);
});
test('Speicherstand: gültig bleibt, Unsinn wird verworfen', () => {
  const s = { team: ['emberpup', 'leafhog', 'mosshorn'], level: 2, stage: 1 };
  assert.deepEqual(L.readSave(JSON.stringify(s)), s);
  for (const bad of [null, 'x', '{}', JSON.stringify({ ...s, team: ['a', 'b', 'c'] }), JSON.stringify({ ...s, stage: 9, level: 10 })]) assert.equal(L.readSave(bad), null);
});
test('Schwierigkeit: jeder Gegner schaffbar, der Champion fordert', () => {
  const ids = Object.keys(L.MONSTERS), N = 3000, rates = [];
  L.FOES.forEach((foe, stage) => {
    let wins = 0;
    for (let n = 0; n < N; n++) {
      const team = [...ids].sort(() => Math.random() - 0.5).slice(0, 3);
      const b = L.createBattle(team, stage + 1, foe);
      for (let t = 0; !b.winner; t++) {
        assert.ok(t < 1000); const who = t % 2 ? 'foe' : 'you';
        L.takeTurn(b, who, L.chooseAction(b, who));
      }
      wins += b.winner === 'you';
    }
    rates.push(Math.round(wins / N * 100));
  });
  console.log('Siegquote in % (zufälliges Team, Computer spielt):', rates.join(', '));
  assert.ok(rates[0] >= 80); assert.ok(rates.every(r => r >= 40)); assert.ok(rates[4] <= 75);
});
