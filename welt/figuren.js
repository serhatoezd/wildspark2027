// Figuren: großer Kopf, kleiner Körper. Ansicht von vorne, von hinten und von der Seite, dazu Laufphasen.
const PERSONEN = {
  held: { bild: 'held1', haar: 'zacken', hf: '#34324f', auge: '#c9781c', haut: '#f6cfa9', jacke: '#e2503a', innen: '#fff3dc', hose: '#3d4a80', schuh: '#5b3a34', gurt: '#f7bf3d', art: 'kampf', mutig: true },
  linde: { haar: 'dutt', hf: '#a7a9b8', auge: '#5a7a4a', haut: '#f3cdb0', jacke: '#fbfaf4', innen: '#77b37a', hose: '#6a5a80', schuh: '#5a4038', art: 'kittel', brille: true },
  mila: { haar: 'zoepfe', hf: '#d8692e', auge: '#4a8a3a', haut: '#fbd9bd', jacke: '#f4c445', innen: '#ffffff', hose: '#fbd9bd', schuh: '#7a4aa0', art: 'kleid', k: .86 },
  bruno: { haar: 'bart', hf: '#eeeae2', auge: '#4a6a8a', haut: '#e2ae86', jacke: '#5d8a5a', innen: '#c9a45c', hose: '#80624a', schuh: '#3f5a4a', art: 'weste', hut: '#c79a55', breit: 1.2 },
  tara: { haar: 'schweif', hf: '#2c2740', auge: '#b0483a', haut: '#b97d58', jacke: '#b83f50', innen: '#f2c14e', hose: '#353a58', schuh: '#2c2a34', art: 'ruestung', k: 1.05 },
};
// Haarformen, 1 = Kopfradius. h hinter dem Kopf, v vor der Stirn, s von der Seite (Blick nach links), sh dahinter, r von hinten, b Bart
const KAPPE = 'M-1.03 .2Q-1.12-1.05 0-1.06Q1.12-1.05 1.03 .2Q.95 .82 .5 .86H-.5Q-.95 .82-1.03 .2Z';
const FRISUR = {
  zacken: { h: 'M-1 .3Q-1.25 .4-1.5 .34Q-1.25 .1-1.16-.12Q-1.5-.12-1.8-.34Q-1.4-.42-1.2-.6Q-1.5-.8-1.62-1.14Q-1.25-1-.98-1.06Q-1.1-1.45-.92-1.84Q-.7-1.45-.36-1.3Q-.15-1.75 .3-2Q.25-1.6 .46-1.32Q.75-1.6 1.16-1.66Q.95-1.35 1.02-1.06Q1.4-1.1 1.74-.94Q1.35-.75 1.2-.52Q1.5-.4 1.78-.14Q1.4-.14 1.14-.06Q1.2 .15 1.46 .36Q1.2 .4 1 .3Z',
    v: 'M-1.03 .16Q-1.12-1 0-1.08Q1.12-1 1.03 .16Q.86 .02 .82-.2Q.76-.05 .62 .04Q.6-.25 .42-.46Q.3-.1 .02 .1Q.02-.25-.16-.48Q-.28-.15-.54 0Q-.52-.25-.62-.42Q-.7-.1-.86 .06Q-.88-.08-.92-.16Q-.98 .04-1.03 .16Z', gv: 'M.42-.46Q.3-.1 .02 .1Q.02-.25-.16-.48Q-.1-.8 .1-1Q.36-.8 .42-.46Z',
    s: 'M-1.02 .08Q-1.08-.1-1.34-.3Q-1.12-.42-1.04-.58Q-1.3-.8-1.4-1.12Q-1.05-1.02-.8-1.1Q-.9-1.45-.7-1.8Q-.5-1.45-.18-1.32Q.05-1.75 .5-1.96Q.42-1.6 .6-1.34Q.95-1.55 1.4-1.52Q1.14-1.26 1.16-1Q1.5-.98 1.84-.76Q1.45-.64 1.26-.42Q1.55-.26 1.78 .06Q1.4 .0 1.16 .1Q1.25 .35 1.46 .58Q1.1 .58 .86 .46Q.8 .68 .62 .86Q.45 .66 .42 .4Q.36 .2 .3 .02Q.22 .14 .08 .22Q.06-.1-.1-.32Q-.18-.08-.36 .04Q-.4-.22-.52-.4Q-.62-.1-.82 .08Q-.86-.04-.9-.14Q-.94 0-1.02 .08Z', gs: 'M-.1-.32Q-.18-.08-.36 .04Q-.4-.22-.52-.4Q-.5-.8-.3-1Q-.08-.7-.1-.32Z',
    r: 'M-1 .3Q-1.25 .4-1.5 .34Q-1.25 .1-1.16-.12Q-1.5-.12-1.8-.34Q-1.4-.42-1.2-.6Q-1.5-.8-1.62-1.14Q-1.25-1-.98-1.06Q-1.1-1.45-.92-1.84Q-.7-1.45-.36-1.3Q-.15-1.75 .3-2Q.25-1.6 .46-1.32Q.75-1.6 1.16-1.66Q.95-1.35 1.02-1.06Q1.4-1.1 1.74-.94Q1.35-.75 1.2-.52Q1.5-.4 1.78-.14Q1.4-.14 1.14-.06Q1.2 .15 1.46 .36Q1.2 .4 .98 .32Q.95 .6 .72 .82Q.6 .65 .5 .6Q.4 .9 .1 1.08Q.05 .8-.08 .66Q-.25 .9-.5 .98Q-.5 .75-.6 .6Q-.72 .72-.88 .76Q-.98 .5-1 .3Z' },
  wild: { h: 'M-1.05 .3Q-1.4-.1-1.1-.5L-1.38-.75L-.9-.95L-.95-1.35L-.4-1.2L-.05-1.55L.25-1.2L.75-1.38L.78-.98L1.3-.8L1.08-.45Q1.35 0 1.05 .3Z', v: 'M-1.02 .12Q-1.1-.9-.2-1.02Q.9-1.1 1.02 .12L.82-.12L.72 .1L.48-.3L.22 .02L.02-.38L-.3 .06L-.5-.28L-.72 .1L-.84-.14Z',
    s: 'M-1 0L-1.28-.42L-.98-.62L-1.05-1.08L-.55-1.08L-.3-1.48L.1-1.18L.6-1.42L.75-1.02L1.28-.95L1.12-.5L1.45-.1L1.1 .1L1.25 .55L.85 .5L.62 .82L.42 .45L.3 .1L.08 .22L-.1-.2L-.35 .04L-.55-.32L-.8 .06Z', r: 'M-1.05 .3Q-1.4-.1-1.1-.5L-1.38-.75L-.9-.95L-.95-1.35L-.4-1.2L-.05-1.55L.25-1.2L.75-1.38L.78-.98L1.3-.8L1.08-.45Q1.35 0 1.05 .3L.88 .62L.62 .55L.4 .92L.1 .66L-.2 .95L-.45 .6L-.75 .78Z' },
  dutt: { h: 'M-.42-1.05A.45 .42 0 1 1 .42-1.05Q1.15-.8 1.08 .1Q1 .55 .7 .6L-.7 .6Q-1 .55-1.08 .1Q-1.15-.8-.42-1.05Z', v: 'M-1.02 .2Q-1.12-.95 0-1.02Q1.12-.95 1.02 .2Q.85-.35 .3-.62Q-.35-.2-.82-.12Q-.95 0-1.02 .2Z',
    sh: 'M.1-1.0A.44 .42 0 1 1 .88-.72Z', s: 'M-.98-.1Q-1.05-1.05 .05-1.05Q1.1-1 1.05 .1Q1 .75 .55 .72Q.35 .55 .32 .2Q.1-.15-.3-.32Q-.65-.2-.98-.1Z', r: KAPPE, rv: 'M-.45-.72A.46 .44 0 1 1 .45-.72A.46 .44 0 1 1-.45-.72Z' },
  zoepfe: { h: 'M-1-.2Q-1.9 0-1.65 .9Q-1.6 1.35-1.3 1.6Q-1.1 1.2-1.1 .7L-.8 .3H.8L1.1 .7Q1.1 1.2 1.3 1.6Q1.6 1.35 1.65 .9Q1.9 0 1-.2Q.95-1.15 0-1.15Q-.95-1.15-1-.2Z', v: 'M-1.02 .15Q-1.1-1 0-1.05Q1.1-1 1.02 .15Q.9-.1 .75-.28Q.5-.05 .22-.3Q0-.02-.25-.3Q-.5-.02-.75-.28Q-.92-.1-1.02 .15Z',
    s: 'M-.99 .08Q-1.08-1.05 .05-1.06Q1.12-1 1.04 .15Q1 .75 .5 .72Q.3 .5 .26-.02Q.05 .02-.12-.28Q-.35 .02-.58-.28Q-.8 0-.99 .08Z', sv: 'M.35 .08Q.95-.1 1.12 .6Q1.15 1.25 .72 1.6Q.62 1.2 .42 .9Q.12 .5 .35 .08Z', r: KAPPE, schleife: '#7a4aa0' },
  bart: { h: 'M-1 .3Q-1.2-.2-1-.5H1Q1.2-.2 1 .3Z', v: 'M-1-.2Q-1 .1-.92 .35L-.8-.1ZM1-.2Q1 .1 .92 .35L.8-.1Z', b: 'M-.88 .1Q-.95 1.25 0 1.5Q.95 1.25 .88 .1Q.62 .42 .34 .4Q0 .28-.34 .4Q-.62 .42-.88 .1Z',
    s: 'M.05-.6H.98Q1.12 .3 .8 .62Q.5 .6 .42 .25Q.3-.2 .05-.6Z', sb: 'M-1.02 .42Q-1.2 1.3-.55 1.5Q.3 1.3 .55 .2Q.2 .45-.1 .4Q-.6 .26-1.02 .42Z', r: KAPPE },
  schweif: { h: 'M.3-1Q1.5-1.6 1.85-.6Q2.05 .4 1.5 1.35Q1.45 .7 1.15 .3L1 .35H-1Q-1.2-.4-.8-.85Q-.3-1.2 .3-1Z', v: 'M-1.02 .3Q-1.12-.95-.05-1.04Q1.08-1 1.02 .1Q.7-.2 .55-.62Q.1-.15-.55-.12Q-.8 0-.86 .5Q-1 .45-1.02 .3Z',
    sh: 'M.55-1Q1.6-1.45 1.9-.4Q2.05 .6 1.5 1.4Q1.45 .6 .95-.1Z', s: 'M-1 .02Q-1.08-1.05 .02-1.06Q1.12-1 1.04 .15Q1 .75 .55 .72Q.36 .5 .3 .05Q0-.1-.2-.45Q-.55-.1-1 .02Z', r: KAPPE, rv: 'M-.22-.78Q-.7 0-.4 1.1Q-.15 1.5 .12 1.62Q.5 1.1 .52 .5Q.5-.3 .22-.78Z' },
};
{
  const K = '#33282c', R = 25, SY = -44, HU = -21, KY = -67, GR = .0153;
  const dunkel = (h, k) => '#' + [16, 8, 0].map(b => Math.min(255, ((parseInt(h.slice(1), 16) >> b) & 255) * k | 0).toString(16).padStart(2, '0')).join('');
  function male(g, p, dir, phase) {
    const f = (d, c, l = 1.7, s = K) => { const q = new Path2D(d); if (c) { g.fillStyle = c; g.fill(q); } if (l) { g.strokeStyle = s; g.lineWidth = l; g.stroke(q); } return q; };
    const schatten = (q, d, a = .17) => { g.save(); g.clip(q); g.globalAlpha = a; f(d, '#2b1c4a', 0); g.restore(); };
    const kreis = (x, y, a, b, c, l, s = K) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); if (c) { g.fillStyle = c; g.fill(); } if (l) { g.strokeStyle = s; g.lineWidth = l; g.stroke(); } };
    const seite = dir === 'left', hinten = dir === 'up', br = p.breit || 1, b = 16 * br * (seite ? .74 : 1), bw = 11.5 * br, fr = FRISUR[p.haar], t = SY, u = HU + 2, S = -12;
    g.lineJoin = g.lineCap = 'round';
    const kopf = (d, c, l = 1.7) => { g.save(); g.translate(0, KY); g.scale(R, R); const q = f(d, c, l / R); g.restore(); return q; };
    const bein = k => {
      const cx = seite ? k * phase * 6.5 : k * bw * .62, hoch = seite ? Math.max(0, -k * phase) * 2.5 : Math.max(0, k * phase) * 5;
      g.save(); g.translate(cx, -hoch);
      const q = f(`M${-bw / 2 - (seite ? cx * .5 : 0)} ${HU - 3}L${-bw * .44} -5H${bw * .44}L${bw / 2 - (seite ? cx * .5 : 0)} ${HU - 3}Z`, p.hose); schatten(q, `M${bw * .05} -26H${bw}V0H${bw * .05}Z`);
      if (p.art === 'kleid') f(`M${-bw * .46} -12H${bw * .46}V-4H${-bw * .46}Z`, '#ffffff');
      const v = seite ? 3 : 0, s = f(`M${-bw * .56} -10H${bw * .56}L${bw * .62} -3Q${bw * .62} 1 0 1H${-v}Q${-bw * .7 - v} 1 ${-bw * .66 - v} -3.5Q${-bw * .6 - v * .5} -7 ${-bw * .56} -10Z`, p.schuh); schatten(s, `M-20 -2.6H20V2H-20Z`, .4);
      if (p.art === 'jacke' || p.art === 'kampf') f(`M${-bw * .55} -6H${bw * .55}`, null, 1.8, p.art === 'kampf' ? p.gurt : '#fff3dc');
      g.restore();
    };
    const arm = k => {
      const a = 9.4 * br, L = 15, au = p.art === 'weste' ? p.innen : p.art === 'kampf' ? p.haut : p.jacke; g.save();
      if (seite) { g.translate(k > 0 ? 0 : -1, t + 6); g.rotate(-k * phase * .75); } else { g.translate(k * (b - a * .25), t + 4 - k * phase * 1.2); g.rotate(-k * .3); }
      const q = f(`M${-a / 2} 0Q0 ${-a * .7} ${a / 2} 0L${a * .46} ${L}H${-a * .46}Z`, seite && k < 0 ? dunkel(au, .82) : au); schatten(q, `M0 -9H${a}V${L}H0Z`, .1);
      kreis(0, L + a * .34, a * .46, a * .5, p.haut, 1.6);
      if (p.art !== 'kleid') f(`M${-a * .52} ${L - a * .32}H${a * .52}V${L + a * .06}H${-a * .52}Z`, { jacke: p.gurt, kampf: p.innen, ruestung: p.innen, kittel: '#e6e5dd' }[p.art] || dunkel(p.innen, .85), 1.4);
      if (p.art === 'kampf') { const c = seite && k < 0 ? dunkel(p.jacke, .82) : p.jacke; f(`M${-a * .5} -1Q0 ${-a * .85} ${a * .5} -1L${a * .82} 6.5L${a * .3} 5.5L0 8L${-a * .35} 5.5L${-a * .82} 6.5Z`, c, 1.5); }
      if (p.art === 'ruestung') f(`M${-a * .8} 3Q${-a * .7} ${-a} 0 ${-a * .95}Q${a * .7} ${-a} ${a * .8} 3Z`, p.innen, 1.6);
      g.restore();
    };
    const rucksack = () => {
      if (seite) { const q = f(`M${b * .5} ${t + 2}Q${b * 1.75} ${t} ${b * 1.75} ${t + 10}V${u - 3}Q${b * 1.7} ${u + 1} ${b * .5} ${u}Z`, p.gurt); schatten(q, `M0 ${u - 7}H40V0H0Z`, .15); }
      else { const q = f(`M${-b * .7} ${t + 7}Q${-b * .7} ${t} 0 ${t}Q${b * .7} ${t} ${b * .7} ${t + 7}V${u - 1}Q0 ${u + 3} ${-b * .7} ${u - 1}Z`, p.gurt); schatten(q, `M${b * .25} -60H40V0H${b * .25}Z`, .13); f(`M${-b * .45} ${u - 9}H${b * .45}V${u - 1.5}H${-b * .45}Z`, dunkel(p.gurt, .85), 1.4); f(`M${-b * .7} ${t + 10}Q0 ${t + 14} ${b * .7} ${t + 10}`, null, 1.4); }
    };
    const rumpf = () => {
      if (p.art === 'kittel') {
        const q = f(`M${-b * .86} ${t}H${b * .86}L${b * 1.12} ${S}H${-b * 1.12}Z`, p.jacke); schatten(q, `M${b * .35} ${t}H40V0H${b * .5}Z`, .12);
        if (hinten) { f(`M0 ${u + 1}V${S}`, null, 1.4); f(`M${-b * .5} ${u - 5}H${b * .5}V${u - 1}H${-b * .5}Z`, '#e9e8df', 1.3); }
        else if (seite) { f(`M${-b * .84} ${t}H${-b * .3}L${-b * .8} ${u}H${-b * .96}Z`, p.innen, 1.3); f(`M${b * .05} ${u - 1}h${b * .6}v7h${-b * .6}Z`, '#f1f0e8', 1.2); }
        else { f(`M${-b * .4} ${t}H${b * .4}L${b * .12} ${u}H${-b * .12}Z`, p.innen, 1.3); f(`M${-b * .42} ${t}L${-b * .5} ${t + 11}L0 ${u - 1}L${b * .5} ${t + 11}L${b * .42} ${t}H${b * .66}L${b * .72} ${t + 11}L0 ${u + 2}L${-b * .72} ${t + 11}L${-b * .66} ${t}Z`, '#e9e8df', 1.1); f(`M0 ${u}V${S}`, null, 1.3); f(`M${b * .38} ${u - 1}h${b * .45}v6h${-b * .45}Z`, '#f1f0e8', 1.1); f(`M${b * .5} ${u - 1}v-4M${b * .68} ${u - 1}v-3`, null, 2, '#d9573f'); }
      } else if (p.art === 'kleid') {
        const q = f(`M${-b * .8} ${t}H${b * .8}L${b * .72} ${u - 3}Q${b * 1.5} ${S - 3} ${b * 1.45} ${S}Q0 ${S + 5} ${-b * 1.45} ${S}Q${-b * 1.5} ${S - 3} ${-b * .72} ${u - 3}Z`, p.jacke); schatten(q, `M${b * .3} ${t}H40V0H${b * .6}Z`, .14);
        f(`M${-b * .74} ${u - 5}H${b * .74}V${u - 1}H${-b * .74}Z`, '#7a4aa0', 1.3); if (hinten) f(`M0 ${u - 3}l-7-4v8Zl7-4v8Z`, '#7a4aa0', 1.3); else f(`M${-b * .6} ${t}Q0 ${t + 8} ${b * .6} ${t}L${b * .4} ${t + 7}L0 ${t + 4}L${-b * .4} ${t + 7}Z`, '#ffffff', 1.3);
        for (const [i, j] of [[-.8, .5], [.1, .35], [.85, .62], [-.2, .8]]) kreis(b * i, u + (S - u) * j, 1.6, 1.6, '#fff');
      } else {
        const q = f(`M${-b * .88} ${t}H${b * .88}L${b * .84} ${u}H${-b * .84}Z`, p.jacke); schatten(q, `M${b * .3} ${t}H40V0H${b * .3}Z`, .15);
        if (p.art === 'jacke') {
          if (!hinten) f(seite ? `M${-b * .88} ${t}H${-b * .4}L${-b * .5} ${u}H${-b * .84}Z` : `M${-b * .3} ${t}H${b * .3}L${b * .22} ${u}H${-b * .22}Z`, p.innen, 1.3);
          if (!hinten && !seite) for (const k of [-1, 1]) f(`M${k * b * .72} ${t}Q${k * b * .56} ${(t + u) / 2} ${k * b * .7} ${u - 2}`, null, 3.6, p.gurt);
          f(`M${-b * .86} ${u - 3}H${b * .86}V${u + 1}H${-b * .86}Z`, dunkel(p.jacke, .75), 1.3);
        }
        if (p.art === 'kampf') {
          if (hinten) { kreis(0, (t + u) / 2 - 1, 5.6, 5.6, p.innen, 1.2); f(`M1.5 ${t + 4}l-4 5.5h3l-1 4.5 4-6h-3Z`, '#f29a2e', .9); }
          else if (seite) f(`M${-b * .88} ${t}H${-b * .1}L${-b * .84} ${u - 5}Z`, p.innen, 1.3);
          else { f(`M${-b * .5} ${t}H${b * .5}L0 ${u - 4}Z`, p.innen, 1.3); f(`M${-b * .56} ${t}L0 ${u - 3.5}L${b * .56} ${t}M0 ${u - 3.500}L${-b * .12} ${u}`, null, 3.2, dunkel(p.jacke, .72)); }
          f(`M${-b * .9} ${u - 4}Q0 ${u - 2} ${b * .9} ${u - 4}V${u + 1.5}Q0 ${u + 3.5} ${-b * .9} ${u + 1.5}Z`, p.gurt, 1.5);
          const x = hinten ? 0 : seite ? b * .3 : b * .42, w = phase * 1.6; f(`M${x - 2} ${u}L${x - 5 + w} ${u + 13}L${x + w} ${u + 11.5}L${x + 1.5} ${u}ZM${x} ${u}L${x + 3 + w} ${u + 10.5}L${x + 7.5 + w} ${u + 10}L${x + 3} ${u}Z`, p.gurt, 1.4); kreis(x + .5, u - .5, 3, 2.8, p.gurt, 1.4);
        }
        if (p.art === 'weste') { if (!hinten && !seite) { f(`M${-b * .34} ${t}H${b * .34}L${b * .26} ${u}H${-b * .26}Z`, p.innen, 1.3); for (const k of [-1, 1]) f(`M${k * b * .38} ${u - 9}h${k * b * .38}v6h${-k * b * .38}Z`, dunkel(p.jacke, .82), 1.2); } f(`M${-b * .84} ${u - 2}H${b * .84}V${u + 2}H${-b * .84}Z`, '#4d3828', 1.3); if (!hinten) kreis(seite ? -b * .8 : 0, u, 2.4, 2.4, '#f2c14e', 1.1); }
        if (p.art === 'ruestung') { f(hinten ? `M${b * .88} ${t}L${-b * .84} ${u - 8}V${u - 3}L${b * .88} ${t + 6}Z` : `M${-b * .88} ${t}L${b * .84} ${u - 8}V${u - 3}L${-b * .88} ${t + 6}Z`, p.innen, 1.3); f(`M${-b * .85} ${u - 3}H${b * .85}V${u + 2}H${-b * .85}Z`, '#2c2a34', 1.3); if (!hinten && !seite) { f(`M-3 ${u - 3.5}h6v6h-6Z`, p.innen, 1.1); f(`M-1 ${t + 6}l-3 5h3l-1 4 4-6h-3l1-3Z`, '#fff6dc', .9); } }
      }
    };
    const schal = () => { if (!p.schal) return; f(`M${-b * .74} ${t - 2}Q0 ${t + 8} ${b * .74} ${t - 2}L${b * .66} ${t + 4}Q0 ${t + 13} ${-b * .66} ${t + 4}Z`, p.schal); if (!hinten) f(seite ? `M${b * .5} ${t}L${b * 1.35} ${t + 3 + phase}L${b * 1.3} ${t + 9 + phase}L${b * .4} ${t + 6}Z` : `M${b * .22} ${t + 6}L${b * .6} ${t + 5}L${b * .66} ${t + 17}L${b * .3} ${t + 18}Z`, p.schal, 1.5); };

    const wipp = -Math.abs(phase) * 1.8;
    bein(-1); bein(1); g.translate(0, wipp);
    if (!hinten && !seite && fr.h) kopf(fr.h, dunkel(p.hf, .78));
    if (seite) { arm(-1); if (p.art === 'jacke') rucksack(); rumpf(); arm(1); schal(); } else { arm(-1); arm(1); rumpf(); if (hinten) { schal(); if (p.art === 'jacke') rucksack(); } else schal(); }

    // Kopf
    if (hinten) {
      if (p.haar === 'zoepfe') kopf(fr.h, dunkel(p.hf, .85)); if (p.haar === 'schweif' || p.haar === 'dutt' || p.haar === 'bart') kopf('M-.5 .5H.5V.98H-.5Z', p.haut, 0);
      const q = kopf(fr.r, p.hf); g.save(); g.translate(0, KY); g.scale(R, R); schatten(q, 'M.2-1.6H2V2H.45Q.9 0 .2-1.6Z', .12); f(p.haar === 'zoepfe' ? 'M0-1.05V.8' : 'M-.5 .1Q-.45 .4-.3 .6M.5 .1Q.45 .4 .3 .6M0 .2V.55', null, .06, dunkel(p.hf, .62)); f('M-.7-.6Q-.3-.88 .15-.86', null, .12, '#ffffff55'); g.restore();
      if (fr.rv) kopf(fr.rv, dunkel(p.hf, 1.06)); if (p.haar === 'schweif') kopf('M-.3-.85H.3L.25-.6H-.25Z', '#f2c14e', 1.4);
    } else {
      if (seite && fr.sh) kopf(fr.sh, dunkel(p.hf, .85));
      const q = kopf(p.mutig ? (seite ? 'M-.95-.2Q-1 0-1.09 .2L-.97 .33Q-1 .62-.84 .84Q-.66 1.02-.34 .97Q.25 .92 .62 .66Q1 .42 .97-.1Q.9-1 0-1Q-.85-1-.95-.2Z' : 'M-.97-.1Q-1 .45-.66 .72L-.24 1Q0 1.1 .24 1L.66 .72Q1 .45 .97-.1Q.9-1 0-1Q-.9-1-.97-.1Z') : seite ? 'M-.95-.2Q-1 0-1.06 .22L-.96 .36Q-.95 .72-.55 .86Q0 1.02 .45 .86Q1 .62 .97-.1Q.9-1 0-1Q-.85-1-.95-.2Z' : 'M-.97-.1Q-1 .62-.45 .86Q0 1.02 .45 .86Q1 .62 .97-.1Q.9-1 0-1Q-.9-1-.97-.1Z', p.haut);
      g.save(); g.translate(0, KY); g.scale(R, R);
      schatten(q, 'M-1.1-1H1.1V-.05Q.5-.3 0 0Q-.5-.3-1.1-.05Z', .14);
      const ew = seite ? .15 : .2, eh = .29, ey = .22, streng = p.art === 'ruestung' ? .1 : 0;
      if (p.mutig) { // Kämpfergesicht: schmale, schräge Augen, starke Brauen, Grinsen, Pflaster
        for (const k of seite ? [-1] : [-1, 1]) {
          const X = v => seite ? -.98 + v * .86 : k * v, ix = X(seite ? .36 : .43), rx = seite ? .11 : .14;
          const w = f(`M${X(.18)} .1Q${X(.44)} -.1 ${X(.7)} -.02Q${X(.76)} .28 ${X(.62)} .43Q${X(.42)} .52 ${X(.25)} .42Z`, '#fff', 0);
          g.save(); g.clip(w); kreis(ix, .22, rx * 1.05, .26, p.auge); kreis(ix, .18, rx * .62, .15, '#22181e'); g.restore(); kreis(ix - .06, .1, .055, .07, '#fff');
          f(`M${X(.15)} .13Q${X(.44)} -.11 ${X(.71)} -.03L${X(.76)} .09`, null, .1); f(`M${X(.32)} .47Q${X(.44)} .51 ${X(.58)} .46`, null, .04);
          f(`M${X(.12)} -.12Q${X(.5)} -.34 ${X(.8)} -.22Q${X(.5)} -.24 ${X(.14)} -.01Z`, dunkel(p.hf, .7), .03);
        }
        if (!seite) f('M.02 .5L-.05 .6H.03', null, .05, '#a8654e');
        const m = f(seite ? 'M-.9 .66Q-.7 .74-.5 .6Q-.54 .82-.72 .83Q-.86 .8-.9 .66Z' : 'M-.22 .7Q.06 .78 .3 .62Q.24 .89 .04 .89Q-.14 .88-.22 .7Z', '#a8433f', 0);
        g.save(); g.clip(m); f('M-1 .5H1V.75H-1Z', '#fff', 0); g.restore(); f(seite ? 'M-.9 .66Q-.7 .74-.5 .6Q-.54 .82-.72 .83Q-.86 .8-.9 .66Z' : 'M-.22 .7Q.06 .78 .3 .62Q.24 .89 .04 .89Q-.14 .88-.22 .7Z', null, .055);
        g.save(); g.translate(seite ? -.24 : .62, .6); g.rotate(-.45); f('M-.16-.07H.16V.07H-.16Z', '#fff1cf', .035); f('M-.05-.07V.07M.05-.07V.07', null, .025, '#c99a6a'); g.restore();
      } else for (const k of seite ? [-1] : [-1, 1]) {
        const ex = seite ? .56 : .43; kreis(k * ex, ey, ew, eh, '#fff'); g.save(); g.clip(); kreis(k * ex * (seite ? 1.06 : .96), ey + eh * .08, ew * .76, eh * .86, p.auge); kreis(k * ex * (seite ? 1.08 : .96), ey - eh * .1, ew * .46, eh * .5, '#22181e'); g.restore();
        kreis(k * ex * .96 - ew * .28, ey - eh * .38, ew * .3, eh * .26, '#fff');
        f(`M${k * (ex - ew * 1.05)} ${ey - eh * .72}Q${k * ex} ${ey - eh * 1.32} ${k * (ex + ew * 1.2)} ${ey - eh * .45}`, null, .1);
        f(`M${k * (ex - ew * .8)} ${ey - eh * 1.75 + streng}Q${k * ex} ${ey - eh * 2} ${k * (ex + ew)} ${ey - eh * 1.65 - streng}`, null, p.haar === 'bart' ? .15 : .07, p.haar === 'bart' ? '#d8d2c6' : dunkel(p.hf, .6));
        kreis(seite ? -.35 : k * .63, ey + eh + .12, .15, .08, '#ee7f7066'); if (p.brille) kreis(k * ex, ey + .02, seite ? .24 : .3, .33, null, .06, '#7a4a3a');
      }
      if (p.brille) f(seite ? `M-.32 ${ey}L.4 ${ey - .06}` : `M-.13 ${ey}H.13`, null, .06, '#7a4a3a');
      if (!seite && !p.mutig) f('M-.03 .53L.04 .59', null, .055, '#a8654e');
      if (seite ? fr.sb : fr.b) f(seite ? fr.sb : fr.b, p.hf, 1.7 / R);
      const my = .75 + (fr.b ? .06 : 0), mx = seite ? -.68 : 0, mw = seite ? .11 : .17; p.mutig || (streng ? f(`M${mx - .12} ${my}Q${mx + .08} ${my + .04} ${mx + .18} ${my - .07}`, null, .065) : f(`M${mx - mw} ${my - .03}Q${mx} ${my + .19} ${mx + mw} ${my - .03}Z`, '#a8433f', .055));
      const vq = f(seite ? fr.s : fr.v, p.hf, 1.7 / R); if (fr.gv) f(seite ? fr.gs : fr.gv, '#ffb52e', 1.3 / R); g.save(); g.clip(vq); f('M-.72-.7Q-.3-.93 .3-.86', null, .13, '#ffffff66'); g.restore();
      if (seite && fr.sv) f(fr.sv, dunkel(p.hf, .9), 1.7 / R);
      if (p.haar === 'schweif') f(seite ? 'M.5-1.1L.82-.95L.98-.55L.7-.55L.42-.85Z' : 'M.55-1.12Q.85-1.1 1-.82L.78-.72Q.68-.9 .48-.96Z', '#f2c14e', 1.4 / R);
      g.restore();
    }
    g.save(); g.translate(0, KY); g.scale(R, R);
    if (fr.schleife) for (const x of seite ? [.42] : [-1.05, 1.05]) f(`M${x} .1l.36-.22v.44ZM${x} .1l-.36-.22v.44Z`, fr.schleife, 1.4 / R);
    if (p.hut) { f(hinten ? 'M-1.55-.3Q0-.75 1.55-.3Q1.5 .05 0 .02Q-1.5 .05-1.55-.3Z' : 'M-1.55-.42Q0-.95 1.55-.42Q1.5-.1 0-.32Q-1.5-.1-1.55-.42Z', p.hut, 1.7 / R); const y = hinten ? .12 : 0; f(`M-.92 ${-.56 + y}Q-.95-1.4 0-1.42Q.95-1.4 .92 ${-.56 + y}Q0 ${-.78 + y * 3} -.92 ${-.56 + y}Z`, p.hut, 1.7 / R); f(`M-.92 ${-.58 + y}Q0 ${-.8 + y * 3} .92 ${-.58 + y}L.93 ${-.78 + y}Q0 ${-1 + y * 3} -.93 ${-.78 + y}Z`, '#a5493a', 1.3 / R); }
    g.restore();
  }
  // Jede Ansicht wird nur einmal gemalt und dann wiederverwendet
  const lager = new Map(), BW = 116, BH = 134;
  // Gemalte Helden: Spalten vorne, hinten, Seite; Zeilen stehen, linker Schritt, rechter Schritt
  const HB = 200, HH = 244, HOCH = 1.86, helden = {};
  for (const h of ['held1']) { const b = new Image(); b.onload = () => { helden[h] = b; }; b.src = `bilder/${h}.webp`; }
  function figur(g, x, y, id, dir, phase) {
    const h = id === 'held' && helden[PERSONEN.held.bild];
    if (h) {
      const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = Math.abs(phase) < .45 ? 0 : phase > 0 ? 1 : 2, w = HOCH * HB / HH;
      ell(g, x, y, .3, .1); g.fillStyle = '#26352c50'; g.fill();
      g.save(); g.translate(x, y - Math.abs(phase) * .03); if (dir === 'right') g.scale(-1, 1); g.imageSmoothingQuality = 'high'; g.drawImage(h, sp * HB, z * HH, HB, HH, -w / 2, .035 - HOCH, w, HOCH); g.restore(); return;
    }
    const p = PERSONEN[id], k = GR * (p.k || 1), ph = Math.round(phase * 3) / 3, blick = dir === 'right' ? 'left' : dir, s = id + blick + ph.toFixed(1);
    if (!lager.has(s)) lager.set(s, blatt(BW, BH, 2, c => { c.translate(BW / 2, BH - 6); male(c, p, blick, ph); }).c);
    ell(g, x, y, .3 * (p.breit || 1), .1); g.fillStyle = '#26352c50'; g.fill();
    g.save(); g.translate(x, y); g.scale(dir === 'right' ? -k : k, k); g.drawImage(lager.get(s), -BW / 2, 6 - BH, BW, BH); g.restore();
  }
  globalThis.figur = figur;
}
