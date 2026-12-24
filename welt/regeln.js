// Kampfregeln ohne Anzeige. Läuft im Browser und in Node (Tests). z ist immer eine Zufallsfunktion 0..1.
const ELEMENTE = { wasser: 'Wasser', feuer: 'Feuer', pflanze: 'Pflanze', normal: 'Normal' };
const SCHLAEGT = { wasser: 'feuer', feuer: 'pflanze', pflanze: 'wasser' };
const wirkung = (att, ziel) => att === 'normal' ? 1 : SCHLAEGT[att] === ziel ? 1.5 : att === ziel || SCHLAEGT[ziel] === att ? .65 : 1;
// staerke 0 = Hilfsattacke mit effekt, höchstens mal-mal je Kampf
const ATTACKEN = {
  tidrake: [{ name: 'Rempler', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Wasserstrahl', el: 'wasser', staerke: 44, trifft: 95 }, { name: 'Flutwelle', el: 'wasser', staerke: 68, trifft: 70 }, { name: 'Wellenschild', el: 'wasser', staerke: 0, effekt: 'schutz', mal: 2, info: 'Schützt besser' }],
  lavimp: [{ name: 'Kratzer', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Glutball', el: 'feuer', staerke: 44, trifft: 95 }, { name: 'Lavawirbel', el: 'feuer', staerke: 68, trifft: 70 }, { name: 'Anheizen', el: 'feuer', staerke: 0, effekt: 'kraft', mal: 2, info: 'Greift stärker an' }],
  chompetal: [{ name: 'Kopfnuss', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Blattklinge', el: 'pflanze', staerke: 44, trifft: 95 }, { name: 'Schnappbiss', el: 'pflanze', staerke: 68, trifft: 70 }, { name: 'Sonnenbad', el: 'pflanze', staerke: 0, effekt: 'heilen', mal: 2, info: 'Heilt etwas KP' }],
  leafhog: [{ name: 'Stupser', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Blattstachel', el: 'pflanze', staerke: 44, trifft: 95 }, { name: 'Eichelregen', el: 'pflanze', staerke: 68, trifft: 70 }, { name: 'Einigeln', el: 'pflanze', staerke: 0, effekt: 'schutz', mal: 2, info: 'Schützt besser' }],
  mosskit: [{ name: 'Pfotenhieb', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Moosschlag', el: 'pflanze', staerke: 44, trifft: 95 }, { name: 'Blütensturm', el: 'pflanze', staerke: 68, trifft: 70 }, { name: 'Nickerchen', el: 'pflanze', staerke: 0, effekt: 'heilen', mal: 2, info: 'Heilt etwas KP' }],
  bubbletoad: [{ name: 'Plumpser', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Blasenschuss', el: 'wasser', staerke: 44, trifft: 95 }, { name: 'Riesenblase', el: 'wasser', staerke: 68, trifft: 70 }, { name: 'Dicke Backen', el: 'wasser', staerke: 0, effekt: 'schutz', mal: 2, info: 'Schützt besser' }],
  swirlsnail: [{ name: 'Schubser', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Strudel', el: 'wasser', staerke: 44, trifft: 95 }, { name: 'Sturmwelle', el: 'wasser', staerke: 68, trifft: 70 }, { name: 'Schneckenhaus', el: 'wasser', staerke: 0, effekt: 'schutz', mal: 2, info: 'Schützt besser' }],
  embermoth: [{ name: 'Flügelschlag', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Funkenstaub', el: 'feuer', staerke: 44, trifft: 95 }, { name: 'Feuertanz', el: 'feuer', staerke: 68, trifft: 70 }, { name: 'Aufleuchten', el: 'feuer', staerke: 0, effekt: 'kraft', mal: 2, info: 'Greift stärker an' }],
  coalchick: [{ name: 'Picker', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Glutfeder', el: 'feuer', staerke: 44, trifft: 95 }, { name: 'Kohlenhagel', el: 'feuer', staerke: 68, trifft: 70 }, { name: 'Aufplustern', el: 'feuer', staerke: 0, effekt: 'kraft', mal: 2, info: 'Greift stärker an' }],
};
const WILDE = [
  { id: 'leafhog', name: 'Leafhog', el: 'pflanze', werte: { Kraft: 3, Angriff: 2, Tempo: 2 }, att: ['Stupser', 'Blattstachel'] },
  { id: 'mosskit', name: 'Mosskit', el: 'pflanze', werte: { Kraft: 2, Angriff: 3, Tempo: 4 }, att: ['Pfotenhieb', 'Moosschlag'] },
  { id: 'bubbletoad', name: 'Bubbletoad', el: 'wasser', werte: { Kraft: 4, Angriff: 2, Tempo: 1 }, att: ['Plumpser', 'Blasenschuss'] },
  { id: 'swirlsnail', name: 'Swirlsnail', el: 'wasser', werte: { Kraft: 3, Angriff: 3, Tempo: 1 }, att: ['Schubser', 'Strudel'] },
  { id: 'embermoth', name: 'Embermoth', el: 'feuer', werte: { Kraft: 1, Angriff: 4, Tempo: 4 }, att: ['Flügelschlag', 'Funkenstaub'] },
  { id: 'coalchick', name: 'Coalchick', el: 'feuer', werte: { Kraft: 2, Angriff: 3, Tempo: 3 }, att: ['Picker', 'Glutfeder'] },
];
const START_LEVEL = 5, MAX_LEVEL = 30;
const maxKP = (w, l) => 16 + w.Kraft * 3 + l * 3;
const epBis = l => Math.max(8, 12 + (l - START_LEVEL) * 9); // Erfahrung bis zum nächsten Level
const epFuerSieg = l => 7 + l * 3;
const neuerStand = (s, lvl = START_LEVEL) => ({ lvl, ep: 0, kp: maxKP(s.werte, lvl) });
const heilerStand = (s, st) => { const g = st && Number.isInteger(st.lvl) && st.lvl >= 1 && st.lvl <= MAX_LEVEL && Number.isFinite(st.ep) && Number.isFinite(st.kp); return g ? { lvl: st.lvl, ep: Math.max(0, st.ep), kp: Math.max(0, Math.min(maxKP(s.werte, st.lvl), Math.round(st.kp))) } : neuerStand(s); };
// Alle Monsterarten, die man haben kann: Starter und wilde
const artVon = id => (typeof STARTER !== 'undefined' ? STARTER : require('./karte.js').STARTER).find(s => s.id === id) || WILDE.find(w => w.id === id);
// Fangen mit Sparkbällen: je müder das Monster, desto leichter
const MAX_BAELLE = 6;
const fangChance = w => Math.max(.15, Math.min(.95, .32 + .6 * (1 - w.kp / w.max) - Math.max(0, w.lvl - 5) * .03));
// Team aus dem Spielstand: der Starter ist immer dabei, jede Art höchstens einmal
const heilesTeam = (team, starter) => { if (!starter) return []; const t = (Array.isArray(team) ? team : []).filter((id, i, a) => a.indexOf(id) === i && (id === starter || WILDE.some(w => w.id === id))); return t.includes(starter) ? t : [starter, ...t]; };
// Kämpfer für einen Kampf; Stufen (schutz, kraft) gelten nur in diesem Kampf
const kaempfer = (m, lvl, kp, attacken) => ({ id: m.id, name: m.name, el: m.el, lvl, max: maxKP(m.werte, lvl), kp: kp ?? maxKP(m.werte, lvl), ang: 8 + m.werte.Angriff + lvl, ver: 8 + m.werte.Kraft * .8 + lvl, tempo: m.werte.Tempo * 2 + lvl, schutz: 0, kraft: 0, att: attacken.map(a => ({ ...a, rest: a.mal ?? Infinity })) });
const wildesMonster = (y, z) => { const m = WILDE[Math.floor(z() * WILDE.length)], lvl = (y < 9 ? 6 : 3) + Math.floor(z() * 3); return kaempfer(m, lvl, null, [{ name: m.att[0], el: 'normal', staerke: 26, trifft: 95 }, { name: m.att[1], el: m.el, staerke: 31, trifft: 90 }]); };
// Ein Monster im Team eines Trainers: etwas stärkere Attacken als wilde
const trainerMonster = (id, lvl) => { const m = artVon(id), a = ATTACKEN[id]; return kaempfer(m, lvl, null, [{ ...a[0], staerke: 34, trifft: 97 }, { ...a[1], staerke: 41, trifft: 95 }]); };
// Führt eine Attacke aus und sagt, was passiert ist
function fuehreAus(a, von, auf, z) {
  if (a.rest <= 0) return { art: 'leer' };
  a.rest--;
  if (a.effekt === 'heilen') { const v = von.kp; von.kp = Math.min(von.max, von.kp + Math.ceil(von.max * .35)); return { art: 'heilen', wert: von.kp - v }; }
  if (a.effekt) { von[a.effekt]++; return { art: a.effekt }; }
  if (z() * 100 >= a.trifft) return { art: 'daneben' };
  const w = wirkung(a.el, auf.el), voll = z() < .07;
  const s = a.staerke / 5.2 * (von.ang * (1 + von.kraft * .35)) / (auf.ver * (1 + auf.schutz * .4)) * w * (voll ? 1.5 : 1) * (.88 + z() * .12);
  const wert = Math.min(auf.kp, Math.max(1, Math.round(s))); auf.kp -= wert;
  return { art: 'treffer', wert, wirkung: w, voll };
}
const wildWahl = (w, gegner, z) => w.att[wirkung(w.el, gegner.el) < 1 ? (z() < .7 ? 0 : 1) : (z() < .35 ? 0 : 1)];
const zuerst = (a, b, z) => a.tempo === b.tempo ? z() < .5 : a.tempo > b.tempo;
// Verteilt Erfahrung, gibt die erreichten Level zurück. st wird verändert.
function bekommeEP(s, st, ep) {
  const neu = []; st.ep += ep;
  while (st.lvl < MAX_LEVEL && st.ep >= epBis(st.lvl)) { st.ep -= epBis(st.lvl); const v = maxKP(s.werte, st.lvl); st.lvl++; st.kp += maxKP(s.werte, st.lvl) - v; neu.push(st.lvl); }
  if (st.lvl === MAX_LEVEL) st.ep = 0;
  return neu;
}
if (typeof module !== 'undefined') module.exports = { artVon, MAX_BAELLE, fangChance, heilesTeam, ELEMENTE, wirkung, ATTACKEN, WILDE, START_LEVEL, MAX_LEVEL, maxKP, epBis, epFuerSieg, neuerStand, heilerStand, kaempfer, wildesMonster, trainerMonster, fuehreAus, wildWahl, zuerst, bekommeEP };
