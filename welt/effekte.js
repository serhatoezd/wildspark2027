// Kampfeffekte auf der Leinwand #kfx, im Stil alter Handheld-Spiele: kleine Teile, genau so grob wie die Sparks, aber flüssig und schnell bewegt.
// Kein Leuchten, keine Durchsichtigkeit, kein Drehen oder Dehnen. attackeFx(...) endet im Moment des Treffers.
{
  const fx = document.querySelector('#kfx'), arena = document.querySelector('#arena'), TAU = Math.PI * 2;
  // Einzelteile aus teile.webp: [x, y, Breite, Höhe]. Kommt aus werkzeug/fxteile.py
  const TEIL = {tropfen: [[0, 0, 8, 9], [9, 0, 7, 15], [17, 0, 9, 10]], schwall: [[27, 0, 24, 22], [52, 0, 22, 30]], tropf: [[75, 0, 6, 8], [82, 0, 5, 11]], flamme: [[88, 0, 10, 16], [99, 0, 10, 14]], glut: [[110, 0, 7, 13], [118, 0, 8, 13]], lohe: [[127, 0, 31, 44], [159, 0, 27, 42]], blatt: [[187, 0, 16, 14], [204, 0, 16, 17]], blaettchen: [[221, 0, 6, 7], [228, 0, 9, 14]], stern: [[238, 0, 12, 12], [251, 0, 28, 14]], schlag: [[280, 0, 38, 38]], punkt: [[319, 0, 8, 9]], funke: [[328, 0, 12, 16], [341, 0, 10, 12]], plus: [[0, 45, 15, 15], [16, 45, 12, 13], [29, 45, 9, 10]], staub: [[39, 45, 17, 16], [57, 45, 4, 4]], kralle: [[62, 45, 72, 72], [135, 45, 72, 72], [208, 45, 72, 72]], maul: [[281, 45, 72, 72], [0, 118, 72, 72], [73, 118, 72, 72]], welle: [[146, 118, 113, 72], [0, 191, 113, 72], [114, 191, 114, 72]], sonne: [[229, 191, 38, 38]], bolz: [[268, 191, 72, 72], [0, 264, 72, 72], [73, 264, 72, 72]], zack: [[146, 264, 20, 20], [167, 264, 20, 12]], knall: [[188, 264, 36, 41], [225, 264, 65, 70]], sichel: [[291, 264, 56, 34], [0, 337, 59, 36]], boe: [[60, 337, 62, 32], [123, 337, 68, 40]], wirbel: [[192, 337, 40, 38]], boechen: [[233, 337, 21, 22], [255, 337, 20, 16]], strahl: [[268, 191, 72, 54], [0, 264, 72, 54], [73, 264, 72, 54]]};
  const blatt = new Image(); blatt.src = 'pixel/teile.webp';
  const r = (a, b) => a + Math.random() * (b - a), warte = ms => new Promise(ja => setTimeout(ja, ms));
  const punkt = () => { const w = document.querySelector('#kwild'); return w.naturalWidth && w.offsetWidth ? w.offsetWidth / w.naturalWidth : 1; }; // Größe eines gemalten Punktes
  const mitte = e => ({ x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight * .56, m: Math.min(e.offsetWidth, e.offsetHeight * 1.2), boden: e.offsetTop + e.offsetHeight * .97 });

  // Ein Teil: f(p) gibt für p von 0 bis 1 [x, y, Name, Nummer, gespiegelt] zurück. Nach ab ms geht es los.
  let teile = [], laeuft = false, vorher = 0, D = 1; // flüssig: jedes Bild des Geräts wird genutzt
  const zeig = (dauer, f, ab = 0) => { teile.push({ t: -ab, dauer, f }); if (!laeuft) { laeuft = true; vorher = 0; D = punkt(); fx.width = Math.ceil(arena.clientWidth / D); fx.height = Math.ceil(arena.clientHeight / D); fx.style.width = fx.width * D + 'px'; fx.style.height = fx.height * D + 'px'; requestAnimationFrame(bild); } return warte(ab + dauer); };
  function bild(jetzt) {
    const dt = vorher ? Math.min(100, Math.max(0, jetzt - vorher)) : 0, g = fx.getContext('2d'); vorher = jetzt; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.width, fx.height); g.imageSmoothingEnabled = false;
    teile = teile.filter(t => { t.t += dt; if (t.t < 0) return true; if (t.t >= t.dauer) return false; const o = t.f(t.t / t.dauer); if (o) male(g, ...o); return true; });
    if (teile.length) requestAnimationFrame(bild); else { laeuft = false; g.clearRect(0, 0, fx.width, fx.height); }
  }
  function male(g, x, y, name, nr = 0, flip) { const l = TEIL[name], [a, b, w, h] = l[nr % l.length], X = Math.round(x / D - w / 2), Y = Math.round(y / D - h / 2); if (!blatt.naturalWidth) return; if (flip) { g.save(); g.translate(X + w, Y); g.scale(-1, 1); g.drawImage(blatt, a, b, w, h, 0, 0, w, h); g.restore(); } else g.drawImage(blatt, a, b, w, h, X, Y, w, h); }

  // Sparks werden nur verschoben. Drehen und Dehnen würde ihre Punkte verzerren.
  const beweg = (e, bilder, dauer, easing = 'ease-out') => e.animate(bilder.map(b => ({ ...b, ...(b.transform ? { transform: b.transform.replace(/(rotate|scale|skewX)\([^)]*\)/g, '').trim() || 'translate(0,0)' } : {}) })), { duration: dauer, easing }).finished.catch(() => {});
  // wege: [x, y, ms bis dorthin, easing]
  const zieh = (e, wege) => { const g = wege.reduce((s, w) => s + w[2], 0); let t = 0; const b = [{ transform: 'translate(0,0)', offset: 0, easing: wege[0][3] || 'ease-out' }]; wege.forEach(([x, y, ms], i) => { t += ms; b.push({ transform: `translate(${x}px,${y}px)`, offset: Math.min(1, t / g), easing: wege[i + 1]?.[3] || 'ease-out' }); }); return e.animate(b, { duration: g }).finished.catch(() => {}); };
  const blinke = (e, n = 3) => e.animate(Array.from({ length: n * 2 + 1 }, (_, i) => ({ opacity: i % 2 ? 0 : 1, easing: 'step-end' })), { duration: n * 90 }).finished.catch(() => {});
  const ruettle = s => zieh(arena, [[s, s * .6, 30], [-s, -s * .5, 40], [s * .6, -s * .4, 40], [-s * .3, s * .2, 40], [0, 0, 30]]);
  // Der Getroffene wird weggestoßen und federt zurück
  const stoss = (e, von, stark) => { const a = mitte(von), b = mitte(e), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = b.m * (.07 + .05 * stark); return zieh(e, [[(b.x - a.x) / l * k, (b.y - a.y) / l * k * .5, 45], [(b.x - a.x) / l * k, (b.y - a.y) / l * k * .5, 70], [0, 0, 150, 'ease-in-out']]); };

  // Kleine Teile springen vom Ort weg und fallen
  const spritzer = (z, namen, n, weit = .4, ab = 0) => { for (let i = 0; i < n; i++) { const q = i / n * TAU + r(-.25, .25), nr = i, name = namen[i % namen.length], v = weit * r(.75, 1.1) * z.m; zeig(r(260, 380), p => [z.x + Math.cos(q) * v * (1 - (1 - p) ** 2), z.y + Math.sin(q) * v * (1 - (1 - p) ** 2) * .8 + z.m * .35 * p * p, name, nr, Math.cos(q) < 0], ab); } };
  // Teile steigen am Körper auf
  const steigen = (z, namen, n, dauer = 340, hoch = .65) => { for (let i = 0; i < n; i++) { const x = z.x + ((i * .37) % 1 - .5) * z.m * .85, y = z.y + z.m * r(.05, .35), nr = i; zeig(dauer, p => [x, y - hoch * z.m * p, namen[nr % namen.length], nr], i * 38); } return warte(dauer + n * 38); };
  // Teile kreisen flach um einen Ort. R0 und R1: Abstand am Anfang und Ende
  const kreisen = (z, name, n, R0, R1, runden, dauer, hoch = 0) => { for (let i = 0; i < n; i++) zeig(dauer, p => { const q = i / n * TAU + p * TAU * runden, R = (R0 + (R1 - R0) * p) * z.m; return [z.x + Math.cos(q) * R, z.y + Math.sin(q) * R * .42 - hoch * z.m * p, name, i + (p * dauer / 120 | 0)]; }); return warte(dauer); };
  // Teile fliegen nacheinander vom einen zum anderen
  const reihe = (a, b, namen, n, abstand, dauer, o = {}) => { for (let i = 0; i < n; i++) { const s = (o.streu || 0) * b.m * (i % 2 ? 1 : -1) * r(.4, 1), h = (o.bogen || 0) * b.m * (i % 2 ? -1 : 1); zeig(dauer, p => [a.x + (b.x - a.x) * p, a.y + (b.y + s - a.y) * p - Math.sin(p * Math.PI) * h, namen[i % namen.length], o.dreht ? (p * dauer / 90 | 0) + i : i, o.dreht ? (p * dauer / 90 | 0) % 2 : b.x < a.x], i * abstand); } return warte(dauer + (n - 1) * abstand); };
  // Anlauf, blitzschnell hin, kurz stehen, zurück. Endet bei der Berührung.
  const sprung = async (von, w, weit = .55, anlauf = 110) => { const x = w.dx * weit, y = w.dy * weit; zieh(von, [[-w.ux * w.m * .12, -w.uy * w.m * .12, anlauf], [x, y, 105, 'cubic-bezier(.6,0,1,.7)'], [x, y, 70], [0, 0, 190, 'ease-in-out']]); await warte(anlauf + 100); };

  // Blitz von oben: unten am Ziel schlägt er ein. dx: seitlich, nr: welches der drei Bilder
  const blitz = (b, dx, nr) => { const x = b.x + dx * b.m, y = b.boden - 34 * D; for (let i = 0; i < 3; i++) for (let h = 0; h < 6; h++) { const o = h ? y - (9 + h * 54) * D : y; if (o > -30 * D) zeig(62, () => [x, o, h ? 'strahl' : 'bolz', nr + i + h], i * 62); } };
  // Der Kampfplatz wird kurz dunkel
  const dunkel = ms => document.querySelector('#kbild').animate([{ filter: 'none' }, { filter: 'brightness(.28)', offset: .12 }, { filter: 'brightness(.28)', offset: .85 }, { filter: 'none' }], { duration: ms }).finished.catch(() => {});

  // Der Weg jeder Attacke bis zum Treffer. a: vorne am Angreifer, b: Mitte des Ziels
  const ANGRIFF = {
    Rempler: (a, b, von, w) => sprung(von, w, .62),
    Kratzer: (a, b, von, w) => sprung(von, w, .4, 70),
    Kopfnuss: (a, b, von, w) => sprung(von, w, .72, 230),
    Wasserstrahl: (a, b) => { reihe(a, b, ['tropfen', 'tropf'], 24, 18, 210, { streu: .16 }); return reihe(a, b, ['schwall'], 24, 18, 210, { streu: .025 }); },
    Glutball: (a, b) => { reihe(a, b, ['flamme', 'glut'], 14, 24, 260, { bogen: .07, streu: .12 }); return reihe(a, b, ['lohe'], 9, 38, 260, { streu: .03 }); },
    Blattklinge: (a, b) => reihe(a, b, ['blatt', 'blatt', 'blaettchen'], 18, 24, 250, { streu: .26, bogen: .24, dreht: 1 }),
    Flutwelle: (a, b, von, w) => { const y = z => z.boden - 32 * D, x0 = a.x - w.s * w.m * .7, x1 = b.x + w.s * w.m * .25; for (const [k, h, ab] of [[.55, -.12, 70], [.3, 0, 110], [0, -.1, 0], [-.22, .06, 40]]) zeig(560, p => { const q = p * (.5 + .5 * p); return [x0 + (x1 - x0) * q - w.s * k * w.m, y(a) + (y(b) - y(a)) * q + h * w.m, 'welle', p < .12 ? 0 : 1 + (p * 9 | 0) % 2, w.s < 0]; }, ab); setTimeout(() => ruettle(2), 260); return warte(520); },
    Flammenring: (a, b) => { const z = { ...b, y: b.y + b.m * .12 }; kreisen(z, 'flamme', 14, .8, .3, -1.3, 560); return kreisen(z, 'lohe', 8, .72, .26, 1.3, 560); },
    // Zwei Sicheln aus Wind, dazu kleine Böen
    Sturmflügel: (a, b, von, w) => { reihe(a, b, ['boechen'], 14, 24, 280, { bogen: .3, streu: .3 }); return reihe(a, b, ['sichel'], 5, 70, 240, { streu: .14, dreht: 1 }); },
    // Ein Blitz fährt von oben in den Gegner
    Blitzschlag: async (a, b) => { steigen({ ...a, y: a.y - a.m * .1 }, ['zack'], 7, 220, .4); await warte(180); blitz(b, 0, 0); ruettle(5); await warte(90); },
    // Der Himmel wird schwarz, dann Blitz auf Blitz
    Mitternachtssturm: async (a, b) => { dunkel(1150); kreisen(b, 'boechen', 10, .95, .5, 1.6, 900, .1); await warte(260); for (let i = 0; i < 4; i++) { blitz(b, [-.42, .36, -.12, .1][i], i); ruettle(3 + i * 2); await warte(150); } },
    Schnappbiss: async (a, b, von, w) => { for (let i = 0; i < 2; i++) { setTimeout(() => ruettle(3), 130); await zeig(200, p => [b.x - w.s * (8 + 14 * Math.max(0, .5 - p)) * D, b.y, 'maul', p < .5 ? 0 : p < .66 ? 1 : 2, w.s < 0]); } },
  };
  // Was am getroffenen Spark zu sehen ist
  const schlag = z => { zeig(70, () => [z.x, z.y, 'schlag']); zeig(70, () => [z.x + z.m * .1, z.y - z.m * .1, 'schlag'], 75); zeig(60, () => [z.x - z.m * .1, z.y + z.m * .06, 'schlag'], 150); spritzer(z, ['punkt', 'funke'], 11, .55, 40); };
  const TREFFER = {
    Kratzer: z => { zeig(210, p => [z.x, z.y, 'kralle', p * 3 | 0]); zeig(170, p => [z.x + z.m * .05, z.y, 'kralle', p * 3 | 0, true], 90); spritzer(z, ['funke', 'punkt'], 7, .45, 60); },
    Kopfnuss: z => { schlag(z); kreisen({ ...z, y: z.y - z.m * .42 }, 'stern', 5, .3, .3, 1.2, 620); },
    Glutball: z => { brennt(z, 5); spritzer(z, ['glut', 'flamme'], 9, .55); }, Flammenring: z => { brennt(z, 8); spritzer(z, ['lohe', 'glut', 'flamme'], 13, .7); },
    Flutwelle: z => spritzer({ ...z, y: z.y + z.m * .1 }, ['schwall', 'tropfen', 'tropf'], 22, .75),
    Sturmflügel: z => { zeig(200, () => [z.x, z.y, 'wirbel']); spritzer(z, ['boechen'], 12, .7); },
    Blitzschlag: z => { zeig(90, () => [z.x, z.y, 'knall', 1]); zeig(80, () => [z.x, z.y, 'knall', 0], 90); spritzer(z, ['zack', 'funke'], 12, .65, 40); }, Mitternachtssturm: z => { zeig(90, () => [z.x, z.y, 'knall', 1]); zeig(80, () => [z.x, z.y, 'knall', 0], 90); spritzer(z, ['zack', 'boechen'], 16, .8, 30); },
    Schnappbiss: z => { zeig(70, () => [z.x, z.y, 'schlag']); spritzer(z, ['blatt', 'punkt', 'blaettchen'], 13, .6); },
  };
  const brennt = (z, n) => { for (let i = 0; i < n; i++) { const x = z.x + ((i + .5) / n - .5) * z.m * .7, y = z.y + z.m * (i % 2 ? .02 : .2); zeig(360, p => [x, y - z.m * .12 * p, i % 2 ? 'flamme' : 'lohe', i / 2 + p * 5 | 0], i * 22); } };
  const ART = { wasser: z => spritzer(z, ['schwall', 'tropfen', 'tropf'], 16, .55), feuer: z => brennt(z, 3), pflanze: z => spritzer(z, ['blatt', 'blaettchen'], 14, .55), blitz: z => spritzer(z, ['zack', 'funke'], 12, .55), wind: z => spritzer(z, ['boechen'], 10, .55) };
  const HILFE = {
    Wellenschild: (e, z) => { const u = { ...z, y: z.y + z.m * .3 }; kreisen(u, 'schwall', 6, .56, .56, -1.2, 560, .6); return kreisen(u, 'tropfen', 14, .6, .6, 1.4, 560, .55); },
    Anheizen: (e, z) => { zieh(e, Array.from({ length: 12 }, (_, i) => [i % 2 ? 3 : -3, 0, 42]).concat([[0, 0, 40]])); return steigen(z, ['lohe', 'flamme', 'glut'], 20, 300, .75); },
    Aufwind: async (e, z) => { zieh(e, [[0, -z.m * .12, 260], [0, -z.m * .12, 160], [0, 0, 180]]); kreisen({ ...z, y: z.y + z.m * .3 }, 'boechen', 8, .6, .5, 1.4, 600, .7); return steigen(z, ['boechen', 'zack'], 10, 320, .7); },
    Sonnenbad: async (e, z) => { zeig(760, () => [z.x, Math.max(20 * D, z.y - z.m * .62), 'sonne']); await warte(200); await steigen(z, ['plus'], 9, 280, .5); },
  };
  const FARBE = { wasser: ['tropfen', 'tropf'], feuer: ['glut'], pflanze: ['blaettchen'], blitz: ['zack'], wind: ['boechen'], heilen: ['plus', 'funke'] };

  Object.assign(globalThis, {
    beweg, ruettle, blinke, stoss,
    einschlagFx: (e, el, stark, a) => { const z = mitte(e); (TREFFER[a?.name] || ART[el] || schlag)(z); },
    zustandFx: (e, art) => { const z = mitte(e); if (art === 'brand') brennt(z, 3); else if (art === 'dorn') spritzer(z, ['blaettchen'], 5); else if (art === 'wirr' || art === 'schlaf') kreisen({ ...z, y: z.y - z.m * .42 }, 'stern', 4, .3, .3, .8, 800); else spritzer(z, ['funke'], 5); },
    hilfeFx: (e, art, el, name) => { const z = mitte(e); return HILFE[name] ? HILFE[name](e, z) : steigen(z, FARBE[el] || ['funke'], 7); },
    // Funkeln um eine Figur: Heilung, Level, Fangen
    funkeln: (e, el = 'heilen', n = 18) => { steigen(mitte(e), FARBE[el] || ['funke'], Math.min(7, Math.ceil(n / 3)), 300, .5); return warte(320); },
    // Ganze Attacke bis zum Treffer. von und auf sind die Bilder der beiden Sparks.
    async attackeFx(a, von, auf) {
      D = punkt(); const A = mitte(von), B = mitte(auf), dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, w = { ux, uy, dx, dy, m: A.m, s: Math.sign(dx) || 1 };
      if (a.el !== 'normal') { zieh(von, [[-ux * A.m * .07, -uy * A.m * .07, 90], [ux * A.m * .12, uy * A.m * .12, 60, 'ease-in'], [ux * A.m * .12, uy * A.m * .12, 160], [0, 0, 130]]); await warte(120); }
      const start = { ...A, x: A.x + ux * A.m * .34, y: A.y + uy * A.m * .3 - A.m * .08 }; return Promise.race([(ANGRIFF[a.name] || ANGRIFF.Rempler)(start, B, von, w), warte(2500)]);
    },
    // Bildfolge für einen Wurf: gleichmäßiger Bogen von a nach b, dabei drehen und kleiner werden
    wurfbogen: (a, b, hoch, d0, d1, s0, s1) => Array.from({ length: 25 }, (_, i) => { const t = i / 24, l = (u, v) => u + (v - u) * t; return { transform: `translate(${l(a[0], b[0])}px,${l(a[1], b[1]) - hoch * 4 * t * (1 - t)}px) rotate(${l(d0, d1)}deg) scale(${l(s0, s1)})` }; }),
    aufprall: (x, y, m) => spritzer({ x, y, m }, ['punkt'], 5, .24),
    // Der Spark wird in den offenen Ball gezogen: Funken laufen vom Spark zum Ball
    lichtstrahl: (x, y, e, dauer) => { const z = mitte(e); for (let i = 0; i < 9; i++) { const sx = z.x + r(-.35, .35) * z.m, sy = z.y + r(-.35, .35) * z.m; zeig(dauer * .5, p => [sx + (x - sx) * p, sy + (y - sy) * p, 'funke', i], i * dauer * .055); } },
    // Spark kommt aus einem Sparkball
    async ausBall(e, ball, seite) {
      const z = mitte(e), g = Math.max(44, z.m * .24), y = e.offsetTop + e.offsetHeight; ball.style.cssText = `width:${g}px;left:${z.x - g / 2}px;top:${y - g * 1.1}px`; ball.className = ''; ball.hidden = false; e.style.opacity = 0;
      await ball.animate(wurfbogen([seite * arena.clientWidth * .5, -z.m * .1], [0, 0], z.m * .5, seite * 720, 0, 1.15, 1), { duration: 330 }).finished.catch(() => {}); ball.className = 'offen'; spritzer({ x: z.x, y: y - g * .5, m: z.m }, ['funke'], 7, .4); await warte(60); e.style.opacity = '';
      await e.animate([{ transform: 'translateY(38%) scale(.1)', filter: 'brightness(0) invert(1)', easing: 'ease-out' }, { transform: 'none', filter: 'brightness(0) invert(1)', offset: .75, easing: 'step-end' }, { transform: 'none', filter: 'none' }], { duration: 230 }).finished.catch(() => {}); ball.hidden = true;
    },
    staub: e => { const z = mitte(e); for (const s of [-1, 1]) zeig(300, p => [z.x + s * z.m * (.3 + .2 * p), z.boden - 5 * D, 'staub', s > 0 ? 1 : 0, s < 0]); },
  });
}
