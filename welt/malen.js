// Baut die Landschaft aus gemalten Teilen: bilder/teile.webp (Häuser, Natur) und bilder/boden.webp (Wiese, Weg, Wasser).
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
function flaeche(ist) {
  const p = new Path2D(), r = .38;
  for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) {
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
const lade = n => new Promise((ja, nein) => { const b = new Image(); b.onload = () => ja(b); b.onerror = nein; b.src = `bilder/${n}.webp`; });
let teileBild, bodenBild;
const bilderBereit = Promise.all([lade('teile'), lade('boden')]).then(([t, b]) => { teileBild = t; bodenBild = b; });
// Ein Teil in Feldgröße: w Felder breit, Höhe passend
const maleTeil = (n, w, s = 100, spiegel) => { const [x, y, a, b] = TEILE[n], h = w * b / a; return blatt(w, h, s, g => { g.imageSmoothingQuality = 'high'; if (spiegel) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(teileBild, x, y, a, b, 0, 0, w, h); }); };
// Grasbüschel laufen unten weich aus, damit keine Streifen entstehen
const maleGras = spiegel => { const b = maleTeil('gras', 1.5, 100, spiegel), g = b.c.getContext('2d'), v = g.createLinearGradient(0, b.h * .55, 0, b.h); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, b.w, b.h); return b; };
const zufallBei = (x, y) => { const s = Math.sin(x * 91.7 + y * 47.3) * 9871.3; return s - Math.floor(s); };
function maleBoden(s) {
  return blatt(KW, KH, s, g => {
    const ist = c => (x, y) => c.includes(KARTE[Math.max(0, Math.min(KH - 1, y))][Math.max(0, Math.min(KW - 1, x))]);
    const [wiese, sand, nass] = [0, 1, 2].map(i => { const w = bodenBild.width / 3, h = bodenBild.height, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bodenBild, -i * w, 0); const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(3.4 / w)); return p; });
    const teil = (n, x, y, w, dreh) => { const [a, b, c, d] = TEILE[n], h = w * d / c; g.save(); g.translate(x, y); if (dreh) g.scale(-1, 1); g.drawImage(teileBild, a, b, c, d, -w / 2, -h, w, h); g.restore(); };
    g.imageSmoothingQuality = 'high';
    g.fillStyle = wiese; g.fillRect(0, 0, KW, KH); farbflecken(g, 0, 0, KW, KH, 200, ['#5fae3c', '#c4ea6a', '#6fbf4a'], 3, 11);
    const z = rnd(5);
    // Ränder zwischen zwei Flächen: fn(x, y, waagerecht, nach innen)
    const kanten = (ist, fn) => { for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) if (ist(x, y)) for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (x + a >= 0 && y + b >= 0 && x + a < KW && y + b < KH && !ist(x + a, y + b)) fn(x, y, a, b); };
    // Grasbüschel wachsen über den Rand
    const saum = ist => { const p = new Path2D(); kanten(ist, (x, y, a, b) => { for (let i = 0; i < 6; i++) { const t = (i + .2 + z() * .6) / 6, r = .085 + z() * .075, u = a ? x + (a > 0 ? 1 : 0) : x + t, v = b ? y + (b > 0 ? 1 : 0) : y + t; p.moveTo(u + r, v); p.arc(u, v, r, 0, 7); } }); return p; };
    const rand = (form, ist) => { const p = saum(ist); g.save(); g.clip(form); g.translate(0, .06); g.fillStyle = '#7a5a2a50'; g.fill(p); g.translate(0, -.06); g.strokeStyle = '#3f8a2c'; g.lineWidth = .1; g.stroke(p); g.fillStyle = wiese; g.fill(p); g.fillStyle = '#5fae3c1c'; g.fill(p); g.restore(); };
    // Weg
    const istWeg = (x, y) => ist('#BG')(x, y), weg = flaeche(istWeg);
    g.fillStyle = sand; g.fill(weg); g.save(); g.clip(weg); farbflecken(g, 0, 0, KW, KH, 160, ['#e0b468', '#fff0c0'], 1.6, 23); g.restore(); rand(weg, (x, y) => istWeg(x, y) || ist('~')(x, y));
    // Wasser mit Sandufer und Steinen
    const istNass = (x, y) => ist('~B')(x, y), w = flaeche(istNass);
    g.lineJoin = 'round'; g.strokeStyle = '#3f8a2c'; g.lineWidth = .52; g.stroke(w); g.strokeStyle = '#e9c57e'; g.lineWidth = .42; g.stroke(w); g.strokeStyle = '#1f7fb0'; g.lineWidth = .1; g.stroke(w);
    g.fillStyle = nass; g.fill(w); g.save(); g.clip(w); farbflecken(g, 0, 0, KW, KH, 200, ['#1c86c8', '#7fe0f4'], 1.8, 31); const land = flaeche((x, y) => !istNass(x, y)); g.strokeStyle = '#0f6aa048'; g.lineWidth = .6; g.stroke(land); g.strokeStyle = '#d8f8ff'; g.lineWidth = .16; g.stroke(land); g.restore();
    const steine = []; kanten(istNass, (x, y, a, b) => { if (ist('B')(x, y) || ist('#')(x + a, y + b)) return; for (const t of [.22, .72]) if (z() > .3) steine.push([a ? x + (a > 0 ? 1.04 : -.04) : x + t + z() * .15, (b ? y + (b > 0 ? 1.1 : .02) : y + t) + .2, .42 + z() * .26, z() > .5]); });
    steine.sort((a, b) => a[1] - b[1]); for (const q of steine) teil('stein', ...q);
    for (let y = 1; y < KH - 1; y++) for (let x = 1; x < KW - 1; x++) if (KARTE[y][x] === '~' && KARTE[y][x + 1] === '~' && KARTE[y - 1][x] === '~' && zufallBei(x + 3, y) > .72) teil('rose', x + .6, y + .75, .8, z() > .5);
    // Boden unter dem hohen Gras
    g.save(); g.fillStyle = '#2f8a35'; g.globalAlpha = .85; g.fill(flaeche(ist('w'))); g.restore();
    // Blumen
    for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) if (KARTE[y][x] === '*') { const r = zufallBei(x, y + 9); teil(r > .45 ? 'weiss' : 'gelb', x + .4 + z() * .2, y + .72 + z() * .2, .62 + z() * .14, z() > .5); }
    // Brücke
    for (const [x0, y0, b, h] of [[12, 8.86, 2, 2.28]]) {
      g.fillStyle = '#0f4a6a50'; g.fillRect(x0 - .1, y0 + .2, b + .32, h); const n = 9;
      for (let i = 0; i < n; i++) { rund(g, x0 - .06, y0 + i * h / n, b + .12, h / n, .05); malt(g, ['#c98d4c', '#bd8143', '#d49a58'][i % 3], '#3d2618', .035); g.beginPath(); g.moveTo(x0 + .2 + z(), y0 + (i + .45) * h / n); g.lineTo(x0 + .7 + z(), y0 + (i + .45) * h / n); malt(g, null, '#8f5c2e', .02); }
      for (const x of [x0 - .04, x0 + b + .04]) { rund(g, x - .07, y0 - .16, .14, h + .1, .05); malt(g, '#a9703a', '#3d2618', .035); for (const y of [y0 - .1, y0 + h / 2, y0 + h - .1]) { rund(g, x - .14, y - .34, .28, .5, .06); malt(g, '#b87a40', '#3d2618', .035); ell(g, x, y - .33, .14, .07); malt(g, '#e2b06c', '#3d2618', .03); } }
    }
    // Schatten
    g.fillStyle = '#1d4f2650'; for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) if ('TS'.includes(KARTE[y][x])) { ell(g, x + .5, y + .88, .62, .22); g.fill(); }
    for (const h of HAEUSER) { rund(g, h.x + .1, h.y + h.h - .4, h.w + .15, .58, .2); g.fill(); }
  });
}
// Häuser: Tür steht genau auf dem Türfeld
const maleHaus = (s, h) => { const w = h.w > 5 ? 6.3 : 5.5, b = maleTeil(h.id, w, s); return { ...b, x: tuer(h).x + .5 - w / 2, y: h.y + h.h - b.h + .06 }; };
