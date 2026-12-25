// Kampfplätze passend zum Ort: 'dorf', 'wiese', 'wald', 'bach', 'tor' oder 'arena', dazu Tag, Abend oder Nacht. Alles aus den gemalten Teilen des Gebiets (STIL), im Schnee also verschneit.
const ortFuer = (x, y) => {
  if (y < 9 || (y >= NORD && y < NORD + 8)) return 'tor'; // im Schnee steht dort die Kristallhöhle
  if ([-3, -2, -1, 1, 2, 3].some(i => KARTE[y + i]?.[x] === '~')) return 'bach';
  if (y >= NORD ? y >= NORD + 23 && y < NORD + 32 : y >= 17) return 'dorf';
  let b = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (KARTE[y + j]?.[x + i] === 'T') b++;
  return b >= 3 ? 'wald' : 'wiese';
};
const zeitFuer = z => { const r = z(); return r < .6 ? 'tag' : r < .8 ? 'abend' : 'nacht'; };
{
  const TON = { tag: null, abend: '#ffb98a', nacht: '#4a63ad' }, HIMMEL = { tag: ['#58b8f0', '#a9dff7', '#eafaf2'], abend: ['#5a4a9a', '#e8697a', '#ffb36a', '#ffe3a0'], nacht: ['#0d1440', '#22357a', '#3f6aa0'] };
  const LICHT = { feuer: '#ffb347', wasser: '#7fd4ff', pflanze: '#c8ff9a', erde: '#e8c08a', stein: '#d8dce0', insekt: '#e4f07a', blitz: '#fff07a', wind: '#d0fff8' };
  // o: w, h Bildgröße; hf Höhe über der Knopfkarte; m, mi Größe von Gegner und eigenem Monster; wild, ich: Fußpunkte; el, elw: Typen; saat: gleiches Bild beim Drehen des Handys
  globalThis.maleSzene = (art, zeit, hinten, vorne, o) => {
    const { w, h, hf, m, mi, wild, ich } = o, d = Math.min(devicePixelRatio || 1, 2), z = rnd(o.saat), e = Math.max(m / 270, .5);
    const st = STIL[o.gebiet], TEILE = st.teile, teileBild = st.bild, bodenBild = st.boden, schnee = o.gebiet === 'schnee', f = (gruen, weiss) => schnee ? weiss : gruen;
    let g; const auf = c => { c.width = w * d; c.height = h * d; g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = 'high'; };
    auf(hinten);
    const teil = (n, x, y, b, sp) => { const [i, j, p, q] = TEILE[n], k = b * q / p; g.save(); g.translate(x, y); if (sp) g.scale(-1, 1); g.drawImage(teileBild, i, j, p, q, -b / 2, -k, b, k); g.restore(); };
    // Eigene Ebene mit Farbton und Unschärfe (ohne ctx.filter, das kann Safari nicht)
    const ebene = (fn, ton, unscharf = 1) => { const c = document.createElement('canvas'), alt = g, s = d / unscharf; c.width = w * s; c.height = h * s; g = c.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); g.imageSmoothingQuality = 'high'; fn(); if (ton) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = ton; g.fillRect(0, 0, w, h); } g = alt; g.drawImage(c, 0, 0, w, h); };
    const verlauf = (y0, y1, f, op) => { const v = g.createLinearGradient(0, y0, 0, y1); f.forEach((c, i) => v.addColorStop(i / (f.length - 1), c)); g.save(); if (op) g.globalCompositeOperation = op; g.fillStyle = v; g.fillRect(0, y0, w, y1 - y0); g.restore(); };
    const glanz = (x, y, r, f, a = 'cc') => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, f + a); v.addColorStop(1, f + '00'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const muster = (i, s) => { const b = bodenBild.width / 3, c = document.createElement('canvas'); c.width = b; c.height = bodenBild.height; c.getContext('2d').drawImage(bodenBild, -i * b, 0); const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(s)); return p; };
    const tiefe = y0 => { const b = bodenBild.width / 3, H = bodenBild.height; let v = 0; for (let y = y0; y < h; y += 1) { const k = (.35 + (y - y0) / (h - y0) * 1.1) * Math.max(.6, e); v += 1 / k; const br = b * k; for (let x = w / 2 - Math.ceil(w / 2 / br) * br; x < w; x += br - 1) g.drawImage(bodenBild, 0, Math.floor(v % (H - 1)), b, 1, x, y, br, 1.6); } };
    const schatten = (p, b, a = .5) => { const v = g.createRadialGradient(0, 0, 0, 0, 0, 1); const c = f('18,50,30', '40,70,120'); v.addColorStop(0, `rgba(${c},${a})`); v.addColorStop(.6, `rgba(${c},${a * .65})`); v.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(p.x, p.y - 4 * e); g.scale(b, b * .22); g.fillStyle = v; g.fillRect(-1, -1, 2, 2); g.restore(); };
    const wald = (y, b, arten, dicht = .6) => { for (let i = 0, x = -b * .2; x < w + b * .5; i++, x += b * dicht) teil(arten[Math.floor(z() * arten.length)], x, y + (i % 2) * b * .1 + z() * b * .05, b * (.9 + z() * .25), z() > .5); };
    const u = wild.y - m * .72, dunkel = zeit === 'nacht';
    // Färbt alles bisher Gemalte in die Tageszeit; auf leeren Stellen bleibt es durchsichtig
    const toene = () => { const t = schnee && zeit !== 'tag' ? { abend: '#f3c3dc', nacht: '#7189cf' }[zeit] : TON[zeit]; if (!t) return; const c = document.createElement('canvas'), q = g.canvas; c.width = q.width; c.height = q.height; const k = c.getContext('2d'); k.drawImage(q, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = t; k.fillRect(0, 0, c.width, c.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(c, 0, 0); g.restore(); };
    const himmel = () => {
      const sx = w * .5; verlauf(0, u + 10, HIMMEL[zeit]);
      if (zeit === 'tag') { for (const [x, y, r] of [[.2, .42, 1], [.55, .22, .8], [.86, .5, 1.1]]) { g.fillStyle = '#ffffffd0'; g.beginPath(); for (const [a, b, c] of [[-34, 5, 22], [0, -7, 31], [34, 4, 24], [12, 9, 22], [-14, 9, 22]]) { const X = w * x + a * r * e * 1.3, Y = u * y + b * r * e * 1.3, R = c * r * e * 1.2; g.moveTo(X + R, Y); g.arc(X, Y, R, 0, 7); } g.fill(); } }
      if (zeit === 'abend') { glanz(sx, u - 10, m * 1.4, '#fff3b8', 'ee'); g.fillStyle = '#fff6cf'; ell(g, sx, u - m * .2, m * .19, m * .19); g.fill(); }
      if (dunkel) { g.fillStyle = '#fff'; for (let i = 0; i < 110; i++) { g.globalAlpha = .35 + z() * .65; ell(g, z() * w, z() * u, .7 + z() * 1.3, .7 + z() * 1.3); g.fill(); } g.globalAlpha = 1; glanz(sx, u * .5, m * .8, '#dfe9ff', 'aa'); g.fillStyle = '#fbf6dc'; ell(g, sx, u * .5, m * .15, m * .15); g.fill(); }
    };
    const huegel = () => { g.fillStyle = f('#8fc9b0', '#c3d8f0'); g.beginPath(); g.moveTo(0, u + 4); for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, u - m * .26 + Math.sin(x / (170 * e) + 1) * m * .1 + Math.sin(x / (61 * e)) * m * .025); g.lineTo(w, u + 4); g.fill(); };
    // Sandweg, der nach hinten schmaler wird
    const pfad = (ziel, breit) => { const p = new Path2D(), b = breit * e, v = u + 8 * e; p.moveTo(ziel - b * .16, v); p.bezierCurveTo(ziel - b * .3, u + (h - u) * .3, w * .42 - b, u + (h - u) * .45, w * .4 - b * 1.4, h + 9); p.lineTo(w * .4 + b * 1.5, h + 9); p.bezierCurveTo(w * .5 + b, u + (h - u) * .45, ziel + b * .5, u + (h - u) * .3, ziel + b * .16, v); p.closePath(); g.save(); g.lineJoin = 'round'; g.strokeStyle = st.saum; g.lineWidth = 7 * e; g.stroke(p); g.fillStyle = muster(1, Math.max(.6, .85 * e)); g.fill(p); g.restore(); };
    const zaun = (y, x0, x1, b) => { for (let x = x0; x < x1; x += b * .93) teil('zaun', x + b / 2, y, b); };

    // Himmel und Landschaft getrennt, damit die Tageszeit nur die Landschaft färbt
    const flach = art === 'wiese' || art === 'wald'; if (!flach) himmel();
    const himmelBild = document.createElement('canvas'); himmelBild.width = hinten.width; himmelBild.height = hinten.height; himmelBild.getContext('2d').drawImage(hinten, 0, 0); g.clearRect(0, 0, w, h);
    if (art === 'wiese') {
      g.fillStyle = muster(0, Math.max(.75, 1.05 * e)); g.fillRect(0, 0, w, h);
      wald(u - 34 * e, 220 * e, ['baum', 'apfel', 'tanne', 'baum'], .48); wald(u + 14 * e, 220 * e, ['baum', 'apfel', 'tanne'], .5); verlauf(u - 20 * e, u + 70 * e, f(['#1d4f2640', '#1d4f2600'], ['#34588a40', '#34588a00']));
      teil('stein', w * .08, wild.y - m * .1, 90 * e); teil('busch', w * .24, wild.y - m * .28, 130 * e); teil('weiss', w * .5, wild.y - m * .2, 64 * e); teil('gelb', w * .13, ich.y - m * .5, 70 * e); teil('weiss', w * .66, ich.y - m * .1, 60 * e);
    } else if (art === 'wald') {
      verlauf(0, h, f(['#0f4a3a', '#2f8a45', '#1f6a35'], ['#5f86b8', '#a9c8e8', '#8fb0d8'])); ebene(() => wald(u + 40 * e, 330 * e, ['tanne', 'baum'], .42), f('#0c3b3066', '#5f86b880'), 5); ebene(() => wald(u + 88 * e, 290 * e, ['baum', 'apfel', 'tanne'], .7), f('#0f4a3a26', '#5f86b830'), 2);
      if (!dunkel) ebene(() => { for (let i = 0; i < 4; i++) { const x = w * (.12 + i * .25 + z() * .06), b = (70 + z() * 90) * e, v = g.createLinearGradient(0, 0, 0, wild.y); v.addColorStop(0, '#fff3a870'); v.addColorStop(1, '#fff3a800'); g.fillStyle = v; g.beginPath(); g.moveTo(x + 120 * e, 0); g.lineTo(x + 120 * e + b, 0); g.lineTo(x + b - 90 * e, wild.y); g.lineTo(x - 130 * e, wild.y); g.fill(); } }, null, 7);
      const v = u + 64 * e; ebene(() => tiefe(v), f('#0f3f2c2e', '#5f86b81c')); verlauf(v, v + 90 * e, f(['#0c2f22a0', '#0c2f2200'], ['#34588a80', '#34588a00']));
      for (let x = -20; x < w + 60; x += (44 + z() * 26) * e) teil(z() > .8 ? 'busch' : 'gras', x, v + (14 + z() * 12) * e, (92 + z() * 34) * e, z() > .5); // Rand der Lichtung
      teil('stein', w * .1, wild.y + m * .02, 88 * e); teil('weiss', w * .55, ich.y - m * .42, 58 * e); teil('gelb', w * .93, wild.y + m * .3, 58 * e);
    } else if (art === 'arena') {
      const top = u - m * .62, hoehe = (u - top) / 4; g.fillStyle = '#b9b3a8'; g.fillRect(0, top - 6, w, u - top + 10);
      for (let i = 0; i < 4; i++) { const y = top + i * hoehe, k = hoehe / 46; g.fillStyle = ['#8f897f', '#9d978c', '#aaa499', '#b8b2a6'][i]; g.fillRect(0, y, w, hoehe + 1); g.fillStyle = '#33282c55'; g.fillRect(0, y, w, 3); for (let x = -10; x < w + 20; x += 42 * k) { const X = x + (i % 2) * 20 * k + z() * 8 * k, Y = y + 38 * k; g.fillStyle = ['#ef7a5f', '#7cc7e0', '#f2c14e', '#acd67c', '#cbbbe6', '#ffffff'][Math.floor(z() * 6)]; ell(g, X, Y + 6 * k, 15 * k, 17 * k); g.fill(); g.fillStyle = ['#f6cfa9', '#c98d62', '#8a5a3c', '#fbd9bd'][Math.floor(z() * 4)]; ell(g, X, Y - 14 * k, 11 * k, 11 * k); g.fill(); g.fillStyle = ['#3a2a24', '#d8692e', '#33283f', '#caa24a'][Math.floor(z() * 4)]; g.beginPath(); g.arc(X, Y - 17 * k, 11 * k, 3.1, 6.3); g.fill(); } }
      g.lineWidth = 4 * e; g.strokeStyle = '#33282c'; const n = Math.max(3, Math.round(w / (240 * e))); for (let i = 0; i < n; i++) { const x = w * (i + .5) / n, y = top - m * .2; g.fillStyle = '#6b4a30'; g.fillRect(x - 4 * e, y, 8 * e, u - y); g.fillStyle = ['#ef7a5f', '#3454c4', '#f2c14e'][i % 3]; g.beginPath(); g.moveTo(x + 4 * e, y + 6 * e); g.lineTo(x + 86 * e, y + 26 * e); g.lineTo(x + 4 * e, y + 58 * e); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = '#d6cfc0'; g.fillRect(-9, u, w + 18, 44 * e); g.strokeRect(-9, u, w + 18, 44 * e); g.lineWidth = 2 * e; for (let x = 0; x < w; x += 84 * e) g.strokeRect(x, u, 84 * e, 44 * e);
      const v = u + 44 * e; g.fillStyle = muster(1, Math.max(.6, .95 * e)); g.fillRect(0, v, w, h - v); verlauf(v, v + 70 * e, ['#8a5a2a70', '#8a5a2a00']); g.save(); g.strokeStyle = '#fffaf0'; g.lineWidth = 9 * e; const mx = w * .5, my = (v + hf) / 2 + 10 * e, rx = Math.min(w * .47, m * 2.3), ry = (hf - v) * .4; ell(g, mx, my, rx, ry); g.stroke(); g.beginPath(); g.moveTo(mx - rx, my); g.lineTo(mx + rx, my); g.stroke(); g.fillStyle = '#fffaf0'; ell(g, mx, my, rx * .16, ry * .2); g.fill(); g.restore();
    } else if (art === 'bach') {
      huegel(); ebene(() => wald(u + 6, 135 * e, ['tanne', 'baum', 'tanne', 'apfel'], .5), f('#2f7a5a40', '#8fb0d840'), 2);
      const v = wild.y - m * .3; g.fillStyle = muster(2, Math.max(.6, .9 * e)); g.fillRect(0, u, w, v - u + 20); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = zeit === 'tag' ? '#ffffff70' : '#ffe9a880'; for (let i = 0; i < 24; i++) { const y = u + 4 + z() * (v - u), b = (20 + z() * 80) * e; rund(g, w * .5 - b / 2 + (z() - .5) * (y - u + 30) * 1.6, y, b, 3, 1.5); g.fill(); } g.restore();
      if (!schnee) for (const x of [.12, .4, .93]) teil('rose', w * x, u + (v - u) * (.5 + z() * .3), 76 * e, z() > .5);
      ebene(() => tiefe(v + 8)); for (let x = -10; x < w + 60; x += (50 + z() * 30) * e) teil('stein', x, v + 26 * e + z() * 10, (62 + z() * 40) * e, z() > .5);
      teil('weiss', w * .54, ich.y - m * .5, 56 * e); teil('gelb', w * .1, wild.y + m * .1, 62 * e);
    } else if (art === 'dorf') {
      huegel(); ebene(() => wald(u + 2, 105 * e, ['tanne', 'baum', 'baum'], .5), f('#a9dcc84d', '#d5e6fa66'), 2); ebene(() => tiefe(u - 2)); pfad(w * .47, 74);
      const breit = Math.max(1, Math.round(w / (560 * e))), H = ['zuhause', 'heilhaus', f('labor', 'zuhause')]; for (let i = 0; i < breit * 3; i++) { const x = w * (i + .5) / (breit * 3) + (z() - .5) * 20 * e; if (Math.abs(x - w * .47) < 70 * e) continue; teil('baum', x + 92 * e, u + 12 * e, 86 * e); teil(H[(i + 3 * breit - (breit * 3 >> 1)) % 3], x, u + 22 * e, 156 * e); }
      zaun(u + 40 * e, -10, w * .47 - 34 * e, 74 * e); zaun(u + 40 * e, w * .47 + 28 * e, w + 20, 74 * e);
      teil('schild', w * .47 + 66 * e, u + 74 * e, 44 * e); teil('busch', w * .05, wild.y - m * .1, 130 * e); teil('gelb', w * .6, ich.y - m * .42, 60 * e); teil('weiss', w * .16, wild.y + m * .06, 54 * e);
    } else {
      huegel(); ebene(() => tiefe(u - 2)); pfad(w * .46, 92);
      wald(u + 14 * e, 180 * e, ['tanne', 'baum', 'apfel', 'tanne'], .45); teil(f('tor', 'hoehle'), w * .46, u + 34 * e, f(330, 300) * e);
      for (const x of [-1, 1]) teil('stein', w * .46 + x * 205 * e, u + 46 * e, 84 * e, x > 0); teil('busch', w * .97, wild.y - m * .1, 130 * e); teil('stein', w * .06, wild.y, 100 * e); teil('weiss', w * .62, ich.y - m * .4, 58 * e);
    }
    schatten(wild, (wild.br || m) * .55); schatten(ich, (ich.br || mi) * .55);
    toene(); g.save(); g.globalCompositeOperation = 'destination-over'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(himmelBild, 0, 0); g.restore();
    if (dunkel) { glanz(wild.x, wild.y - m * .4, m * 1.1, LICHT[o.elw], '77'); glanz(ich.x, ich.y - mi * .4, mi * .8, LICHT[o.el], '66'); }

    // Vordergrund: Glühwürmchen und Lichtstaub, im Schnee Flocken
    auf(vorne);
    if (art === 'wald' || dunkel) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (dunkel ? 46 : 30); i++) { const x = z() * w, y = u * .6 + z() * (hf - u * .6), r = (4 + z() * 7) * Math.max(.7, e); glanz(x, y, r * 2.2, schnee ? '#cfe4ff' : dunkel ? '#f0ff8a' : '#fff0a0', schnee ? '55' : 'cc'); g.fillStyle = schnee ? '#ffffff' : '#ffffe0'; ell(g, x, y, r * .28, r * .28); g.fill(); } }
  };
}
