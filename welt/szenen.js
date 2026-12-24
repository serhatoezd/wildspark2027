// Kampfplätze: 'wiese' (Tag, im hohen Gras), 'wald', 'bach' (Sonnenuntergang) und 'nacht'. Alles aus teile.webp und boden.webp.
const szeneFuer = (x, y, z) => { const nass = [-3, -2, -1, 0, 1, 2, 3].some(i => KARTE[y + i]?.[x] === '~'), r = z(); return r < .25 ? 'nacht' : nass ? 'bach' : r < .6 ? 'wald' : 'wiese'; };
{
  const LICHT = { feuer: '#ffb347', wasser: '#7fd4ff', pflanze: '#c8ff9a' };
  // o: w, h Bildgröße; hf Höhe über der Knopfkarte; m Monstergröße; wild, ich, held: Fußpunkte; el, elw: Typen
  globalThis.maleSzene = (art, hinten, mitte, vorne, o) => {
    const { w, h, hf, m, wild, ich, held } = o, d = Math.min(devicePixelRatio || 1, 2), z = rnd(1 + Math.floor(Math.random() * 1e6)), e = m / 300;
    let g; const auf = c => { c.width = w * d; c.height = h * d; g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = 'high'; };
    auf(hinten);
    const teil = (n, x, y, b, sp) => { const [i, j, p, q] = TEILE[n], k = b * q / p; g.save(); g.translate(x, y); if (sp) g.scale(-1, 1); g.drawImage(teileBild, i, j, p, q, -b / 2, -k, b, k); g.restore(); };
    // Eigene Ebene mit Farbton und Unschärfe (ohne ctx.filter, das kann Safari nicht)
    const ebene = (fn, ton, unscharf = 1) => { const c = document.createElement('canvas'), alt = g, s = d / unscharf; c.width = w * s; c.height = h * s; g = c.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); g.imageSmoothingQuality = 'high'; fn(); if (ton) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = ton; g.fillRect(0, 0, w, h); } g = alt; g.drawImage(c, 0, 0, w, h); };
    const verlauf = (y0, y1, f, op) => { const v = g.createLinearGradient(0, y0, 0, y1); f.forEach((c, i) => v.addColorStop(i / (f.length - 1), c)); g.save(); if (op) g.globalCompositeOperation = op; g.fillStyle = v; g.fillRect(0, y0, w, y1 - y0); g.restore(); };
    const glanz = (x, y, r, f, a = 'cc') => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, f + a); v.addColorStop(1, f + '00'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const muster = (i, s) => { const b = bodenBild.width / 3, c = document.createElement('canvas'); c.width = b; c.height = bodenBild.height; c.getContext('2d').drawImage(bodenBild, -i * b, 0); const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(s)); return p; };
    const tiefe = y0 => { const b = bodenBild.width / 3, H = bodenBild.height; let v = 0; for (let y = y0; y < h; y += 1) { const k = (.35 + (y - y0) / (h - y0) * 1.1) * Math.max(.6, e); v += 1 / k; const br = b * k; for (let x = w / 2 - Math.ceil(w / 2 / br) * br; x < w; x += br - 1) g.drawImage(bodenBild, 0, Math.floor(v % (H - 1)), b, 1, x, y, br, 1.6); } };
    const schatten = (p, b, a = .5) => { const v = g.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(0, `rgba(18,50,30,${a})`); v.addColorStop(.6, `rgba(18,50,30,${a * .65})`); v.addColorStop(1, 'rgba(18,50,30,0)'); g.save(); g.translate(p.x, p.y - 4 * e); g.scale(b, b * .22); g.fillStyle = v; g.fillRect(-1, -1, 2, 2); g.restore(); };
    const reihe = (y, b, x0, x1) => { for (let x = x0; x < x1; x += b * .5) teil('gras', x + z() * b * .1, y + z() * b * .08, b, z() > .5); };
    const wald = (y, b, arten, dicht = .6) => { for (let i = 0, x = -b * .2; x < w + b * .5; i++, x += b * dicht) teil(arten[Math.floor(z() * arten.length)], x, y + (i % 2) * b * .1 + z() * b * .05, b * (.9 + z() * .25), z() > .5); };
    const u = wild.y - m * .72; let vorneTon, gross = 175 * e;

    if (art === 'wiese') {
      g.fillStyle = muster(0, Math.max(.75, 1.05 * e)); g.fillRect(0, 0, w, h);
      wald(u - 34 * e, 220 * e, ['baum', 'apfel', 'tanne', 'baum'], .48); wald(u + 14 * e, 220 * e, ['baum', 'apfel', 'tanne'], .5); verlauf(u - 20 * e, u + 70 * e, ['#1d4f2640', '#1d4f2600']);
      const weg = ich.y - m * .12, p = new Path2D(); p.moveTo(-20, weg); p.bezierCurveTo(w * .25, weg - 26 * e, w * .4, weg + 40 * e, w * .6, weg + 14 * e); p.bezierCurveTo(w * .78, weg - 14 * e, w * .9, weg + 24 * e, w + 20, weg); p.lineTo(w + 20, h + 20); p.lineTo(-20, h + 20); p.closePath();
      g.fillStyle = muster(1, Math.max(.75, 1.05 * e)); g.fill(p); g.lineWidth = 9 * e; g.strokeStyle = '#3f8a2c'; g.stroke(p);
      for (let y = wild.y - m * .3; y < wild.y + 4; y += 34 * e) reihe(y, 150 * e, wild.x - m * .8, wild.x + m * .85);
      teil('weiss', w * .5, wild.y - m * .2, 64 * e); teil('gelb', held.x + m * .45, held.y - m * .5, 70 * e);
    } else if (art === 'wald') {
      verlauf(0, h, ['#0f4a3a', '#2f8a45', '#1f6a35']); ebene(() => wald(u + 40 * e, 330 * e, ['tanne', 'baum'], .42), '#0c3b3066', 5); ebene(() => wald(u + 88 * e, 290 * e, ['baum', 'apfel', 'tanne'], .7), '#0f4a3a26', 2);
      ebene(() => { for (let i = 0; i < 4; i++) { const x = w * (.12 + i * .25 + z() * .06), b = (70 + z() * 90) * e, v = g.createLinearGradient(0, 0, 0, wild.y); v.addColorStop(0, '#fff3a870'); v.addColorStop(1, '#fff3a800'); g.fillStyle = v; g.beginPath(); g.moveTo(x + 120 * e, 0); g.lineTo(x + 120 * e + b, 0); g.lineTo(x + b - 90 * e, wild.y); g.lineTo(x - 130 * e, wild.y); g.fill(); } }, null, 7);
      ebene(() => { for (let y = u + 95 * e; y < wild.y + 6; y += 38 * e) reihe(y, gross, -40, w + 80); }, '#0f3f2c55');
      ebene(() => { for (let y = wild.y + 34 * e; y < ich.y; y += 40 * e) reihe(y, gross * 1.12, -40, w + 80); }, '#0f3f2c1c');
    } else if (art === 'bach') {
      verlauf(0, u, ['#5a4a9a', '#e8697a', '#ffb36a', '#ffe3a0']); const sx = w * .5; glanz(sx, u - 10, m * 1.4, '#fff3b8', 'ee'); g.fillStyle = '#fff6cf'; ell(g, sx, u - m * .16, m * .2, m * .2); g.fill();
      g.fillStyle = '#8a5f9c'; g.beginPath(); g.moveTo(0, u); for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, u - m * .24 + Math.sin(x / (170 * e)) * m * .11 + Math.sin(x / (61 * e)) * m * .03); g.lineTo(w, u); g.fill();
      ebene(() => wald(u + 6, 125 * e, ['tanne', 'baum', 'tanne'], .5), '#6b3a3ea8', 3);
      const v = wild.y - m * .34; g.fillStyle = muster(2, Math.max(.6, .9 * e)); g.fillRect(0, u, w, v - u + 20); verlauf(u, v + 20, ['#ffb37a', '#c98ad0'], 'multiply'); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = '#ffe9a880'; for (let i = 0; i < 24; i++) { const y = u + 4 + z() * (v - u), b = (20 + z() * 80) * e; rund(g, sx - b / 2 + (z() - .5) * (y - u + 30) * 1.6, y, b, 3, 1.5); g.fill(); } g.restore();
      ebene(() => tiefe(v + 8), '#ff8a4a30'); ebene(() => { for (let x = -10; x < w + 60; x += (50 + z() * 30) * e) teil('stein', x, v + 26 * e + z() * 10, (62 + z() * 40) * e, z() > .5); }, '#c9604a40');
      teil('weiss', w * .54, ich.y - m * .5, 56 * e); vorneTon = '#ff8a4a30';
    } else {
      verlauf(0, u + 20, ['#0d1440', '#22357a', '#3f6aa0']); g.fillStyle = '#fff'; for (let i = 0; i < 110; i++) { g.globalAlpha = .35 + z() * .65; ell(g, z() * w, z() * u, .7 + z() * 1.3, .7 + z() * 1.3); g.fill(); } g.globalAlpha = 1; const mx = w * .5; glanz(mx, u * .45, m * .8, '#dfe9ff', 'aa'); g.fillStyle = '#fbf6dc'; ell(g, mx, u * .45, m * .16, m * .16); g.fill();
      ebene(() => wald(u + 16 * e, 175 * e, ['tanne', 'baum', 'tanne'], .4), '#0b2440c4', 3); ebene(() => { tiefe(u + 6); teil('tanne', w * .02, held.y - m * .5, 230 * e); teil('busch', w * .97, wild.y - m * .22, 130 * e); teil('stein', w * .52, wild.y - m * .3, 84 * e); }, '#0a2a4a98');
      glanz(wild.x, wild.y - m * .4, m * 1.1, LICHT[o.elw], '88'); glanz(ich.x, ich.y - m * .4, m * 1.1, LICHT[o.el], '77'); vorneTon = '#0a2a4a80';
    }
    if (art !== 'wald') schatten(wild, m * .6); schatten(ich, m * .62); if (art !== 'wald') schatten(held, m * .34, .45);

    // Mitte: Gras vor dem wilden Monster, aber hinter dem Partner
    auf(mitte);
    ebene(() => {
      if (art === 'wald') { reihe(wild.y + 24 * e, gross, -40, w + 80); for (let y = wild.y + 58 * e; y < ich.y - 8 * e; y += 40 * e) reihe(y, gross * 1.12, -40, w + 80); }
      else if (art === 'wiese') reihe(wild.y + 13 * e, 130 * e, wild.x - m * .62, wild.x + m * .7);
      else for (const [x, b] of [[-.5, 92], [.46, 100], [.28, 74]]) teil('gras', wild.x + m * x, wild.y + 10 * e, b * e, z() > .5);
    }, vorneTon);
    // Vordergrund: Gras vor dem Partner, Glühwürmchen, Lichtstaub
    auf(vorne);
    ebene(() => {
      if (art === 'wald') for (let y = ich.y + 26 * e; y < h + 60; y += 46 * e) reihe(y, gross * 1.3, -60, w + 90);
      else for (const [x, y, b] of [[-.62, .1, 210], [.5, .06, 150]]) teil('gras', ich.x + m * x, ich.y + m * y, b * e, z() > .5);
    }, vorneTon);
    if (art === 'wald' || art === 'nacht') { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (art === 'nacht' ? 46 : 30); i++) { const x = z() * w, y = u * .6 + z() * (hf - u * .6), r = (4 + z() * 7) * Math.max(.7, e); glanz(x, y, r * 2.2, art === 'nacht' ? '#f0ff8a' : '#fff0a0', 'cc'); g.fillStyle = '#ffffe0'; ell(g, x, y, r * .28, r * .28); g.fill(); } }
  };
}
