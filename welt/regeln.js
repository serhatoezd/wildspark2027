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
// Entwickelte Sparks können dasselbe, nur stärker, und haben einen neuen großen Angriff
const staerker = (basis, gross, plus) => ATTACKEN[basis].map((a, i) => ({ ...a, name: i === 2 ? gross : a.name, staerke: a.staerke ? a.staerke + plus : 0 }));
ATTACKEN.surgedrake = staerker('tidrake', 'Sturmflut', 4);
ATTACKEN.tsunadrake = staerker('tidrake', 'Tsunami', 9);
ATTACKEN.cragoblin = staerker('lavimp', 'Lavafaust', 4);
ATTACKEN.volcogre = staerker('lavimp', 'Vulkanausbruch', 9);
ATTACKEN.snapthorn = staerker('chompetal', 'Doppelbiss', 4);
ATTACKEN.rexbloom = staerker('chompetal', 'Dschungelwut', 9);
// Entwicklungen der Starter: ab Level 9 und ab Level 16
const FORMEN = {
  tidrake: [null, { id: 'surgedrake', name: 'Surgedrake', el: 'wasser', typ: 'Wasser', stufe: 1, ab: 9, werte: { Kraft: 4, Angriff: 4, Tempo: 5 }, partner: ['Surgedrake lässt eine kleine Welle um deine Füße kreisen.', 'Surgedrake reckt stolz die Hörner.', 'Surgedrake möchte am liebsten sofort zum Bach.'] },
    { id: 'tsunadrake', name: 'Tsunadrake', el: 'wasser', typ: 'Wasser', stufe: 2, ab: 16, werte: { Kraft: 6, Angriff: 5.5, Tempo: 6 }, partner: ['Tsunadrake schaut ruhig auf dich herab. Du fühlst dich sicher.', 'Hinter Tsunadrake rauscht es wie am Meer.', 'Tsunadrake stupst dich ganz vorsichtig an.'] }],
  lavimp: [null, { id: 'cragoblin', name: 'Cragoblin', el: 'feuer', typ: 'Feuer', stufe: 1, ab: 9, werte: { Kraft: 3.5, Angriff: 5.5, Tempo: 4 }, partner: ['Cragoblin schlägt die Fäuste zusammen. Es funkt!', 'Cragoblin grinst: Wer ist der Nächste?', 'Cragoblin wärmt dir mit den Fäusten den Rücken.'] },
    { id: 'volcogre', name: 'Volcogre', el: 'feuer', typ: 'Feuer', stufe: 2, ab: 16, werte: { Kraft: 5.5, Angriff: 7, Tempo: 4 }, partner: ['Volcogre brummt zufrieden. Eine Rauchwolke steigt auf.', 'Der Boden bebt ein bisschen, wenn Volcogre sich freut.', 'Volcogre passt auf, dass er nichts zertritt.'] }],
  chompetal: [null, { id: 'snapthorn', name: 'Snapthorn', el: 'pflanze', typ: 'Pflanze', stufe: 1, ab: 9, werte: { Kraft: 5.5, Angriff: 4, Tempo: 3 }, partner: ['Die zwei Blüten streiten sich um eine Mücke.', 'Snapthorn raschelt mit der Blättermähne.', 'Snapthorn schnuppert neugierig im Gras.'] },
    { id: 'rexbloom', name: 'Rexbloom', el: 'pflanze', typ: 'Pflanze', stufe: 2, ab: 16, werte: { Kraft: 7.5, Angriff: 5.5, Tempo: 3.5 }, partner: ['Rexbloom gähnt laut. Alle drei Blüten gähnen mit.', 'Rexbloom hält dir ein Blatt als Schirm über den Kopf.', 'Rexbloom stapft neben dir her wie ein kleiner Wald.'] }],
};
const WILDE = [
  { id: 'leafhog', name: 'Leafhog', el: 'pflanze', werte: { Kraft: 3, Angriff: 2, Tempo: 2 }, att: ['Stupser', 'Blattstachel'], partner: ['Leafhog raschelt fröhlich mit den Blättern.', 'Leafhog hat eine Eichel für dich gefunden.', 'Leafhog schnuppert an deinem Schuh.'] },
  { id: 'mosskit', name: 'Mosskit', el: 'pflanze', werte: { Kraft: 2, Angriff: 3, Tempo: 4 }, att: ['Pfotenhieb', 'Moosschlag'], partner: ['Mosskit streicht dir um die Beine.', 'Mosskit jagt den eigenen Schwanz. Blüten fliegen!', 'Mosskit schaut dich mit großen Augen an.'] },
  { id: 'bubbletoad', name: 'Bubbletoad', el: 'wasser', werte: { Kraft: 4, Angriff: 2, Tempo: 1 }, att: ['Plumpser', 'Blasenschuss'], partner: ['Bubbletoad pustet dir eine Blase auf die Nase. Plopp!', 'Bubbletoad quakt zufrieden.', 'Bubbletoad macht dicke Backen und wartet auf dein Lachen.'] },
  { id: 'swirlsnail', name: 'Swirlsnail', el: 'wasser', werte: { Kraft: 3, Angriff: 3, Tempo: 1 }, att: ['Schubser', 'Strudel'], partner: ['Swirlsnail winkt mit beiden Augen.', 'Swirlsnail ist langsam, aber lässt dich nie allein.', 'In Swirlsnails Haus rauscht es wie am Meer.'] },
  { id: 'embermoth', name: 'Embermoth', el: 'feuer', werte: { Kraft: 1, Angriff: 4, Tempo: 4 }, att: ['Flügelschlag', 'Funkenstaub'], partner: ['Embermoth flattert einmal um dich herum.', 'Embermoth leuchtet wie eine kleine Laterne.', 'Embermoth landet kurz auf deinem Kopf. Schön warm!'] },
  { id: 'coalchick', name: 'Coalchick', el: 'feuer', werte: { Kraft: 2, Angriff: 3, Tempo: 3 }, att: ['Picker', 'Glutfeder'], partner: ['Coalchick plustert sich stolz auf.', 'Coalchick pickt nach einem Funken.', 'Coalchick schaut grimmig, will aber nur gekrault werden.'] },
];
const START_LEVEL = 5, MAX_LEVEL = 30;
const maxKP = (w, l) => Math.round(16 + w.Kraft * 3 + l * 3);
const epBis = l => Math.max(8, 12 + (l - START_LEVEL) * 9); // Erfahrung bis zum nächsten Level
const epFuerSieg = l => 7 + l * 3;
const neuerStand = (s, lvl = START_LEVEL) => ({ lvl, ep: 0, kp: maxKP(s.werte, lvl) });
const heilerStand = (basis, st) => { const form = [1, 2].includes(st?.form) && FORMEN[basis.id] ? st.form : 0, s = form ? FORMEN[basis.id][form] : basis; const g = st && Number.isInteger(st.lvl) && st.lvl >= 1 && st.lvl <= MAX_LEVEL && Number.isFinite(st.ep) && Number.isFinite(st.kp); return g ? { lvl: st.lvl, ep: Math.max(0, st.ep), kp: Math.max(0, Math.min(maxKP(s.werte, st.lvl), Math.round(st.kp))), ...(form && { form }) } : neuerStand(basis); };
// Nächste Form, wenn das Level reicht, sonst nichts. entwickle ändert st und behält den Anteil der KP.
const naechsteForm = (id, st) => { const f = FORMEN[id]?.[(st.form || 0) + 1]; return f && st.lvl >= f.ab ? f : null; };
const entwickle = (id, st) => { const f = naechsteForm(id, st); if (!f) return null; const p = st.kp / maxKP(artVon(id, st).werte, st.lvl); st.form = f.stufe; st.kp = Math.round(maxKP(f.werte, st.lvl) * p); return f; };
// Alle Arten von Sparks. Mit Stand wird daraus die aktuelle Form eines Starters.
const artVon = (id, st) => (st?.form && FORMEN[id]?.[st.form]) || Object.values(FORMEN).flat().find(f => f?.id === id) || (typeof STARTER !== 'undefined' ? STARTER : require('./karte.js').STARTER).find(s => s.id === id) || WILDE.find(w => w.id === id);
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
if (typeof module !== 'undefined') module.exports = { FORMEN, naechsteForm, entwickle, artVon, MAX_BAELLE, fangChance, heilesTeam, ELEMENTE, wirkung, ATTACKEN, WILDE, START_LEVEL, MAX_LEVEL, maxKP, epBis, epFuerSieg, neuerStand, heilerStand, kaempfer, wildesMonster, trainerMonster, fuehreAus, wildWahl, zuerst, bekommeEP };
