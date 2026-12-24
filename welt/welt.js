// Ablauf der Welt: laufen, ansprechen, Kamera, Bild für Bild zeichnen.
{
  const $ = s => document.querySelector(s), cv = $('#welt'), g = cv.getContext('2d'), SPEICHER = 'wildspark-welt';
  const ich = { ...START, ...laden(), vx: 0, vy: 0, t: 1, schritt: 0 };
  if (!frei(ich.x, ich.y) || !DIR[ich.dir]) Object.assign(ich, START);
  ich.vx = ich.x; ich.vy = ich.y;
  const HELD = { haar: '#5a3b2c', jacke: '#3f9c98', hose: '#4a5378', schal: '#ef7a5f', rucksack: '#f2c14e' };
  const leute = LEUTE.map(l => ({ ...l, blick: l.dir })), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function laden() { try { const s = JSON.parse(localStorage.getItem(SPEICHER)); if (Number.isInteger(s?.x) && Number.isInteger(s?.y)) return { x: s.x, y: s.y, dir: s.dir }; } catch {} return {}; }
  const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify({ x: ich.x, y: ich.y, dir: ich.dir })); } catch {} };

  // Bilder einmal vormalen
  const S = 128, boden = maleBoden(88), baeume = [0, 1, 2].map(a => maleBaum(S, a)), stein = maleStein(S), zaun = maleZaun(S), schild = maleSchild(S), tor = maleTor(S), gras = [0, 1, 2].map(a => [maleGras(S, false, a), maleGras(S, true, a)]), art = (x, y) => { const s = Math.sin(x * 91.7 + y * 47.3) * 9871.3; return Math.floor((s - Math.floor(s)) * 3); }, haus = HAEUSER.map(h => maleHaus(110, h));
  const bild = Object.fromEntries(STARTER.map(s => { const i = new Image(); i.src = `bilder/${s.id}.webp`; return [s.id, i]; }));
  let B = 0, H = 0, F = 48, dpr = 1;
  function groesse() { dpr = Math.min(devicePixelRatio || 1, 2); B = innerWidth; H = innerHeight; cv.width = B * dpr; cv.height = H * dpr; F = Math.max(Math.min(68, Math.max(40, Math.min(B / 9, H / 9.5))), B / KW, H / KH); }
  addEventListener('resize', groesse); groesse();

  // Eingabe
  const tasten = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
  const gedrueckt = []; let daumen = null, rennt = false;
  const weg = d => { const i = gedrueckt.indexOf(d); if (i >= 0) gedrueckt.splice(i, 1); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const d = tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d) { e.preventDefault(); if (!e.repeat) { weg(d); gedrueckt.push(d); } }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) aktion(); }
    if (e.key === 'Shift') rennt = true;
  });
  addEventListener('keyup', e => { const d = tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) weg(d); if (e.key === 'Shift') rennt = false; });
  const loslassen = () => { gedrueckt.length = 0; daumen = null; rennt = false; zeigeDaumen(); };
  addEventListener('blur', loslassen); document.addEventListener('visibilitychange', () => document.hidden && loslassen());
  const kreuz = $('#kreuz'), zeigeDaumen = () => { kreuz.dataset.dir = daumen || ''; };
  const richte = e => { const r = kreuz.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; daumen = Math.hypot(x, y) < 10 ? daumen : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'); zeigeDaumen(); };
  kreuz.addEventListener('pointerdown', e => { e.preventDefault(); kreuz.setPointerCapture(e.pointerId); richte(e); });
  kreuz.addEventListener('pointermove', e => { if (kreuz.hasPointerCapture(e.pointerId)) richte(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) kreuz.addEventListener(n, () => { daumen = null; zeigeDaumen(); });
  $('#aktion').addEventListener('pointerdown', e => { e.preventDefault(); aktion(); });
  $('#aktion').addEventListener('click', e => { if (e.detail === 0) aktion(); });
  const lauf = $('#rennen'); lauf.addEventListener('click', () => { const an = lauf.getAttribute('aria-pressed') !== 'true'; lauf.setAttribute('aria-pressed', an); });
  addEventListener('contextmenu', e => e.preventDefault());

  // Gespräche
  const box = $('#rede'), rname = $('#name'), rtext = $('#text'); let rede = null;
  function aktion() {
    if (rede) return weiter();
    if (ich.t < 1) return;
    const [a, b] = DIR[ich.dir], o = wasIst(ich.x + a, ich.y + b); if (!o) return;
    const l = leute.find(l => l.id === o.id); if (l) { l.blick = { up: 'down', down: 'up', left: 'right', right: 'left' }[ich.dir]; l.bis = Infinity; }
    rede = { o, l, i: 0, n: 0 }; rname.textContent = o.name || ''; rname.hidden = !o.name; box.hidden = false; zeigeText();
  }
  function zeigeText() { rede.voll = rede.o.text[rede.i]; rede.n = ruhig ? rede.voll.length : 0; rtext.textContent = rede.voll.slice(0, rede.n); $('#ansage').textContent = (rede.o.name ? rede.o.name + ': ' : '') + rede.voll; box.classList.toggle('fertig', ruhig); }
  function weiter() {
    if (rede.n < rede.voll.length) { rede.n = rede.voll.length; rtext.textContent = rede.voll; box.classList.add('fertig'); return; }
    if (++rede.i < rede.o.text.length) return zeigeText();
    if (rede.l) rede.l.bis = zeit + 1500; rede = null; box.hidden = true;
  }
  box.addEventListener('click', () => rede && weiter());

  // Ortsname einblenden
  const ortEl = $('#ort'); let ort = '', ortUhr;
  function ortPruefen() { const o = ortVon(ich.y); if (o === ort) return; ort = o; ortEl.textContent = o; ortEl.classList.add('da'); clearTimeout(ortUhr); ortUhr = setTimeout(() => ortEl.classList.remove('da'), 2400); }

  let zeit = 0; const wackeln = new Map(), blaetter = [];
  function betritt() {
    sichern(); ortPruefen();
    if (KARTE[ich.y][ich.x] === 'w') { wackeln.set(ich.x + ',' + ich.y, zeit); if (!ruhig) for (let i = 0; i < 5; i++) blaetter.push({ x: ich.x + .5, y: ich.y + .5, a: (Math.random() - .5) * 2.4, b: -1.4 - Math.random(), t: 0, r: Math.random() * 6 }); }
  }
  let gedreht = 0;
  function bewege(dt) {
    let rest = dt;
    while (rest > 0) {
      if (ich.t < 1) {
        const v = rennt || lauf.getAttribute('aria-pressed') === 'true' ? 7.6 : 4.6, n = Math.min(rest, (1 - ich.t) / v);
        ich.t = Math.min(1, ich.t + n * v + 1e-9); rest -= n; const [a, b] = DIR[ich.dir];
        ich.vx = ich.x - a * (1 - ich.t); ich.vy = ich.y - b * (1 - ich.t);
        if (ich.t < 1) return; ich.schritt++; betritt();
      }
      const d = rede ? null : daumen || gedrueckt.at(-1); if (!d) return;
      if (d !== ich.dir) { ich.dir = d; gedreht = zeit; }
      const [a, b] = DIR[d]; if (!frei(ich.x + a, ich.y + b)) return;
      if (ich.steht && zeit - gedreht < 90) return; // kurzer Tipp dreht nur um
      ich.x += a; ich.y += b; ich.t = 0;
    }
  }
  function zeichne() {
    const px = ich.vx + .5, py = ich.vy + .5, bw = B / F, bh = H / F;
    const kx = Math.max(0, Math.min(KW - bw, px - bw / 2)), ky = Math.max(0, Math.min(KH - bh, py - bh / 2 + .2));
    const q = F * dpr, ox = Math.round(kx * q) / q, oy = Math.round(ky * q) / q;
    g.setTransform(q, 0, 0, q, -ox * q, -oy * q);
    const sw = Math.min(bw, KW - ox), sh = Math.min(bh, KH - oy), bs = 88; g.drawImage(boden.c, ox * bs, oy * bs, sw * bs, sh * bs, ox, oy, sw, sh);
    const x0 = Math.max(0, Math.floor(ox) - 1), x1 = Math.min(KW - 1, Math.ceil(ox + bw) + 1), y0 = Math.max(0, Math.floor(oy) - 1), y1 = Math.min(KH - 1, Math.ceil(oy + bh) + 2), dinge = [];
    g.lineCap = 'round';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = KARTE[y][x], m = (b, dx, dy, u = y + 1) => dinge.push([u, () => g.drawImage(b.c, x + dx, y + dy, b.w, b.h)]);
      if (c === '~') { const w = ruhig ? 1 : zeit / 1400 + x * 1.7 + y * 2.3, s = Math.sin(w); if ((x * 7 + y * 3) % 3 === 0) { g.strokeStyle = `rgba(240,253,252,${.35 + .35 * s})`; g.lineWidth = .045; g.beginPath(); g.moveTo(x + .2 + s * .1, y + .5); g.quadraticCurveTo(x + .4 + s * .1, y + .4, x + .6 + s * .1, y + .5); g.stroke(); } }
      else if (c === 'T') m(baeume[art(x, y)], -.5, -1.5, y + .95);
      else if (c === 'S') m(stein, -.05, 0, y + .9);
      else if (c === 'Z') m(zaun, 0, 0, y + .9);
      else if (c === 'w') {
        const seit = zeit - (wackeln.get(x + ',' + y) ?? -1e9), k = ruhig ? 0 : Math.sin(zeit / 900 + x * .8 + y * .5) * .035 + (seit < 600 ? Math.sin(seit / 45) * .16 * (1 - seit / 600) : 0);
        gras[art(x, y)].forEach((b, i) => dinge.push([y + (i ? 1 : .45), () => { g.save(); g.transform(1, 0, -k, 1, k * (y + (i ? 1.05 : .55)), 0); g.drawImage(b.c, x - .1, y + (i ? .08 : -.42), b.w, b.h); g.restore(); }]));
      }
    }
    HAEUSER.forEach((h, i) => dinge.push([h.y + h.h, () => g.drawImage(haus[i].c, h.x - .3, h.y - .7, haus[i].w, haus[i].h)]));
    dinge.push([1.9, () => g.drawImage(tor.c, 19.8, -.4, tor.w, tor.h)]);
    for (const s of SCHILDER) dinge.push([s.y + .95, () => g.drawImage(schild.c, s.x, s.y, 1, 1)]);
    for (const [i, s] of STARTER.entries()) dinge.push([s.y + .9, () => { const b = bild[s.id]; ell(g, s.x + .5, s.y + .86, .5, .14); g.fillStyle = '#26352c48'; g.fill(); if (!b.complete || !b.naturalWidth) return; const w = 1.55, h = w * b.naturalHeight / b.naturalWidth, a = ruhig ? 0 : Math.sin(zeit / 420 + i * 2) * .025; g.drawImage(b, s.x + .5 - w / 2, s.y + .92 - h * (1 + a), w, h * (1 + a)); }]);
    for (const l of leute) { if (zeit > (l.bis ?? 0)) { l.blick = l.dir; if (Math.random() < .5) l.blick = ['left', 'right', 'down', l.dir][(Math.random() * 4) | 0]; l.bis = zeit + 1800 + Math.random() * 3000; } dinge.push([l.y + .85, () => { if (l.id === 'bruno' && l.blick === 'up') { g.beginPath(); g.moveTo(l.x + .7, l.y + .3); g.lineTo(l.x + 1.05, l.y - .75); g.strokeStyle = '#6b4a30'; g.lineWidth = .05; g.stroke(); g.beginPath(); g.moveTo(l.x + 1.05, l.y - .75); g.lineTo(l.x + 1.05, l.y - .35); g.strokeStyle = '#ffffffb0'; g.lineWidth = .015; g.stroke(); ell(g, l.x + 1.05, l.y - .33, .05, .05); malt(g, '#e8705a', INK, .015); } figur(g, l.x + .5, l.y + .85, l, l.blick, 0); }]); }
    const phase = ich.t < 1 ? Math.sin(ich.t * Math.PI) * (ich.schritt % 2 ? 1 : -1) : 0;
    dinge.push([ich.vy + .86, () => figur(g, ich.vx + .5, ich.vy + .85, HELD, ich.dir, phase)]);
    dinge.sort((a, b) => a[0] - b[0]); for (const d of dinge) d[1]();
    for (const b of blaetter) { g.save(); g.translate(b.x + b.a * b.t, b.y + b.b * b.t + 3 * b.t * b.t); g.rotate(b.r + b.t * 7); ell(g, 0, 0, .09, .04); g.globalAlpha = Math.max(0, 1 - b.t / .7); malt(g, '#7dbb62', '#2d5340', .015); g.restore(); }
    // Hinweis über ansprechbaren Dingen
    if (!rede && ich.t >= 1) { const [a, b] = DIR[ich.dir], o = wasIst(ich.x + a, ich.y + b); $('#aktion').classList.toggle('an', !!o); if (o && KARTE[ich.y + b]?.[ich.x + a] !== '~') { const x = ich.x + a + .5, h = STARTER.includes(o) ? 1.1 : LEUTE.includes(o) ? .75 : .35, y = ich.y + b - h + (ruhig ? 0 : Math.sin(zeit / 250) * .05); rund(g, x - .24, y - .34, .48, .36, .12); malt(g, '#fffaf0', INK, .03); for (const k of [-.11, 0, .11]) { ell(g, x + k, y - .16, .032, .032); malt(g, INK, null); } } } else $('#aktion').classList.toggle('an', !!rede);
  }
  let vor = 0;
  function bildlauf(t) {
    const dt = Math.min(.1, (t - vor) / 1000 || 0); vor = t; zeit = t;
    ich.steht = ich.t >= 1 && !(daumen || gedrueckt.length) || (ich.steht && ich.t >= 1); if (ich.t < 1) ich.steht = false;
    bewege(dt);
    if (rede && rede.n < rede.voll.length) { rede.n = Math.min(rede.voll.length, rede.n + dt * 45); rtext.textContent = rede.voll.slice(0, rede.n | 0); if (rede.n >= rede.voll.length) { rtext.textContent = rede.voll; box.classList.add('fertig'); } }
    for (const b of blaetter) b.t += dt; while (blaetter[0]?.t > .7) blaetter.shift();
    zeichne(); requestAnimationFrame(bildlauf);
  }
  $('#laden').remove(); ortPruefen(); requestAnimationFrame(bildlauf);
}
