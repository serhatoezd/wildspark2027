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
  leafhog: [G.Stupser, A('Blattstachel', 'pflanze', 36, 95, 'lässt Dornen da', 'Dornen bleiben stecken und pieksen vier Runden lang.', { macht: { dorn: .7 } }), A('Eichelregen', 'pflanze', 19, 90, '2 bis 5 Treffer', 'Trifft zwei- bis fünfmal hintereinander.', { treffer: [2, 5] }),
    H('Einigeln', 'pflanze', 'schutz', 'wer trifft, piekst sich', 'Schützt besser. Wer angreift, verletzt sich drei Runden lang an den Stacheln.', { hebt: { schutz: 1 }, stachel: 3 })],
  mosskit: [G.Kratzer, G.Blattklinge, A('Blütensturm', 'pflanze', 54, 80, 'heilt dich etwas', 'Der Blütenduft heilt einen selbst dabei um 10 Prozent.', { heilt: .1 }),
    G.Sonnenbad],
  bubbletoad: [G.Rempler, G.Wasserstrahl, A('Riesenblase', 'wasser', 60, 80, 'Gegner halb so stark', 'Der Gegner steckt in der Blase fest. Sein nächster Angriff ist nur halb so stark.', { halb: true }),
    G.Wellenschild],
  swirlsnail: [G.Stupser, G.Strudel, A('Sturmwelle', 'wasser', 78, 85, 'kommt immer zuletzt', 'Braucht lange, kommt immer zuletzt und trifft dafür sehr hart.', { zuletzt: true }),
    H('Schneckenhaus', 'wasser', 'schutz', 'blockt 1 Angriff', 'Der nächste Angriff prallt komplett ab.', { block: true })],
  embermoth: [G.Flitzer, A('Funkenstaub', 'feuer', 33, 95, 'trifft 2 Runden', 'Der Staub glüht nach und trifft in der nächsten Runde noch einmal.', { nachhall: .6 }), A('Feuertanz', 'feuer', 54, 85, 'Angriff rauf', 'Beim Tanzen wird der eigene Angriff oft stärker.', { hebt: { kraft: .7 } }),
    G.Anheizen],
  coalchick: [G.Kratzer, G.Glutball, A('Kohlenhagel', 'feuer', 74, 80, 'Stärke ist Zufall', 'Mal kommen kleine, mal riesige Kohlen. Die Stärke ist jedes Mal anders.', { zufall: [42, 106] }),
    G.Anheizen],
  mudpup: [G.Rempler, A('Schlammwurf', 'erde', 40, 95, 'blendet Gegner', 'Der Gegner sieht schlecht und trifft seltener.', { senkt: { blick: .6 } }), A('Erdstoß', 'erde', 104, 90, 'danach ausruhen', 'Gewaltig, aber danach muss man eine Runde ausruhen.', { muede: true }),
    H('Einbuddeln', 'erde', 'schutz', 'ausweichen + stark', 'Der nächste Angriff geht ins Leere, und man schlägt danach stärker zu.', { unter: true })],
  grubble: [G.Kopfnuss, A('Knabbern', 'insekt', 37, 95, 'heilt dich auch', 'Man bekommt die Hälfte des Schadens als KP zurück.', { saug: .5 }), A('Krabbelsturm', 'insekt', 48, 90, 'doppelt bei Zustand', 'Fast doppelt so stark, wenn der Gegner brennt, gelähmt ist, schläft oder Dornen hat.', { gegenZustand: 1.8 }),
    G.Einrollen],
  pebbladillo: [G.Rammler, A('Steinwurf', 'stein', 41, 90, 'stark gegen Größere', 'Trifft Gegner besonders hart, die mehr KP haben als man selbst.', { groesser: 1.35 }), A('Felssturz', 'stein', 64, 80, 'wirkt nie schwach', 'Ein Fels bleibt ein Fels: Kein Typ kann ihn abschwächen.', { typegal: true }),
    G.Einrollen],
  fizzferret: [G.Flitzer, A('Funkenschlag', 'blitz', 41, 95, 'kann lähmen', 'Kann den Gegner lähmen. Er setzt dann manchmal aus.', { macht: { laehm: .35 } }), A('Donnerschlag', 'blitz', 118, 95, '1 Runde laden', 'Sammelt eine Runde lang Strom und schlägt dann gewaltig ein.', { laden: true }),
    H('Aufladen', 'blitz', 'kraft', 'nächster Angriff ×2', 'Der nächste eigene Angriff macht doppelten Schaden.', { geladen: true })],
  galewisp: [G.Flitzer, A('Windklinge', 'wind', 39, 95, 'je schneller, je mehr', 'Je schneller man im Vergleich zum Gegner ist, desto mehr Schaden.', { schnell: true }), A('Wirbelwind', 'wind', 56, 85, 'kann verwirren', 'Dem Gegner wird schwindelig. Manchmal trifft er sich dann selbst.', { macht: { wirr: .35 } }),
    H('Rückenwind', 'wind', 'kraft', 'Tempo + Angriff', 'Tempo und Angriff steigen.', { hebt: { eile: 1, kraft: 1 } })],
  nacrab: [G.Stupser, G.Wasserstrahl, A('Perlenschuss', 'wasser', 54, 100, 'trifft immer, oft voll', 'Die Perle findet immer ihr Ziel und landet oft einen Volltreffer.', { sicher: true, voll: .3 }),
    H('Perlenglanz', 'wasser', 'schutz', 'Abwehr +, blendet', 'Die Perle strahlt hell. Die eigene Abwehr steigt, und der Gegner zielt schlechter.', { hebt: { schutz: 1 }, senkt: { blick: 1 } })],
  newtide: [G.Flitzer, G.Strudel, A('Segelschlag', 'wasser', 54, 90, 'Tempo rauf, mehr Kraft', 'Je schneller man ist, desto stärker. Danach ist man noch ein bisschen schneller.', { schnell: true, hebt: { eile: 1 } }),
    G.Wellenschild],
  frostbun: [G.Flitzer, G.Eissplitter, A('Kristallsprung', 'eis', 54, 90, 'zuerst, lässt frieren', 'Springt immer zuerst los. Der Gegner friert danach oft.', { zuerst: true, macht: { frost: .5 } }),
    G.Schneekleid],
  shagling: [G.Kopfnuss, G.Eissplitter, A('Schneewalze', 'eis', 40, 90, 'wächst, macht langsam', 'Ein Schneeball, der jedes Mal hintereinander größer wird. Macht den Gegner langsamer.', { steigert: .3, senkt: { eile: .4 } }),
    H('Zottelfell', 'eis', 'heilen', 'Abwehr +, heilt 20 %', 'Kuschelt sich ins dicke Fell. Das heilt 20 Prozent und macht die Abwehr besser.', { heilt: .2, hebt: { schutz: 1 } })],
  flakeowl: [G.Kratzer, A('Federfrost', 'eis', 18, 95, '2–3 Federn, kann frieren', 'Zwei oder drei eisige Federn. Jede ist schwach, aber der Gegner friert manchmal.', { treffer: [2, 3], macht: { frost: .3 } }), A('Schneesturm', 'eis', 50, 80, 'blendet, lässt frieren', 'Dichter Schnee: Der Gegner zielt schlechter und friert oft.', { senkt: { blick: .7 }, macht: { frost: .4 } }),
    G.Schneekleid],
};
// Entwickelte Sparks können dasselbe, nur stärker, und haben einen neuen großen Angriff
const staerker = (id, basis, plus, gross) => { ATTACKEN[id] = ATTACKEN[basis].map((a, i) => i === 2 ? gross : { ...a, staerke: a.staerke ? a.staerke + Math.round(plus * a.staerke / 44) : 0 }); };
staerker('surgedrake', 'tidrake', 4, A('Sturmflut', 'wasser', 70, 80, 'nach Schutz, bremst', 'Je besser man geschützt ist, desto stärker. Macht den Gegner langsamer.', { flut: .35, senkt: { eile: 1 } }));
staerker('tsunadrake', 'tidrake', 9, A('Tsunami', 'wasser', 80, 80, 'reißt alles mit', 'Je besser man geschützt ist, desto stärker. Abwehr und Tempo des Gegners sinken.', { flut: .35, senkt: { schutz: 1, eile: 1 } }));
staerker('runignis', 'lunignis', 4, A('Glutpranke', 'feuer', 64, 85, 'Brand, Angriff rauf', 'Verbrennt immer, und der eigene Angriff steigt manchmal.', { macht: { brand: 1 }, hebt: { kraft: .4 } }));
staerker('oraclyre', 'lunignis', 9, A('Gedankensturm', 'psycho', 84, 85, 'verwirrt, zielt schlecht', 'Hebt den Gegner nur mit Gedanken hoch. Danach ist ihm schwindelig und er zielt schlechter.', { macht: { wirr: .7 }, senkt: { blick: 1 } }));
ATTACKEN.oraclyre[3] = H('Orakelblick', 'psycho', 'kraft', 'Angriff + Zielen', 'Sieht voraus, was der Gegner tun wird. Der Angriff steigt, und man trifft besser.', { hebt: { kraft: 1, blick: 1 } });
staerker('snapthorn', 'chompetal', 4, A('Doppelbiss', 'pflanze', 66, 85, 'beißt 2 × 30 % weg', 'Zwei Köpfe, zwei Bisse: jeder nimmt 30 Prozent der übrigen KP.', { prozent: [.3, .3] }));
staerker('rexbloom', 'chompetal', 9, A('Dschungelwut', 'pflanze', 74, 85, '3 Bisse, heilt dich', 'Drei Bisse von je 27 Prozent. Ein Drittel davon heilt einen selbst.', { prozent: [.27, .27, .27], saug: .33 }));
staerker('bramblehog', 'leafhog', 6, A('Dornenregen', 'pflanze', 20, 90, '3–5 Treffer, Dornen', 'Trifft drei- bis fünfmal und lässt Dornen stecken.', { treffer: [3, 5], macht: { dorn: 1 } }));
staerker('mosslynx', 'mosskit', 6, A('Blütenorkan', 'pflanze', 60, 80, 'heilt, schläfert ein', 'Heilt einen selbst um 10 Prozent und kann den Gegner einschläfern.', { heilt: .1, macht: { schlaf: .25 } }));
staerker('toadmiral', 'bubbletoad', 6, A('Admiralswelle', 'wasser', 64, 80, 'halb + Angriff runter', 'Der nächste Angriff des Gegners ist halb so stark, und sein Angriff sinkt.', { halb: true, senkt: { kraft: 1 } }));
staerker('cinderhawk', 'coalchick', 4, A('Glutsturm', 'feuer', 84, 85, 'Zufall, Tempo rauf', 'Die Stärke ist Zufall, aber der Sturm macht einen selbst schneller.', { zufall: [52, 116], hebt: { eile: 1 } }));
staerker('magmaroc', 'coalchick', 9, A('Magmaregen', 'feuer', 102, 85, 'Zufall, oft Brand', 'Mal stark, mal gewaltig. Kann den Gegner verbrennen.', { zufall: [68, 136], macht: { brand: .5 } }));
staerker('quakehound', 'mudpup', 6, A('Erdbeben', 'erde', 130, 90, 'bremst, dann Pause', 'Der Boden bebt: Der Gegner wird langsamer, danach muss man ausruhen.', { muede: true, senkt: { eile: 1 } }));
staerker('shellbit', 'grubble', 4, A('Zangengriff', 'insekt', 54, 90, 'Zustand ×2, lähmt', 'Fast doppelt so stark bei einem Zustand, und kann selbst lähmen.', { gegenZustand: 1.8, macht: { laehm: .3 } }));
staerker('stagknight', 'grubble', 9, A('Ritterhieb', 'insekt', 64, 95, 'Zustand ×2, oft voll', 'Oft ein Volltreffer und fast doppelt so stark, wenn der Gegner einen Zustand hat.', { gegenZustand: 1.8, voll: .3 }));
staerker('bouldillo', 'pebbladillo', 6, A('Bergsturz', 'stein', 80, 80, 'nie schwach, wirft', 'Kein Typ kann ihn abschwächen, und der Gegner kann umfallen.', { typegal: true, umwerfen: .35 }));
staerker('stormferret', 'fizzferret', 6, A('Gewitter', 'blitz', 142, 95, '1 Runde laden, lähmt', 'Zieht eine Runde lang Wolken zusammen, dann schlägt es ein und lähmt oft.', { laden: true, macht: { laehm: .6 } }));
staerker('fluttershell', 'swirlsnail', 4, A('Flügelflut', 'wasser', 84, 85, 'zuletzt, bremst', 'Kommt immer zuletzt, trifft hart und macht den Gegner langsamer.', { zuletzt: true, senkt: { eile: 1 } }));
staerker('oceandancer', 'swirlsnail', 9, A('Ozeantanz', 'wasser', 98, 85, 'zuletzt, heilt dich', 'Kommt immer zuletzt. Das ganze Meer tanzt mit und heilt einen selbst um 12 Prozent.', { zuletzt: true, heilt: .12 }));
staerker('blazemoth', 'embermoth', 4, A('Glutwalzer', 'feuer', 62, 85, 'Angriff + Tempo rauf', 'Ein wilder Tanz: Angriff und Tempo werden oft besser.', { hebt: { kraft: .7, eile: .7 } }));
staerker('phoenimoth', 'embermoth', 9, A('Phönixflug', 'feuer', 74, 85, 'heilt, oft Brand', 'Stürzt brennend vom Himmel, heilt sich um 12 Prozent und kann verbrennen.', { heilt: .12, macht: { brand: .5 } }));
staerker('gustgeist', 'galewisp', 4, A('Sturmböe', 'wind', 64, 85, 'pustet Schutz weg', 'Pustet alle Verstärkungen des Gegners weg und kann ihn verwirren.', { weg: true, macht: { wirr: .35 } }));
staerker('cyclowisp', 'galewisp', 9, A('Zyklon', 'wind', 78, 85, 'pustet, je schneller', 'Pustet Verstärkungen weg, verwirrt oft und wird stärker, je schneller man ist.', { weg: true, schnell: true, macht: { wirr: .5 } }));
staerker('bristleclaw', 'leafhog', 10, A('Dornenkrallen', 'pflanze', 26, 90, '3–4 Hiebe, oft voll', 'Drei oder vier Hiebe, oft Volltreffer. Dornen bleiben stecken.', { treffer: [3, 4], voll: .25, macht: { dorn: 1 } }));
staerker('bloomlynx', 'mosskit', 10, A('Blütenzauber', 'pflanze', 68, 85, 'heilt, schwächt', 'Heilt einen selbst um 15 Prozent. Der Gegner wird schwächer und schläft manchmal ein.', { heilt: .15, macht: { schlaf: .3 }, senkt: { kraft: .6 } }));
staerker('toadnami', 'bubbletoad', 10, A('Krötenflut', 'wasser', 72, 80, 'schwächt nächsten Hieb', 'Je besser man geschützt ist, desto stärker. Der nächste Angriff des Gegners ist nur halb so stark.', { halb: true, flut: .35 }));
staerker('canyonhound', 'mudpup', 10, A('Canyonbeben', 'erde', 142, 90, 'wirft um, dann Pause', 'Der Boden reißt auf. Der Gegner wird langsamer und fällt oft um, danach muss man ausruhen.', { muede: true, senkt: { eile: 1 }, umwerfen: .4 }));
staerker('crystadillo', 'pebbladillo', 10, A('Kristallkeule', 'stein', 88, 80, 'nie schwach, oft voll', 'Kein Typ kann sie abschwächen. Landet oft einen Volltreffer und kann umwerfen.', { typegal: true, umwerfen: .35, voll: .3 }));
staerker('thunderstoat', 'fizzferret', 10, A('Donnersturm', 'blitz', 150, 95, 'laden, lähmt, oft voll', 'Lädt eine Runde lang, lähmt oft und landet häufig einen Volltreffer.', { laden: true, macht: { laehm: .6 }, voll: .3 }));
staerker('shellguard', 'nacrab', 5, A('Scherenhammer', 'wasser', 68, 85, 'mit Panzerkraft, wirft um', 'Hier zählt die eigene Abwehr statt des Angriffs. Der Gegner kann umfallen.', { schwer: true, umwerfen: .3 }));
staerker('pearlossus', 'nacrab', 10, A('Perlenregen', 'wasser', 22, 95, '3–5 Perlen, Panzerkraft', 'Drei bis fünf Perlen prasseln herab. Je besser die eigene Abwehr, desto härter.', { treffer: [3, 5], schwer: true }));
staerker('sailnewt', 'newtide', 5, A('Segelwelle', 'wasser', 64, 85, 'du schneller, er lahmer', 'Reitet auf einer Welle: Man wird schneller, der Gegner langsamer. Tempo macht sie stärker.', { schnell: true, hebt: { eile: 1 }, senkt: { eile: 1 } }));
staerker('tidesaur', 'newtide', 10, A('Urflut', 'wasser', 76, 85, 'stark gegen Müde', 'Viel stärker, wenn der Gegner nur noch die Hälfte seiner KP hat. Tempo hilft auch.', { schnell: true, angeschlagen: 1.35 }));
staerker('rimehare', 'frostbun', 5, A('Eisgeweih', 'eis', 62, 90, 'zuerst, friert, oft voll', 'Stößt immer zuerst zu, oft als Volltreffer. Der Gegner friert meistens.', { zuerst: true, macht: { frost: .7 }, voll: .25 }));
staerker('crystalope', 'frostbun', 10, A('Kristallgalopp', 'eis', 72, 90, 'zuerst, Angriff rauf', 'Galoppiert immer zuerst los. Der Gegner friert, und der eigene Angriff steigt oft.', { zuerst: true, macht: { frost: 1 }, hebt: { kraft: .5 } }));
staerker('icehorn', 'shagling', 5, A('Lawine', 'eis', 50, 85, 'wächst, wirft oft um', 'Wird jedes Mal hintereinander größer und reißt den Gegner manchmal um.', { steigert: .3, umwerfen: .3 }));
staerker('glaciox', 'shagling', 10, A('Gletschersturz', 'eis', 74, 85, 'Panzerkraft, friert ein', 'Der ganze Eisberg kommt herunter. Es zählt die eigene Abwehr, und der Gegner friert immer.', { schwer: true, macht: { frost: 1 } }));
staerker('rimewing', 'flakeowl', 5, A('Klingenflug', 'eis', 24, 90, '2–4 Klingen, blendet', 'Zwei bis vier Eisklingen im Sturzflug. Der Gegner zielt danach oft schlechter.', { treffer: [2, 4], senkt: { blick: .6 } }));
staerker('blizzowl', 'flakeowl', 10, A('Polarsturm', 'eis', 70, 80, 'blendet, friert, heilt', 'Blendet den Gegner, lässt ihn immer frieren und heilt einen selbst um 10 Prozent.', { senkt: { blick: 1 }, macht: { frost: 1 }, heilt: .1 }));
// Entwicklungen: ab ist das nötige Level. Jeder Spark hat zwei Entwicklungen, also drei Formen.
const FORMEN = {
  tidrake: [null, { id: 'surgedrake', name: 'Surgedrake', el: 'wasser', typ: 'Wasser', stufe: 1, ab: 9, werte: { Kraft: 4, Angriff: 4, Tempo: 5 }, partner: ['Surgedrake lässt eine kleine Welle um deine Füße kreisen.', 'Surgedrake reckt stolz die Hörner.', 'Surgedrake möchte am liebsten sofort zum Bach.'] },
    { id: 'tsunadrake', name: 'Tsunadrake', el: 'wasser', typ: 'Wasser', stufe: 2, ab: 16, werte: { Kraft: 6, Angriff: 5.5, Tempo: 6 }, partner: ['Tsunadrake schaut ruhig auf dich herab. Du fühlst dich sicher.', 'Hinter Tsunadrake rauscht es wie am Meer.', 'Tsunadrake stupst dich ganz vorsichtig an.'] }],
  lunignis: [null, { id: 'runignis', name: 'Runignis', el: 'feuer', typ: 'Feuer', stufe: 1, ab: 9, werte: { Kraft: 3.5, Angriff: 5.5, Tempo: 4 }, partner: ['Runignis kratzt seltsame Zeichen in den Boden.', 'Runignis schnaubt. Kleine Funken tanzen um dich herum.', 'Runignis stellt sich schützend vor dich.'] },
    { id: 'oraclyre', name: 'Oraclyre', el: 'feuer', el2: 'psycho', typ: 'Feuer und Psycho', stufe: 2, ab: 16, werte: { Kraft: 5.5, Angriff: 7, Tempo: 4 }, partner: ['Oraclyre schließt die Augen. Er weiß schon, wohin du willst.', 'Kleine Steine schweben um Oraclyre herum.', 'Oraclyre legt einen Flügel um dich. Er ist angenehm warm.'] }],
  chompetal: [null, { id: 'snapthorn', name: 'Snapthorn', el: 'pflanze', typ: 'Pflanze', stufe: 1, ab: 9, werte: { Kraft: 5.5, Angriff: 4, Tempo: 3 }, partner: ['Die zwei Blüten streiten sich um eine Mücke.', 'Snapthorn raschelt mit der Blättermähne.', 'Snapthorn schnuppert neugierig im Gras.'] },
    { id: 'rexbloom', name: 'Rexbloom', el: 'pflanze', typ: 'Pflanze', stufe: 2, ab: 16, werte: { Kraft: 7.5, Angriff: 5.5, Tempo: 3.5 }, partner: ['Rexbloom gähnt laut. Alle drei Blüten gähnen mit.', 'Rexbloom hält dir ein Blatt als Schirm über den Kopf.', 'Rexbloom stapft neben dir her wie ein kleiner Wald.'] }],
  leafhog: [null, { id: 'bramblehog', name: 'Bramblehog', el: 'pflanze', stufe: 1, ab: 12, werte: { Kraft: 6, Angriff: 4, Tempo: 3 }, partner: ['Bramblehog schüttelt sich. Es regnet Eicheln!', 'Bramblehog passt auf, dass dich keine Dornen pieksen.', 'Bramblehog brummt gemütlich.'] },
    { id: 'bristleclaw', name: 'Bristleclaw', el: 'pflanze', stufe: 2, ab: 18, werte: { Kraft: 7, Angriff: 6.5, Tempo: 4 }, partner: ['Bristleclaw pflückt dir mit den Krallen einen Apfel.', 'Bristleclaw stellt sich schützend vor dich.', 'Bristleclaws Blättermantel raschelt im Wind.'] }],
  mosskit: [null, { id: 'mosslynx', name: 'Mosslynx', el: 'pflanze', stufe: 1, ab: 12, werte: { Kraft: 4, Angriff: 5, Tempo: 6 }, partner: ['Mosslynx schleicht lautlos um dich herum.', 'Mosslynx spitzt die Blätterohren.', 'Mosslynx schnurrt. Eine Blüte geht auf.'] },
    { id: 'bloomlynx', name: 'Bloomlynx', el: 'pflanze', stufe: 2, ab: 18, werte: { Kraft: 5.5, Angriff: 6.5, Tempo: 7 }, partner: ['Bloomlynx legt beide Schwänze um dich. Es duftet nach Blumen!', 'Wo Bloomlynx läuft, blüht die Wiese.', 'Bloomlynx schaut stolz über das Gras.'] }],
  bubbletoad: [null, { id: 'toadmiral', name: 'Toadmiral', el: 'wasser', stufe: 1, ab: 12, werte: { Kraft: 7.5, Angriff: 4, Tempo: 2 }, partner: ['Toadmiral salutiert mit dem Seerosenblatt.', 'Toadmiral quakt so tief, dass der Boden brummt.', 'Toadmiral schaut stolz in die Runde.'] },
    { id: 'toadnami', name: 'Toadnami', el: 'wasser', stufe: 2, ab: 18, werte: { Kraft: 9.5, Angriff: 5.5, Tempo: 3 }, partner: ['Toadnami schüttelt die Mähne. Jetzt bist du nass!', 'Auf Toadnamis Seerose sitzt eine Libelle.', 'Toadnami lacht so laut, dass die Blasen wackeln.'] }],
  coalchick: [null, { id: 'cinderhawk', name: 'Cinderhawk', el: 'feuer', stufe: 1, ab: 9, werte: { Kraft: 3.5, Angriff: 4.5, Tempo: 5 }, partner: ['Cinderhawk breitet die Flügel aus. Es wird warm!', 'Cinderhawk beobachtet den Himmel.', 'Cinderhawk zupft an deinem Ärmel.'] },
    { id: 'magmaroc', name: 'Magmaroc', el: 'feuer', stufe: 2, ab: 16, werte: { Kraft: 5, Angriff: 7, Tempo: 5.5 }, partner: ['Magmaroc legt einen Flügel um dich. Wie ein Lagerfeuer!', 'Magmarocs Federn glühen in der Dämmerung.', 'Magmaroc ruft, und es hallt über die ganze Wiese.'] }],
  mudpup: [null, { id: 'quakehound', name: 'Quakehound', el: 'erde', stufe: 1, ab: 12, werte: { Kraft: 6, Angriff: 5, Tempo: 3.5 }, partner: ['Quakehound wedelt. Der Boden wackelt mit.', 'Quakehound hat dir ein Loch gebuddelt. Danke?', 'Quakehound weicht nicht von deiner Seite.'] },
    { id: 'canyonhound', name: 'Canyonhound', el: 'erde', stufe: 2, ab: 18, werte: { Kraft: 7.5, Angriff: 7, Tempo: 4 }, partner: ['Canyonhound bellt einmal. Das Echo kommt von überall!', 'In Canyonhounds Mähne wächst frisches Gras.', 'Canyonhound setzt sich neben dich wie ein Fels.'] }],
  grubble: [null, { id: 'shellbit', name: 'Shellbit', el: 'insekt', stufe: 1, ab: 8, werte: { Kraft: 5, Angriff: 3, Tempo: 2.5 }, partner: ['Shellbit poliert den Panzer an deinem Hosenbein.', 'Shellbit klappert aufgeregt mit den Flügeln.', 'Shellbit übt schon Rittersprünge.'] },
    { id: 'stagknight', name: 'Stagknight', el: 'insekt', stufe: 2, ab: 15, werte: { Kraft: 6.5, Angriff: 6.5, Tempo: 4 }, partner: ['Stagknight verbeugt sich vor dir.', 'Stagknight hält Wache.', 'Stagknights Geweih glänzt golden.'] }],
  pebbladillo: [null, { id: 'bouldillo', name: 'Bouldillo', el: 'stein', stufe: 1, ab: 12, werte: { Kraft: 8.5, Angriff: 4.5, Tempo: 1.5 }, partner: ['Bouldillo rollt einmal um dich herum. Es rumpelt!', 'Auf Bouldillos Rücken wächst neues Moos.', 'Bouldillo steht da wie ein Berg.'] },
    { id: 'crystadillo', name: 'Crystadillo', el: 'stein', stufe: 2, ab: 18, werte: { Kraft: 10, Angriff: 6, Tempo: 2 }, partner: ['Crystadillos Kristalle funkeln in der Sonne.', 'Crystadillo legt die Keule ganz vorsichtig ab. Rumms!', 'Crystadillo schenkt dir einen kleinen Kristall.'] }],
  fizzferret: [null, { id: 'stormferret', name: 'Stormferret', el: 'blitz', stufe: 1, ab: 13, werte: { Kraft: 4, Angriff: 6, Tempo: 7.5 }, partner: ['Stormferret flitzt dreimal um dich herum. Deine Haare stehen ab!', 'Stormferret knistert zufrieden.', 'Stormferret riecht ein Gewitter.'] },
    { id: 'thunderstoat', name: 'Thunderstoat', el: 'blitz', stufe: 2, ab: 19, werte: { Kraft: 5, Angriff: 7.5, Tempo: 8.5 }, partner: ['Thunderstoat ist schon einmal um den See gerannt.', 'Thunderstoats Mähne knistert. Lieber nicht anfassen!', 'Thunderstoat grinst. Gleich donnert es!'] }],
  swirlsnail: [null, { id: 'fluttershell', name: 'Fluttershell', el: 'wasser', stufe: 1, ab: 10, werte: { Kraft: 5, Angriff: 5, Tempo: 3.5 }, partner: ['Fluttershell schwimmt durch die Luft um dich herum.', 'Fluttershell schlägt einmal mit den Flossen. Es glitzert!', 'Fluttershell winkt noch immer mit beiden Augen.'] },
    { id: 'oceandancer', name: 'Oceandancer', el: 'wasser', stufe: 2, ab: 17, werte: { Kraft: 6.5, Angriff: 6.5, Tempo: 4.5 }, partner: ['Oceandancer tanzt. Du hörst leise Wellen.', 'Oceandancers Bänder streichen dir sanft über den Arm.', 'Oceandancer schwebt neben dir wie im Traum.'] }],
  embermoth: [null, { id: 'blazemoth', name: 'Blazemoth', el: 'feuer', stufe: 1, ab: 10, werte: { Kraft: 3.5, Angriff: 5.5, Tempo: 5.5 }, partner: ['Blazemoth leuchtet dir den Weg.', 'Blazemoth dreht eine Pirouette. Funken fliegen!', 'Blazemoth wärmt dir die Hände.'] },
    { id: 'phoenimoth', name: 'Phoenimoth', el: 'feuer', stufe: 2, ab: 17, werte: { Kraft: 5, Angriff: 7, Tempo: 6 }, partner: ['Phoenimoth breitet die Flügel aus. Alles wird golden!', 'Phoenimoth schaut ins Abendrot.', 'Phoenimoth passt auf, dass deine Haare nicht anbrennen.'] }],
  galewisp: [null, { id: 'gustgeist', name: 'Gustgeist', el: 'wind', stufe: 1, ab: 11, werte: { Kraft: 4, Angriff: 5, Tempo: 6 }, partner: ['Gustgeist pustet dir die Mütze vom Kopf. Hihi!', 'Gustgeist jagt den Blättern hinterher.', 'Gustgeist macht eine Wolkenfaust. Einschlagen!'] },
    { id: 'cyclowisp', name: 'Cyclowisp', el: 'wind', stufe: 2, ab: 18, werte: { Kraft: 6, Angriff: 6.5, Tempo: 7 }, partner: ['Cyclowisp trägt dich fast davon.', 'Um Cyclowisp tanzen die Blätter im Kreis.', 'Cyclowisp brummt wie ein ferner Sturm.'] }],
  nacrab: [null, { id: 'shellguard', name: 'Shellguard', el: 'wasser', stufe: 1, ab: 11, werte: { Kraft: 6.5, Angriff: 4.5, Tempo: 2.5 }, partner: ['Shellguard hält die große Schere schützend vor dich.', 'Shellguard poliert die Perle an deinem Ärmel.', 'Shellguard klappert dreimal. Das heißt: Alles gut!'] },
    { id: 'pearlossus', name: 'Pearlossus', el: 'wasser', stufe: 2, ab: 18, werte: { Kraft: 9, Angriff: 6, Tempo: 3 }, partner: ['Pearlossus rückt die Krone gerade.', 'In der großen Perle siehst du dein Spiegelbild.', 'Pearlossus winkt gnädig mit einer Schere.'] }],
  newtide: [null, { id: 'sailnewt', name: 'Sailnewt', el: 'wasser', stufe: 1, ab: 12, werte: { Kraft: 4, Angriff: 5.5, Tempo: 5 }, partner: ['Sailnewt stellt das Segel auf. Der Wind steht gut!', 'Sailnewt rennt voraus und wartet auf dich.', 'Sailnewt spritzt dich mit dem Schwanz nass.'] },
    { id: 'tidesaur', name: 'Tidesaur', el: 'wasser', stufe: 2, ab: 18, werte: { Kraft: 6, Angriff: 7, Tempo: 6 }, partner: ['Tidesaur lässt eine Welle über den Rücken rollen.', 'Tidesaur brummt so tief wie der ganze See.', 'Tidesaur legt den Kopf auf deine Schulter. Uff, schwer!'] }],
  frostbun: [null, { id: 'rimehare', name: 'Rimehare', el: 'eis', stufe: 1, ab: 10, werte: { Kraft: 4, Angriff: 4.5, Tempo: 6.5 }, partner: ['Rimehare schüttelt den Schnee aus den Ohren.', 'Rimehares Geweih klingelt leise wie Glas.', 'Rimehare hört schon von Weitem, wer kommt.'] },
    { id: 'crystalope', name: 'Crystalope', el: 'eis', stufe: 2, ab: 17, werte: { Kraft: 5.5, Angriff: 6.5, Tempo: 8 }, partner: ['Wo Crystalope steht, glitzert der Boden.', 'Crystalope schaut dich ruhig an. Dir wird ganz warm.', 'Crystalope neigt das Geweih vor dir.'] }],
  shagling: [null, { id: 'icehorn', name: 'Icehorn', el: 'eis', stufe: 1, ab: 12, werte: { Kraft: 7.5, Angriff: 5, Tempo: 2 }, partner: ['Icehorn schnaubt eine kleine Schneewolke.', 'Du darfst dir an Icehorns Fell die Hände wärmen.', 'Icehorn scharrt mit dem Huf. Los gehts!'] },
    { id: 'glaciox', name: 'Glaciox', el: 'eis', stufe: 2, ab: 19, werte: { Kraft: 10, Angriff: 6.5, Tempo: 2.5 }, partner: ['Auf Glaciox’ Rücken schneit es ein bisschen.', 'Glaciox stapft voran und macht dir den Weg frei.', 'Glaciox gähnt. Irgendwo rutscht Schnee vom Dach.'] }],
  flakeowl: [null, { id: 'rimewing', name: 'Rimewing', el: 'eis', stufe: 1, ab: 13, werte: { Kraft: 4.5, Angriff: 5.5, Tempo: 6 }, partner: ['Rimewing übt lautlose Landungen. Fast geschafft!', 'Rimewing dreht den Kopf einmal ganz herum.', 'Rimewing hat dir eine Eisfeder geschenkt.'] },
    { id: 'blizzowl', name: 'Blizzowl', el: 'eis', stufe: 2, ab: 20, werte: { Kraft: 6, Angriff: 7.5, Tempo: 7 }, partner: ['Blizzowl breitet die Flügel aus. Schneeflocken tanzen!', 'Blizzowl wacht über dich, auch nachts.', 'Blizzowls Krone funkelt wie das Nordlicht.'] }],
};
// ort: lebt nur in diesem Gebiet (siehe GEBIETE in karte.js). Alle anderen gibt es überall.
const WILDE = [
  { id: 'leafhog', name: 'Leafhog', el: 'pflanze', werte: { Kraft: 3, Angriff: 2, Tempo: 2 }, partner: ['Leafhog raschelt fröhlich mit den Blättern.', 'Leafhog hat eine Eichel für dich gefunden.', 'Leafhog schnuppert an deinem Schuh.'] },
  { id: 'mosskit', name: 'Mosskit', el: 'pflanze', werte: { Kraft: 2, Angriff: 3, Tempo: 4 }, partner: ['Mosskit streicht dir um die Beine.', 'Mosskit jagt den eigenen Schwanz. Blüten fliegen!', 'Mosskit schaut dich mit großen Augen an.'] },
  { id: 'bubbletoad', name: 'Bubbletoad', el: 'wasser', werte: { Kraft: 4, Angriff: 2, Tempo: 1 }, partner: ['Bubbletoad pustet dir eine Blase auf die Nase. Plopp!', 'Bubbletoad quakt zufrieden.', 'Bubbletoad macht dicke Backen und wartet auf dein Lachen.'] },
  { id: 'swirlsnail', name: 'Swirlsnail', el: 'wasser', werte: { Kraft: 3, Angriff: 3, Tempo: 1 }, partner: ['Swirlsnail winkt mit beiden Augen.', 'Swirlsnail ist langsam, aber lässt dich nie allein.', 'In Swirlsnails Haus rauscht es wie am Meer.'] },
  { id: 'embermoth', name: 'Embermoth', el: 'feuer', werte: { Kraft: 2, Angriff: 4, Tempo: 4 }, partner: ['Embermoth flattert einmal um dich herum.', 'Embermoth leuchtet wie eine kleine Laterne.', 'Embermoth landet kurz auf deinem Kopf. Schön warm!'] },
  { id: 'coalchick', name: 'Coalchick', el: 'feuer', werte: { Kraft: 2, Angriff: 3, Tempo: 3 }, partner: ['Coalchick plustert sich stolz auf.', 'Coalchick pickt nach einem Funken.', 'Coalchick schaut grimmig, will aber nur gekrault werden.'] },
  { id: 'mudpup', name: 'Mudpup', el: 'erde', werte: { Kraft: 3, Angriff: 3, Tempo: 2 }, partner: ['Mudpup hinterlässt überall Pfotenabdrücke.', 'Mudpup schüttelt sich. Jetzt bist du auch schmutzig!', 'Der Keimling auf Mudpups Kopf ist wieder gewachsen.'] },
  { id: 'grubble', name: 'Grubble', el: 'insekt', werte: { Kraft: 3, Angriff: 2.5, Tempo: 1.5 }, partner: ['Grubble knabbert an einem Blatt.', 'Grubble rollt sich ein und kugelt dir vor die Füße.', 'Grubble schaut schüchtern zu dir hoch.'] },
  { id: 'pebbladillo', name: 'Pebbladillo', el: 'stein', werte: { Kraft: 4.5, Angriff: 2.5, Tempo: 1 }, partner: ['Pebbladillo zeigt dir seinen schönsten Kiesel.', 'Pebbladillo rollt sich zusammen. Kuckuck!', 'Pebbladillos Panzer klackert beim Laufen.'] },
  { id: 'fizzferret', name: 'Fizzferret', el: 'blitz', werte: { Kraft: 2, Angriff: 4, Tempo: 5 }, partner: ['Fizzferret gibt dir einen kleinen Stromschlag. Autsch!', 'Fizzferret kann einfach nicht stillsitzen.', 'Fizzferrets Schwanz knistert.'] },
  { id: 'galewisp', name: 'Galewisp', el: 'wind', werte: { Kraft: 3, Angriff: 3.5, Tempo: 4.5 }, partner: ['Galewisp pustet dir die Haare durcheinander.', 'Galewisp lässt zwei Blätter tanzen.', 'Galewisp kichert und dreht sich im Kreis.'] },
  { id: 'nacrab', name: 'Nacrab', el: 'wasser', ort: 'see', werte: { Kraft: 4, Angriff: 2.5, Tempo: 1.5 }, partner: ['Nacrab zeigt dir stolz die Perle.', 'Nacrab zwickt dich ganz vorsichtig in den Schuh.', 'Nacrab läuft seitwärts um dich herum.'] },
  { id: 'newtide', name: 'Newtide', el: 'wasser', ort: 'see', werte: { Kraft: 2.5, Angriff: 3.5, Tempo: 3.5 }, partner: ['Newtide wedelt mit der Schwanzwelle. Platsch!', 'Newtide sucht die nächste Pfütze.', 'Newtide blinzelt dich zufrieden an.'] },
  { id: 'frostbun', name: 'Frostbun', el: 'eis', ort: 'schnee', werte: { Kraft: 2.5, Angriff: 2.5, Tempo: 4.5 }, partner: ['Frostbun wackelt mit den Ohren. Es schneit ein bisschen!', 'Frostbun kuschelt sich an dein Bein. Brrr, kalt!', 'Frostbun hat eine Schneeflocke auf der Nase.'] },
  { id: 'shagling', name: 'Shagling', el: 'eis', ort: 'schnee', werte: { Kraft: 4.5, Angriff: 3, Tempo: 1 }, partner: ['Shagling sieht vor lauter Fell fast nichts.', 'Shagling schüttelt sich. Eiszapfen klimpern!', 'Shagling ist weich wie eine Decke.'] },
  { id: 'flakeowl', name: 'Flakeowl', el: 'eis', ort: 'schnee', werte: { Kraft: 3, Angriff: 4, Tempo: 4 }, partner: ['Flakeowl watschelt tapfer hinter dir her.', 'Flakeowl plustert sich auf wie ein Schneeball.', 'Flakeowl schaut dich an und blinzelt. Uhu!'] },
];
// Stufen: anteil ist die Chance der ganzen Stufe im hohen Gras, fang macht das Fangen schwerer
const STUFEN = {
  gewoehnlich: { name: 'Gewöhnlich', farbe: '#747985', anteil: .55, fang: 0, sparks: ['leafhog', 'bubbletoad', 'grubble', 'mudpup', 'nacrab', 'frostbun'] },
  ungewoehnlich: { name: 'Ungewöhnlich', farbe: '#23823b', anteil: .3, fang: .06, sparks: ['mosskit', 'swirlsnail', 'coalchick', 'pebbladillo', 'newtide', 'shagling'] },
  selten: { name: 'Selten', farbe: '#2f6fd6', anteil: .15, fang: .12, sparks: ['embermoth', 'fizzferret', 'galewisp', 'flakeowl'] },
  besonders: { name: 'Besonders', farbe: '#8a45c9', anteil: 0, fang: 0, sparks: ['tidrake', 'lunignis', 'chompetal'] },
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
const fangChance = w => Math.max(.15, Math.min(.95, .32 + .6 * (1 - w.kp / w.max) - Math.max(0, w.lvl - 5) * .03 - stufeVon(w.id).fang + (w.zustand && hatZustand(w) ? .1 : 0)));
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
const gebietBei = y => y >= 134 ? 'see' : y >= 82 ? 'weite' : y >= 44 ? 'schnee' : 'gruen';
const wilderFund = (z, y = 16) => { let n = z(); const s = Object.values(STUFEN).find(s => (n -= s.anteil) < 0) || STUFEN.gewoehnlich; const l = s.sparks.map(id => WILDE.find(w => w.id === id)).filter(w => !w.ort || w.ort === gebietBei(y)).flatMap(w => w.ort ? [w, w, w] : [w]); return l[Math.floor(z() * l.length)]; };
// Niedrigstes Level der wilden Sparks an dieser Stelle, dazu kommen 0 bis 2
const wildLevel = y => y >= 134 ? 10 : y >= 82 ? 8 : y >= 44 ? 12 : y < 9 ? 6 : 3;
const wildesMonster = (y, z) => { const m = wilderFund(z, y), lvl = wildLevel(y) + Math.floor(z() * 3); const a = ATTACKEN[m.id]; return kaempfer(m, lvl, null, [schwaecher(a[0], .74, 95), schwaecher(a[1], .7, 90)]); };
// Ein Monster im Team eines Trainers: etwas stärkere Attacken als wilde, dazu der große ★-Angriff
const trainerMonster = (id, lvl) => { const m = artVon(id), a = ATTACKEN[id]; return kaempfer(m, lvl, null, [schwaecher(a[0], .92, 97), schwaecher(a[1], .9, 95), schwaecher(a[2], .8, a[2].trifft)]); };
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
if (typeof module !== 'undefined') module.exports = { wildLevel, gebietBei, ruf, WERT, ZUSTAND, frisch, hatZustand, vorZug, rundenEnde, zwang, eile, SCHLAEGT, STUFEN, ursprung, stufeVon, wilderFund, FORMEN, naechsteForm, entwickle, artVon, MAX_BAELLE, fangChance, heilesTeam, ELEMENTE, wirkung, typText, neueNamen, ATTACKEN, WILDE, START_LEVEL, MAX_LEVEL, maxKP, epBis, epFuerSieg, neuerStand, heilerStand, kaempfer, wildesMonster, trainerMonster, fuehreAus, wildWahl, zuerst, bekommeEP };
