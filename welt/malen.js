// Zeichnet Landschaft, Häuser, Bäume und Figuren im Tusche-und-Wasserfarben-Look.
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
let korn;
function papier(g, w, h) { // feines Papierkorn
  if (!korn) { korn = document.createElement('canvas'); korn.width = korn.height = 192; const q = korn.getContext('2d'), d = q.createImageData(192, 192), z = rnd(77); for (let i = 0; i < d.data.length; i += 4) { const v = z() > .5 ? 255 : 60; d.data[i] = d.data[i + 1] = v; d.data[i + 2] = v * .9; d.data[i + 3] = z() * 20; } q.putImageData(d, 0, 0); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(korn, 'repeat'); g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, w, h); g.restore();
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
function maleBoden(s) {
  return blatt(KW, KH, s, g => {
    const ist = c => (x, y) => { const f = KARTE[Math.max(0, Math.min(KH - 1, y))][Math.max(0, Math.min(KW - 1, x))]; return c.includes(f); };
    g.fillStyle = '#a9cf83'; g.fillRect(0, 0, KW, KH);
    farbflecken(g, 0, 0, KW, KH, 420, ['#7fb368', '#c9e08f', '#8fc48a', '#d8e3a0'], 2, 11);
    const z = rnd(5);
    g.strokeStyle = '#5f9455'; g.lineWidth = .03; // Grashalme
    for (let i = 0; i < 900; i++) { const x = z() * KW, y = z() * KH, h = .1 + z() * .08; g.beginPath(); g.moveTo(x - .06, y - h * .8); g.lineTo(x, y); g.lineTo(x + .02, y - h); g.moveTo(x, y); g.lineTo(x + .09, y - h * .7); g.globalAlpha = .55; g.stroke(); } g.globalAlpha = 1;
    // Weg
    const weg = flaeche((x, y) => ist('#')(x, y) || (KARTE[y]?.[x] === 'B') || KARTE[y]?.[x] === 'G');
    g.strokeStyle = '#8a7048'; g.lineWidth = .1; g.stroke(weg); g.fillStyle = '#ead3a0'; g.fill(weg);
    g.save(); g.clip(weg); farbflecken(g, 0, 0, KW, KH, 380, ['#d3b277', '#f7e8c2', '#c9a469'], 1.1, 23);
    for (let i = 0; i < 700; i++) { ell(g, z() * KW, z() * KH, .03 + z() * .05, .025 + z() * .03); malt(g, '#c3a06a', '#9a7a4c', .012); } g.restore();
    // Wasser mit Ufer
    const w = flaeche((x, y) => ist('~B')(x, y));
    g.strokeStyle = '#7c6a4c'; g.lineWidth = .3; g.stroke(w); g.strokeStyle = '#d9c391'; g.lineWidth = .22; g.stroke(w);
    g.fillStyle = '#6fbfd3'; g.fill(w); g.save(); g.clip(w); farbflecken(g, 0, 0, KW, KH, 520, ['#3f97b8', '#a6e2e6', '#4fadc6'], 1.4, 31);
    g.strokeStyle = '#e9fbfa'; g.lineWidth = .2; g.globalAlpha = .8; g.stroke(flaeche((x, y) => !ist('~B')(x, y))); g.globalAlpha = 1; g.restore();
    const hoch = flaeche(ist('w')); g.save(); g.fillStyle = '#6fa95c'; g.globalAlpha = .75; g.fill(hoch); g.restore();
    // Blumen
    const bl = ['#fffdf4', '#f7c6d2', '#f6d566', '#c9b8ec'];
    for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) if (KARTE[y][x] === '*') for (let i = 0; i < 3; i++) {
      const a = x + .2 + z() * .6, b = y + .25 + z() * .55, f = bl[(x * 3 + y * 5) % 4];
      g.beginPath(); g.moveTo(a, b); g.lineTo(a, b + .16); g.strokeStyle = '#55894d'; g.lineWidth = .03; g.stroke();
      for (let k = 0; k < 5; k++) { ell(g, a + Math.cos(k * 1.257) * .06, b + Math.sin(k * 1.257) * .06, .045, .045); malt(g, f, INK + '90', .012); }
      ell(g, a, b, .035, .035); malt(g, f === '#f6d566' ? '#c9763a' : '#f0b63e', null);
    }
    // Brücke
    for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) if (KARTE[y][x] === 'B') { for (let i = 0; i < 4; i++) { g.beginPath(); g.rect(x, y + i * .25, 1, .25); malt(g, ['#c79a62', '#bb8c55', '#d2a76f', '#b98a57'][(i + x) % 4], '#6b4a30', .025); } }
    for (const x of [12, 14]) { g.beginPath(); g.rect(x - .07, 8.8, .14, 2.4); malt(g, '#a87848', INK, .03); for (const y of [8.8, 9.9, 11.1]) { rund(g, x - .12, y - .3, .24, .42, .05); malt(g, '#b98652', INK, .03); } }
    // Schatten unter Bäumen und Häusern
    for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) if ('TS'.includes(KARTE[y][x])) { ell(g, x + .5, y + .86, .5, .2); g.fillStyle = '#2f4a3a40'; g.fill(); }
    for (const h of HAEUSER) { rund(g, h.x + .1, h.y + h.h - .5, h.w + .1, .66, .2); g.fillStyle = '#2f4a3a48'; g.fill(); }
    papier(g, KW * s, KH * s);
  });
}
function maleBaum(s, art) {
  return blatt(2, 2.6, s, g => {
    const z = rnd(41 + art * 13), nadel = art === 2;
    g.beginPath(); g.moveTo(.86, 2.42); g.quadraticCurveTo(.93, 2, .9, 1.6); g.lineTo(1.12, 1.6); g.quadraticCurveTo(1.09, 2, 1.18, 2.42); g.quadraticCurveTo(1, 2.5, .86, 2.42); malt(g, '#93694a');
    const F = [['#6fa65a', '#4f8650', '#a9cf74'], ['#83b25a', '#5c8f4c', '#c3d97a'], ['#4f8f74', '#376f62', '#86bd95']][art];
    if (nadel) for (let i = 0; i < 3; i++) { const y = 2.04 - i * .47, b = .78 - i * .17; g.beginPath(); g.moveTo(1, y - 1.02); g.quadraticCurveTo(1 + b * .35, y - .35, 1 + b, y); for (let k = 1; k <= 5; k++) g.quadraticCurveTo(1 + b - (k - .5) * b * .4, y + .16, 1 + b - k * b * .4, y); g.quadraticCurveTo(1 - b * .35, y - .35, 1, y - 1.02); malt(g, F[0], INK, .04); g.save(); g.clip(); farbflecken(g, 0, y - 1, 1, 1, 7, [F[2]], .5, 3 + i); farbflecken(g, 1, y - 1, 1, 1.2, 9, [F[1]], .5, 9 + i); g.restore(); }
    else {
      const K = [[1, .62, .46], [.55, .88, .4], [1.46, .9, .4], [.42, 1.32, .36], [1.58, 1.34, .36], [1, 1.2, .58], [.78, 1.6, .36], [1.26, 1.6, .36]], p = new Path2D();
      for (const [x, y, r] of K) { p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); }
      g.strokeStyle = INK; g.lineWidth = .085; g.stroke(p); g.fillStyle = F[0]; g.fill(p); g.save(); g.clip(p);
      farbflecken(g, .1, .2, 1.1, 1, 16, [F[2]], .5, 7 + art); farbflecken(g, .7, .9, 1.3, 1.1, 22, [F[1]], .55, 17 + art);
      g.strokeStyle = F[1]; g.lineWidth = .035; for (let i = 0; i < 16; i++) { const a = .3 + z() * 1.4, b = .4 + z() * 1.4; g.beginPath(); g.arc(a, b, .1, .4, 2.6); g.stroke(); }
      if (art === 1) for (let i = 0; i < 6; i++) { ell(g, .4 + z() * 1.2, .6 + z() * 1, .065, .065); malt(g, '#e2705a', INK, .02); }
      g.restore();
    }
    papier(g, 2 * s, 2.6 * s);
  });
}
const maleStein = s => blatt(1.1, 1, s, g => { g.beginPath(); g.moveTo(.1, .85); g.quadraticCurveTo(.05, .45, .35, .28); g.quadraticCurveTo(.6, .1, .85, .4); g.quadraticCurveTo(1.05, .6, .98, .85); g.quadraticCurveTo(.55, .98, .1, .85); malt(g, '#b9b5a8', INK, .04); g.save(); g.clip(); farbflecken(g, .5, .4, .6, .5, 9, ['#827e7a'], .3, 4); farbflecken(g, .1, .1, .5, .4, 5, ['#f0ecdc'], .3, 6); g.restore(); g.beginPath(); g.moveTo(.42, .4); g.lineTo(.52, .56); g.lineTo(.46, .68); g.strokeStyle = INK + '90'; g.lineWidth = .025; g.stroke(); });
const maleZaun = s => blatt(1, 1, s, g => { for (const y of [.42, .66]) { g.beginPath(); g.rect(0, y, 1, .11); malt(g, '#d9b27c', INK, .025); } for (const x of [.2, .7]) { g.beginPath(); g.moveTo(x - .08, .92); g.lineTo(x - .08, .3); g.lineTo(x, .2); g.lineTo(x + .08, .3); g.lineTo(x + .08, .92); g.closePath(); malt(g, '#e6c48f', INK, .03); } });
const maleSchild = s => blatt(1, 1, s, g => { g.beginPath(); g.rect(.44, .5, .12, .45); malt(g, '#a87848', INK, .03); rund(g, .1, .14, .8, .46, .06); malt(g, '#e0b67c', INK, .035); g.strokeStyle = '#7d5a38'; g.lineWidth = .04; g.beginPath(); g.moveTo(.22, .3); g.lineTo(.74, .3); g.moveTo(.22, .44); g.lineTo(.6, .44); g.stroke(); });
// Grasbüschel: hinten und vorne getrennt, damit die Figur darin steht
const maleGras = (s, vorn, art) => blatt(1.2, 1, s, g => {
  const z = rnd((vorn ? 91 : 57) + art * 17), n = vorn ? 6 : 7;
  for (let i = 0; i < n; i++) {
    const x = .16 + (i + z() * .7) * (.9 / n), h = (vorn ? .3 : .5) + z() * .2, k = (z() - .5) * .34, u = .97 - z() * .1;
    g.beginPath(); g.moveTo(x - .08, u); g.quadraticCurveTo(x - .07 + k * .1, u - h * .6, x + k, u - h); g.quadraticCurveTo(x + .09 + k * .3, u - h * .5, x + .09, u); g.quadraticCurveTo(x, u + .05, x - .08, u);
    malt(g, (vorn ? ['#86bf68', '#76b160', '#96c972'] : ['#5c9d58', '#69a95c', '#54935a'])[(z() * 3) | 0], '#3f7048', .02);
  }
});
const maleTor = s => blatt(2.4, 2.4, s, g => {
  for (const x of [.05, 1.95]) { rund(g, x, .5, .4, 1.85, .05); malt(g, '#c3bdb0', INK, .04); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x, .5 + i * .37); g.lineTo(x + .4, .5 + i * .37); malt(g, null, INK + '80', .02); } ell(g, x + .2, .36, .17, .17); malt(g, '#f2c14e', INK, .035); }
  g.beginPath(); g.rect(.45, .85, 1.5, 1.5); malt(g, '#9a6b45', INK, .04); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(.45 + i * .25, .85); g.lineTo(.45 + i * .25, 2.35); malt(g, null, '#5e3f2a', .025); }
  for (const y of [1.1, 1.95]) { g.beginPath(); g.rect(.45, y, 1.5, .13); malt(g, '#5b5f6b', INK, .025); }
  ell(g, 1.2, 1.55, .24, .24); malt(g, '#f2c14e', INK, .035); g.beginPath(); g.moveTo(1.25, 1.36); g.lineTo(1.1, 1.58); g.lineTo(1.2, 1.58); g.lineTo(1.14, 1.75); g.lineTo(1.32, 1.51); g.lineTo(1.21, 1.51); g.closePath(); malt(g, '#fffbe8', INK, .02);
});
function maleHaus(s, h) {
  const w = h.w, H = h.h + .7;
  return blatt(w + .6, H, s, g => {
    g.translate(.3, 0); const wy = H - 1.75, tx = (w >> 1) + .5;
    g.beginPath(); g.rect(w - 1.15, .1, .42, .9); malt(g, '#b98a74', INK, .04); rund(g, w - 1.22, .04, .56, .16, .04); malt(g, '#d3a78e', INK, .035); // Schornstein
    g.beginPath(); g.rect(.12, wy, w - .24, 1.7); malt(g, h.wand, INK, .045); g.save(); g.clip(); farbflecken(g, 0, wy, w, 1.7, 16, ['#d9b98c', '#ffffff'], .8, 8); g.fillStyle = '#4a3a4038'; g.fillRect(0, wy, w, .22);
    g.restore(); g.beginPath(); g.rect(.12, H - .27, w - .24, .22); malt(g, '#b7ab9a', INK, .03);
    // Dach
    const p = new Path2D(); p.moveTo(.55, .55); p.quadraticCurveTo(w / 2, .42, w - .55, .55); p.lineTo(w + .22, wy + .02); p.quadraticCurveTo(w / 2, wy + .18, -.22, wy + .02); p.closePath();
    g.fillStyle = h.dach; g.fill(p); g.save(); g.clip(p); farbflecken(g, 0, .4, w, 1, 16, ['#ffe3c0'], .8, 5); farbflecken(g, 0, wy - 1, w, 1.2, 20, ['#4a2f4a'], .8, 6);
    g.strokeStyle = INK + '70'; g.lineWidth = .028; const n = Math.round((wy - .5) / .34); for (let r = 0; r < n + 1; r++) for (let i = -1; i < w * 2.4; i++) { const y = .5 + r * .34, x = i * .44 + (r % 2) * .22 - .2; g.beginPath(); g.arc(x + .22, y, .22, 0, Math.PI); g.stroke(); } g.restore(); g.strokeStyle = INK; g.lineWidth = .05; g.stroke(p);
    // Tür und Fenster
    rund(g, tx - .36, H - 1.17, .72, 1.1, [.3, .3, 0, 0]); malt(g, '#8a5b3c', INK, .04); g.beginPath(); g.moveTo(tx, H - 1.17); g.lineTo(tx, H - .07); malt(g, null, '#5e3b28', .025); ell(g, tx + .22, H - .55, .045, .045); malt(g, '#f2c14e', INK, .02);
    for (const x of w > 5 ? [.75, 1.75, w - .85] : [1, w - 1]) if (Math.abs(x - tx) > .8) { rund(g, x - .32, H - 1.2, .64, .55, .06); malt(g, '#aee0e8', INK, .04); g.beginPath(); g.moveTo(x, H - 1.2); g.lineTo(x, H - .65); g.moveTo(x - .32, H - .93); g.lineTo(x + .32, H - .93); malt(g, null, '#fff8e6', .045); rund(g, x - .38, H - .66, .76, .14, .03); malt(g, '#c98f5c', INK, .025); for (let i = 0; i < 4; i++) { ell(g, x - .26 + i * .17, H - .7, .075, .075); malt(g, ['#ef8a7a', '#f6d566', '#fff'][i % 3], INK, .015); } }
    // Zeichen am Dach
    if (h.id !== 'zuhause') { const y = wy - .42; ell(g, tx, y, .36, .36); malt(g, '#fff8e6', INK, .04); if (h.id === 'heilhaus') { g.beginPath(); g.moveTo(tx, y + .22); g.bezierCurveTo(tx - .4, y - .08, tx - .14, y - .32, tx, y - .08); g.bezierCurveTo(tx + .14, y - .32, tx + .4, y - .08, tx, y + .22); malt(g, '#e8705a', INK, .03); } else { g.beginPath(); g.moveTo(tx - .07, y - .22); g.lineTo(tx - .07, y - .04); g.lineTo(tx - .19, y + .18); g.lineTo(tx + .19, y + .18); g.lineTo(tx + .07, y - .04); g.lineTo(tx + .07, y - .22); g.closePath(); malt(g, '#7fd0a8', INK, .03); } }
    papier(g, (w + .6) * s, H * s);
  });
}
// Figur: Fußpunkt bei (0,0), etwa 1.4 Felder hoch. phase -1..1 bewegt Beine und Arme.
function figur(g, x, y, f, dir, phase) {
  g.save(); g.translate(x, y); if (dir === 'right') g.scale(-1, 1);
  const seite = dir === 'left' || dir === 'right', hinten = dir === 'up', b = phase * .13, hop = -Math.abs(phase) * .035, L = .032;
  ell(g, 0, 0, .3, .1); g.fillStyle = '#26352c50'; g.fill();
  g.lineJoin = g.lineCap = 'round';
  for (const k of [-1, 1]) { const ax = seite ? k * b * 1.1 : k * .11, hoch = seite ? 0 : Math.max(0, k * b) * .7; rund(g, ax - .085, -.32 - hoch, .17, .25, .05); malt(g, f.hose, INK, L); rund(g, ax - (seite ? .15 : .1), -.12 - hoch, seite ? .25 : .2, .13, .06); malt(g, '#6b4a3a', INK, L); }
  g.translate(0, hop);
  const arm = k => { g.save(); g.translate(k * (seite ? .03 : .24), -.62); g.rotate(seite ? -k * phase * .7 : -k * .16 + phase * .25); rund(g, -.065, 0, .13, .32, .065); malt(g, f.jacke, INK, L); ell(g, 0, .33, .06, .06); malt(g, '#f2c9a4', INK, L * .8); g.restore(); };
  if (seite) arm(-1);
  if (f.rucksack && !hinten) { if (seite) { rund(g, .1, -.68, .24, .38, .1); malt(g, f.rucksack, INK, L); } else for (const k of [-1, 1]) { ell(g, k * .24, -.5, .1, .17); malt(g, f.rucksack, INK, L); } }
  rund(g, -.23, -.7, seite ? .42 : .46, .46, [.16, .16, .08, .08]); malt(g, f.jacke, INK, L);
  if (!hinten && !seite) { g.beginPath(); g.moveTo(0, -.62); g.lineTo(0, -.26); malt(g, null, INK + '90', .02); }
  if (!seite) { arm(-1); arm(1); }
  if (f.rucksack && hinten) { rund(g, -.19, -.67, .38, .4, .12); malt(g, f.rucksack, INK, L); rund(g, -.13, -.46, .26, .14, .05); malt(g, '#d99a35', INK, L * .8); }
  if (seite) arm(1);
  // Kopf
  const ky = -.93, haarHinten = () => { ell(g, seite ? .05 : 0, ky - .02, .33, .32); malt(g, f.haar, INK, L); if (f.lang) { rund(g, seite ? -.02 : -.32, ky, seite ? .38 : .64, .37, .14); malt(g, f.haar, INK, L); } };
  if (!hinten) haarHinten();
  rund(g, -.2, -.74, .4, .13, .06); malt(g, f.schal, INK, L);
  if (hinten) { haarHinten(); g.strokeStyle = INK + '60'; g.lineWidth = .02; for (const k of [-.12, .02, .14]) { g.beginPath(); g.moveTo(k * .4, ky - .28); g.quadraticCurveTo(k, ky - .1, k * 1.5, ky + .1); g.stroke(); } }
  else {
    const m = seite ? -.05 : 0; ell(g, m, ky + .04, .265, .245); malt(g, '#f7d3b0', INK, L);
    for (const k of seite ? [-.13] : [-.105, .105]) { ell(g, m + k, ky + .06, .036, .058); malt(g, '#3a2c34', null); ell(g, m + k - .01, ky + .04, .013, .018); malt(g, '#fff', null); }
    for (const k of seite ? [-.02] : [-.175, .175]) { ell(g, m + k, ky + .135, .045, .028); malt(g, '#ef9a8680', null); }
    g.beginPath(); g.arc(m + (seite ? -.16 : 0), ky + .13, .045, .3, 2.8); malt(g, null, INK, .022);
    g.beginPath(); g.moveTo(m - .28, ky + .02); g.quadraticCurveTo(m - .32, ky - .33, m, ky - .34); g.quadraticCurveTo(m + .34, ky - .32, m + .29, ky + .04); g.lineTo(m + .19, ky - .1); g.lineTo(m + .1, ky - .02); g.lineTo(m + .02, ky - .13); g.lineTo(m - .1, ky - .02); g.lineTo(m - .17, ky - .11); g.closePath(); malt(g, f.haar, INK, L);
  }
  if (f.hut) { ell(g, 0, ky - .14, .43, .12); malt(g, f.hut, INK, L); rund(g, -.23, ky - .42, .46, .29, [.16, .16, .03, .03]); malt(g, f.hut, INK, L); g.beginPath(); g.rect(-.225, ky - .21, .45, .07); malt(g, f.schal, INK, L * .7); }
  g.restore();
}
