// Kampfplätze passend zum Ort: 'dorf', 'wiese', 'wald', 'bach' oder 'tor', dazu Tag, Abend oder Nacht. Hinten laufen Farbstreifen, davor stehen die Umrisse der Gegend, und jeder Spark steht auf einer runden Plattform.
const ortFuer = (x, y) => {
  const { id, von } = gebietVon(y);
  if (['weite', 'see'].includes(id) && y < von + 22) return 'dorf';
  if (y < 9 || (id === 'schnee' && y >= NORD && y < NORD + 8)) return 'tor'; // im Schnee steht dort die Kristallhöhle
  if ([-3, -2, -1, 1, 2, 3].some(i => KARTE[y + i]?.[x] === '~')) return 'bach';
  if (id === 'schnee' ? y >= NORD + 23 && y < NORD + 32 : id === 'gruen' && y >= 17) return 'dorf';
  let b = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (KARTE[y + j]?.[x + i] === 'T') b++;
  return b >= 3 ? 'wald' : 'wiese';
};
const zeitFuer = () => TAGESZEIT(); // im Kampf ist es so spät wie in der Welt
{
  // Streifen von oben nach unten, dazu die Farbe der Umrisse am Horizont
  const FARBEN = {
    wiese: [['#6ce4d0', '#a8f0d8', '#e4fbe0', '#c8f4a8', '#9ce47c', '#7cd864'], '#86dcb4'],
    dorf: [['#7cc8f4', '#b0e2f8', '#eafaf0', '#d8f2b4', '#b4e48c', '#98d870'], '#9ccfe0'],
    wald: [['#4cb898', '#7cd4a4', '#c4eebc', '#9cd888', '#6cbc68', '#4ca458'], '#4aa884'],
    bach: [['#58b4f4', '#94d4fc', '#e4f8fc', '#a4dcf8', '#6cb8f0', '#4c9ce4'], '#7cc0ec'],
    tor: [['#84c4ec', '#b8e0f0', '#f4f8e4', '#ecdca8', '#dcc080', '#cca868'], '#a4c8d4'],
    schnee: [['#8cbcec', '#b8d8f8', '#f4faff', '#dceafa', '#c0d6f0', '#a8c4e8'], '#aacbee'],
  };
  const PLATTE = {
    gras: ['#8adc74', '#6cc45c', '#54a84c', '#3c8444', '#b8f098'], sand: ['#f0dca0', '#e4c884', '#cca868', '#a07c4c', '#fcf0c4'],
    wasser: ['#64b0f4', '#4c98e8', '#3c80d4', '#2c60a8', '#c4e8ff'], schnee: ['#f4faff', '#dce8f8', '#bcd0ec', '#8ca8d0', '#ffffff'],
  };
  // Abends und nachts haben alle Orte denselben Himmel
  const HIMMEL = { abend: [['#d8705c', '#f49c6c', '#fce0a4', '#f4bc74', '#dc9454', '#c47c48'], '#d88c68'], nacht: [['#1c2460', '#34448c', '#6c84c4', '#4c64ac', '#384c90', '#2c3c78'], '#34448c'] };
  const TON = { tag: null, abend: '#ffd0a8', nacht: '#7c8ce0' };
  // o: w, h Bildgröße; wild, ich: Fußpunkte mit Breite br; m, mi Größe von Gegner und eigenem Spark; saat: gleiches Bild beim Drehen des Handys
  globalThis.maleSzene = (art, zeit, hinten, vorne, o) => {
    const d = 1 / kampfMass(), W = Math.ceil(o.w * d), H = Math.ceil(o.h * d), z = rnd(o.saat), schnee = o.gebiet === 'schnee', st = STIL[o.gebiet], g = hinten.getContext('2d'), [f, umriss] = HIMMEL[zeit] || FARBEN[schnee ? 'schnee' : art];
    vorne.width = W; vorne.height = H; hinten.width = W; hinten.height = H; g.imageSmoothingEnabled = false;
    const r = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, wildY = Math.round(o.wild.y * d), horizont = Math.round(wildY - o.m * d * .34);
    const rgb = f.map(rgbVon), farbe = v => { const k = Math.max(0, Math.min(.999, v)) * (rgb.length - 1), i = k | 0, a = k - i; return `rgb(${rgb[i].map((c, j) => Math.round(c + (rgb[i + 1][j] - c) * a))})`; };
    // Die hellste Stelle liegt am Horizont
    const lage = y => y < horizont ? .4 * y / horizont : .4 + .6 * (y - horizont) / (o.hf * d - horizont), streifen = (von, bis) => {
      for (let y = von; y < bis;) { const h = 1 + (z() * 3 | 0); r(0, y, W, h, farbe(lage(y) + (z() - .5) * .07)); y += h; }
      for (let i = 0; i < (bis - von) * .7; i++) { const b = W * (.15 + z() * .5), y = von + z() * (bis - von); g.globalAlpha = .28; r(z() * (W + b) - b, y, b, 1 + (z() * 2 | 0), farbe(lage(y) + (z() > .5 ? .13 : -.13))); } g.globalAlpha = 1;
    };
    streifen(0, horizont);
    // Umrisse der Gegend, nur in einer Farbe und halb durchsichtig
    const L = document.createElement('canvas'), q = L.getContext('2d'), e = Math.max(.55, Math.min(1.3, o.m * d / 110)); L.width = W; L.height = H; q.imageSmoothingEnabled = false;
    const teil = (n, x, b) => { const [i, j, a, c] = (st.teile[n] || STIL.gruen.teile[n]), h = Math.round(b * c / a); q.drawImage(st.teile[n] ? st.bild : STIL.gruen.bild, i, j, a, c, Math.round(x - b / 2), horizont - h + 2, Math.round(b), h); };
    const huegel = (hoch, breit, v) => { for (let x = 0; x < W; x++) { const h = Math.round(hoch * e * (1 + .5 * Math.sin(x / (breit * e) + v) + .25 * Math.sin(x / (breit * .37 * e) + v * 2))); q.fillRect(x, horizont - h, 1, h + 1); } };
    q.fillStyle = umriss; if (art === 'tor' || schnee) for (let x = -20; x < W + 60; x += 62 * e) { const h = (34 + z() * 26) * e; for (let j = 0; j < h; j++) q.fillRect(Math.round(x - j * .8), Math.round(horizont - h + j), Math.round(j * 1.6), 1); } else huegel(art === 'bach' ? 7 : 13, 46, z() * 6);
    if (art === 'wald') for (let x = 0; x < W + 30; x += 25 * e) teil(z() > .5 ? 'tanne' : 'baum', x, 38 * e); else if (art === 'dorf') { const n = ['zuhause', 'heilhaus', 'labor']; for (let i = 0, x = 24 * e; x < W + 40; x += 74 * e, i++) teil(schnee && i % 3 === 2 ? 'zuhause' : n[i % 3], x, 62 * e); } else if (art === 'wiese') for (let x = z() * 30; x < W + 30; x += (46 + z() * 50) * e) teil('baum', x, 26 * e);
    q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .95; q.fillStyle = umriss; q.fillRect(0, 0, W, H); g.globalAlpha = .8; g.drawImage(L, 0, 0); g.globalAlpha = 1;
    streifen(horizont, H);
    // Runde Plattform mit Rand, je nach Ort aus Gras, Sand, Wasser oder Schnee
    const [hell, mitte, tief, rand, licht] = PLATTE[schnee ? 'schnee' : art === 'bach' ? 'wasser' : art === 'dorf' || art === 'tor' ? 'sand' : 'gras'].map(c => { const t = TON[zeit]; if (!t) return c; const b = rgbVon(t); return `rgb(${rgbVon(c).map((v, i) => Math.round(v * b[i] / 255))})`; }), nass = !schnee && art === 'bach', gras = !schnee && (art === 'wiese' || art === 'wald');
    const platte = (X, Y, a, b) => {
      const zeile = (y0, k, q) => { for (let j = -Math.floor(b * k); j <= b * k; j++) { const w = Math.round(a * k * Math.sqrt(1 - (j / (b * k + .5)) ** 2)); r(X - w, y0 + j, w * 2, 1, q); } };
      zeile(Y + Math.max(2, b * .16), 1, rand); zeile(Y, 1, tief); zeile(Y, .965, hell); zeile(Y, .8, mitte); zeile(Y, .5, hell);
      for (let i = 0; i < a * .8; i++) { const w = z() * 6.28, k = Math.sqrt(z()) * .9, x = X + Math.cos(w) * a * k, y = Y + Math.sin(w) * b * k; if (nass) r(x, y, 5 + z() * 8, 1, z() > .4 ? licht : tief); else if (gras) { r(x, y - 1, 1, 3, tief); r(x + 1, y - 2, 1, 3, licht); r(x + 2, y - 1, 1, 3, tief); } else r(x, y, 1 + z() * 3, 1, z() > .5 ? tief : licht); }
      if (gras) for (let w = 0; w < 6.28; w += 2.6 / a) { const x = X + Math.cos(w) * a * .98, y = Y + Math.sin(w) * b * .98, h = 2 + z() * 3; r(x, y - h, 1, h + 1, Math.sin(w) > 0 ? tief : mitte); }
    };
    const schatten = (X, Y, a) => { g.globalAlpha = .3; for (let j = -Math.round(a * .2); j <= a * .2; j++) r(X - a * Math.sqrt(1 - (j / (a * .2 + .5)) ** 2), Y + j, 2 * a * Math.sqrt(1 - (j / (a * .2 + .5)) ** 2), 1, '#183048'); g.globalAlpha = 1; };
    for (const [p, m, k] of [[o.wild, o.m, .66], [o.ich, o.mi, .72]]) { const br = Math.max(p.br || m, m * .72) * d, X = Math.round(p.x * d), Y = Math.round(p.y * d); platte(X, Y - Math.round(br * .05), br * k + 5, (br * k + 5) * .27); schatten(X, Y - Math.round(br * .05), (p.br || m) * d * .4); }
        if (zeit === 'nacht') for (let i = 0; i < 46; i++) { const x = z() * W, y = z() * horizont * .8; r(x, y, 1, 1, '#f4f4ff'); if (z() > .8) { r(x - 1, y, 3, 1, '#c8d0ff'); r(x, y - 1, 1, 3, '#c8d0ff'); } }
    if (schnee) { const v = vorne.getContext('2d'); v.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { const n = z() > .6 ? 2 : 1; v.fillRect(z() * W | 0, z() * o.hf * d | 0, n, n); } }
  };
}
