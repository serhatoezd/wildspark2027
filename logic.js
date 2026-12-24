// Wildspark: Spielregeln, ohne Anzeige. Läuft im Browser und in Node (Tests).
const EVOLVE_LEVELS = [3, 5]; // ab diesen Leveln beginnt Form 2 und Form 3
const formOf = level => EVOLVE_LEVELS.filter(l => level >= l).length; // 0, 1 oder 2
const ELEMENTS = {
  fire: { name: 'Feuer', beats: 'plant' },
  water: { name: 'Wasser', beats: 'fire' },
  plant: { name: 'Pflanze', beats: 'water' },
};
// moves[0] trifft immer und ist elementlos, moves[1] nutzt das Element
const MONSTERS = {
  emberpup:    { forms: ['Emberpup', 'Blazehound', 'Magmastiff'], el: 'fire',  hp: 58, atk: 21, moves: ['Kopfstoß', 'Glutbiss'] },
  cinderlynx:  { forms: ['Cinderlynx', 'Pyrelynx', 'Novalynx'], el: 'fire',  hp: 50, atk: 24, moves: ['Krallenhieb', 'Funkenregen'] },
  splashotter: { forms: ['Splashotter', 'Torrentotter', 'Stormotter'], el: 'water', hp: 54, atk: 22, moves: ['Schwanzklatscher', 'Flutwelle'] },
  bubbletoad:  { forms: ['Bubbletoad', 'Tidetoad', 'Abysstoad'], el: 'water', hp: 68, atk: 18, moves: ['Bauchplatscher', 'Blasensturm'] },
  leafhog:     { forms: ['Leafhog', 'Thornhog', 'Briarlord'], el: 'plant', hp: 54, atk: 22, moves: ['Rollangriff', 'Blätterwirbel'] },
  mosshorn:    { forms: ['Mosshorn', 'Grovehorn', 'Elderhorn'], el: 'plant', hp: 66, atk: 19, moves: ['Rammstoß', 'Rankenschlag'] },
};
const MOVES = [
  { power: 12, hit: 1, elemental: false },
  { power: 18, hit: 0.8, elemental: true },
];
// strength: Anteil der normalen Kraftpunkte, damit es langsam schwerer wird
const FOES = [
  { name: 'Mila',    place: 'Blumenwiese', scene: 'meadow',  level: 1, team: ['leafhog', 'splashotter'], hello: 'Du bist neu hier, oder? Dann zeig mal!' },
  { name: 'Jonas',   place: 'Flussufer',   scene: 'river',   level: 2, strength: 0.8, team: ['bubbletoad', 'splashotter', 'cinderlynx'], hello: 'Pass auf, gleich wird es nass.' },
  { name: 'Tarek',   place: 'Ascheberg',   scene: 'volcano', level: 3, strength: 0.86, team: ['emberpup', 'mosshorn', 'cinderlynx'], hello: 'Hier oben ist nur der Boden heißer als mein Team.' },
  { name: 'Frau Holm', place: 'Nebelwald', scene: 'forest',  level: 4, strength: 0.92, team: ['mosshorn', 'bubbletoad', 'leafhog'], hello: 'Ganz leise. Der Wald hört zu.' },
  { name: 'Champion Ravna', place: 'Sternenarena', scene: 'arena', level: 5, team: ['cinderlynx', 'bubbletoad', 'mosshorn'], hello: 'So weit kommen nur wenige. Bist du bereit?' },
];

function createMonster(id, level, strength = 1) {
  const b = MONSTERS[id], form = formOf(level);
  const max = Math.round((b.hp + (level - 1) * 6 + form * 10) * strength);
  return { id, level, form, name: b.forms[form], el: b.el, moves: b.moves,
    max, hp: max, atk: b.atk + (level - 1) * 2 + form * 3, guard: false, charged: false };
}
function effect(attacker, defender) {
  if (ELEMENTS[attacker].beats === defender) return 1.5;
  if (ELEMENTS[defender].beats === attacker) return 0.65;
  return 1;
}
const createSide = (ids, level, strength) => ({ team: ids.map(id => createMonster(id, level, strength)), at: 0 });
const createBattle = (ids, level, foe) => ({ you: createSide(ids, level), foe: createSide(foe.team, foe.level, foe.strength), winner: null });
const active = side => side.team[side.at];
const other = who => (who === 'you' ? 'foe' : 'you');
const canSwitch = (side, i) => i !== side.at && !!side.team[i] && side.team[i].hp > 0;

// Führt einen Zug aus und gibt die Ereignisse für die Anzeige zurück.
// action: {type:'attack',move} | {type:'guard'} | {type:'switch',to}
function takeTurn(battle, who, action, rng = Math.random) {
  if (battle.winner) return [];
  const side = battle[who], rival = battle[other(who)], me = active(side), target = active(rival);
  const relax = m => { m.guard = false; m.charged = false; };
  if (action.type === 'switch') {
    if (!canSwitch(side, action.to)) throw new Error('Wechsel nicht möglich');
    relax(me);
    side.at = action.to;
    return [{ type: 'switch', who, name: active(side).name }];
  }
  if (action.type === 'guard') {
    me.guard = me.charged = true;
    return [{ type: 'guard', who, name: me.name }];
  }
  const move = MOVES[action.move];
  const events = [{ type: 'attack', who, name: me.name, move: me.moves[action.move], el: move.elemental ? me.el : null }];
  const boost = me.charged ? 1.5 : 1;
  me.charged = false;
  if (rng() >= move.hit) return [...events, { type: 'miss', who }];
  const eff = move.elemental ? effect(me.el, target.el) : 1;
  const guarded = target.guard;
  target.guard = false;
  const raw = move.power * (me.atk / 20) * eff * boost * (guarded ? 0.5 : 1) * (0.9 + rng() * 0.2);
  const amount = Math.min(target.hp, Math.max(1, Math.round(raw)));
  target.hp -= amount;
  events.push({ type: 'damage', who: other(who), amount, hp: target.hp, eff, guarded });
  if (target.hp === 0) {
    events.push({ type: 'faint', who: other(who), name: target.name });
    const next = rival.team.findIndex(m => m.hp > 0);
    if (next < 0) { battle.winner = who; events.push({ type: 'end', winner: who }); }
    else { rival.at = next; events.push({ type: 'enter', who: other(who), name: active(rival).name }); }
  }
  return events;
}

// Gegner: wechselt manchmal bei Nachteil, schützt sich gelegentlich, greift sonst sinnvoll an.
function chooseAction(battle, who, rng = Math.random) {
  const side = battle[who], me = active(side), target = active(battle[other(who)]);
  const eff = effect(me.el, target.el);
  if (eff < 1 && rng() < 0.3) {
    const to = side.team.findIndex((m, i) => canSwitch(side, i) && effect(m.el, target.el) > 1);
    if (to >= 0) return { type: 'switch', to };
  }
  if (!me.charged && rng() < 0.15) return { type: 'guard' };
  if (target.guard || eff < 1) return { type: 'attack', move: 0 };
  return { type: 'attack', move: rng() < 0.75 ? 1 : 0 };
}

// Gespeicherter Stand: {team:[3 ids], level, stage}. Ungültiges wird verworfen.
function readSave(text) {
  try {
    const s = JSON.parse(text);
    const ok = s && Array.isArray(s.team) && s.team.length === 3 && new Set(s.team).size === 3
      && s.team.every(id => Object.hasOwn(MONSTERS, id))
      && Number.isInteger(s.stage) && s.stage >= 0 && s.stage <= FOES.length && s.level === s.stage + 1;
    return ok ? { team: s.team, level: s.level, stage: s.stage } : null;
  } catch { return null; }
}
const afterWin = s => ({ ...s, level: s.level + 1, stage: s.stage + 1 });

if (typeof module !== 'undefined') module.exports = { EVOLVE_LEVELS, formOf, ELEMENTS, MONSTERS, MOVES, FOES, createMonster, effect, createBattle, active, canSwitch, takeTurn, chooseAction, readSave, afterWin };
