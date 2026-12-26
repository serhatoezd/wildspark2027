// Kampfeffekte auf der Leinwand #kfx, im Stil alter Handheld-Spiele: wenige kleine Teile, genau so grob wie die Sparks, 16 Bilder je Sekunde.
// Kein Leuchten, keine Durchsichtigkeit, kein Drehen oder Dehnen. attackeFx(...) endet im Moment des Treffers.
{
  const fx = document.querySelector('#kfx'), arena = document.querySelector('#arena'), TAKT = 62, TAU = Math.PI * 2;
  // Einzelteile aus teile.webp: [x, y, Breite, Höhe]. Kommt aus werkzeug/fxteile.py
  const TEIL = {tropfen: [[0, 0, 8, 9], [9, 0, 7, 15], [17, 0, 9, 10]], schwall: [[27, 0, 24, 22], [52, 0, 22, 30]], tropf: [[75, 0, 6, 8], [82, 0, 5, 11]], flamme: [[88, 0, 10, 16], [99, 0, 10, 14]], glut: [[110, 0, 7, 13], [118, 0, 8, 13]], lohe: [[127, 0, 31, 44], [159, 0, 27, 42]], blatt: [[187, 0, 16, 14], [204, 0, 16, 17]], blaettchen: [[221, 0, 6, 7], [228, 0, 9, 14]], stern: [[238, 0, 12, 12], [251, 0, 28, 14]], schlag: [[280, 0, 38, 38]], punkt: [[319, 0, 8, 9]], funke: [[328, 0, 12, 16], [341, 0, 10, 12]], plus: [[0, 45, 15, 15], [16, 45, 12, 13], [29, 45, 9, 10]], staub: [[39, 45, 17, 16], [57, 45, 4, 4]], kralle: [[62, 45, 72, 72], [135, 45, 72, 72], [208, 45, 72, 72]], maul: [[281, 45, 72, 72], [0, 118, 72, 72], [73, 118, 72, 72]], welle: [[146, 118, 113, 72], [0, 191, 113, 72], [114, 191, 114, 72]], sonne: [[229, 191, 38, 38]]};
  const blatt = new Image(); blatt.src = 'pixel/teile.webp';
  const r = (a, b) => a + Math.random() * (b - a), warte = ms => new Promise(ja => setTimeout(ja, ms));
  const punkt = () => { const w = document.querySelector('#kwild'); return w.naturalWidth && w.offsetWidth ? w.offsetWidth / w.naturalWidth : 1; }; // Größe eines gemalten Punktes
  const mitte = e => ({ x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight * .56, m: Math.min(e.offsetWidth, e.offsetHeight * 1.2), boden: e.offsetTop + e.offsetHeight * .97 });

  // Ein Teil: f(p) gibt für p von 0 bis 1 [x, y, Name, Nummer, gespiegelt] zurück. Nach ab ms geht es los.
  let teile = [], laeuft = false, vorher = 0, D = 1;
  const zeig = (dauer, f, ab = 0) => { teile.push({ t: -ab, dauer, f }); if (!laeuft) { laeuft = true; vorher = 0; D = punkt(); fx.width = Math.ceil(arena.clientWidth / D); fx.height = Math.ceil(arena.clientHeight / D); fx.style.width = fx.width * D + 'px'; fx.style.height = fx.height * D + 'px'; requestAnimationFrame(bild); } return warte(ab + dauer); };
  function bild(jetzt) {
    if (vorher && jetzt - vorher < TAKT - 4) return void requestAnimationFrame(bild);
    const dt = vorher ? Math.min(140, jetzt - vorher) : 0, g = fx.getContext('2d'); vorher = jetzt; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.width, fx.height); g.imageSmoothingEnabled = false;
    teile = teile.filter(t => { t.t += dt; if (t.t < 0) return true; if (t.t >= t.dauer) return false; const o = t.f(t.t / t.dauer); if (o) male(g, ...o); return true; });
    if (teile.length) requestAnimationFrame(bild); else { laeuft = false; g.clearRect(0, 0, fx.width, fx.height); }
  }
  function male(g, x, y, name, nr = 0, flip) { const l = TEIL[name], [a, b, w, h] = l[nr % l.length], X = Math.round(x / D - w / 2), Y = Math.round(y / D - h / 2); if (!blatt.naturalWidth) return; if (flip) { g.save(); g.translate(X + w, Y); g.scale(-1, 1); g.drawImage(blatt, a, b, w, h, 0, 0, w, h); g.restore(); } else g.drawImage(blatt, a, b, w, h, X, Y, w, h); }

  // Sparks werden nur verschoben, in groben Schritten. Drehen und Dehnen würde ihre Punkte verzerren.
  const ruckig = ms => `steps(${Math.max(1, Math.round(ms / TAKT))})`;
  const beweg = (e, bilder, dauer) => e.animate(bilder.map((b, i) => ({ ...b, ...(b.transform ? { transform: b.transform.replace(/(rotate|scale|skewX)\([^)]*\)/g, '').trim() || 'translate(0,0)' } : {}), easing: ruckig(dauer / Math.max(1, bilder.length - 1)) })), { duration: dauer }).finished.catch(() => {});
  const gleite = (e, wege, dauer) => beweg(e, [[0, 0], ...wege, [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), dauer);
  const blinke = (e, n = 3) => e.animate(Array.from({ length: n * 2 + 1 }, (_, i) => ({ opacity: i % 2 ? 0 : 1, easing: 'step-end' })), { duration: n * 130 }).finished.catch(() => {});
  const ruettle = s => gleite(arena, [[0, s], [0, -s]].map(([x, y]) => [x, Math.max(-4, Math.min(4, y))]), 190);

  // Kleine Teile springen vom Ort weg und fallen
  const spritzer = (z, namen, n, weit = .4, ab = 0) => { for (let i = 0; i < n; i++) { const q = i / n * TAU + r(-.25, .25), nr = i, name = namen[i % namen.length], v = weit * r(.75, 1.1) * z.m; zeig(330, p => [z.x + Math.cos(q) * v * p, z.y + Math.sin(q) * v * p * .8 + z.m * .3 * p * p, name, nr, Math.cos(q) < 0], ab); } };
  // Teile steigen am Körper auf
  const steigen = (z, namen, n, dauer = 420, hoch = .6) => { for (let i = 0; i < n; i++) { const x = z.x + ((i * .37) % 1 - .5) * z.m * .85, y = z.y + z.m * r(.05, .35), nr = i; zeig(dauer, p => [x, y - hoch * z.m * p, namen[nr % namen.length], nr], i * 70); } return warte(dauer + n * 70); };
  // Teile kreisen flach um einen Ort. R0 und R1: Abstand am Anfang und Ende
  const kreisen = (z, name, n, R0, R1, runden, dauer, hoch = 0) => { for (let i = 0; i < n; i++) zeig(dauer, p => { const q = i / n * TAU + p * TAU * runden, R = (R0 + (R1 - R0) * p) * z.m; return [z.x + Math.cos(q) * R, z.y + Math.sin(q) * R * .42 - hoch * z.m * p, name, i + (p * dauer / 120 | 0)]; }); return warte(dauer); };
  // Teile fliegen nacheinander vom einen zum anderen
  const reihe = (a, b, namen, n, abstand, dauer, o = {}) => { for (let i = 0; i < n; i++) { const s = (o.streu || 0) * b.m * (i % 2 ? 1 : -1) * r(.4, 1), h = (o.bogen || 0) * b.m * (i % 2 ? -1 : 1); zeig(dauer, p => [a.x + (b.x - a.x) * p, a.y + (b.y + s - a.y) * p - Math.sin(p * Math.PI) * h, namen[i % namen.length], o.dreht ? (p * dauer / 90 | 0) + i : i, o.dreht ? (p * dauer / 90 | 0) % 2 : b.x < a.x], i * abstand); } return warte(dauer + (n - 1) * abstand); };
  const sprung = async (von, w, weit = .5, dauer = 380) => { const x = w.dx * weit, y = w.dy * weit; gleite(von, [[-w.ux * w.m * .1, -w.uy * w.m * .1], [x, y]], dauer * 1.4); await warte(dauer * .9); };

  // Der Weg jeder Attacke bis zum Treffer. a: vorne am Angreifer, b: Mitte des Ziels
  const ANGRIFF = {
    Rempler: (a, b, von, w) => sprung(von, w),
    Kratzer: (a, b, von, w) => sprung(von, w, .3, 280),
    Kopfnuss: async (a, b, von, w) => { await gleite(von, [[-w.ux * w.m * .16, 0], [-w.ux * w.m * .16, 0]], 260); await sprung(von, w, .6, 320); },
    Wasserstrahl: (a, b) => { reihe(a, b, ['tropfen', 'tropf'], 16, 38, 310, { streu: .1 }); return reihe(a, b, ['schwall', 'tropfen'], 9, 70, 310, { streu: .02 }); },
    Glutball: (a, b) => reihe(a, b, ['lohe', 'flamme', 'glut'], 6, 75, 370, { bogen: .05, streu: .06 }),
    Blattklinge: (a, b) => reihe(a, b, ['blatt', 'blatt', 'blaettchen'], 10, 58, 400, { streu: .2, bogen: .2, dreht: 1 }),
    Flutwelle: (a, b, von, w) => { const y = z => z.boden - 32 * D; for (const [k, ab] of [[.34, 130], [0, 0]]) zeig(820, p => [a.x - w.s * w.m * .5 + (b.x + w.s * w.m * .1 - a.x + w.s * w.m * .5) * p - w.s * k * w.m, y(a) + (y(b) - y(a)) * p, 'welle', p < .2 ? 0 : 1 + (p * 9 | 0) % 2, w.s < 0], ab); return warte(800); },
    Flammenring: (a, b) => kreisen({ ...b, y: b.y + b.m * .12 }, 'flamme', 13, .74, .36, 1.1, 820),
    Schnappbiss: async (a, b, von, w) => { for (let i = 0; i < 2; i++) await zeig(330, p => [b.x - w.s * 8 * D, b.y, 'maul', p < .5 ? 0 : p < .72 ? 1 : 2, w.s < 0]); },
  };
  // Was am getroffenen Spark zu sehen ist
  const schlag = z => { zeig(130, () => [z.x, z.y, 'schlag']); spritzer(z, ['punkt'], 5, .34, 100); };
  const TREFFER = {
    Kratzer: z => zeig(300, p => [z.x, z.y, 'kralle', p * 3 | 0]),
    Kopfnuss: z => { schlag(z); kreisen({ ...z, y: z.y - z.m * .42 }, 'stern', 4, .3, .3, .8, 620); },
    Glutball: z => brennt(z, 3), Flammenring: z => brennt(z, 5),
    Flutwelle: z => spritzer({ ...z, y: z.y + z.m * .1 }, ['schwall', 'tropfen', 'tropf'], 13, .55),
    Schnappbiss: z => spritzer(z, ['blaettchen', 'punkt'], 6, .36),
  };
  const brennt = (z, n) => { for (let i = 0; i < n; i++) { const x = z.x + ((i + .5) / n - .5) * z.m * .7, y = z.y + z.m * (i % 2 ? .02 : .2); zeig(480, p => [x, y - z.m * .08 * p, i % 2 ? 'flamme' : 'lohe', i / 2 + p * 5 | 0], i * 40); } };
  const ART = { wasser: z => spritzer(z, ['schwall', 'tropfen', 'tropf'], 9), feuer: z => brennt(z, 3), pflanze: z => spritzer(z, ['blaettchen'], 6) };
  const HILFE = {
    Wellenschild: (e, z) => kreisen({ ...z, y: z.y + z.m * .3 }, 'tropfen', 14, .56, .56, 1, 860, .55),
    Anheizen: (e, z) => { gleite(e, Array.from({ length: 7 }, (_, i) => [i % 2 ? 3 : -3, 0]), 800); return steigen(z, ['lohe', 'flamme', 'glut'], 12); },
    Sonnenbad: async (e, z) => { zeig(1150, () => [z.x, Math.max(20 * D, z.y - z.m * .62), 'sonne']); await warte(420); await steigen(z, ['plus'], 6, 360, .45); },
  };
  const FARBE = { wasser: ['tropfen', 'tropf'], feuer: ['glut'], pflanze: ['blaettchen'], heilen: ['plus', 'funke'] };

  Object.assign(globalThis, {
    beweg, ruettle, blinke,
    einschlagFx: (e, el, stark, a) => { const z = mitte(e); (TREFFER[a?.name] || ART[el] || schlag)(z); },
    zustandFx: (e, art) => { const z = mitte(e); if (art === 'brand') brennt(z, 3); else if (art === 'dorn') spritzer(z, ['blaettchen'], 5); else if (art === 'wirr' || art === 'schlaf') kreisen({ ...z, y: z.y - z.m * .42 }, 'stern', 4, .3, .3, .8, 800); else spritzer(z, ['funke'], 5); },
    hilfeFx: (e, art, el, name) => { const z = mitte(e); return HILFE[name] ? HILFE[name](e, z) : steigen(z, FARBE[el] || ['funke'], 7); },
    // Funkeln um eine Figur: Heilung, Level, Fangen
    funkeln: (e, el = 'heilen', n = 18) => { steigen(mitte(e), FARBE[el] || ['funke'], Math.min(7, Math.ceil(n / 3)), 360, .5); return warte(520); },
    // Ganze Attacke bis zum Treffer. von und auf sind die Bilder der beiden Sparks.
    async attackeFx(a, von, auf) {
      D = punkt(); const A = mitte(von), B = mitte(auf), dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, w = { ux, uy, dx, dy, m: A.m, s: Math.sign(dx) || 1 };
      if (a.el !== 'normal') gleite(von, [[ux * A.m * .08, uy * A.m * .08]], 250);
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
      await ball.animate(wurfbogen([seite * arena.clientWidth * .5, -z.m * .1], [0, 0], z.m * .5, seite * 720, 0, 1.15, 1), { duration: 480 }).finished.catch(() => {}); ball.className = 'offen'; spritzer({ x: z.x, y: y - g * .5, m: z.m }, ['funke'], 7, .4); await warte(120); e.style.opacity = '';
      await e.animate([{ transform: 'translateY(38%) scale(.1)', filter: 'brightness(0) invert(1)', easing: 'steps(4)' }, { transform: 'none', filter: 'brightness(0) invert(1)', offset: .75, easing: 'step-end' }, { transform: 'none', filter: 'none' }], { duration: 330 }).finished.catch(() => {}); ball.hidden = true;
    },
    staub: e => { const z = mitte(e); for (const s of [-1, 1]) zeig(300, p => [z.x + s * z.m * (.3 + .2 * p), z.boden - 5 * D, 'staub', s > 0 ? 1 : 0, s < 0]); },
  });
}
