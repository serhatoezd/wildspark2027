// Kampfbildschirm: zeigt, was regeln.js ausrechnet. kaempfe(s, stand, y) gibt 'sieg', 'flucht' oder 'niederlage' zurück.
{
  const $ = s => document.querySelector(s), feld = $('#kampf'), text = $('#ktext'), knoepfe = $('#kattacken'), flucht = $('#kflucht'), arena = $('#arena'), fx = $('#kfx');
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, z = Math.random;
  let weiterJa = null, wahlJa = null;
  const warte = ms => new Promise(ja => { const t = setTimeout(fertig, ms); function fertig() { clearTimeout(t); weiterJa = null; ja(); } weiterJa = fertig; });
  const pause = ms => new Promise(ja => setTimeout(ja, ruhig ? Math.min(ms, 120) : ms));
  const sag = async t => { text.textContent = t; await warte(650 + t.length * 26); };
  feld.addEventListener('click', e => { if (!e.target.closest('button')) weiterJa?.(); });

  // Hintergrund: Wiese mit Waldrand
  function maleArena() {
    const c = $('#kbild'), d = Math.min(devicePixelRatio || 1, 2), w = arena.clientWidth, h = arena.clientHeight, g = c.getContext('2d'); c.width = w * d; c.height = h * d; g.scale(d, d); g.imageSmoothingQuality = 'high';
    const him = g.createLinearGradient(0, 0, 0, h * .5); him.addColorStop(0, '#8ed8f8'); him.addColorStop(1, '#e4f7e0'); g.fillStyle = him; g.fillRect(0, 0, w, h);
    const u = h * .36, b = bodenBild.width / 3, k = document.createElement('canvas'); k.width = b; k.height = bodenBild.height; k.getContext('2d').drawImage(bodenBild, 0, 0); const p = g.createPattern(k, 'repeat'); p.setTransform(new DOMMatrix().scale(.7)); g.fillStyle = p; g.fillRect(0, u, w, h - u);
    const t = (n, x, y, br) => { const [a, e, f, q] = TEILE[n]; g.drawImage(teileBild, a, e, f, q, x - br / 2, y - br * q / f, br, br * q / f); }, m = Math.min(h * .3, 120);
    for (let i = -1, x = 0; x < w + m; i++, x += m * .62) t(['baum', 'tanne', 'apfel', 'tanne', 'baum'][(i + 5) % 5], x, u + m * .16 + (i % 2 ? m * .1 : 0), m);
    const s = g.createLinearGradient(0, u, 0, u + h * .2); s.addColorStop(0, '#1d4f2666'); s.addColorStop(1, '#1d4f2600'); g.fillStyle = s; g.fillRect(0, u + m * .2, w, h * .2);
    for (const [q, br] of [['#kwild', .8], ['#kich', .86]]) { const e = $(q), x = e.offsetLeft + e.offsetWidth / 2, y = e.offsetTop + e.offsetHeight - 4; g.beginPath(); g.ellipse(x, y, e.offsetWidth * br * .72, e.offsetWidth * br * .17, 0, 0, 7); g.fillStyle = '#e9c57e'; g.fill(); g.strokeStyle = '#3f8a2c'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.ellipse(x, y, e.offsetWidth * br * .5, e.offsetWidth * br * .1, 0, 0, 7); g.fillStyle = '#1d4f2640'; g.fill(); }
    for (const [x, y, n] of [[.08, .62, 'gelb'], [.55, .97, 'weiss'], [.93, .86, 'gelb'], [.4, .56, 'weiss']]) t(n, w * x, h * y, Math.min(44, w * .1));
    fx.width = w * d; fx.height = h * d;
  }
  addEventListener('resize', () => { if (!feld.hidden) maleArena(); });

  // Fliegende Wassertropfen, Flammen, Blätter oder Sterne
  const FARBEN = { wasser: ['#4fc3f7', '#e1f7ff', '#1e88d2'], feuer: ['#ff8a1e', '#ffd84a', '#e8432a'], pflanze: ['#5bb53a', '#a6df5a', '#2f8a35'], normal: ['#ffffff', '#ffe28a', '#f2c14e'], heilen: ['#8df0a0', '#ffffff', '#ffe28a'] };
  const mitte = e => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight * .55];
  function flug(el, von, auf, menge = 16) {
    if (ruhig) return Promise.resolve();
    const g = fx.getContext('2d'), d = fx.width / arena.clientWidth, [ax, ay] = mitte(von), [bx, by] = mitte(auf), selbst = von === auf, F = FARBEN[el], n = Math.round(menge), dauer = 480, start = performance.now();
    const t = Array.from({ length: n }, (_, i) => ({ v: i / n * .45, s: (Math.random() - .5) * 46, r: 4 + Math.random() * 7, f: F[i % 3], w: Math.random() * 6 }));
    return new Promise(ja => { (function bild(jetzt) {
      const p = (jetzt - start) / dauer; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, fx.width, fx.height); if (p > 1.45) return ja();
      for (const q of t) { const k = p - q.v; if (k < 0 || k > 1) continue; const x = selbst ? ax + Math.cos(q.w) * 60 * (1 - k * .4) : ax + (bx - ax) * k + q.s * Math.sin(k * 3), y = selbst ? ay + 50 - k * 110 + q.s * .4 : ay + (by - ay) * k - Math.sin(k * Math.PI) * 38 + q.s * .5;
        g.save(); g.translate(x, y); g.rotate(q.w + k * 5); g.globalAlpha = k > .8 ? (1 - k) * 5 : 1; g.beginPath(); if (el === 'pflanze') { g.moveTo(-q.r * 1.3, 0); g.quadraticCurveTo(0, -q.r, q.r * 1.3, 0); g.quadraticCurveTo(0, q.r, -q.r * 1.3, 0); } else if (el === 'normal' || el === 'heilen') for (let i = 0; i < 10; i++) { const l = i % 2 ? q.r * .5 : q.r * 1.2; g.lineTo(Math.cos(i * .628) * l, Math.sin(i * .628) * l); } else g.arc(0, 0, q.r, 0, 7);
        g.closePath(); g.fillStyle = q.f; g.fill(); g.strokeStyle = '#33282c'; g.lineWidth = 1.4; g.stroke(); g.restore(); }
      requestAnimationFrame(bild); })(performance.now()); });
  }
  const spiele = async (e, k, ms) => { if (ruhig) return; e.classList.remove(k); e.offsetWidth; e.classList.add(k); await pause(ms); e.classList.remove(k); };

  const balken = (e, k, ep) => { const p = k.kp / k.max, b = e.querySelector('.kp i'); b.style.width = p * 100 + '%'; b.className = p > .5 ? '' : p > .22 ? 'gelb' : 'rot'; e.querySelector('b').textContent = k.name; e.querySelector('.lvl').textContent = 'Lv. ' + k.lvl; const n = e.querySelector('.zahl'); if (n) n.textContent = `${k.kp} / ${k.max} KP`; e.querySelector('.kp').setAttribute('aria-label', `${k.kp} von ${k.max} KP`); if (ep != null) e.querySelector('.ep i').style.width = ep * 100 + '%'; };
  const hinweis = (a, w) => { if (a.mal) return a.rest ? `${a.info} · noch ${a.rest}×` : 'aufgebraucht'; const k = wirkung(a.el, w.el); return (k > 1 ? 'Sehr stark!' : k < 1 ? 'Wirkt schwach' : 'Stärke ' + a.staerke) + (a.trifft < 90 ? ' · riskant' : ''); };
  function maleKnoepfe(ich, w) {
    knoepfe.innerHTML = ''; ich.att.forEach((a, i) => { const b = document.createElement('button'); b.className = a.el; b.disabled = !a.rest; b.innerHTML = '<b></b><small></small>'; b.children[0].textContent = a.name; b.children[1].textContent = hinweis(a, w); b.addEventListener('click', () => wahlJa?.(a)); knoepfe.append(b); });
  }
  function waehle(ich, w) {
    maleKnoepfe(ich, w); feld.classList.add('dran'); knoepfe.querySelector('button:not(:disabled)').focus({ preventScroll: true });
    return new Promise(ja => { wahlJa = a => { wahlJa = null; feld.classList.remove('dran'); document.activeElement?.blur(); ja(a); }; });
  }
  flucht.addEventListener('click', () => wahlJa?.('flucht'));
  // Pfeile wechseln den Knopf, 1 bis 4 wählen direkt, Leertaste überspringt Texte
  globalThis.kampfTaste = e => {
    const b = [...knoepfe.children, flucht].filter(b => !b.disabled), i = b.indexOf(document.activeElement);
    if (!wahlJa) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) weiterJa?.(); } return; }
    const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[e.key]; if (s) { e.preventDefault(); b[Math.max(0, Math.min(b.length - 1, i + s))].focus(); } else if (e.key >= '1' && e.key <= '4') { const k = knoepfe.children[e.key - 1]; if (k && !k.disabled) k.click(); } else if (e.key === 'Escape') flucht.click();
  };

  async function zug(a, von, auf, ev, ea, dirV) {
    const wild = ev.id === 'kwild' ? 'Das wilde ' : '';
    await sag(`${wild}${von.name} setzt ${a.name} ein!`);
    const r = fuehreAus(a, von, auf, z);
    if (r.art === 'daneben') { await spiele(ev, dirV, 260); return sag('Daneben!'); }
    if (r.art !== 'treffer') { await flug(r.art === 'heilen' ? 'heilen' : a.el, ev, ev, 14); zeige(); return sag(r.art === 'heilen' ? (r.wert ? `${von.name} heilt ${r.wert} KP.` : `${von.name} ist schon fit.`) : r.art === 'schutz' ? `${von.name} ist jetzt besser geschützt.` : `${von.name} greift jetzt stärker an.`); }
    spiele(ev, dirV, 260); await flug(a.el, ev, ea, 8 + a.staerke / 5); zeige(); await spiele(ea, 'getroffen', 420);
    if (r.voll) await sag('Volltreffer!');
    if (r.wirkung > 1) await sag('Das war sehr stark!'); else if (r.wirkung < 1) await sag('Das wirkt nur schwach ...');
  }
  let zeige = () => {};
  globalThis.kaempfe = async (s, st, y) => {
    const w = wildesMonster(y, z), ich = kaempfer(s, st.lvl, st.kp, ATTACKEN[s.id]), ei = $('#kich'), ew = $('#kwild'), ti = $('#tich'), tw = $('#twild');
    zeige = () => { balken(ti, ich, st.lvl >= MAX_LEVEL ? 1 : st.ep / epBis(st.lvl)); balken(tw, w); };
    ei.src = `bilder/${s.id}-seite.webp`; ei.alt = s.name; ew.src = `bilder/${w.id}.webp`; ew.alt = w.name; tw.className = 'tafel ' + w.el; ti.className = 'tafel ' + s.el; ei.className = ew.className = ''; maleKnoepfe(ich, w); text.textContent = '';
    feld.hidden = false; zeige(); await Promise.all([ei.decode(), ew.decode()].map(p => p.catch(() => {}))); maleArena(); feld.classList.add('los'); await pause(600); feld.classList.remove('los');
    let ende;
    await sag(`Ein wildes ${w.name} raschelt aus dem Gras!`);
    while (!ende) {
      text.textContent = `Was soll ${s.name} tun?`; const a = await waehle(ich, w);
      if (a === 'flucht') { await sag('Ihr lauft schnell weg.'); ende = 'flucht'; break; }
      const b = wildWahl(w, ich, z), reihe = [[a, ich, w, ei, ew, 'vor'], [b, w, ich, ew, ei, 'zurueck']]; if (!zuerst(ich, w, z)) reihe.reverse();
      for (const [x, v, n, ev, ea, d] of reihe) if (v.kp > 0 && n.kp > 0) await zug(x, v, n, ev, ea, d);
      if (w.kp <= 0) ende = 'sieg'; else if (ich.kp <= 0) ende = 'niederlage';
    }
    st.kp = ich.kp;
    if (ende === 'sieg') {
      ew.classList.add('weg'); await sag(`Das wilde ${w.name} zieht sich zurück. Gewonnen!`);
      const ep = epFuerSieg(w.lvl); await sag(`${s.name} bekommt ${ep} Erfahrung.`);
      const neu = bekommeEP(s, st, ep); ich.kp = st.kp; ich.lvl = st.lvl; ich.max = maxKP(s.werte, st.lvl); zeige();
      if (neu.length) { flug('heilen', ei, ei, 22); await spiele(ei, 'jubel', 500); await sag(`${s.name} erreicht Level ${st.lvl}!`); } else await pause(350);
    } else if (ende === 'niederlage') { ei.classList.add('weg'); await sag(`${s.name} ist zu erschöpft zum Kämpfen.`); await sag('Ihr eilt zurück zum Heilhaus ...'); }
    feld.hidden = true; document.activeElement?.blur();
    return ende;
  };
}
