// Baut die Landschaft aus gemalten Teilen: bilder/teile.webp (Häuser, Natur) und bilder/boden.webp (Wiese, Weg, Wasser).
// Für den Schnee gibt es dieselben Blätter noch einmal: schnee.webp und schneeboden.webp.
const INK = '#3a3030';
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const blatt = (w, h, s, f) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const g = c.getContext('2d'); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; f(g); return { c, w, h }; };
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); };
const rund = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
const malt = (g, f, s = INK, w = .035) => { if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
function farbflecken(g, x, y, w, h, n, farben, r, seed) {
  const z = rnd(seed);
  for (let i = 0; i < n; i++) {
    const a = x + z() * w, b = y + z() * h, q = r * (.5 + z()), v = g.createRadialGradient(a, b, 0, a, b, q), f = farben[(z() * farben.length) | 0];
    v.addColorStop(0, f + '40'); v.addColorStop(.75, f + '2a'); v.addColorStop(1, f + '00'); g.fillStyle = v; g.fillRect(a - q, b - q, q * 2, q * 2);
  }
}
// Zusammenhängende Fläche aus Feldern mit runden Ecken
function flaeche(ist, von, bis) {
  const p = new Path2D(), r = .38;
  for (let y = von; y < bis; y++) for (let x = 0; x < KW; x++) {
    const o = ist(x, y - 1), u = ist(x, y + 1), l = ist(x - 1, y), re = ist(x + 1, y);
    if (ist(x, y)) {
      const a = o || l ? 0 : r, b = o || re ? 0 : r, c = u || re ? 0 : r, d = u || l ? 0 : r, e = .01;
      p.moveTo(x - e + a, y - e); p.lineTo(x + 1 + e - b, y - e); p.quadraticCurveTo(x + 1 + e, y - e, x + 1 + e, y - e + b); p.lineTo(x + 1 + e, y + 1 + e - c); p.quadraticCurveTo(x + 1 + e, y + 1 + e, x + 1 + e - c, y + 1 + e); p.lineTo(x - e + d, y + 1 + e); p.quadraticCurveTo(x - e, y + 1 + e, x - e, y + 1 + e - d); p.lineTo(x - e, y - e + a); p.quadraticCurveTo(x - e, y - e, x - e + a, y - e); p.closePath();
    } else { // Innenecken ausrunden
      for (const [A, B, X, Y, sx, sy] of [[o, l, x, y, 1, 1], [o, re, x + 1, y, -1, 1], [u, l, x, y + 1, 1, -1], [u, re, x + 1, y + 1, -1, -1]]) if (A && B) { p.moveTo(X, Y); if (sx === sy) { p.lineTo(X + sx * r, Y); p.quadraticCurveTo(X, Y, X, Y + sy * r); } else { p.lineTo(X, Y + sy * r); p.quadraticCurveTo(X, Y, X + sx * r, Y); } p.closePath(); }
    }
  }
  return p;
}
// Ausschnitte in teile.webp: x, y, Breite, Höhe
const TEILE = { zuhause: [2, 2, 401, 358], labor: [406, 2, 399, 358], heilhaus: [808, 2, 401, 358], baum: [2, 363, 207, 230], apfel: [212, 363, 207, 223], tanne: [422, 363, 190, 239], busch: [615, 363, 205, 169], stein: [823, 363, 139, 112], zaun: [965, 363, 220, 107], schild: [2, 605, 109, 157], gras: [114, 605, 261, 122], tor: [378, 605, 306, 166], weiss: [687, 605, 157, 118], gelb: [847, 605, 160, 125], rose: [1010, 605, 135, 136] };
const TEILE_SCHNEE = { zuhause: [2, 2, 420, 353], heilhaus: [425, 2, 426, 348], hoehle: [2, 358, 432, 352], baum: [437, 358, 194, 216], apfel: [634, 358, 194, 205], tanne: [831, 358, 194, 245], busch: [1028, 358, 189, 164], stein: [2, 713, 150, 133], zaun: [155, 713, 243, 123], schild: [401, 713, 126, 176], gras: [530, 713, 264, 134], schneemann: [797, 713, 192, 185], weiss: [992, 713, 143, 141], gelb: [2, 901, 149, 183], laterne: [154, 901, 129, 189] };
// Eigene Häuser, Dinge und Bäume für Goldhain, Perlhafen und die Wildnis (orte.webp)
const TEILE_ORTE = { strohhaus: [2, 2, 430, 421], muehle: [435, 2, 375, 445], ballwerkstatt: [813, 2, 424, 386], fischerhaus: [2, 450, 477, 389], leuchtturm: [482, 450, 227, 578], ballladen: [712, 450, 481, 364], brunnen: [2, 1031, 209, 208], stand: [214, 1031, 230, 199], laterne2: [447, 1031, 82, 222], bank: [532, 1031, 224, 147], eiche: [759, 1031, 255, 240], birke: [1017, 1031, 173, 231], stumpf: [2, 1274, 216, 158], pilze: [221, 1274, 182, 168], boot: [406, 1274, 260, 185], faesser: [669, 1274, 219, 181], anker: [891, 1274, 181, 180], schilf: [2, 1462, 205, 197] };
// Heilhäuser in Rot mit Herz, Ballläden in Blau mit Sparkball: center.webp
const TEILE_CENTER = { heil: [2, 2, 417, 462], heilSchnee: [423, 2, 416, 462], ball: [843, 2, 417, 462] };
const lade = n => new Promise((ja, nein) => { const b = new Image(); b.onload = () => ja(b); b.onerror = nein; b.src = `bilder/${n}.webp`; });
// Alles, was ein Gebiet zum Malen braucht: Bilder, Ausschnitte und Farben
const STIL = {
  gruen: { teile: TEILE, flecken: ['#5fae3c', '#c4ea6a', '#6fbf4a'], saum: '#3f8a2c', saumTief: '#7a5a2a50', saumTon: '#5fae3c1c', weg: ['#e0b468', '#fff0c0'], ufer: ['#3f8a2c', '#e9c57e', '#1f7fb0'], nass: ['#1c86c8', '#7fe0f4'], tief: '#0f6aa048', gischt: '#d8f8ff', unterGras: '#2f8a35', schatten: '#1d4f2650', blatt: ['#7dbb62', '#2d5340'] },
  schnee: { teile: TEILE_SCHNEE, flecken: ['#cfe2f8', '#ffffff', '#dcebfb'], saum: '#8fb0d8', saumTief: '#4a6a9a50', saumTon: '#ffffff30', weg: ['#a9bfdc', '#eef5ff'], ufer: ['#c6d8ef', '#f6faff', '#7cc3df'], nass: ['#5cc4e4', '#d8f8ff'], tief: '#2f8fc040', gischt: '#ffffff', unterGras: '#8fbccb', schatten: '#34588a48', blatt: ['#ffffff', '#7fa6cf'] },
};
const ORTE_BLATT = { teile: TEILE_ORTE }, CENTER_BLATT = { teile: TEILE_CENTER };
const bilderBereit = Promise.all(['teile', 'boden', 'schnee', 'schneeboden', 'orte', 'center', 'sparkball'].map(lade)).then(([t, b, s, sb, o, c]) => { ORTE_BLATT.bild = o; CENTER_BLATT.bild = c; Object.assign(STIL.gruen, { bild: t, boden: b }); Object.assign(STIL.schnee, { bild: s, boden: sb }); });
// Ein Teil in Feldgröße: w Felder breit, Höhe passend
const maleTeil = (st, n, w, s = 100, spiegel) => { if (TEILE_ORTE[n]) st = ORTE_BLATT; const [x, y, a, b] = st.teile[n], h = w * b / a; return blatt(w, h, s, g => { g.imageSmoothingQuality = 'high'; if (spiegel) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(st.bild, x, y, a, b, 0, 0, w, h); }); };
// Grasbüschel laufen unten weich aus, damit keine Streifen entstehen
const maleGras = (st, spiegel) => { const b = maleTeil(st, 'gras', 1.5, 100, spiegel), g = b.c.getContext('2d'), v = g.createLinearGradient(0, b.h * .55, 0, b.h); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, b.w, b.h); return b; };
const zufallBei = (x, y) => { const s = Math.sin(x * 91.7 + y * 47.3) * 9871.3; return s - Math.floor(s); };
function maleBoden(s, { id, stil, von, bis }) {
  const st = STIL[stil], KH = bis - von, bodenBild = st.boden;
  return blatt(KW, KH, s, g => {
    g.translate(0, -von);
    const ist = c => (x, y) => c.includes(KARTE[Math.max(von, Math.min(bis - 1, y))][Math.max(0, Math.min(KW - 1, x))]);
    const [wiese, sand, nass] = [0, 1, 2].map(i => { const w = bodenBild.width / 3, h = bodenBild.height, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bodenBild, -i * w, 0); const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(3.4 / w)); return p; });
    const teil = (n, x, y, w, dreh) => { const [a, b, c, d] = st.teile[n], h = w * d / c; g.save(); g.translate(x, y); if (dreh) g.scale(-1, 1); g.drawImage(st.bild, a, b, c, d, -w / 2, -h, w, h); g.restore(); };
    g.imageSmoothingQuality = 'high';
    g.fillStyle = wiese; g.fillRect(0, von, KW, KH); farbflecken(g, 0, von, KW, KH, 200, st.flecken, 3, 11);
    const z = rnd(5);
    // Ränder zwischen zwei Flächen: fn(x, y, waagerecht, nach innen)
    const kanten = (ist, fn) => { for (let y = von; y < bis; y++) for (let x = 0; x < KW; x++) if (ist(x, y)) for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (x + a >= 0 && y + b >= von && x + a < KW && y + b < bis && !ist(x + a, y + b)) fn(x, y, a, b); };
    // Grasbüschel wachsen über den Rand
    const saum = ist => { const p = new Path2D(); kanten(ist, (x, y, a, b) => { for (let i = 0; i < 6; i++) { const t = (i + .2 + z() * .6) / 6, r = .085 + z() * .075, u = a ? x + (a > 0 ? 1 : 0) : x + t, v = b ? y + (b > 0 ? 1 : 0) : y + t; p.moveTo(u + r, v); p.arc(u, v, r, 0, 7); } }); return p; };
    const rand = (form, ist) => { const p = saum(ist); g.save(); g.clip(form); g.translate(0, .06); g.fillStyle = st.saumTief; g.fill(p); g.translate(0, -.06); g.strokeStyle = st.saum; g.lineWidth = .1; g.stroke(p); g.fillStyle = wiese; g.fill(p); g.fillStyle = st.saumTon; g.fill(p); g.restore(); };
    // Weg
    const istWeg = (x, y) => ist('#BGA')(x, y) || dingBei(x, y)?.teil === 'brunnen', weg = flaeche(istWeg, von, bis);
    g.fillStyle = sand; g.fill(weg); g.save(); g.clip(weg); farbflecken(g, 0, von, KW, KH, 160, st.weg, 1.6, 23); g.restore(); rand(weg, (x, y) => istWeg(x, y) || ist('~')(x, y));
    // Wasser mit Sandufer und Steinen
    const istNass = (x, y) => ist('~B')(x, y), w = flaeche(istNass, von, bis);
    g.lineJoin = 'round'; g.strokeStyle = st.ufer[0]; g.lineWidth = .52; g.stroke(w); g.strokeStyle = st.ufer[1]; g.lineWidth = .42; g.stroke(w); g.strokeStyle = st.ufer[2]; g.lineWidth = .1; g.stroke(w);
    g.fillStyle = nass; g.fill(w); g.save(); g.clip(w); farbflecken(g, 0, von, KW, KH, 200, st.nass, 1.8, 31); const land = flaeche((x, y) => !istNass(x, y), von, bis); g.strokeStyle = st.tief; g.lineWidth = .6; g.stroke(land); g.strokeStyle = st.gischt; g.lineWidth = .16; g.stroke(land); g.restore();
    const steine = []; kanten(istNass, (x, y, a, b) => { if (ist('B')(x, y) || ist('#')(x + a, y + b)) return; for (const t of [.22, .72]) if (z() > .3) steine.push([a ? x + (a > 0 ? 1.04 : -.04) : x + t + z() * .15, (b ? y + (b > 0 ? 1.1 : .02) : y + t) + .2, .42 + z() * .26, z() > .5]); });
    steine.sort((a, b) => a[1] - b[1]); for (const q of steine) teil('stein', ...q);
    if (stil === 'gruen') for (let y = von + 1; y < bis - 1; y++) for (let x = 1; x < KW - 1; x++) if (KARTE[y][x] === '~' && KARTE[y][x + 1] === '~' && KARTE[y - 1][x] === '~' && zufallBei(x + 3, y) > .72) teil('rose', x + .6, y + .75, .8, z() > .5);
    // Kanten: Erdwand mit Grasrand, von der man nach unten springt
    for (let y = von; y < bis; y++) for (let x = 0; x < KW; x++) if (KARTE[y][x] === 'K' && KARTE[y][x - 1] !== 'K') {
      let e = x; while (KARTE[y][e + 1] === 'K') e++; const w = e - x + 1;
      g.fillStyle = st.schatten; rund(g, x + .04, y + .5, w - .08, .52, .16); g.fill(); rund(g, x, y + .2, w, .62, .16); malt(g, '#c08a4c', '#4a2f1c', .05);
      g.save(); rund(g, x, y + .2, w, .62, .16); g.clip(); g.fillStyle = '#9a6936'; g.fillRect(x, y + .62, w, .3); g.strokeStyle = '#7d5229'; g.lineWidth = .035; for (let i = 0; i < w * 3; i++) { const a = x + (i + z() * .8) / 3, b = y + .42 + z() * .2; g.beginPath(); g.moveTo(a, b); g.lineTo(a + .03, b + .16); g.stroke(); } g.restore();
      const p = new Path2D(); p.rect(x + .05, y + .06, w - .1, .22); for (let i = 0; i <= w * 5; i++) { const a = x + .06 + i / (w * 5) * (w - .12), r = .08 + z() * .06; p.moveTo(a + r, y + .28); p.arc(a, y + .28, r, 0, 7); } g.strokeStyle = st.saum; g.lineWidth = .08; g.stroke(p); g.fillStyle = wiese; g.fill(p);
    }
    // Boden unter dem hohen Gras
    g.save(); g.fillStyle = st.unterGras; g.globalAlpha = .85; g.fill(flaeche(ist('w'), von, bis)); g.restore();
    // Blumen
    for (let y = von; y < bis; y++) for (let x = 0; x < KW; x++) if (KARTE[y][x] === '*') { const r = zufallBei(x, y + 9); teil(r > (id === 'schnee' ? .25 : .45) ? 'weiss' : 'gelb', x + .4 + z() * .2, y + .72 + z() * .2, .62 + z() * .14, z() > .5); }
    // Brücke
    for (const [x0, y0, b, h] of { gruen: [[12, 8.86, 2, 2.28]], weite: [[6, von + 34.86, 2, 2.28]], see: [[5, von + 11.86, 2, 5.1]] }[id] || []) {
      g.fillStyle = '#0f4a6a50'; g.fillRect(x0 - .1, y0 + .2, b + .32, h); const n = Math.round(h * 4);
      for (let i = 0; i < n; i++) { rund(g, x0 - .06, y0 + i * h / n, b + .12, h / n, .05); malt(g, ['#c98d4c', '#bd8143', '#d49a58'][i % 3], '#3d2618', .035); g.beginPath(); g.moveTo(x0 + .2 + z(), y0 + (i + .45) * h / n); g.lineTo(x0 + .7 + z(), y0 + (i + .45) * h / n); malt(g, null, '#8f5c2e', .02); }
      for (const x of [x0 - .04, x0 + b + .04]) { rund(g, x - .07, y0 - .16, .14, h + .1, .05); malt(g, '#a9703a', '#3d2618', .035); for (const y of [y0 - .1, y0 + h / 2, y0 + h - .1]) { rund(g, x - .14, y - .34, .28, .5, .06); malt(g, '#b87a40', '#3d2618', .035); ell(g, x, y - .33, .14, .07); malt(g, '#e2b06c', '#3d2618', .03); } }
    }
    // Schatten
    g.fillStyle = st.schatten; for (let y = von; y < bis; y++) for (let x = 0; x < KW; x++) if ('TS'.includes(KARTE[y][x])) { ell(g, x + .5, y + .88, .62, .22); g.fill(); }
    for (const d of DINGE) if (d.y >= von && d.y < bis && !['boot', 'schilf'].includes(d.teil)) { ell(g, d.x + d.w / 2, d.y + d.h - .14, d.b * .52, d.teil === 'brunnen' ? .5 : .2); g.fill(); }
    for (const h of HAEUSER) if (gebietVon(h.y).id === id && (h.heil || h.laden)) platz(g, h);
    for (const h of HAEUSER) if (gebietVon(h.y).id === id) { rund(g, h.x + .1, h.y + h.h - .4, h.w + (id === 'schnee' ? -.2 : .15), .58, .2); g.fill(); }
  });
}
// Häuser: Tür steht genau auf dem Türfeld
// Gepflasterter Platz in der Farbe des Centers
function platz(g, h) {
  const x = tuer(h).x + .5, o = h.y + h.h - .9, u = h.y + h.h + .92, [rahmen, stein, fuge] = h.heil ? ['#c4242c', '#ffd9cf', '#eba99d'] : ['#1f55c4', '#d3e6ff', '#9dbfea'], alt = g.fillStyle;
  rund(g, x - 3.75, o, 7.5, u - o, .35); malt(g, rahmen, INK, .05); g.save(); rund(g, x - 3.57, o, 7.14, u - o - .17, .24); malt(g, stein, null); g.clip();
  g.strokeStyle = fuge; g.lineWidth = .045; for (let r = 0; r < 5; r++) { const y = u - .17 - r * .36; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); for (let i = -7; i < 8; i++) { const a = x + i * .62 + (r % 2 ? .31 : 0); g.moveTo(a, y); g.lineTo(a, y - .36); } g.stroke(); }
  g.restore(); g.fillStyle = alt;
}
const maleHaus = (st, s, h) => {
  if (h.heil || h.laden) { // Center: größer als die anderen Häuser und mit sanftem Leuchten
    const w = 6.8, p = .6, n = h.heil ? st === STIL.schnee ? 'heilSchnee' : 'heil' : 'ball', b = maleTeil(CENTER_BLATT, n, w, s), c = blatt(w + 2 * p, b.h + 2 * p, s, g => {
      g.shadowColor = h.heil ? '#ff3b4a' : '#2f8bff'; g.shadowBlur = .5 * s; g.drawImage(b.c, p, p, w, b.h);
    });
    return { ...c, rand: p, haus: b.h, x: tuer(h).x + .5 - w / 2 - p, y: h.y + h.h - b.h + .06 - p };
  }
  const w = h.breit || (h.w > 5 ? 6.3 : 5.5), b = maleTeil(st, h.teil || h.id, w, s); return { ...b, x: tuer(h).x + .5 - w / 2, y: h.y + h.h - b.h + .06 }; };

// Namensschilder und Wegweiser an den Häusern (in Bildpunkten). Rot heilt, blau gibt Sparkbälle, grün ist das eigene Zuhause, hell sind alle anderen.
const hausArt = h => h.heil ? 'heil' : h.laden ? 'ball' : h.id === 'zuhause' ? 'heim' : '';
const SCHILDFARBE = { heil: ['#d9303e', '#ffffff'], ball: ['#1f5fe0', '#ffffff'], heim: ['#a9dc7f', INK], '': ['#fffaf0', INK] };
const ballBild = new Image(); ballBild.src = 'bilder/sparkball.webp';
function herz(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * .95); g.bezierCurveTo(x - r * 1.7, y - r * .15, x - r * .95, y - r * 1.35, x, y - r * .42); g.bezierCurveTo(x + r * .95, y - r * 1.35, x + r * 1.7, y - r * .15, x, y + r * .95); g.closePath(); }
function hausZeichen(g, art, x, y, r) {
  if (art === 'heil') { herz(g, x, y, r); malt(g, '#ffffff', null); }
  else if (art === 'ball' && ballBild.naturalWidth) { if (r > 1) { ell(g, x, y, r * 1.32, r * 1.32); malt(g, '#ffffff', null); } const s = ballBild.naturalWidth / 4 / 1.094; g.drawImage(ballBild, s * .047, ballBild.naturalHeight - s * 1.023, s, s, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); }
  else if (art === 'ball') { ell(g, x, y, r, r); malt(g, '#2f7fe0', INK, 2); g.beginPath(); g.moveTo(x + r * .25, y - r * .75); g.lineTo(x - r * .4, y + r * .12); g.lineTo(x + r * .02, y + r * .12); g.lineTo(x - r * .25, y + r * .75); g.lineTo(x + r * .42, y - r * .12); g.lineTo(x, y - r * .12); g.closePath(); malt(g, '#ffe28a', null); }
  else if (art === 'heim') { g.beginPath(); g.moveTo(x - r, y); g.lineTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x + r * .7, y); g.lineTo(x + r * .7, y + r * .85); g.lineTo(x - r * .7, y + r * .85); g.lineTo(x - r * .7, y); g.closePath(); malt(g, '#d9705c', INK, 2); }
}
// Schild mit Mitte x und Unterkante y. puls: 0 bis 1. Es bleibt ganz im Bild (Breite B) und weicht Teamfeld und Kartenknopf oben links aus.
function maleHausSchild(g, h, x, y, puls, B, fest) {
  const art = hausArt(h), heil = art === 'heil' || art === 'ball', gr = heil ? 18 : 14, hoch = heil ? 36 : 27, r = heil ? 11 : 8, [f, s] = SCHILDFARBE[art];
  g.font = `800 ${gr}px Inter, "Segoe UI", system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle';
  const zeichen = art ? r * 2 + 7 : 0, b = g.measureText(h.name).width + zeichen + 22; x = Math.max(b / 2 + 10, Math.min(B - b / 2 - 10, x));
  if (!fest && x - b / 2 < 192 && y - hoch < 80) y = 82 + hoch;
  if (x - b / 2 < 78 && y - hoch < 140 && y > 72) x = 78 + b / 2;
  const l = x - b / 2, o = y - hoch;
  if (heil) { rund(g, l - 4 - puls * 3, o - 4 - puls * 3, b + 8 + puls * 6, hoch + 8 + puls * 6, 15); malt(g, '#ffffffd0', null); }
  rund(g, l, o, b, hoch, 11); malt(g, f, INK, 3);
  if (art) hausZeichen(g, art, l + 11 + r, y - hoch / 2, r * (1 + (heil ? puls * .14 : 0)));
  g.fillStyle = s; g.fillText(h.name, l + 11 + zeichen, y - hoch / 2 + 1);
  return { l, o, r: l + b, u: y };
}
// Runder Wegweiser am Bildrand, der Pfeil zeigt zum Haus
function maleWegweiser(g, h, x, y, winkel, puls) {
  const art = hausArt(h), heil = art === 'heil' || art === 'ball', r = heil ? 23 : 18;
  if (heil) { ell(g, x, y, r + 4 + puls * 4, r + 4 + puls * 4); malt(g, '#ffffffb0', null); }
  g.save(); g.translate(x, y); g.rotate(winkel); g.beginPath(); g.moveTo(r + 11, 0); g.lineTo(r - 3, -10); g.lineTo(r - 3, 10); g.closePath(); malt(g, SCHILDFARBE[art][0], INK, 3); g.restore();
  ell(g, x, y, r, r); malt(g, SCHILDFARBE[art][0], INK, 3); hausZeichen(g, art, x, y, r * (art === 'ball' ? .62 : .5));
}
