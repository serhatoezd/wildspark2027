// Kampfregeln ohne Anzeige. Läuft im Browser und in Node (Tests). z ist immer eine Zufallsfunktion 0..1.
const ELEMENTE = { wasser: 'Wasser', feuer: 'Feuer', pflanze: 'Pflanze', erde: 'Erde', stein: 'Stein', insekt: 'Insekt', blitz: 'Blitz', wind: 'Wind', eis: 'Eis', psycho: 'Psycho', normal: 'Normal' };
// Jeder Typ ist gegen zwei oder drei andere stark
const SCHLAEGT = { wasser: ['feuer', 'stein'], feuer: ['pflanze', 'insekt', 'eis'], pflanze: ['wasser', 'erde'], erde: ['blitz', 'stein'], stein: ['feuer', 'wind', 'eis'], insekt: ['pflanze', 'erde', 'psycho'], blitz: ['wasser', 'wind'], wind: ['insekt', 'pflanze'], eis: ['pflanze', 'wind', 'erde'], psycho: ['stein', 'erde'] };
const gegenEinen = (att, ziel) => att === 'normal' || !ziel ? 1 : SCHLAEGT[att].includes(ziel) ? 1.5 : att === ziel || SCHLAEGT[ziel]?.includes(att) ? .65 : 1;
// ziel2 ist der zweite Typ, falls der Spark einen hat. Stark und schwach zusammen heben sich auf.
const wirkung = (att, ziel, ziel2) => { const w = gegenEinen(att, ziel) * gegenEinen(att, ziel2); return w > .9 && w < 1.1 ? 1 : w; };
const typText = s => ELEMENTE[s.el] + (s.el2 ? ' und ' + ELEMENTE[s.el2] : '');
// Jede Attacke hat eine eigene Wirkung. Auf dem Knopf im Kampf steht nur der Name, text steht in der Liste im Team-Bild. staerke 0 = Hilfsattacke, höchstens mal-mal je Kampf.
// Besonderheiten beim Angriff: zuerst/zuletzt (Reihenfolge), sicher (trifft immer), voll (Chance auf Volltreffer), treffer [von, bis] und einzeln (jeder Treffer kann danebengehen),
// zufall [von, bis] (Stärke), prozent (Anteil der übrigen KP), rueck (Anteil des Schadens an sich selbst), saug (heilt um Anteil des Schadens), heilt (Anteil der eigenen KP),
// laden (eine Runde sammeln), muede (danach ausruhen), steigert (jedes Mal in Folge stärker), durch (ignoriert Schutz), typegal (nie schwach), schwer/schnell/trotz/frisch/angeschlagen/gegenZustand/gegenBrand/groesser (mal mehr Schaden), flut (mehr Schaden je Stufe eigener Abwehr), zweiter (zweiter Treffer ist ein Volltreffer),
// weg (löscht Verstärkungen), halb (nächster Angriff des Gegners halb so stark), nachhall (trifft nächste Runde noch einmal), umwerfen, macht {zustand: Chance}, senkt/hebt {wert: Chance}.
const A = (name, el, staerke, trifft, kurz, text, mehr = {}) => ({ name, el, staerke, trifft, kurz, text, ...mehr });
const H = (name, el, effekt, kurz, text, mehr) => ({ name, el, staerke: 0, effekt, mal: 2, kurz, text, ...mehr });
// Diese Attacken können mehrere Sparks. Der dritte Platz (großer Angriff) gehört immer nur einem einzigen Spark.
const G = {
  Rempler: A('Rempler', 'normal', 34, 100, 'wirft um', 'Kann den Gegner umwerfen. Dann setzt er aus.', { umwerfen: .3 }),
  Kratzer: A('Kratzer', 'normal', 34, 100, 'oft Volltreffer', 'Landet sehr oft einen Volltreffer.', { voll: .35 }),
  Kopfnuss: A('Kopfnuss', 'normal', 48, 100, 'tut selbst weh', 'Sehr kräftig, aber man stößt sich selbst ein bisschen.', { rueck: .25 }),
  Stupser: A('Stupser', 'normal', 31, 100, 'Abwehr runter', 'Schwach, macht aber oft die Abwehr des Gegners schlechter.', { senkt: { schutz: .6 } }),
  Flitzer: A('Flitzer', 'normal', 35, 100, 'greift zuerst an', 'So schnell, dass er immer zuerst drankommt.', { zuerst: true }),
  Rammler: A('Rammler', 'normal', 30, 100, 'wird immer stärker', 'Rollt sich ein. Jedes Mal hintereinander wird der Angriff stärker.', { steigert: .3 }),
  Wasserstrahl: A('Wasserstrahl', 'wasser', 44, 100, 'trifft immer', 'Geht niemals daneben.', { sicher: true }),
  Glutball: A('Glutball', 'feuer', 42, 95, 'kann verbrennen', 'Kann den Gegner verbrennen. Er verliert dann jede Runde KP.', { macht: { brand: .35 } }),
  Blattklinge: A('Blattklinge', 'pflanze', 48, 95, 'durch jeden Schutz', 'Schneidet durch Schilde und verstärkte Abwehr hindurch.', { durch: true }),
  Strudel: A('Strudel', 'wasser', 41, 95, 'macht langsam', 'Der Gegner wird langsamer und kommt später dran.', { senkt: { eile: .8 } }),
  Eissplitter: A('Eissplitter', 'eis', 42, 95, 'lässt frieren', 'Der Gegner friert oft. Drei Runden lang sind seine Angriffe dann schwächer.', { macht: { frost: .4 } }),
  Schneekleid: H('Schneekleid', 'eis', 'schutz', 'Abwehr + Tempo', 'Hüllt sich in frischen Schnee. Abwehr und Tempo steigen.', { hebt: { schutz: 1, eile: 1 } }),
  Wellenschild: H('Wellenschild', 'wasser', 'schutz', 'Schutz, wäscht rein', 'Schützt besser und wäscht Brand, Dornen und Lähmung ab.', { hebt: { schutz: 1 }, rein: true }),
  Anheizen: H('Anheizen', 'feuer', 'kraft', 'Angriff ++, Abwehr −', 'Der Angriff steigt sehr stark, dafür sinkt die eigene Abwehr.', { hebt: { kraft: 2, schutz: -1 } }),
  Sonnenbad: H('Sonnenbad', 'pflanze', 'heilen', 'heilt 35 %', 'Heilt sofort ein gutes Drittel der KP.', { heilt: .35 }),
  Einrollen: H('Einrollen', 'normal', 'schutz', 'Abwehr ++, Tempo −', 'Die Abwehr steigt sehr stark, dafür wird man langsamer.', { hebt: { schutz: 2, eile: -1 } }),
};
const ATTACKEN = {
  tidrake: [G.Rempler, G.Wasserstrahl, A('Flutwelle', 'wasser', 64, 80, 'stark nach Schutz', 'Je besser man selbst geschützt ist, desto höher die Welle. Erst Wellenschild, dann Flutwelle!', { flut: .35 }),
    G.Wellenschild],
  lunignis: [G.Kratzer, G.Glutball, A('Flammenring', 'feuer', 56, 85, 'doppelt bei Brand', 'Fast doppelt so stark, wenn der Gegner schon brennt. Erst Glutball, dann Flammenring!', { gegenBrand: 1.8 }),
    G.Anheizen],
  chompetal: [G.Kopfnuss, G.Blattklinge, A('Schnappbiss', 'pflanze', 60, 85, 'beißt 40 % weg', 'Beißt 40 Prozent der übrigen KP weg, auch bei starken Gegnern.', { prozent: [.4] }),
    G.Sonnenbad],
  noxtempest: [A('Sturmflügel', 'wind', 46, 100, 'pustet Schutz weg', 'Bläst alle Verstärkungen und Schilde des Gegners weg.', { weg: true }),
    A('Blitzschlag', 'blitz', 50, 90, 'kann lähmen', 'Kann den Gegner lähmen. Er wird langsamer und setzt manchmal aus.', { macht: { laehm: .3 } }),
    A('Mitternachtssturm', 'blitz', 27, 90, 'schlägt 2 bis 4 Mal ein', 'Der Himmel wird schwarz, dann schlagen zwei bis vier Blitze hintereinander ein.', { treffer: [2, 4] }),
    H('Aufwind', 'wind', 'kraft', 'Angriff + Tempo', 'Schlägt mit den Flügeln und steigt auf. Angriff und Tempo steigen.', { hebt: { kraft: 1, eile: 1 } })],
};
// Entwicklungen: ab ist das nötige Level. Zurzeit entwickelt sich keiner. Form: { starter: [null, { id, name, el, typ, stufe: 1, ab, werte, partner }, ...] }
const FORMEN = {};
// Alle Sparks, die man fangen kann: die drei vom Anfang leben im hohen Gras, die Legenden warten an ihrem Platz. ort: lebt nur in diesem Gebiet (siehe GEBIETE in karte.js).
const WILDE = typeof STARTER !== 'undefined' ? [...STARTER, ...LEGENDEN] : (k => [...k.STARTER, ...k.LEGENDEN])(require('./karte.js'));
// Stufen: anteil ist die Chance der ganzen Stufe im hohen Gras, fang macht das Fangen schwerer
const STUFEN = {
  gewoehnlich: { name: 'Gewöhnlich', farbe: '#747985', anteil: 0, fang: 0, sparks: [] },
  ungewoehnlich: { name: 'Ungewöhnlich', farbe: '#23823b', anteil: 0, fang: .06, sparks: [] },
  selten: { name: 'Selten', farbe: '#2f6fd6', anteil: 0, fang: .12, sparks: [] },
  besonders: { name: 'Besonders', farbe: '#8a45c9', anteil: 1, fang: 0, sparks: ['tidrake', 'lunignis', 'chompetal'] },
  super: { name: 'Super legendär', farbe: '#0b7f8c', anteil: 0, fang: 0, chance: [.02, .1, .05], sparks: ['noxtempest'] }, // chance beim Fangen: frisch, dazu ganz müde, dazu mit Zustand
};
// Entwicklungen behalten die Stufe ihres ersten Sparks
const ursprung = id => Object.keys(FORMEN).find(k => FORMEN[k].some(f => f?.id === id)) || id;
const stufeVon = id => Object.values(STUFEN).find(s => s.sparks.includes(ursprung(id)));
const START_LEVEL = 5, MAX_LEVEL = 50;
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
const fangChance = w => { const c = stufeVon(w.id).chance; return c ? c[0] + c[1] * (1 - w.kp / w.max) + (w.zustand && hatZustand(w) ? c[2] : 0) : Math.max(.15, Math.min(.95, .32 + .6 * (1 - w.kp / w.max) - Math.max(0, w.lvl - 5) * .03 - stufeVon(w.id).fang + (w.zustand && hatZustand(w) ? .1 : 0))); };
// Gefangener Spark kommt ins Team. Jede Art gibt es dort nur einmal: Es bleibt der mit dem höheren Level, bei Gleichstand der eigene. Gibt 'neu', 'staerker' oder 'schwaecher' zurück.
const nimmAuf = (team, stand, id, lvl) => {
  if (!team.includes(id)) { team.push(id); stand[id] = neuerStand(artVon(id), lvl); return 'neu'; }
  if (lvl <= stand[id].lvl) return 'schwaecher'; const { form } = stand[id]; stand[id] = { ...neuerStand(artVon(id, stand[id]), lvl), ...(form && { form }) }; return 'staerker';
};
// Team aus dem Spielstand: der Starter ist immer dabei, jede Art höchstens einmal
const heilesTeam = (team, starter) => { if (!starter) return []; const t = (Array.isArray(team) ? team : []).filter((id, i, a) => a.indexOf(id) === i && (id === starter || WILDE.some(w => w.id === id))); return t.includes(starter) ? t : [starter, ...t]; };
// Alte Spielstände: diese Sparks heißen jetzt anders. Level, Erfahrung und Entwicklung bleiben.
const UMBENANNT = { lavimp: 'lunignis', cragoblin: 'runignis', volcogre: 'oraclyre' };
const neueNamen = s => { const n = id => Object.hasOwn(UMBENANNT, id) ? UMBENANNT[id] : id, t = { ...s, partner: n(s.partner), folgt: n(s.folgt) }; if (Array.isArray(s.team)) t.team = s.team.map(n); if (s.stand && typeof s.stand === 'object') t.stand = Object.fromEntries(Object.entries(s.stand).map(([id, v]) => [n(id), v])); return t; };
// Kämpfer für einen Kampf. kraft, schutz, eile und blick sind Stufen von -3 bis 3, zustand zählt die Runden; frisch löscht alles beim Wechseln, was nicht hängen bleibt.
const frisch = k => Object.assign(k, { kraft: 0, schutz: 0, eile: 0, blick: 0, schild: 0, stachel: 0, serie: 0, zuletztAtt: null, block: false, unter: false, geladen: false, halb: false, liegt: false, muede: false, laedt: null, nachhall: 0, zustand: { ...(k.zustand?.brand && { brand: k.zustand.brand }), ...(k.zustand?.dorn && { dorn: k.zustand.dorn }), ...(k.zustand?.laehm && { laehm: k.zustand.laehm }), ...(k.zustand?.frost && { frost: k.zustand.frost }) } });
const kaempfer = (m, lvl, kp, attacken) => frisch({ id: m.id, name: m.name, el: m.el, el2: m.el2, lvl, max: maxKP(m.werte, lvl), kp: kp ?? maxKP(m.werte, lvl), ang: 8 + m.werte.Angriff + lvl, ver: 8 + m.werte.Kraft * .8 + lvl, tempo: m.werte.Tempo * 2 + lvl, zustand: {}, att: attacken.map(a => ({ ...a, rest: a.mal ?? Infinity })) });
// Dieselben Attacken mit denselben Wirkungen, nur schwächer
const schwaecher = (a, f, trifft) => ({ ...a, staerke: Math.round(a.staerke * f), trifft: a.sicher ? 100 : trifft });
// Erst die Stufe auslosen, dann einen Spark daraus. Wer nur in diesem Gebiet lebt, kommt dort dreimal so oft wie die anderen.
// Ab welcher Reihe welches Gebiet beginnt und welches Level die wilden Sparks dort mindestens haben, von hinten nach vorn
const ZONEN = [[650, 'tempel', 22], [590, 'wueste', 20], [552, 'stollen', 18], [514, 'kristall', 14], [470, 'meer', 19], [430, 'bucht', 19], [386, 'mine', 16], [334, 'glut', 14], [282, 'quell', 13], [236, 'hain', 11], [184, 'bluete', 9], [134, 'see', 10], [82, 'weite', 8], [44, 'schnee', 12], [9, 'gruen', 3], [0, 'gruen', 6]], zone = y => ZONEN.find(z => y >= z[0]);
const gebietBei = y => zone(y)[1];
const wilderFund = (z, y = 16) => { let n = z(); const s = Object.values(STUFEN).find(s => (n -= s.anteil) < 0) || STUFEN.besonders; const l = s.sparks.map(id => WILDE.find(w => w.id === id)).filter(w => !w.ort || w.ort === gebietBei(y)).flatMap(w => w.ort ? [w, w, w] : [w]); return l[Math.floor(z() * l.length)]; };
// Im ersten Gebiet greifen wilde Sparks schwächer an, weil dort jeder dritte dem eigenen Starter überlegen ist.
// Niedrigstes Level der wilden Sparks an dieser Stelle, dazu kommen 0 bis 2
const wildLevel = y => zone(y)[2];
const wildesMonster = (y, z, plus = 0) => { const m = wilderFund(z, y), lvl = wildLevel(y) + plus + Math.floor(z() * 3); const a = ATTACKEN[m.id], f = gebietBei(y) === 'gruen' ? .86 : 1; return kaempfer(m, lvl, null, [schwaecher(a[0], .74 * f, 95), schwaecher(a[1], .7 * f, 90)]); };
// Ein Monster im Team eines Trainers: etwas stärkere Attacken als wilde, dazu der große ★-Angriff
const trainerMonster = (id, lvl) => { const m = artVon(id), a = ATTACKEN[id]; return kaempfer(m, lvl, null, [schwaecher(a[0], .92, 97), schwaecher(a[1], .9, 95), schwaecher(a[2], .8, a[2].trifft)]); };
// Eine Legende kämpft mit voller Kraft und mit ihrem großen Angriff
const legendaeresMonster = (id, lvl) => kaempfer(artVon(id), lvl, null, ATTACKEN[id].slice(0, 3));
const ruf = k => k.ruf || k.name;
const ZUSTAND = { brand: { name: 'brennt', runden: 3 }, dorn: { name: 'Dornen', runden: 4 }, laehm: { name: 'gelähmt', runden: 4 }, schlaf: { name: 'schläft', runden: 2 }, wirr: { name: 'verwirrt', runden: 3 }, frost: { name: 'friert', runden: 3 } };
const WERT = { kraft: 'Angriff', schutz: 'Abwehr', eile: 'Tempo', blick: 'Zielen' };
const stufe = (n, je = .3) => n >= 0 ? 1 + n * je : 1 / (1 - n * je);
const eile = k => k.tempo * stufe(k.eile, .25) * (k.zustand.laehm ? .75 : 1);
const hatZustand = k => Object.keys(k.zustand).length > 0;
const heile = (k, wert) => { const v = k.kp; k.kp = Math.min(k.max, k.kp + Math.round(wert)); return k.kp - v; };
// Verändert Stufen. werte: { kraft: 1, schutz: -1 } oder Chancen unter 1. Gibt Meldungen zurück.
function aendere(k, werte, richtung, z) {
  const f = []; for (const [w, n] of Object.entries(werte)) {
    const chance = Math.abs(n) < 1; if (chance && z() >= n) continue; const um = (chance ? 1 : n) * richtung, v = k[w]; k[w] = Math.max(-3, Math.min(3, v + um));
    if (k[w] !== v) f.push({ k, art: 'wert', hoch: um > 0, kurz: WERT[w] + (um > 0 ? ' ▲' : ' ▼'), text: `${WERT[w]} von ${ruf(k)} ${um > 0 ? 'steigt' : 'sinkt'}${Math.abs(um) > 1 ? ' stark' : ''}!` });
  } return f;
}
const MELDUNG = { brand: n => `${n} brennt!`, dorn: n => `In ${n} stecken Dornen!`, laehm: n => `${n} ist gelähmt!`, schlaf: n => `${n} ist eingeschlafen!`, wirr: n => `${n} ist ganz schwindelig!`, frost: n => `${n} friert! Das macht die Angriffe schwächer.` };
function setze(k, macht, z) { const f = []; for (const [n, p] of Object.entries(macht)) if (k.kp > 0 && !k.zustand[n] && !(n === 'frost' && k.el === 'eis') && z() < p) { k.zustand[n] = ZUSTAND[n].runden; f.push({ k, art: 'zustand', zustand: n, kurz: ZUSTAND[n].name, text: MELDUNG[n](ruf(k)) }); } return f; }
// Darf k gerade angreifen? Gibt { darf, text, wert } zurück; wert ist Schaden an sich selbst.
function vorZug(k, z) {
  if (k.liegt) { k.liegt = false; return { darf: false, text: `${ruf(k)} liegt noch am Boden!` }; }
  if (k.muede) { k.muede = false; return { darf: false, text: `${ruf(k)} muss sich ausruhen.` }; }
  if (k.zustand.schlaf) { if (--k.zustand.schlaf <= 0) { delete k.zustand.schlaf; return { darf: true, text: `${ruf(k)} wacht auf!` }; } return { darf: false, text: `${ruf(k)} schläft tief und fest.` }; }
  if (k.zustand.laehm && z() < .25) return { darf: false, text: `${ruf(k)} ist gelähmt und kann sich nicht bewegen!` };
  if (k.zustand.wirr) { if (--k.zustand.wirr <= 0) { delete k.zustand.wirr; return { darf: true, text: `${ruf(k)} ist nicht mehr schwindelig.` }; } if (z() < .35) { const wert = Math.min(k.kp, Math.max(1, Math.round(k.max * .1))); k.kp -= wert; k.laedt = null; return { darf: false, wert, text: `${ruf(k)} ist schwindelig und trifft sich selbst!` }; } }
  return { darf: true };
}
// Am Ende der Runde: Brand, Dornen und glühender Staub
function rundenEnde(k) {
  const f = [], nimm = (wert, art, text) => { wert = Math.min(k.kp, Math.max(1, Math.round(wert))); k.kp -= wert; f.push({ k, art, wert, text }); };
  if (k.nachhall && k.kp > 0) { nimm(k.nachhall, 'feuer', `Der Funkenstaub glüht auf ${ruf(k)} nach!`); } k.nachhall = 0;
  if (k.zustand.brand && k.kp > 0) { nimm(k.max * .08, 'feuer', `${ruf(k)} brennt!`); if (--k.zustand.brand <= 0) delete k.zustand.brand; }
  if (k.zustand.dorn && k.kp > 0) { nimm(k.max * .06, 'pflanze', `Die Dornen pieksen ${ruf(k)}!`); if (--k.zustand.dorn <= 0) delete k.zustand.dorn; }
  for (const n of ['laehm', 'frost']) if (k.zustand[n] && --k.zustand[n] <= 0) delete k.zustand[n];
  if (k.stachel) k.stachel--;
  return f;
}
// Muss k etwas tun, ohne zu wählen? (weiter laden, ausruhen, schlafen)
const zwang = k => k.laedt || (k.muede || k.zustand.schlaf > 1 ? { name: '', el: 'normal', staerke: 0, rest: 1, pause: true } : null);
// Führt eine Attacke aus und sagt, was passiert ist: art, bei Treffern hiebe [{ wert, voll }], wirkung und folgen (Meldungen der Reihe nach)
function fuehreAus(a, von, auf, z) {
  if (a.rest <= 0) return { art: 'leer' };
  if (a.laden && von.laedt !== a) { von.laedt = a; return { art: 'laden', text: a.name === 'Gewitter' ? `${ruf(von)} zieht dunkle Wolken zusammen!` : `${ruf(von)} sammelt Strom!` }; }
  von.laedt = null; a.rest--; von.serie = von.zuletztAtt === a.name ? von.serie + 1 : 0; von.zuletztAtt = a.name; const folgen = [];
  if (!a.staerke) {
    let wert = 0; if (a.rein && hatZustand(von)) { von.zustand = {}; folgen.push({ k: von, art: 'gut', kurz: 'sauber', text: `${ruf(von)} ist wieder ganz sauber.` }); }
    if (a.heilt) { wert = heile(von, von.max * a.heilt); folgen.push({ k: von, art: 'heilt', wert, text: wert ? `${ruf(von)} heilt ${wert} KP.` : `${ruf(von)} ist schon fit.` }); }
    if (a.hebt) folgen.push(...aendere(von, a.hebt, 1, z)); if (a.senkt) folgen.push(...aendere(auf, a.senkt, -1, z));
    if (a.selbstschlaf) { von.zustand.schlaf = 2; folgen.push({ k: von, art: 'zustand', zustand: 'schlaf', kurz: 'Zzz', text: `${ruf(von)} macht ein Nickerchen.` }); }
    if (a.stachel) { von.stachel = a.stachel; folgen.push({ k: von, art: 'gut', kurz: 'Stacheln', text: `${ruf(von)} streckt die Stacheln raus.` }); }
    if (a.block) { von.block = true; folgen.push({ k: von, art: 'gut', kurz: 'geschützt', text: `${ruf(von)} zieht sich ins Haus zurück.` }); }
    if (a.unter) { von.unter = true; folgen.push({ k: von, art: 'gut', kurz: 'versteckt', text: `${ruf(von)} gräbt sich ein.` }); }
    if (a.schild) { von.schild = Math.round(von.max * a.schild); folgen.push({ k: von, art: 'gut', kurz: 'Schild', text: `Ein Schild aus Kieseln schützt ${ruf(von)}.` }); }
    if (a.geladen) { von.geladen = true; folgen.push({ k: von, art: 'gut', kurz: '×2', text: `${ruf(von)} knistert vor Kraft!` }); }
    return { art: a.effekt, wert, folgen };
  }
  if (a.muede) von.muede = true;
  const getroffen = () => a.sicher || z() * 100 < a.trifft * stufe(von.blick, .3);
  let kraft = 1; if (von.halb) { kraft *= .5; von.halb = false; } if (von.geladen) { kraft *= 2; von.geladen = false; } if (von.unter) { kraft *= 1.5; von.unter = false; }
  if (von.zustand.frost) kraft *= .75;
  if (auf.unter) return { art: 'daneben', text: `${ruf(auf)} ist unter der Erde!` };
  if (!a.einzeln && !getroffen()) return { art: 'daneben' };
  if (auf.block && !a.durch) { auf.block = false; return { art: 'daneben', text: `Der Angriff prallt an ${ruf(auf)} ab!` }; } auf.block = false;
  if (a.weg) { const v = auf.kraft > 0 || auf.schutz > 0 || auf.eile > 0 || auf.schild || auf.stachel || auf.geladen; for (const w of ['kraft', 'schutz', 'eile']) auf[w] = Math.min(0, auf[w]); auf.schild = auf.stachel = 0; auf.geladen = false; if (v) folgen.push({ k: auf, art: 'wert', hoch: false, kurz: 'weggepustet', text: `Alle Verstärkungen von ${ruf(auf)} sind weggepustet!` }); }
  let w = wirkung(a.el, auf.el, auf.el2); if (a.typegal) w = Math.max(1, w);
  if (a.trotz) kraft *= 1 + a.trotz * (1 - von.kp / von.max); if (a.frisch && von.kp > von.max * .7) kraft *= a.frisch; if (a.angeschlagen && auf.kp <= auf.max / 2) kraft *= a.angeschlagen; if (a.gegenZustand && hatZustand(auf)) kraft *= a.gegenZustand; if (a.gegenBrand && auf.zustand.brand) kraft *= a.gegenBrand; if (a.flut) kraft *= 1 + a.flut * Math.max(0, von.schutz);
  if (a.groesser && auf.max > von.max) kraft *= a.groesser; if (a.schnell) kraft *= Math.max(.9, Math.min(1.5, 1 + (eile(von) - eile(auf)) * .035)); if (a.steigert) kraft *= 1 + a.steigert * Math.min(von.serie, 4);
  const ang = (a.schwer ? von.ver * 1.05 : von.ang) * stufe(von.kraft), ver = auf.ver * (a.durch ? Math.min(1, stufe(auf.schutz)) : stufe(auf.schutz));
  const anzahl = a.prozent ? a.prozent.length : a.treffer ? a.treffer[0] + Math.floor(z() * (a.treffer[1] - a.treffer[0] + 1)) : 1, hiebe = []; let summe = 0, abgefangen = 0;
  for (let i = 0; i < anzahl && auf.kp > 0; i++) {
    if (a.einzeln && !getroffen()) { hiebe.push({ wert: 0 }); continue; }
    const voll = !a.prozent && (a.zweiter ? i === 1 : z() < (a.voll ?? .07)), st = a.zufall ? (a.zufall[0] + z() * (a.zufall[1] - a.zufall[0])) * a.staerke / ((a.zufall[0] + a.zufall[1]) / 2) : a.staerke;
    let s = a.prozent ? auf.kp * a.prozent[i] * kraft * (w > 1 ? 1.25 : w < 1 ? .8 : 1) : st / 5.2 * ang / ver * w * kraft * (voll ? 1.5 : 1) * (.88 + z() * .12);
    s = Math.max(1, Math.round(s)); if (auf.schild && !a.durch) { const x = Math.min(auf.schild, s); auf.schild -= x; s -= x; abgefangen += x; }
    const wert = Math.min(auf.kp, s); auf.kp -= wert; summe += wert; hiebe.push({ wert, voll });
  }
  if (a.durch) auf.schild = 0;
  if (hiebe.every(h => !h.wert) && !abgefangen) return { art: 'daneben' };
  if (abgefangen) folgen.push({ k: auf, art: 'gut', kurz: 'Schild', text: auf.schild ? `Der Schild fängt ${abgefangen} Schaden ab.` : 'Der Schild ist zerbrochen!' });
  if (hiebe.length > 1 && !a.zweiter) folgen.push({ k: auf, art: 'text', text: `${hiebe.filter(h => h.wert).length} Mal getroffen!` });
  if (a.saug && summe) { const n = heile(von, Math.max(1, summe * a.saug)); if (n) folgen.push({ k: von, art: 'heilt', wert: n, text: `${ruf(von)} bekommt ${n} KP zurück.` }); }
  if (a.heilt) { const n = heile(von, von.max * a.heilt); if (n) folgen.push({ k: von, art: 'heilt', wert: n, text: `${ruf(von)} heilt ${n} KP.` }); }
  if (auf.kp > 0) {
    if (a.macht) folgen.push(...setze(auf, a.macht, z)); if (a.senkt) folgen.push(...aendere(auf, a.senkt, -1, z));
    if (a.halb) { auf.halb = true; folgen.push({ k: auf, art: 'wert', hoch: false, kurz: 'halb so stark', text: `Der nächste Angriff von ${ruf(auf)} ist nur halb so stark.` }); }
    if (a.nachhall) { auf.nachhall = Math.max(1, Math.round(summe * a.nachhall)); folgen.push({ k: auf, art: 'zustand', zustand: 'brand', kurz: 'glüht nach', text: 'Der Staub glüht noch nach ...' }); }
    if (a.umwerfen && z() < a.umwerfen) { auf.liegt = true; folgen.push({ k: auf, art: 'zustand', zustand: 'wirr', kurz: 'umgeworfen', text: `${ruf(auf)} ist umgefallen!` }); }
  }
  if (a.hebt) folgen.push(...aendere(von, a.hebt, 1, z));
  if (a.rueck && summe) { const n = Math.min(von.kp - 1, Math.max(1, Math.round(summe * a.rueck))); if (n > 0) { von.kp -= n; folgen.push({ k: von, art: 'schaden', wert: n, text: `${ruf(von)} tut sich dabei selbst weh.` }); } }
  if (auf.stachel && summe && von.kp > 0 && auf.kp > 0) { const n = Math.min(von.kp, Math.max(1, Math.round(summe * .3))); von.kp -= n; folgen.push({ k: von, art: 'schaden', wert: n, text: `${ruf(von)} piekst sich an den Stacheln!` }); }
  return { art: 'treffer', wert: summe, hiebe, wirkung: w, voll: hiebe.some(h => h.voll), folgen };
}
// Wann lohnt sich der große Angriff? Trainer passen auf: gegen den falschen Typ selten, bei Brand oder Zustand gern, zweimal hintereinander kaum.
const grossChance = (w, gegner) => { const a = w.att[2]; if (!a) return 0; if (w.zuletztAtt === a.name) return .1; if (!a.typegal && !a.prozent && wirkung(a.el, gegner.el, gegner.el2) < 1) return .12;
  if (a.prozent && gegner.kp < gegner.max * .35) return .05; if ((a.gegenBrand && gegner.zustand.brand) || (a.gegenZustand && hatZustand(gegner))) return .75; return wirkung(a.el, gegner.el, gegner.el2) > 1 ? .25 : .16; };
// Wahl des Gegners. Wilde Sparks haben keinen großen Angriff.
const wildWahl = (w, gegner, z) => w.att[2] && z() < grossChance(w, gegner) ? w.att[2] : w.att[wirkung(w.el, gegner.el, gegner.el2) < 1 ? (z() < .7 ? 0 : 1) : (z() < .35 ? 0 : 1)];
// Greift a vor b an? Manche Attacken kommen immer zuerst oder zuletzt.
const rang = x => x?.zuerst ? 1 : x?.zuletzt ? -1 : 0;
const zuerst = (a, b, z, xa, xb) => { const r = rang(xa) - rang(xb); if (r) return r > 0; const u = eile(a) - eile(b); return Math.abs(u) < 1e-9 ? z() < .5 : u > 0; };
// Verteilt Erfahrung, gibt die erreichten Level zurück. st wird verändert.
function bekommeEP(s, st, ep) {
  const neu = []; st.ep += ep;
  while (st.lvl < MAX_LEVEL && st.ep >= epBis(st.lvl)) { st.ep -= epBis(st.lvl); const v = maxKP(s.werte, st.lvl); st.lvl++; st.kp += maxKP(s.werte, st.lvl) - v; neu.push(st.lvl); }
  if (st.lvl === MAX_LEVEL) st.ep = 0;
  return neu;
}
if (typeof module !== 'undefined') module.exports = { wildLevel, gebietBei, ruf, WERT, ZUSTAND, frisch, hatZustand, vorZug, rundenEnde, zwang, eile, SCHLAEGT, STUFEN, ursprung, stufeVon, wilderFund, FORMEN, naechsteForm, entwickle, artVon, MAX_BAELLE, fangChance, nimmAuf, heilesTeam, ELEMENTE, wirkung, typText, neueNamen, ATTACKEN, WILDE, START_LEVEL, MAX_LEVEL, maxKP, epBis, epFuerSieg, neuerStand, heilerStand, kaempfer, wildesMonster, trainerMonster, legendaeresMonster, fuehreAus, wildWahl, zuerst, bekommeEP };
