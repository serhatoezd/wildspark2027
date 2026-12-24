// Die drei Starter klein für die Welt: vorne, hinten, Seite (Blick nach links) und Schritte.
{
  const K = '#33282c', LAGER = new Map(), BW = 130, BH = 112, GR = .0142;
  const TIERE = {
    tidrake: { haut: '#8290e6', tief: '#5864bd', bauch: '#f8edd3', auge: '#d98e1c', kralle: '#fffaf0' },
    lavimp: { haut: '#86727a', tief: '#594a52', bauch: '#ff9a35', auge: '#eda51c', kralle: '#4a3c43' },
    chompetal: { haut: '#cfe070', tief: '#9fbd4c', bauch: '#faf2d6', auge: '#a8345e', kralle: '#fffaf0' },
  };
  function male(g, id, dir, ph) {
    const m = TIERE[id], vorn = dir === 'down', hinten = dir === 'up', seite = dir === 'left';
    const f = (d, c, l = 1.7, s = K) => { const q = new Path2D(d); if (c) { g.fillStyle = c; g.fill(q); } if (l) { g.strokeStyle = s; g.lineWidth = l; g.stroke(q); } return q; };
    const o = (x, y, a, b, c, l = 1.7, s = K, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); if (c) { g.fillStyle = c; g.fill(); } if (l) { g.strokeStyle = s; g.lineWidth = l; g.stroke(); } };
    const drin = (q, z) => { g.save(); g.clip(q); z(); g.restore(); };
    const dreh = (x, y, w, z, sx = 1) => { g.save(); g.translate(x, y); g.rotate(w); g.scale(sx, 1); z(); g.restore(); };
    g.lineCap = g.lineJoin = 'round';

    // Besondere Teile
    const welle = (sx, w) => dreh(sx * (seite ? 6 : 10), -27, w * sx, () => { // Wellenflügel
      const q = f('M0 3Q8-8 9-19Q14-31 27-30Q39-28 39-15Q38-5 32-1Q33-10 28-14Q27-6 19-4Q21-10 18-13Q15 0 0 3Z', '#5fc6dc');
      drin(q, () => { f('M4 0Q14-6 15-17Q18-26 27-25Q35-23 36-12', null, 2.4, '#a8e8ee'); f('M7-20Q13-34 28-33Q42-30 42-13', null, 7, '#ffffff'); }); f('M0 3Q8-8 9-19Q14-31 27-30Q39-28 39-15Q38-5 32-1Q33-10 28-14Q27-6 19-4Q21-10 18-13Q15 0 0 3Z', null);
      for (const [x, y] of [[41, -25], [43, -4]]) o(x, y, 2, 2.6, '#bdf0f4', 1.2);
    }, sx);
    const bluete = (x, y, r = 0, sx = 1) => dreh(x, y, r, () => { // Schnappblüte
      f('M4 6L-3 14L6 11L13 15L10 5Z', '#4f8a45', 1.4);
      f('M-14 1Q-8 12 6 9Q14 6 13-2L0-3Z', '#c93f77'); f('M-13-6Q-6 1 12-1L11 3Q-4 6-13 0Z', '#6b1f3f', 0);
      f('M-15-5Q-13-17 0-18Q14-17 13-2Q6-7-1-5Q-9-3-15-5Z', '#dd5788'); f('M-11-5l2 4 2-4.4M-4-5.4l2 4 2-4M3-5.6l2 4 2-2.6M-10 3l1.5-3.5 2.3 4.500M-2 6l1.5-4 2.3 4M5 6l1-4 2.5 3', '#ffffff', .9);
      o(-4, -12, 2.6, 2, '#ffc4d8', 0); o(5, -11, 2, 1.7, '#ffc4d8', 0); o(0, 7, 2.2, 1.5, '#f29bbb', 0);
    }, sx);
    const blatt3 = (x, y, w, l = 1) => dreh(x, y, w, () => { f(`M0 0Q${-7 * l}${-8 * l} 0 ${-20 * l}Q${7 * l}${-8 * l} 0 0Z`, '#5b9a4c'); f(`M0 -1V${-14 * l}`, null, 1, '#35663a'); });
    const flamme = (x, y) => { f(`M${x - 5} ${y}Q${x - 9} ${y - 7} ${x - 3 + ph} ${y - 11}Q${x - 2} ${y - 17} ${x + 3 + ph * 2} ${y - 20}Q${x + 1} ${y - 13} ${x + 6} ${y - 9}Q${x + 8} ${y - 3} ${x + 5} ${y}Z`, '#ff7a28'); f(`M${x - 2.5} ${y}Q${x - 4} ${y - 5} ${x + 1 + ph} ${y - 10}Q${x + 4} ${y - 4} ${x + 2.5} ${y}Z`, '#ffd95a', 0); };
    const schwanz = () => {
      const s = ph * 3;
      if (id === 'tidrake') { if (seite) { f(`M8 -12Q22 -2 33 ${-11 + s}L30 ${-16 + s}Q21 -11 11 -22Z`, m.haut); f(`M31 ${-13 + s}Q27 ${-22 + s} 36 ${-28 + s}Q43 ${-20 + s} 39 ${-14 + s}Q35 ${-9 + s} 31 ${-13 + s}Z`, '#8fe0ee'); } else if (hinten) { f(`M-6 -16Q${s} -2 ${s * 2} 3Q${7 + s} -4 6 -16Z`, m.haut); f(`M${s * 2 - 4} 2Q${s * 2 - 6} -4 ${s * 2} -9Q${s * 2 + 6} -4 ${s * 2 + 4} 2Q${s * 2} 6 ${s * 2 - 4} 2Z`, '#8fe0ee'); } }
      if (id === 'chompetal') {
        const pfad = seite ? `M10 -12Q34 -4 36 ${-34 + s}` : `M${hinten ? 0 : 6} -13Q33 -8 31 ${-36 + s}`; f(pfad, null, 9.5); f(pfad, null, 6.2, '#7fae52'); seite ? bluete(37 + s * .4, -45 + s, .15, -1) : bluete(32 + s * .4, -47 + s, -.1, 1);
      }
    };
    const fuss = k => { // Beine mit Schritt
      const x = seite ? k * ph * 7 : k * 8, h = seite ? Math.max(0, -k * ph) * 3 : Math.max(0, k * ph) * 5; g.save(); g.translate(x, -h);
      const fern = seite && k < 0; f('M-6.5 -13Q-8 -2 -6 -1H6Q8 -2 6.5 -13Z', fern ? m.tief : m.haut); const y = -1.8, sx = seite ? -2.5 : 0; o(sx, y - .6, 8, 4, fern ? m.tief : m.haut);
      if (!hinten) for (const i of [-1, 0, 1]) o(sx + (seite ? -5 + i * 2.6 : i * 4.2), y + 1.4, 1.7, 1.9, m.kralle, 1); g.restore();
    };
    const arm = k => dreh(seite ? -4 : k * 12, -24, seite ? .5 - k * ph * .7 : -k * (.45 + (id === 'lavimp' ? .25 : 0)) + ph * .2, () => { f('M-4 -2Q-5 10 0 11.500Q5 10 4 -2Q0 -5 -4 -2Z', seite && k < 0 ? m.tief : m.haut); if (id === 'lavimp') f('M-1 1l2 3-2 3', null, 1.5, '#ffad3b'); for (const i of [-1, 1]) o(i * 1.8, 10.6, 1.2, 1.7, m.kralle, .8); });

    const wipp = -Math.abs(ph) * 2;
    if (!hinten) { if (id === 'tidrake') { if (seite) dreh(0, 0, 0, () => welle(1, -.35 + ph * .12)); else { welle(1, .1 + ph * .1); welle(-1, .1 - ph * .1); } } schwanz(); }
    fuss(-1); fuss(1); g.translate(0, wipp);
    if (seite) arm(-1);
    // Körper
    const kq = f(seite ? 'M-10 -32Q-15 -10 -8 -5Q4 -1 13 -7Q17 -18 9 -32Z' : 'M-11 -32Q-18 -8 -10 -4Q0 -1 10 -4Q18 -8 11 -32Z', m.haut);
    drin(kq, () => {
      f('M5 -40Q14 -20 4 0H30V-40Z', '#2b1c4a26', 0);
      if (id === 'lavimp') { if (!hinten) { const x = seite ? -8 : 0; o(x, -15, seite ? 6 : 8, 8, '#ff8a2a', 1.5); o(x, -15, seite ? 3.5 : 5, 5, '#ffcf4f', 0); o(x + 2, -13, 2.2, 1.7, '#8a3f2c', 0); o(x - 3, -18, 1.7, 1.4, '#8a3f2c', 0); } else f('M-7 -20l4 4-2 5M7 -24l-3 5 3 4', null, 1.6, '#ffad3b'); }
      else if (!hinten) { o(seite ? -11 : 0, -14, seite ? 8 : 9, 16, m.bauch, 1.1, '#b59f7c'); for (const y of [-18, -13, -8]) f(seite ? `M-16 ${y}Q-9 ${y + 2} -4 ${y}` : `M-8 ${y}Q0 ${y + 2.5} 8 ${y}`, null, .9, '#cdb891'); }
      if (id !== 'lavimp') for (const [x, y] of seite ? [[6, -22], [10, -16], [5, -12]] : hinten ? [[-6, -20], [5, -23], [2, -13]] : []) o(x, y, 2.2, 1.7, m.tief, 0);
    });
    if (seite) arm(1); else { arm(-1); arm(1); }
    if (id === 'chompetal') for (const [x, w] of seite ? [[-9, -2.3], [-2, -2.9], [6, 2.7], [11, 2]] : [[-13, -2.1], [-7, -2.7], [0, 3.140], [7, 2.7], [13, 2.1]]) blatt3(x, -31, w, .62);

    // Hinter dem Kopf
    if (id === 'lavimp') { const ohr = sx => dreh(sx * 14, -47, sx * ph * .06, () => { f('M0 -6Q14 -17 29 -15Q24 -2 4 8Z', m.haut); f('M4 -3Q14 -11 23 -11Q18 -3 6 4Z', hinten ? m.tief : '#e8592e', hinten ? 0 : 1.1); }, sx); if (seite) { g.save(); g.translate(-3, 0); ohr(1); g.restore(); } else { ohr(-1); ohr(1); } }
    if (id === 'tidrake') { const horn = (x, sx) => dreh(x, -61, 0, () => f('M-5 2Q-3 -10 7 -13Q10 -18 9 -21Q19 -12 12 -4Q8 1 5 4Z', '#f0908a'), sx); if (seite) { horn(-3, 1); } else { horn(-9, -1); horn(9, 1); } }
    if (id === 'chompetal') { if (seite) { blatt3(2, -60, .35, 1.15); blatt3(8, -56, 1.050, 1.1); blatt3(12, -49, 1.7, .95); } else { blatt3(-6, -60, -.65, 1); blatt3(6, -60, .65, 1); blatt3(0, -61, 0, 1.2); } }
    // Kopf
    const h = f(seite ? 'M-22 -38Q-26 -44 -18 -49Q-14 -65 2 -65Q20 -64 20 -46Q20 -29 3 -28H-12Q-21 -29 -22 -38Z' : 'M-21 -46Q-22 -29 0 -27Q22 -29 21 -46Q18 -65 0 -65Q-18 -65 -21 -46Z', m.haut);
    drin(h, () => { f('M9 -70Q20 -46 6 -24H40V-70Z', '#2b1c4a22', 0); if (id !== 'lavimp' && !hinten) f(seite ? 'M-28 -37Q-14 -34 -4 -28L-6 -20H-30Z' : 'M-13 -34Q0 -39 13 -34Q10 -24 0 -24Q-10 -24 -13 -34Z', m.bauch, 0);
      if (hinten) for (const [x, y] of [[-9, -50], [7, -46], [-2, -40]]) o(x, y, 2.6, 2, m.tief, 0); });
    if (id === 'tidrake') { const fl = (x, sx) => dreh(x, -43, 0, () => { f('M0 -5L15 -13Q12 -6 16 -1Q10 0 12 7Q5 5 0 5Z', '#8fdfe6'); f('M2 -2L12 -9M2 1L11 1M2 3L9 5', null, 1, '#3f9fb8'); }, sx); if (seite) fl(12, 1); else { fl(-18, -1); fl(18, 1); } }
    if (id === 'lavimp') { const x = seite ? 1 : 0; flamme(x, -66); f(`M${x - 12} -60L${x - 9} -68L${x - 5} -66L${x} -69L${x + 5} -66L${x + 9} -68L${x + 12} -60Q${x + 9} -57 ${x + 6} -59Q${x + 5} -53 ${x + 2} -58Q${x - 3} -56 ${x - 5} -59Q${x - 8} -50 ${x - 9} -59Z`, '#ff9a35', 1.5); f(`M${x - 7} -64Q${x} -61 ${x + 7} -64`, null, 2, '#ffdf70'); }
    if (id === 'tidrake' && !seite) f('M-4 -63L0 -70L4 -63Z', m.tief, 1.5);
    if (id === 'chompetal' && hinten) { blatt3(-7, -52, -.5, .85); blatt3(7, -52, .5, .85); blatt3(0, -50, 0, 1); }
    // Gesicht
    if (!hinten) {
      for (const k of seite ? [-1] : [-1, 1]) {
        const x = seite ? -7.5 : k * 10, y = -46, a = seite ? 4.2 : 4.9, b = 6.6; o(x, y, a, b, '#ffffff', 1.3); g.save(); g.clip(); const px = x + (seite ? -1 : -k * .5); o(px, y + .7, a * .8, b * .85, m.auge, 0); o(px, y, a * .48, b * .55, '#22181e', 0); g.restore(); o(px - 1.2, y - 2.6, 1.5, 1.8, '#ffffff', 0);
        f(`M${x - 4} ${y - 9.5 + (id === 'lavimp' ? -k * -1 : 0)}Q${x} ${y - 11.5} ${x + 4} ${y - 9.5}`, null, 1.5, m.tief); o(seite ? -4 : k * 15.5, -37.5, 2.8, 1.6, '#ee7f7080', 0);
      }
      if (seite) { const q = f('M-21 -37Q-14 -33 -8 -36Q-9 -29 -15 -30.500Q-20 -32 -21 -37Z', '#a83f45', 1.3); f('M-18 -36l1 3 1.8 -2.4', '#ffffff', .8); o(-21.5, -42.5, .9, .9, K, 0); }
      else { f('M-6.5 -36.500Q0 -33.5 6.5 -36.500Q5 -29.5 0 -29.500Q-5 -29.5 -6.5 -36.500Z', '#a83f45', 1.3); f('M-4.5 -35.800l1.2 3 1.6 -2.400M4.5 -35.800l-1.2 3 -1.6 -2.4', '#ffffff', .8); for (const x of [-2, 2]) o(x, -40.5, .8, .8, K, 0); }
    } else { if (id === 'tidrake') { f('M-3 -33L0 -39L3 -33ZM-3 -25L0 -31L3 -25Z', m.tief, 1.3); welle(1, .1 + ph * .1); welle(-1, .1 - ph * .1); } schwanz(); }
  }
  // Gemalte Schrittbilder: Spalten vorne, hinten, Seite; Zeilen stehen, gehen. mitte = Körpermitte in der Zelle
  const GEMALT = { tidrake: { mitte: [.45, .457, .43], b: null } }, ZB = 198, ZH = 210, HOCH = 1.42;
  for (const id in GEMALT) { const b = new Image(); b.onload = () => { GEMALT[id].b = b; }; b.src = `bilder/${id}-schritte.webp`; }
  // hoch: Hüpfer, breite: Atmen (0..1)
  globalThis.kleinesMonster = (g, id, x, y, dir, phase, hoch = 0, atem = 0) => {
    const ph = Math.round(phase * 3) / 3 || 0, blick = dir === 'right' ? 'left' : dir, s = id + blick + ph.toFixed(1);
    const m = GEMALT[id];
    if (m?.b) {
      const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, h = HOCH * (1 + atem), w = HOCH * ZB / ZH, geht = Math.abs(phase) > .45;
      ell(g, x, y, .3 - hoch * .25, .1 - hoch * .08); g.fillStyle = '#26352c50'; g.fill();
      g.save(); g.translate(x, y - hoch - Math.abs(phase) * .03); if (dir === 'right') g.scale(-1, 1); g.drawImage(m.b, sp * ZB, geht ? ZH : 0, ZB, ZH, -w * m.mitte[sp], -h + .035, w, h); g.restore(); return;
    }
    if (!LAGER.has(s)) LAGER.set(s, blatt(BW, BH, 2.2, c => { c.translate(BW / 2, BH - 10); male(c, id, blick, ph); }).c);
    ell(g, x, y, .3 - hoch * .25, .1 - hoch * .08); g.fillStyle = '#26352c50'; g.fill();
    g.save(); g.translate(x, y - hoch); g.scale(dir === 'right' ? -GR : GR, GR * (1 + atem)); g.drawImage(LAGER.get(s), -BW / 2, 10 - BH, BW, BH); g.restore();
  };
}
