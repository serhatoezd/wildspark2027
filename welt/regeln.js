// Kampfregeln ohne Anzeige. Läuft im Browser und in Node (Tests). z ist immer eine Zufallsfunktion 0..1.
const ELEMENTE = { wasser: 'Wasser', feuer: 'Feuer', pflanze: 'Pflanze', erde: 'Erde', stein: 'Stein', insekt: 'Insekt', blitz: 'Blitz', wind: 'Wind', normal: 'Normal' };
// Jeder Typ ist gegen zwei andere stark
const SCHLAEGT = { wasser: ['feuer', 'stein'], feuer: ['pflanze', 'insekt'], pflanze: ['wasser', 'erde'], erde: ['blitz', 'stein'], stein: ['feuer', 'wind'], insekt: ['pflanze', 'erde'], blitz: ['wasser', 'wind'], wind: ['insekt', 'pflanze'] };
const wirkung = (att, ziel) => att === 'normal' ? 1 : SCHLAEGT[att].includes(ziel) ? 1.5 : att === ziel || SCHLAEGT[ziel]?.includes(att) ? .65 : 1;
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
  mudpup: [{ name: 'Tapser', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Schlammwurf', el: 'erde', staerke: 44, trifft: 95 }, { name: 'Erdstoß', el: 'erde', staerke: 68, trifft: 70 }, { name: 'Einbuddeln', el: 'erde', staerke: 0, effekt: 'schutz', mal: 2, info: 'Schützt besser' }],
  grubble: [{ name: 'Kopfstups', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Knabbern', el: 'insekt', staerke: 44, trifft: 95 }, { name: 'Krabbelsturm', el: 'insekt', staerke: 68, trifft: 70 }, { name: 'Einrollen', el: 'insekt', staerke: 0, effekt: 'schutz', mal: 2, info: 'Schützt besser' }],
  pebbladillo: [{ name: 'Rammler', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Steinwurf', el: 'stein', staerke: 44, trifft: 95 }, { name: 'Felssturz', el: 'stein', staerke: 68, trifft: 70 }, { name: 'Kieselpanzer', el: 'stein', staerke: 0, effekt: 'schutz', mal: 2, info: 'Schützt besser' }],
  fizzferret: [{ name: 'Flitzer', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Funkenschlag', el: 'blitz', staerke: 44, trifft: 95 }, { name: 'Donnerschlag', el: 'blitz', staerke: 68, trifft: 70 }, { name: 'Aufladen', el: 'blitz', staerke: 0, effekt: 'kraft', mal: 2, info: 'Greift stärker an' }],
  galewisp: [{ name: 'Puster', el: 'normal', staerke: 36, trifft: 100 }, { name: 'Windklinge', el: 'wind', staerke: 44, trifft: 95 }, { name: 'Wirbelwind', el: 'wind', staerke: 68, trifft: 70 }, { name: 'Rückenwind', el: 'wind', staerke: 0, effekt: 'kraft', mal: 2, info: 'Greift stärker an' }],
};
// Entwickelte Sparks können dasselbe, nur stärker, und haben einen neuen großen Angriff
const staerker = (basis, gross, plus) => ATTACKEN[basis].map((a, i) => ({ ...a, name: i === 2 ? gross : a.name, staerke: a.staerke ? a.staerke + plus : 0 }));
ATTACKEN.surgedrake = staerker('tidrake', 'Sturmflut', 4);
ATTACKEN.tsunadrake = staerker('tidrake', 'Tsunami', 9);
ATTACKEN.cragoblin = staerker('lavimp', 'Lavafaust', 4);
ATTACKEN.volcogre = staerker('lavimp', 'Vulkanausbruch', 9);
ATTACKEN.snapthorn = staerker('chompetal', 'Doppelbiss', 4);
ATTACKEN.rexbloom = staerker('chompetal', 'Dschungelwut', 9);
for (const [id, basis, gross, plus] of [['bramblehog', 'leafhog', 'Dornenregen', 6], ['mosslynx', 'mosskit', 'Blütenorkan', 6], ['toadmiral', 'bubbletoad', 'Admiralswelle', 6], ['cinderhawk', 'coalchick', 'Glutsturm', 4], ['magmaroc', 'coalchick', 'Magmaregen', 9], ['quakehound', 'mudpup', 'Erdbeben', 6], ['shellbit', 'grubble', 'Zangengriff', 4], ['stagknight', 'grubble', 'Ritterhieb', 9], ['bouldillo', 'pebbladillo', 'Bergsturz', 6], ['stormferret', 'fizzferret', 'Gewitter', 6]]) ATTACKEN[id] = staerker(basis, gross, plus);
// Entwicklungen: ab ist das nötige Level. Starter, Coalchick und Grubble haben zwei, manche eine, Swirlsnail, Embermoth und Galewisp keine.
const FORMEN = {
  tidrake: [null, { id: 'surgedrake', name: 'Surgedrake', el: 'wasser', typ: 'Wasser', stufe: 1, ab: 9, werte: { Kraft: 4, Angriff: 4, Tempo: 5 }, partner: ['Surgedrake lässt eine kleine Welle um deine Füße kreisen.', 'Surgedrake reckt stolz die Hörner.', 'Surgedrake möchte am liebsten sofort zum Bach.'] },
    { id: 'tsunadrake', name: 'Tsunadrake', el: 'wasser', typ: 'Wasser', stufe: 2, ab: 16, werte: { Kraft: 6, Angriff: 5.5, Tempo: 6 }, partner: ['Tsunadrake schaut ruhig auf dich herab. Du fühlst dich sicher.', 'Hinter Tsunadrake rauscht es wie am Meer.', 'Tsunadrake stupst dich ganz vorsichtig an.'] }],
  lavimp: [null, { id: 'cragoblin', name: 'Cragoblin', el: 'feuer', typ: 'Feuer', stufe: 1, ab: 9, werte: { Kraft: 3.5, Angriff: 5.5, Tempo: 4 }, partner: ['Cragoblin schlägt die Fäuste zusammen. Es funkt!', 'Cragoblin grinst: Wer ist der Nächste?', 'Cragoblin wärmt dir mit den Fäusten den Rücken.'] },
    { id: 'volcogre', name: 'Volcogre', el: 'feuer', typ: 'Feuer', stufe: 2, ab: 16, werte: { Kraft: 5.5, Angriff: 7, Tempo: 4 }, partner: ['Volcogre brummt zufrieden. Eine Rauchwolke steigt auf.', 'Der Boden bebt ein bisschen, wenn Volcogre sich freut.', 'Volcogre passt auf, dass er nichts zertritt.'] }],
  chompetal: [null, { id: 'snapthorn', name: 'Snapthorn', el: 'pflanze', typ: 'Pflanze', stufe: 1, ab: 9, werte: { Kraft: 5.5, Angriff: 4, Tempo: 3 }, partner: ['Die zwei Blüten streiten sich um eine Mücke.', 'Snapthorn raschelt mit der Blättermähne.', 'Snapthorn schnuppert neugierig im Gras.'] },
    { id: 'rexbloom', name: 'Rexbloom', el: 'pflanze', typ: 'Pflanze', stufe: 2, ab: 16, werte: { Kraft: 7.5, Angriff: 5.5, Tempo: 3.5 }, partner: ['Rexbloom gähnt laut. Alle drei Blüten gähnen mit.', 'Rexbloom hält dir ein Blatt als Schirm über den Kopf.', 'Rexbloom stapft neben dir her wie ein kleiner Wald.'] }],
  leafhog: [null, { id: 'bramblehog', name: 'Bramblehog', el: 'pflanze', stufe: 1, ab: 12, werte: { Kraft: 6, Angriff: 4, Tempo: 3 }, partner: ['Bramblehog schüttelt sich. Es regnet Eicheln!', 'Bramblehog passt auf, dass dich keine Dornen pieksen.', 'Bramblehog brummt gemütlich.'] }],
  mosskit: [null, { id: 'mosslynx', name: 'Mosslynx', el: 'pflanze', stufe: 1, ab: 12, werte: { Kraft: 4, Angriff: 5, Tempo: 6 }, partner: ['Mosslynx schleicht lautlos um dich herum.', 'Mosslynx spitzt die Blätterohren.', 'Mosslynx schnurrt. Eine Blüte geht auf.'] }],
  bubbletoad: [null, { id: 'toadmiral', name: 'Toadmiral', el: 'wasser', stufe: 1, ab: 12, werte: { Kraft: 7.5, Angriff: 4, Tempo: 2 }, partner: ['Toadmiral salutiert mit dem Seerosenblatt.', 'Toadmiral quakt so tief, dass der Boden brummt.', 'Toadmiral schaut stolz in die Runde.'] }],
  coalchick: [null, { id: 'cinderhawk', name: 'Cinderhawk', el: 'feuer', stufe: 1, ab: 9, werte: { Kraft: 3.5, Angriff: 4.5, Tempo: 5 }, partner: ['Cinderhawk breitet die Flügel aus. Es wird warm!', 'Cinderhawk beobachtet den Himmel.', 'Cinderhawk zupft an deinem Ärmel.'] },
    { id: 'magmaroc', name: 'Magmaroc', el: 'feuer', stufe: 2, ab: 16, werte: { Kraft: 5, Angriff: 7, Tempo: 5.5 }, partner: ['Magmaroc legt einen Flügel um dich. Wie ein Lagerfeuer!', 'Magmarocs Federn glühen in der Dämmerung.', 'Magmaroc ruft, und es hallt über die ganze Wiese.'] }],
  mudpup: [null, { id: 'quakehound', name: 'Quakehound', el: 'erde', stufe: 1, ab: 12, werte: { Kraft: 6, Angriff: 5, Tempo: 3.5 }, partner: ['Quakehound wedelt. Der Boden wackelt mit.', 'Quakehound hat dir ein Loch gebuddelt. Danke?', 'Quakehound weicht nicht von deiner Seite.'] }],
  grubble: [null, { id: 'shellbit', name: 'Shellbit', el: 'insekt', stufe: 1, ab: 8, werte: { Kraft: 5, Angriff: 3, Tempo: 2.5 }, partner: ['Shellbit poliert den Panzer an deinem Hosenbein.', 'Shellbit klappert aufgeregt mit den Flügeln.', 'Shellbit übt schon Rittersprünge.'] },
    { id: 'stagknight', name: 'Stagknight', el: 'insekt', stufe: 2, ab: 15, werte: { Kraft: 6.5, Angriff: 6.5, Tempo: 4 }, partner: ['Stagknight verbeugt sich vor dir.', 'Stagknight hält Wache.', 'Stagknights Geweih glänzt golden.'] }],
  pebbladillo: [null, { id: 'bouldillo', name: 'Bouldillo', el: 'stein', stufe: 1, ab: 12, werte: { Kraft: 8.5, Angriff: 4.5, Tempo: 1.5 }, partner: ['Bouldillo rollt einmal um dich herum. Es rumpelt!', 'Auf Bouldillos Rücken wächst neues Moos.', 'Bouldillo steht da wie ein Berg.'] }],
  fizzferret: [null, { id: 'stormferret', name: 'Stormferret', el: 'blitz', stufe: 1, ab: 13, werte: { Kraft: 4, Angriff: 6, Tempo: 7.5 }, partner: ['Stormferret flitzt dreimal um dich herum. Deine Haare stehen ab!', 'Stormferret knistert zufrieden.', 'Stormferret riecht ein Gewitter.'] }],
};
const WILDE = [
  { id: 'leafhog', name: 'Leafhog', el: 'pflanze', werte: { Kraft: 3, Angriff: 2, Tempo: 2 }, att: ['Stupser', 'Blattstachel'], partner: ['Leafhog raschelt fröhlich mit den Blättern.', 'Leafhog hat eine Eichel für dich gefunden.', 'Leafhog schnuppert an deinem Schuh.'] },
  { id: 'mosskit', name: 'Mosskit', el: 'pflanze', werte: { Kraft: 2, Angriff: 3, Tempo: 4 }, att: ['Pfotenhieb', 'Moosschlag'], partner: ['Mosskit streicht dir um die Beine.', 'Mosskit jagt den eigenen Schwanz. Blüten fliegen!', 'Mosskit schaut dich mit großen Augen an.'] },
  { id: 'bubbletoad', name: 'Bubbletoad', el: 'wasser', werte: { Kraft: 4, Angriff: 2, Tempo: 1 }, att: ['Plumpser', 'Blasenschuss'], partner: ['Bubbletoad pustet dir eine Blase auf die Nase. Plopp!', 'Bubbletoad quakt zufrieden.', 'Bubbletoad macht dicke Backen und wartet auf dein Lachen.'] },
  { id: 'swirlsnail', name: 'Swirlsnail', el: 'wasser', werte: { Kraft: 3, Angriff: 3, Tempo: 1 }, att: ['Schubser', 'Strudel'], partner: ['Swirlsnail winkt mit beiden Augen.', 'Swirlsnail ist langsam, aber lässt dich nie allein.', 'In Swirlsnails Haus rauscht es wie am Meer.'] },
  { id: 'embermoth', name: 'Embermoth', el: 'feuer', werte: { Kraft: 2, Angriff: 4, Tempo: 4 }, att: ['Flügelschlag', 'Funkenstaub'], partner: ['Embermoth flattert einmal um dich herum.', 'Embermoth leuchtet wie eine kleine Laterne.', 'Embermoth landet kurz auf deinem Kopf. Schön warm!'] },
  { id: 'coalchick', name: 'Coalchick', el: 'feuer', werte: { Kraft: 2, Angriff: 3, Tempo: 3 }, att: ['Picker', 'Glutfeder'], partner: ['Coalchick plustert sich stolz auf.', 'Coalchick pickt nach einem Funken.', 'Coalchick schaut grimmig, will aber nur gekrault werden.'] },
  { id: 'mudpup', name: 'Mudpup', el: 'erde', werte: { Kraft: 3, Angriff: 3, Tempo: 2 }, att: ['Tapser', 'Schlammwurf'], partner: ['Mudpup hinterlässt überall Pfotenabdrücke.', 'Mudpup schüttelt sich. Jetzt bist du auch schmutzig!', 'Der Keimling auf Mudpups Kopf ist wieder gewachsen.'] },
  { id: 'grubble', name: 'Grubble', el: 'insekt', werte: { Kraft: 3, Angriff: 2.5, Tempo: 1.5 }, att: ['Kopfstups', 'Knabbern'], partner: ['Grubble knabbert an einem Blatt.', 'Grubble rollt sich ein und kugelt dir vor die Füße.', 'Grubble schaut schüchtern zu dir hoch.'] },
  { id: 'pebbladillo', name: 'Pebbladillo', el: 'stein', werte: { Kraft: 4.5, Angriff: 2.5, Tempo: 1 }, att: ['Rammler', 'Steinwurf'], partner: ['Pebbladillo zeigt dir seinen schönsten Kiesel.', 'Pebbladillo rollt sich zusammen. Kuckuck!', 'Pebbladillos Panzer klackert beim Laufen.'] },
  { id: 'fizzferret', name: 'Fizzferret', el: 'blitz', werte: { Kraft: 2, Angriff: 4, Tempo: 5 }, att: ['Flitzer', 'Funkenschlag'], partner: ['Fizzferret gibt dir einen kleinen Stromschlag. Autsch!', 'Fizzferret kann einfach nicht stillsitzen.', 'Fizzferrets Schwanz knistert.'] },
  { id: 'galewisp', name: 'Galewisp', el: 'wind', werte: { Kraft: 3, Angriff: 3.5, Tempo: 4.5 }, att: ['Puster', 'Windklinge'], partner: ['Galewisp pustet dir die Haare durcheinander.', 'Galewisp lässt zwei Blätter tanzen.', 'Galewisp kichert und dreht sich im Kreis.'] },
];
// Stufen: anteil ist die Chance der ganzen Stufe im hohen Gras, fang macht das Fangen schwerer
const STUFEN = {
  gewoehnlich: { name: 'Gewöhnlich', farbe: '#747985', anteil: .55, fang: 0, sparks: ['leafhog', 'bubbletoad', 'grubble', 'mudpup'] },
  ungewoehnlich: { name: 'Ungewöhnlich', farbe: '#23823b', anteil: .3, fang: .06, sparks: ['mosskit', 'swirlsnail', 'coalchick', 'pebbladillo'] },
  selten: { name: 'Selten', farbe: '#2f6fd6', anteil: .15, fang: .12, sparks: ['embermoth', 'fizzferret', 'galewisp'] },
  besonders: { name: 'Besonders', farbe: '#8a45c9', anteil: 0, fang: 0, sparks: ['tidrake', 'lavimp', 'chompetal'] },
};
// Entwicklungen behalten die Stufe ihres ersten Sparks
const ursprung = id => Object.keys(FORMEN).find(k => FORMEN[k].some(f => f?.id === id)) || id;
const stufeVon = id => Object.values(STUFEN).find(s => s.sparks.includes(ursprung(id)));
const START_LEVEL = 5, MAX_LEVEL = 30;
const maxKP = (w, l) => Math.round(16 + w.Kraft * 3 + l * 3);
const epBis = l => Math.max(8, 12 + (l - START_LEVEL) * 9); // Erfahrung bis zum nächsten Level
const epFuerSieg = l => 7 + l * 3;
const neuerStand = (s, lvl = START_LEVEL) => ({ lvl, ep: 0, kp: maxKP(s.werte, lvl) });
const heilerStand = (basis, st) => { const form = FORMEN[basis.id]?.[st?.form] ? st.form : 0, s = form ? FORMEN[basis.id][form] : basis; const g = st && Number.isInteger(st.lvl) && st.lvl >= 1 && st.lvl <= MAX_LEVEL && Number.isFinite(st.ep) && Number.isFinite(st.kp); return g ? { lvl: st.lvl, ep: Math.max(0, st.ep), kp: Math.max(0, Math.min(maxKP(s.werte, st.lvl), Math.round(st.kp))), ...(form && { form }) } : neuerStand(basis); };
// Nächste Form, wenn das Level reicht, sonst nichts. entwickle ändert st und behält den Anteil der KP.
const naechsteForm = (id, st) => { const f = FORMEN[id]?.[(st.form || 0) + 1]; return f && st.lvl >= f.ab ? f : null; };
const entwickle = (id, st) => { const f = naechsteForm(id, st); if (!f) return null; const p = st.kp / maxKP(artVon(id, st).werte, st.lvl); st.form = f.stufe; st.kp = Math.round(maxKP(f.werte, st.lvl) * p); return f; };
// Alle Arten von Sparks. Mit Stand wird daraus die aktuelle Form.
const artVon = (id, st) => (st?.form && FORMEN[id]?.[st.form]) || Object.values(FORMEN).flat().find(f => f?.id === id) || (typeof STARTER !== 'undefined' ? STARTER : require('./karte.js').STARTER).find(s => s.id === id) || WILDE.find(w => w.id === id);
// Fangen mit Sparkbällen: je müder das Monster, desto leichter
const MAX_BAELLE = 6;
const fangChance = w => Math.max(.15, Math.min(.95, .32 + .6 * (1 - w.kp / w.max) - Math.max(0, w.lvl - 5) * .03 - stufeVon(w.id).fang));
// Team aus dem Spielstand: der Starter ist immer dabei, jede Art höchstens einmal
const heilesTeam = (team, starter) => { if (!starter) return []; const t = (Array.isArray(team) ? team : []).filter((id, i, a) => a.indexOf(id) === i && (id === starter || WILDE.some(w => w.id === id))); return t.includes(starter) ? t : [starter, ...t]; };
// Kämpfer für einen Kampf; Stufen (schutz, kraft) gelten nur in diesem Kampf
const kaempfer = (m, lvl, kp, attacken) => ({ id: m.id, name: m.name, el: m.el, lvl, max: maxKP(m.werte, lvl), kp: kp ?? maxKP(m.werte, lvl), ang: 8 + m.werte.Angriff + lvl, ver: 8 + m.werte.Kraft * .8 + lvl, tempo: m.werte.Tempo * 2 + lvl, schutz: 0, kraft: 0, att: attacken.map(a => ({ ...a, rest: a.mal ?? Infinity })) });
// Erst die Stufe auslosen, dann einen Spark daraus
const wilderFund = z => { let n = z(); const s = Object.values(STUFEN).find(s => (n -= s.anteil) < 0) || STUFEN.gewoehnlich; const id = s.sparks[Math.floor(z() * s.sparks.length)]; return WILDE.find(w => w.id === id); };
const wildesMonster = (y, z) => { const m = wilderFund(z), lvl = (y < 9 ? 6 : 3) + Math.floor(z() * 3); return kaempfer(m, lvl, null, [{ name: m.att[0], el: 'normal', staerke: 26, trifft: 95 }, { name: m.att[1], el: m.el, staerke: 31, trifft: 90 }]); };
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
if (typeof module !== 'undefined') module.exports = { SCHLAEGT, STUFEN, ursprung, stufeVon, wilderFund, FORMEN, naechsteForm, entwickle, artVon, MAX_BAELLE, fangChance, heilesTeam, ELEMENTE, wirkung, ATTACKEN, WILDE, START_LEVEL, MAX_LEVEL, maxKP, epBis, epFuerSieg, neuerStand, heilerStand, kaempfer, wildesMonster, trainerMonster, fuehreAus, wildWahl, zuerst, bekommeEP };
