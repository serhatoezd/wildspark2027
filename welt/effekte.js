// Kampfeffekte auf der Leinwand #kfx: Teilchen und kurze Szenen. attackeFx(...) endet im Moment des Treffers.
{
  const fx = document.querySelector('#kfx'), arena = document.querySelector('#arena'), INKF = '#33282c', TAU = Math.PI * 2;
  const F = { wasser: ['#4fc3f7', '#e1f7ff', '#1e88d2'], feuer: ['#ff8a1e', '#ffd84a', '#e8432a'], pflanze: ['#5bb53a', '#a6df5a', '#2f8a35'], normal: ['#ffffff', '#ffe28a', '#f2c14e'], heilen: ['#8df0a0', '#ffffff', '#ffe28a'], kraft: ['#ff7a3a', '#ffd84a', '#ff4a3a'], schutz: ['#8fe3ff', '#ffffff', '#4fb4ff'] };
  const teile = [], szenen = []; let laeuft = false, vorher = 0;
  const r = (a, b) => a + Math.random() * (b - a), wahl = a => a[(Math.random() * a.length) | 0], glatt = t => t * t * (3 - 2 * t), raus = t => 1 - (1 - t) ** 3;
  const mitte = e => ({ x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight * .56, m: e.offsetWidth });
  const formen = {
    kreis: (g, s) => { g.beginPath(); g.arc(0, 0, s, 0, TAU); },
    blatt: (g, s) => { g.beginPath(); g.moveTo(-s * 1.4, 0); g.quadraticCurveTo(0, -s, s * 1.4, 0); g.quadraticCurveTo(0, s, -s * 1.4, 0); },
    stern: (g, s) => { g.beginPath(); for (let i = 0; i < 10; i++) { const l = i % 2 ? s * .48 : s * 1.2; g.lineTo(Math.cos(i * .628) * l, Math.sin(i * .628) * l); } g.closePath(); },
    stein: (g, s) => { g.beginPath(); for (let i = 0; i < 7; i++) { const l = s * (.8 + (i * 37 % 5) * .09); g.lineTo(Math.cos(i * .9) * l, Math.sin(i * .9) * l); } g.closePath(); },
    kreuz: (g, s) => { const a = s * .38; g.beginPath(); g.moveTo(-a, -s); g.lineTo(a, -s); g.lineTo(a, -a); g.lineTo(s, -a); g.lineTo(s, a); g.lineTo(a, a); g.lineTo(a, s); g.lineTo(-a, s); g.lineTo(-a, a); g.lineTo(-s, a); g.lineTo(-s, -a); g.lineTo(-a, -a); g.closePath(); },
    pfeil: (g, s) => { g.beginPath(); g.moveTo(0, -s); g.lineTo(s, 0); g.lineTo(s * .42, 0); g.lineTo(s * .42, s); g.lineTo(-s * .42, s); g.lineTo(-s * .42, 0); g.lineTo(-s, 0); g.closePath(); },
    eichel: (g, s) => { g.beginPath(); g.ellipse(0, s * .25, s * .72, s, 0, 0, TAU); g.moveTo(s * .9, -s * .3); g.ellipse(0, -s * .3, s * .9, s * .45, 0, 0, TAU); },
    flamme: (g, s) => { g.beginPath(); g.moveTo(0, -s * 1.9); g.bezierCurveTo(s * .3, -s * 1.1, s * 1.05, -s * .5, s * .95, s * .2); g.bezierCurveTo(s * .85, s * 1.1, -s * .85, s * 1.1, -s * .95, s * .2); g.bezierCurveTo(-s * 1.05, -s * .5, -s * .2, -s * .9, 0, -s * 1.9); },
    bluete: (g, s) => { g.beginPath(); for (let i = 0; i < 5; i++) { const x = Math.cos(i * 1.257) * s * .62, y = Math.sin(i * 1.257) * s * .62; g.moveTo(x + s * .48, y); g.arc(x, y, s * .48, 0, TAU); } },
  };
  // Teilchen: Ort, Tempo, g Schwerkraft, s Größe, s2 Größe am Ende, zeit Lebensdauer in ms, glueh leuchtet ohne Rand
  const neu = t => { teile.push({ vx: 0, vy: 0, g: 0, dreh: 0, vd: 0, alter: 0, zeit: 500, form: 'kreis', rand: true, bremse: 0, ...t }); los(); };
  const szene = (dauer, male) => new Promise(fertig => { szenen.push({ dauer, male, t: 0, fertig }); los(); });
  function los() { if (!laeuft) { laeuft = true; vorher = performance.now(); requestAnimationFrame(bild); } }
  function bild(jetzt) {
    const dt = Math.max(0, Math.min(50, jetzt - vorher)), g = fx.getContext('2d'), d = fx.width / (arena.clientWidth || 1); vorher = jetzt; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, arena.clientWidth, arena.clientHeight); g.lineJoin = g.lineCap = 'round';
    for (const s of [...szenen]) { s.t += dt; const p = Math.min(1, s.t / s.dauer); g.save(); s.male(g, p, dt); g.restore(); if (p >= 1) { szenen.splice(szenen.indexOf(s), 1); s.fertig(); } }
    for (let i = teile.length; i--;) {
      const t = teile[i]; t.alter += dt; const p = t.alter / t.zeit; if (p >= 1) { teile.splice(i, 1); continue; } if (p < 0) continue;
      const k = dt / 1000; t.vy += t.g * k; t.vx *= 1 - t.bremse * k; t.vy *= 1 - t.bremse * k; t.x += t.vx * k; t.y += t.vy * k; t.dreh += t.vd * k; const s = Math.max(.1, t.s + ((t.s2 ?? t.s) - t.s) * p);
      g.save(); g.translate(t.x, t.y); g.rotate(t.dreh); g.globalAlpha = (t.alpha ?? 1) * (p > .65 && !t.fest ? (1 - p) / .35 : 1);
      if (t.glueh) { g.globalCompositeOperation = 'lighter'; const v = g.createRadialGradient(0, 0, 0, 0, 0, s); v.addColorStop(0, t.farbe); v.addColorStop(1, t.farbe + '00'); g.fillStyle = v; g.fillRect(-s, -s, s * 2, s * 2); }
      else { formen[t.form](g, s); g.fillStyle = t.farbe; g.fill(); if (t.rand) { g.lineWidth = Math.max(1.2, s * .16); g.strokeStyle = INKF; g.stroke(); } }
      g.restore();
    }
    if (teile.length || szenen.length) requestAnimationFrame(bild); else laeuft = false;
  }
  const flamme = (x, y, s, o = {}) => neu({ x, y, s, s2: s * .15, farbe: wahl(['#ff8a1e', '#ffb52e', '#e8432a', '#ffd84a']), glueh: Math.random() < .4, form: 'flamme', dreh: r(-.35, .35), rand: false, zeit: r(260, 520), vx: r(-40, 40), vy: r(-150, -40), ...o });
  const rauch = (x, y, s) => neu({ x, y, s: s * .5, s2: s * 1.5, farbe: '#7a7072', alpha: .5, rand: false, zeit: r(500, 900), vx: r(-40, 40), vy: r(-90, -30) });
  const ring = (o, farbe, von, bis, dauer = 380, dicke = 10) => szene(dauer, (g, p) => { g.globalAlpha = 1 - p; g.strokeStyle = farbe; g.lineWidth = dicke * (1 - p) + 1; g.beginPath(); g.ellipse(o.x, o.y, von + (bis - von) * raus(p), (von + (bis - von) * raus(p)) * .92, 0, 0, TAU); g.stroke(); });
  const dunkel = dauer => szene(dauer, (g, p) => { g.fillStyle = `rgba(16,18,46,${.42 * Math.min(1, p * 5, (1 - p) * 4)})`; g.fillRect(0, 0, arena.clientWidth, arena.clientHeight); });
  const strahl = (z, farbe, n = 9) => { const w = Array.from({ length: n }, (_, i) => i / n * TAU + r(-.2, .2)); szene(260, (g, p) => { g.strokeStyle = farbe; for (const a of w) { const i = z.m * (.12 + .34 * raus(p)), j = i + z.m * .2 * (1 - p); g.lineWidth = z.m * .035 * (1 - p) + 1; g.beginPath(); g.moveTo(z.x + Math.cos(a) * i, z.y + Math.sin(a) * i); g.lineTo(z.x + Math.cos(a) * j, z.y + Math.sin(a) * j); g.stroke(); } }); };
  // Einschlag je nach Element
  function einschlag(z, el, stark = 1) {
    const m = z.m, f = F[el]; ring(z, f[1], m * .08, m * (.42 + .16 * stark), 360, m * .06); strahl(z, '#ffffff', 8 + stark * 3); neu({ x: z.x, y: z.y, s: m * .5, s2: m * .1, farbe: f[1], glueh: true, zeit: 240 });
    for (let i = 0; i < 12 + stark * 9; i++) { const a = r(0, TAU), v = r(.6, 1.9) * m * (1 + stark * .2);
      if (el === 'feuer') flamme(z.x + Math.cos(a) * m * .1, z.y + Math.sin(a) * m * .1, r(.05, .13) * m, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - m * .4, bremse: 3 });
      else neu({ x: z.x, y: z.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (el === 'wasser' ? m * .6 : 0), g: el === 'wasser' ? m * 4.5 : m * .6, bremse: el === 'wasser' ? .6 : 2.6, s: r(.02, .05) * m, s2: r(.01, .02) * m, farbe: wahl(f), form: el === 'pflanze' ? 'blatt' : el === 'normal' ? 'stern' : 'kreis', dreh: a, vd: r(-12, 12), zeit: r(320, 620) }); }
    if (el === 'feuer') for (let i = 0; i < 3 + stark * 2; i++) rauch(z.x + r(-.2, .2) * m, z.y - m * .1, m * .16);
  }

  const klein = {
    async wasser(a, b) {
      const n = Array.from({ length: 5 }, () => r(-6, 6)); const p = szene(640, (g, p) => {
        const kopf = glatt(Math.min(1, p * 1.9)), ende = glatt(Math.max(0, (p - .55) / .45)), hx = (a.x + b.x) / 2, hy = Math.min(a.y, b.y) - Math.abs(b.x - a.x) * .1, bei = t => { const u = 1 - t; return [u * u * a.x + 2 * u * t * hx + t * t * b.x, u * u * a.y + 2 * u * t * hy + t * t * b.y]; };
        for (const [br, f] of [[.17, '#1666b0'], [.135, '#38aef0'], [.06, '#e9fbff']]) { g.strokeStyle = f; g.lineWidth = b.m * br * (1 + Math.sin(p * 60) * .12); g.beginPath(); for (let i = 0; i <= 18; i++) { const t = ende + (kopf - ende) * i / 18, [x, y] = bei(t), k = Math.sin(i * .9 - p * 34) * b.m * .018 + n[i % 5] * .2; i ? g.lineTo(x, y + k) : g.moveTo(x, y + k); } g.stroke(); }
        const [x, y] = bei(kopf); if (Math.random() < .8) neu({ x, y, vx: r(-130, 130), vy: r(-190, 30), g: 700, s: r(3, 8) * b.m / 200, s2: 1, farbe: wahl(F.wasser), zeit: r(250, 450) });
      }); await warte(340); return p;
    },
    async feuer(a, b) {
      await szene(260, (g, p) => { const s = b.m * .17 * raus(p); kugel(g, a.x, a.y, s, p); if (Math.random() < .7) { const w = r(0, TAU); neu({ x: a.x + Math.cos(w) * b.m * .3, y: a.y + Math.sin(w) * b.m * .3, vx: -Math.cos(w) * b.m, vy: -Math.sin(w) * b.m, s: b.m * .02, farbe: '#ffd84a', glueh: true, zeit: 240 }); } });
      await szene(340, (g, p) => { const t = p * p * .4 + p * .6, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - Math.sin(p * Math.PI) * b.m * .16; for (let i = 0; i < 3; i++) flamme(x + r(-.05, .05) * b.m, y + r(-.05, .05) * b.m, r(.06, .12) * b.m); kugel(g, x, y, b.m * (.17 - p * .02), p); });
    },
    async pflanze(a, b) {
      const n = 7, k = Array.from({ length: n }, (_, i) => ({ v: i * .085, h: r(-.55, .4), z: r(-.22, .22), s: false })); await szene(720, (g, p) => { for (const q of k) { const t = (p - q.v) / .42; if (t <= 0) continue; if (t >= 1) { if (!q.s) { q.s = true; schnitt(b, q.z); } continue; } const u = t * t * (1.6 - .6 * t), x = a.x + (b.x - a.x) * u, y = a.y + (b.y + q.z * b.m - a.y) * u + Math.sin(t * Math.PI) * q.h * b.m; g.save(); g.translate(x, y); g.rotate(p * 40 + q.v * 30); const s = b.m * .17; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 1.35, s, 0); g.quadraticCurveTo(0, -s * .2, -s, 0); g.fillStyle = q.h > 0 ? '#c8f57a' : '#6ed04a'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1f5a28'; g.stroke(); g.restore(); if (Math.random() < .3) neu({ x, y, s: b.m * .014, farbe: '#d9ff9a', glueh: true, zeit: 260 }); } });
    },
  };
  function kugel(g, x, y, s, p) { g.save(); g.translate(x, y); g.rotate(p * 9); for (const [k, f] of [[1.5, '#ff6a1e55'], [1, '#ff7a1e'], [.72, '#ffb52e'], [.42, '#fff3b0']]) { g.beginPath(); for (let i = 0; i <= 20; i++) { const l = s * k * (1 + Math.sin(i * 1.885 + p * 30) * .07); g.lineTo(Math.cos(i * .314) * l, Math.sin(i * .314) * l); } g.fillStyle = f; g.fill(); } g.restore(); }
  function schnitt(b, dz) { const w = r(-.9, .3), x = b.x + r(-.15, .15) * b.m, y = b.y + dz * b.m, l = b.m * r(.22, .34); szene(200, (g, p) => { g.translate(x, y); g.rotate(w); g.lineWidth = b.m * .045 * (1 - p); g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .3, -l + 2 * l * raus(p), 0); g.stroke(); }); neu({ x, y, vx: r(-200, 200), vy: r(-260, -60), g: 500, form: 'blatt', s: b.m * .03, farbe: wahl(F.pflanze), vd: 14, zeit: 480 }); }
  const warte = ms => new Promise(ja => setTimeout(ja, ms));

  const gross = {
    // Flutwelle rollt von der Seite des Angreifers über das Feld
    async welle(a, b) {
      dunkel(1250); const unten = arena.clientHeight, w = arena.clientWidth, dir = b.x > a.x ? 1 : -1, H = Math.max(b.m * 1.25, arena.clientHeight * .34), fuss = b.y + b.m * .5; const p = szene(1150, (g, p) => {
        const x = dir > 0 ? -H + (w + H * 2.4) * glatt(p) : w + H - (w + H * 2.4) * glatt(p), hoch = H * (.75 + Math.sin(p * Math.PI) * .35), y = a.y + a.m * .4 + (fuss - a.y - a.m * .4) * Math.min(1, p * 1.7);
        g.translate(x, y); g.scale(dir, 1); for (const [k, f] of [[1, '#1c74c4'], [.8, '#35a5ea'], [.52, '#7fd4fa']]) { g.beginPath(); g.moveTo(-w * 1.6, unten); g.lineTo(-w * 1.6, -hoch * .3 * k); g.bezierCurveTo(-H * 1.5, -hoch * .45 * k, -H * .85, -hoch * 1.15 * k, H * .1, -hoch * k); g.bezierCurveTo(H * .62, -hoch * .95 * k, H * .62, -hoch * .5 * k, H * .28, -hoch * .5 * k); g.bezierCurveTo(H * .42, -hoch * .72 * k, H * .05, -hoch * .78 * k, -H * .08, -hoch * .42 * k); g.quadraticCurveTo(-H * .1, -hoch * .1, H * .3, H * .12); g.lineTo(H * .3, unten); g.closePath(); g.fillStyle = f; g.fill(); if (k === 1) { g.lineWidth = 5; g.strokeStyle = INKF; g.stroke(); } }
        g.lineWidth = H * .035; g.strokeStyle = '#d8f4ffb0'; for (let i = 0; i < 7; i++) { const Y = -hoch * .34 + i * H * .2; g.beginPath(); g.moveTo(-w * 1.5, Y + H * .1); for (let q = 0; q < 14; q++) { const X = -w * 1.5 + q * (w * 1.5 - H * .2 + i * 4) / 13; g.lineTo(X, Y + Math.sin(q * 1.7 + p * 26 + i * 2) * H * .035); } g.stroke(); }
        g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(H * (.27 + (i % 3) * .05), H * .1 + i * H * .16, H * (.1 + (i % 2) * .03), 0, TAU); g.fill(); }
        g.fillStyle = '#ffffff'; for (let i = 1; i < 9; i++) { const X = -H * .55 - i * H * .3, Y = -hoch * (.98 - i * .085); g.beginPath(); g.arc(X, Y + Math.sin(p * 34 + i * 2) * 4, H * (.09 - i * .005), 0, TAU); g.fill(); } for (let i = 0; i < 9; i++) { const t = i / 8, X = -H * .55 + t * H * 1.02, Y = -hoch * (1.0 + Math.sin(t * 3.1) * .06) + (t > .75 ? (t - .75) * hoch * 1.5 : 0); g.beginPath(); g.arc(X, Y + Math.sin(p * 40 + i) * 3, H * (.075 + (i % 3) * .018), 0, TAU); g.fill(); }
        for (let i = 0; i < 2; i++) neu({ x: x + dir * r(0, H * .6), y: y - hoch * r(.6, 1.1), vx: dir * r(60, 320), vy: r(-260, 20), g: 760, s: r(3, 9), s2: 2, farbe: wahl(F.wasser), zeit: r(300, 620) }); }); await warte(dir > 0 ? 690 : 620); return p;
    },
    async blase(a, b) { const s = b.m * .62; await szene(820, (g, p) => { const t = glatt(Math.min(1, p * 1.05)), x = a.x + (b.x - a.x) * t + Math.sin(p * 9) * b.m * .06, y = a.y + (b.y - a.y) * t - Math.sin(p * Math.PI) * b.m * .3, k = s * (.35 + .65 * raus(p)); g.translate(x, y); g.scale(1 + Math.sin(p * 26) * .05, 1 - Math.sin(p * 26) * .05); g.beginPath(); g.arc(0, 0, k, 0, TAU); g.fillStyle = '#8fe0ff66'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#e9fbff'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#1e6fb0'; g.stroke(); g.lineWidth = k * .12; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, k * .74, 3.5, 4.5); g.stroke(); }); },
    // Der Boden unter dem Ziel bricht auf
    async ausbruch(a, b) {
      dunkel(1200); const y = b.y + b.m * .42; szene(1150, (g, p) => { const k = Math.min(1, p * 4) * Math.min(1, (1 - p) * 3); g.translate(b.x, y); g.scale(1, .3); g.fillStyle = '#5a2a1c'; g.beginPath(); g.arc(0, 0, b.m * .52 * k, 0, TAU); g.fill(); g.fillStyle = '#ff8a1e'; g.beginPath(); g.arc(0, 0, b.m * .42 * k, 0, TAU); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 0, b.m * .24 * k, 0, TAU); g.fill(); }); await warte(340);
      szene(620, (g, p) => { const v = g.createLinearGradient(0, y, 0, y - b.m * 1.7); v.addColorStop(0, '#fff3b0ee'); v.addColorStop(.35, '#ff9a2ecc'); v.addColorStop(1, '#e8432a00'); const br = b.m * .3 * Math.min(1, p * 5) * Math.min(1, (1 - p) * 3) * (1 + Math.sin(p * 50) * .08); g.globalCompositeOperation = 'lighter'; g.fillStyle = v; g.beginPath(); g.moveTo(b.x - br, y); g.quadraticCurveTo(b.x - br * .6, y - b.m, b.x - br * 1.3, y - b.m * 1.7); g.lineTo(b.x + br * 1.3, y - b.m * 1.7); g.quadraticCurveTo(b.x + br * .6, y - b.m, b.x + br, y); g.fill(); for (let i = 0; i < 4; i++) flamme(b.x + r(-.3, .3) * b.m, y - r(0, .2) * b.m, r(.08, .18) * b.m, { vy: -r(1.6, 3.4) * b.m, vx: r(-.5, .5) * b.m, zeit: r(300, 560) }); if (Math.random() < .5) neu({ x: b.x, y, vx: r(-1.6, 1.6) * b.m, vy: -r(2, 3.6) * b.m, g: 6 * b.m, form: 'stein', s: r(.03, .07) * b.m, farbe: '#6b5a58', vd: 8, zeit: 800 }); }); await warte(120);
    },
    async hagel(a, b) { dunkel(1150); for (let i = 0; i < 10; i++) { const x = b.x + r(-.5, .5) * b.m; neu({ x: x - b.m * .9, y: b.y - b.m * 2.1, vx: 2.1 * b.m, vy: 4.6 * b.m, form: 'stein', s: r(.08, .15) * b.m, farbe: '#4a4145', vd: 9, zeit: 470, fest: true }); for (let k = 0; k < 4; k++) setTimeout(() => flamme(x - b.m * (.9 - k * .24), b.y - b.m * (2.1 - k * .52), b.m * .12), k * 100); setTimeout(() => { flamme(x, b.y + b.m * .2, b.m * .16); rauch(x, b.y + b.m * .2, b.m * .12); }, 440); await warte(62); } await warte(80); },
    async feuerkreis(a, b) { dunkel(1150); await szene(860, (g, p) => { for (let i = 0; i < 4; i++) { const w = p * 13 + i * TAU / 4, R = b.m * (.85 - .5 * p); flamme(b.x + Math.cos(w) * R, b.y + b.m * .1 + Math.sin(w) * R * .55 - p * b.m * .1, b.m * r(.09, .16)); } }); },
    // Riesige Schnappblüte beißt zu, bei Entwicklungen mehrmals
    async biss(a, b, n = 1) {
      dunkel(520 + n * 330); for (let i = 0; i < n; i++) {
        const w = n > 1 ? [-.45, .4, 0][i] : 0, s = b.m * .72, halb = (g, sg, auf) => { g.save(); g.rotate(sg * auf); g.scale(1, sg); g.beginPath(); g.moveTo(-s, 0); g.bezierCurveTo(-s * .95, -s * .95, s * .7, -s * 1.05, s * .92, -s * .1); g.lineTo(s * .9, 0); g.closePath(); g.fillStyle = '#e2517f'; g.fill(); g.lineWidth = 5; g.strokeStyle = INKF; g.stroke(); g.fillStyle = '#ffd3e0'; for (const [x, y, k] of [[-.4, -.5, .1], [.1, -.62, .13], [.48, -.42, .08]]) { g.beginPath(); g.arc(x * s, y * s, k * s, 0, TAU); g.fill(); } g.fillStyle = '#fffaf0'; g.lineWidth = 3; for (let q = 0; q < 6; q++) { const x = -s * .72 + q * s * .29; g.beginPath(); g.moveTo(x, -3); g.lineTo(x + s * .13, s * .24); g.lineTo(x + s * .26, -3); g.closePath(); g.fill(); g.stroke(); } g.restore(); };
        klang('biss', { nach: 230 }); await szene(300, (g, p) => { const auf = 1.05 * (1 - p * p * p) + .02; g.globalAlpha = Math.min(1, p * 6); g.translate(b.x, b.y); g.rotate(w); g.save(); g.fillStyle = '#7a1f3f'; g.beginPath(); g.ellipse(-s * .2, 0, s * .75 * (1 - p * .4), s * .7 * (1 - p), 0, 0, TAU); g.fill(); g.restore(); halb(g, 1, auf * .55); halb(g, -1, auf * .55); });
        if (i < n - 1) { einschlag(b, 'pflanze', .4); ruettle(6); szene(110, g => { g.translate(b.x, b.y); g.rotate(w); halb(g, 1, .01); halb(g, -1, .01); }); await warte(110); } else szene(170, (g, p) => { g.globalAlpha = 1 - p; g.translate(b.x, b.y); g.rotate(w); halb(g, 1, .01 + p * .2); halb(g, -1, .01 + p * .2); });
      }
    },
    async regen(a, b) { for (let i = 0; i < 16; i++) { const x = b.x + r(-.55, .55) * b.m; neu({ x, y: b.y - b.m * 1.9, vy: 4.4 * b.m, form: 'eichel', s: r(.085, .13) * b.m, farbe: wahl(['#b87a40', '#a5682f', '#cf9250']), vd: r(-5, 5), zeit: 440, fest: true }); setTimeout(() => { neu({ x, y: b.y - b.m * .1, vx: r(-1, 1) * b.m, vy: -1.4 * b.m, g: 6 * b.m, form: 'eichel', s: b.m * .09, farbe: '#b87a40', vd: 12, zeit: 520 }); }, 420); await warte(46); } await warte(140); },
    async sturm(a, b) { await szene(900, (g, p) => { for (let i = 0; i < 4; i++) { const w = p * 16 + i * 1.57, h = r(0, 1), R = b.m * (.25 + h * .5) * (1.1 - p * .2); neu({ x: b.x + Math.cos(w) * R, y: b.y + b.m * (.45 - h * 1.1), vx: -Math.sin(w) * b.m * 1.4, vy: r(-40, 10), form: i % 2 ? 'blatt' : 'bluete', s: r(.05, .09) * b.m, farbe: i % 2 ? wahl(F.pflanze) : wahl(['#ffffff', '#ffd3e0', '#ffe28a']), dreh: w, vd: 9, zeit: 340 }); } }); },
  };
  const GROSS = { Flutwelle: 'welle', Sturmflut: 'welle', Tsunami: 'welle', Sturmwelle: 'welle', Riesenblase: 'blase', Lavawirbel: 'feuerkreis', Lavafaust: 'ausbruch', Vulkanausbruch: 'ausbruch', Feuertanz: 'feuerkreis', Kohlenhagel: 'hagel', Eichelregen: 'regen', 'Blütensturm': 'sturm', Schnappbiss: 'biss', Doppelbiss: 'biss', Dschungelwut: 'biss' }, BISSE = { Doppelbiss: 2, Dschungelwut: 3 };
  const istGross = a => a.name in GROSS; globalThis.attackenArt = a => GROSS[a.name];

  const beweg = (e, bilder, dauer, easing = 'ease-out') => e.animate(bilder, { duration: dauer, easing }).finished.catch(() => {});
  const ruettle = s => beweg(arena, [0, 1, -.8, .6, -.4, .2, 0].map((k, i) => ({ transform: `translate(${k * s}px,${(i % 2 ? -k : k) * s * .6}px)` })), 340, 'linear');
  Object.assign(globalThis, {
    beweg, ruettle, einschlagFx: (e, el, stark) => einschlag(mitte(e), el, stark),
    // Funkeln um eine Figur: Heilung, Level, Fangen
    funkeln: (e, el = 'heilen', n = 18) => { const z = mitte(e); for (let i = 0; i < n; i++) neu({ x: z.x + r(-.45, .45) * z.m, y: z.y + r(-.1, .45) * z.m, vy: -r(.4, 1.3) * z.m, s: r(.025, .055) * Math.max(120, z.m), s2: 1, form: el === 'pflanze' ? 'blatt' : el === 'heilen' && i % 3 === 0 ? 'kreuz' : 'stern', farbe: wahl(F[el] || F.heilen), vd: r(-4, 4), zeit: r(500, 950), alter: -r(0, 260) }); return warte(520); },
    hilfeFx(e, art) {
      const z = mitte(e), m = z.m; if (art === 'heilen') return funkeln(e, 'heilen', 24);
      if (art === 'schutz') { ring(z, '#ffffff', m * .62, m * .7, 700, 7); return szene(820, (g, p) => { const k = raus(Math.min(1, p * 3)), R = m * .62 * k; g.globalAlpha = Math.min(1, (1 - p) * 3); g.translate(z.x, z.y); const v = g.createRadialGradient(0, 0, R * .4, 0, 0, R); v.addColorStop(0, '#8fe3ff10'); v.addColorStop(1, '#8fe3ffa0'); g.fillStyle = v; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.lineWidth = 5; g.strokeStyle = '#e9fbff'; g.stroke(); g.lineWidth = m * .05; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, R * .82, 3.4 + p * 2, 4.3 + p * 2); g.stroke(); }); }
      for (let i = 0; i < 16; i++) neu({ x: z.x + r(-.45, .45) * m, y: z.y + m * r(.1, .45), vy: -r(.9, 1.9) * m, s: r(.03, .06) * m, form: 'pfeil', farbe: wahl(F.kraft), zeit: r(450, 800), alter: -i * 28 }); neu({ x: z.x, y: z.y, s: m * .3, s2: m * .85, farbe: '#ff8a3a', glueh: true, zeit: 760 }); return warte(760);
    },
    // Ganze Attacke bis zum Treffer. von und auf sind die Bilder der beiden Sparks.
    async attackeFx(a, von, auf) {
      const A = mitte(von), B = mitte(auf), dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      if (a.el === 'normal') { // Anspringen
        const weit = l * .62; await beweg(von, [{ transform: 'none' }, { transform: `translate(${-ux * A.m * .12}px,${-uy * A.m * .12}px) scale(1.05,.93)`, easing: 'ease-in' }], 210); const s = beweg(von, [{ transform: `translate(${-ux * A.m * .12}px,${-uy * A.m * .12}px) scale(1.05,.93)`, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: `translate(${ux * weit}px,${uy * weit}px) scale(.94,1.04)`, offset: .34, easing: 'ease-out' }, { transform: `translate(${ux * weit * .4}px,${uy * weit * .4 - A.m * .14}px)`, offset: .68 }, { transform: 'none' }], 560, 'linear'); await warte(185); s.catch(() => {}); return;
      }
      beweg(von, [{ transform: 'none' }, { transform: 'scale(1.06,.92)', offset: .35 }, { transform: `translate(${ux * A.m * .07}px,${uy * A.m * .07}px) scale(.96,1.06)`, offset: .6 }, { transform: 'none' }], istGross(a) ? 700 : 480);
      const start = { x: A.x + ux * A.m * .3, y: A.y + uy * A.m * .3 - A.m * .08, m: A.m }; neu({ x: start.x, y: start.y, s: A.m * .1, s2: A.m * .42, farbe: F[a.el][0], glueh: true, zeit: 330 }); await warte(140);
      if (istGross(a)) await Promise.race([gross[GROSS[a.name]](start, B, BISSE[a.name] || 1), warte(1500)]); else await Promise.race([klein[a.el](start, B), warte(1200)]);
    },
    // Spark kommt aus einem Sparkball
    async ausBall(e, ball, seite) {
      const z = mitte(e), g = Math.max(44, z.m * .24), y = e.offsetTop + e.offsetHeight; ball.style.cssText = `width:${g}px;left:${z.x - g / 2}px;top:${y - g * 1.1}px`; ball.className = ''; ball.hidden = false; e.style.opacity = 0; klang('wurf', { laut: .4 });
      await beweg(ball, [{ transform: `translate(${seite * (arena.clientWidth * .45)}px,${-z.m * .25}px) rotate(${seite * 620}deg)` }, { transform: `translate(${seite * z.m * .4}px,${-z.m * .75}px) rotate(${seite * 260}deg)`, offset: .55 }, { transform: 'none' }], 430, 'linear'); ball.className = 'offen'; klang('ball', { laut: .8 }); einschlag({ x: z.x, y: y - g * .5, m: z.m * .7 }, 'normal', 0); await warte(110); e.style.opacity = '';
      await beweg(e, [{ transform: 'translateY(38%) scale(.08)', filter: 'brightness(8)' }, { transform: 'translateY(-6%) scale(1.07)', filter: 'brightness(3)', offset: .62 }, { transform: 'none', filter: 'none' }], 420); ball.hidden = true;
    },
    staub: e => { const z = mitte(e), y = e.offsetTop + e.offsetHeight * .97; for (let i = 0; i < 14; i++) neu({ x: z.x + r(-.3, .3) * z.m, y, vx: r(-1.2, 1.2) * z.m, vy: -r(.05, .5) * z.m, bremse: 3, s: r(.03, .07) * z.m, s2: r(.08, .14) * z.m, farbe: '#efe2bd', alpha: .75, rand: false, zeit: r(300, 600) }); },
  });
}
