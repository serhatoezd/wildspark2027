// Kampfbildschirm: zeigt, was regeln.js ausrechnet.
{
  const $ = s => document.querySelector(s), feld = $('#kampf'), text = $('#ktext'), knoepfe = $('#kattacken'), flucht = $('#kflucht'), arena = $('#arena'), fx = $('#kfx');
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, z = Math.random;
  let weiterJa = null, wahlJa = null;
  const warte = ms => new Promise(ja => { const t = setTimeout(fertig, ms); function fertig() { clearTimeout(t); weiterJa = null; ja(); } weiterJa = fertig; });
  const pause = ms => new Promise(ja => setTimeout(ja, ruhig ? Math.min(ms, 120) : ms));
  const sag = async t => { text.textContent = t; await warte(650 + t.length * 26); };
  feld.addEventListener('click', e => { if (!e.target.closest('button')) weiterJa?.(); });

  // Figuren passend zur Bildschirmgröße aufstellen, dann den Kampfplatz malen
  let platz = null;
  function stelleAuf() {
    const w = feld.clientWidth, h = feld.clientHeight, unten = $('#kunten').offsetHeight, hf = h - unten - 10, breit = Math.min(w, 1250), l = (w - breit) / 2, quer = h <= 480;
    const m = Math.round(Math.min(breit * .4, hf * (quer ? .6 : .43), 330)), mi = Math.round(Math.min(breit * .56, hf * (quer ? .86 : .62), 470));
    const wild = { x: l + breit * (quer ? .68 : .735), y: hf * (quer ? .72 : .56) }, ich = { x: l + Math.max(mi * .5 + 6, breit * .29), y: hf - 5 };
    const setze = (e, q, b) => { e.style.width = e.style.height = b + 'px'; e.style.left = q.x - b / 2 + 'px'; e.style.top = q.y - b + 'px'; };
    setze($('#kwild'), wild, Math.round(m * [1, 1.1, 1.22][platz.stufeWild])); setze($('#kich'), ich, Math.round(mi * [1, 1.03, 1.1][platz.stufe])); $('#tich').style.bottom = unten + 22 + 'px';
    maleSzene(platz.art, platz.zeit, $('#kbild'), $('#kvorn'), { w, h, hf, m, mi, wild, ich, el: platz.el, elw: platz.elw, saat: platz.saat });
    const d = Math.min(devicePixelRatio || 1, 2); fx.width = w * d; fx.height = h * d;
  }
  addEventListener('resize', () => { if (!feld.hidden) stelleAuf(); });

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
  const knopf = (klasse, oben, unten, wert, aus) => { const b = document.createElement('button'); b.className = klasse; b.disabled = aus; b.innerHTML = '<b></b><small></small>'; b.children[0].textContent = oben; b.children[1].textContent = unten; b.addEventListener('click', () => wahlJa?.(wert)); knoepfe.append(b); };
  const fang = $('#kfang'), wechsel = $('#kwechsel'), aktionen = $('#kaktionen');
  const vonHinten = id => `bilder/${id}-hinten.webp`;
  function maleKnoepfe(ich, w, lage) {
    knoepfe.innerHTML = ''; ich.att.forEach(a => knopf(a.el, a.name, hinweis(a, w), a, !a.rest));
    const da = lage.team.includes(w.id); fang.hidden = !!lage.trainer; fang.querySelector('span').textContent = da ? 'Hast du schon' : `Fangen (${lage.baelle})`; fang.disabled = da || !lage.baelle; flucht.textContent = lage.trainer ? 'Aufgeben' : 'Weglaufen';
    wechsel.textContent = 'Wechseln'; wechsel.disabled = !lage.team.some(id => id !== ich.platz && lage.stand[id].kp > 0); flucht.disabled = false;
  }
  const warteWahl = () => { feld.classList.add('dran'); knoepfe.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); return new Promise(ja => { wahlJa = a => { wahlJa = null; feld.classList.remove('dran'); document.activeElement?.blur(); ja(a); }; }); };
  // Wer soll rein? Bei muss gibt es kein Zurück.
  async function waehleMonster(ich, lage, muss) {
    knoepfe.innerHTML = ''; for (const id of lage.team) if (id !== ich.platz) { const st = lage.stand[id], s = artVon(id, st); knopf(s.el, s.name, st.kp ? `Lv. ${st.lvl} · ${st.kp} / ${maxKP(s.werte, st.lvl)} KP` : 'erschöpft', id, !st.kp); }
    fang.disabled = true; flucht.disabled = muss; wechsel.disabled = muss; wechsel.textContent = 'Zurück'; text.textContent = 'Wer soll kämpfen?'; return warteWahl();
  }
  flucht.addEventListener('click', () => wahlJa?.('flucht')); fang.addEventListener('click', () => wahlJa?.('fangen')); wechsel.addEventListener('click', () => wahlJa?.('wechseln'));
  // Pfeile wechseln den Knopf, 1 bis 4 wählen direkt, Leertaste überspringt Texte
  globalThis.kampfTaste = e => {
    const b = [...knoepfe.children, ...aktionen.children].filter(b => !b.disabled && !b.hidden), i = b.indexOf(document.activeElement);
    if (!wahlJa) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) weiterJa?.(); } return; }
    const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[e.key]; if (s) { e.preventDefault(); b[Math.max(0, Math.min(b.length - 1, i + s))].focus(); } else if (e.key >= '1' && e.key <= '4') { const k = knoepfe.children[e.key - 1]; if (k && !k.disabled) k.click(); } else if (e.key === 'Escape') flucht.click();
  };

  let gegner = 'Der wilde ';
  async function zug(a, von, auf, ev, ea, dirV) {
    await sag(`${ev.id === 'kwild' ? gegner : ''}${von.name} setzt ${a.name} ein!`);
    const r = fuehreAus(a, von, auf, z);
    if (r.art === 'daneben') { await spiele(ev, dirV, 260); return sag('Daneben!'); }
    if (r.art !== 'treffer') { await flug(r.art === 'heilen' ? 'heilen' : a.el, ev, ev, 14); zeige(); return sag(r.art === 'heilen' ? (r.wert ? `${von.name} heilt ${r.wert} KP.` : `${von.name} ist schon fit.`) : r.art === 'schutz' ? `${von.name} ist jetzt besser geschützt.` : `${von.name} greift jetzt stärker an.`); }
    spiele(ev, dirV, 260); await flug(a.el, ev, ea, 8 + a.staerke / 5); zeige(); await spiele(ea, 'getroffen', 420);
    if (r.voll) await sag('Volltreffer!');
    if (r.wirkung > 1) await sag('Das war sehr stark!'); else if (r.wirkung < 1) await sag('Das wirkt nur schwach ...');
  }
  // Sparkball fliegt, klappt auf, das Monster wird zum Funken, der Ball wackelt
  const laeuft = (e, bilder, opt) => ruhig ? Promise.resolve() : e.animate(bilder, { fill: 'forwards', ...opt }).finished.catch(() => {});
  async function wirf(w, ew, z) {
    const ball = $('#kball'), m = ew.offsetWidth, g = Math.max(46, m * .3), x = ew.offsetLeft + m / 2, y = ew.offsetTop + m, x0 = -g, y0 = y + m * .5, p = fangChance(w), ok = z() < p, wackler = ok ? 3 : 1 + Math.floor(z() * 2);
    ball.style.cssText = `width:${g}px;left:${x - g / 2}px;top:${y - g * 1.15}px`; ball.className = ''; ball.hidden = false;
    await laeuft(ball, [{ transform: `translate(${x0 - x}px,${y0 - y}px) rotate(-500deg) scale(.7)` }, { transform: `translate(${(x0 - x) / 2}px,${(y0 - y) / 2 - m * .55}px) rotate(-250deg)`, easing: 'ease-in' }, { transform: `translate(0,${-m * .35}px) rotate(0)` }], { duration: 620, easing: 'ease-out' });
    ball.className = 'offen'; const weg = laeuft(ew, [{ transform: 'none', filter: 'none', opacity: 1 }, { transform: 'scale(.5)', filter: 'brightness(4)', opacity: 1, offset: .5 }, { transform: 'scale(.05)', filter: 'brightness(6)', opacity: 0 }], { duration: 460 }); flug('heilen', ew, ew, 14); await weg; ew.style.opacity = 0; ball.className = 'voll'; await pause(160);
    await laeuft(ball, [{ transform: `translate(0,${-m * .35}px)` }, { transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-14px)', easing: 'ease-in' }, { transform: 'none' }], { duration: 480, easing: 'ease-in' });
    for (let i = 0; i < wackler; i++) { await pause(330); await laeuft(ball, [{ transform: 'rotate(0)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(17deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(0)' }], { duration: 430 }); }
    await pause(280);
    if (ok) { flug('heilen', ball, ball, 26); await laeuft(ball, [{ transform: 'none' }, { transform: 'scale(1.35) translateY(-12px)' }, { transform: 'none' }], { duration: 420 }); }
    else { ball.className = 'offen'; await pause(200); ball.hidden = true; ew.style.opacity = ''; flug(w.el, ew, ew, 18); await laeuft(ew, [{ transform: 'scale(.2)', filter: 'brightness(5)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1 }, { transform: 'none', filter: 'none', opacity: 1 }], { duration: 380 }); ew.getAnimations?.().forEach(a => a.cancel()); }
    return ok;
  }
  let zeige = () => {};
  // lage: { team, stand, baelle, x, y } wird im Kampf verändert, bei Trainern dazu trainer: { name, team: [[id, level], ...], arena }. Ergebnis: 'sieg', 'gefangen', 'flucht' oder 'niederlage'
  globalThis.kaempfe = async lage => {
    const { team, stand, trainer: t } = lage, reserve = t ? t.team.map(([id, l]) => trainerMonster(id, l)) : [], ei = $('#kich'), ew = $('#kwild'), ti = $('#tich'), tw = $('#twild'), drin = new Map();
    let ich, s, st, w = t ? reserve.shift() : wildesMonster(lage.y, z); gegner = t ? `${t.name}s ` : 'Der wilde ';
    const hole = id => { if (ich) { ich.schutz = ich.kraft = 0; } st = stand[id]; s = artVon(id, st); ich = drin.get(id) || kaempfer(s, st.lvl, st.kp, ATTACKEN[s.id]); drin.set(id, ich); ich.platz = id; ei.src = vonHinten(s.id); if (platz) platz.stufe = s.stufe || 0; ei.alt = s.name; ei.className = ''; ti.className = 'tafel ' + s.el; };
    const merke = () => { st.kp = ich.kp; };
    zeige = () => { balken(ti, ich, st.lvl >= MAX_LEVEL ? 1 : st.ep / epBis(st.lvl)); balken(tw, w); tw.querySelector('.rest').innerHTML = t ? t.team.map((_, i) => `<i class="${i < t.team.length - reserve.length - 1 ? 'aus' : ''}"></i>`).join('') : ''; };
    const wechsle = async id => { merke(); if (ich.kp > 0) await sag(`${ich.name}, komm zurück!`); hole(id); platz.el = s.el; stelleAuf(); await ei.decode().catch(() => {}); zeige(); await laeuft(ei, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 380 }); await sag(`Los, ${s.name}!`); };
    hole(team.find(id => stand[id].kp > 0) || team[0]);
    const zeigeGegner = () => { ew.src = `bilder/${w.id}.webp`; ew.alt = w.name; tw.className = 'tafel ' + w.el; ew.className = ''; if (platz) { platz.elw = w.el; platz.stufeWild = artVon(w.id).stufe || 0; } };
    platz = null; zeigeGegner(); ew.style.opacity = ''; ew.getAnimations?.().forEach(a => a.cancel()); $('#kball').hidden = true; maleKnoepfe(ich, w, lage); text.textContent = ''; platz = { art: t?.arena ? 'arena' : ortFuer(lage.x, lage.y), zeit: t?.arena ? 'tag' : zeitFuer(z), saat: 1 + Math.floor(z() * 1e6), el: s.el, elw: w.el, stufe: s.stufe || 0, stufeWild: artVon(w.id).stufe || 0 };
    feld.hidden = false; zeige(); await Promise.all([ei.decode(), ew.decode()].map(p => p.catch(() => {}))); stelleAuf(); feld.classList.add('los'); await pause(600); feld.classList.remove('los');
    let ende; const wildDran = () => zug(wildWahl(w, ich, z), w, ich, ew, ei, 'zurueck');
    if (t) { await sag(`${t.name} fordert dich heraus!`); await sag(`${t.name} schickt ${w.name} in den Kampf!`); } else await sag(`Ein wilder ${w.name} springt aus dem Gras!`);
    const erfahrung = async faktor => {
      const ep = Math.round(epFuerSieg(w.lvl) * faktor); await sag(`${s.name} bekommt ${ep} Erfahrung.`);
      const neu = bekommeEP(s, st, ep); ich.kp = st.kp; ich.lvl = st.lvl; ich.max = maxKP(s.werte, st.lvl); const n = kaempfer(s, st.lvl, st.kp, []); ich.ang = n.ang; ich.ver = n.ver; ich.tempo = n.tempo; zeige();
      if (neu.length) { flug('heilen', ei, ei, 22); await spiele(ei, 'jubel', 500); await sag(`${s.name} erreicht Level ${st.lvl}!`); } else await pause(350);
    };
    while (!ende) {
      maleKnoepfe(ich, w, lage); text.textContent = `Was soll ${s.name} tun?`; let a = await warteWahl();
      if (a === 'wechseln') { a = await waehleMonster(ich, lage, false); if (a === 'wechseln') continue; if (a !== 'flucht') { await wechsle(a); await wildDran(); a = null; } }
      if (a === 'flucht') { await sag(t ? 'Du gibst diesmal auf. Übung macht stark!' : 'Ihr lauft schnell weg.'); ende = 'flucht'; }
      else if (a === 'fangen') { lage.baelle--; maleKnoepfe(ich, w, lage); await sag('Du wirfst einen Sparkball!'); if (await wirf(w, ew, z)) ende = 'gefangen'; else { await sag(`Oh! ${w.name} ist wieder herausgesprungen.`); await wildDran(); } }
      else if (a) { const b = wildWahl(w, ich, z), reihe = [[a, ich, w, ei, ew, 'vor'], [b, w, ich, ew, ei, 'zurueck']]; if (!zuerst(ich, w, z)) reihe.reverse(); for (const [x, v, n, ev, ea, d] of reihe) if (v.kp > 0 && n.kp > 0) await zug(x, v, n, ev, ea, d); }
      merke();
      if (w.kp <= 0 && t) {
        ew.classList.add('weg'); await sag(`${gegner}${w.name} ist erschöpft!`); if (ich.kp > 0) await erfahrung(1.5);
        if (reserve.length) { w = reserve.shift(); await laeuft(ew, [{ opacity: 0 }, { opacity: 0 }], { duration: 60 }); zeigeGegner(); zeige(); await ew.decode().catch(() => {}); stelleAuf(); const a = laeuft(ew, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 380 }); await a; ew.getAnimations?.().forEach(a => a.cancel()); await sag(`${t.name} schickt ${w.name} in den Kampf!`); } else ende = 'sieg';
      } else if (w.kp <= 0) ende = 'sieg';
      if (!ende && ich.kp <= 0) { ei.classList.add('weg'); await sag(`${s.name} ist zu erschöpft zum Kämpfen.`); if (team.some(id => stand[id].kp > 0)) { const n = await waehleMonster(ich, lage, true); await wechsle(n); } else ende = 'niederlage'; }
    }
    if (ende === 'sieg' && t) await sag(`Du hast gegen ${t.name} gewonnen!`);
    else if (ende === 'sieg' || ende === 'gefangen') {
      if (ende === 'sieg') { ew.classList.add('weg'); await sag(`Der wilde ${w.name} zieht sich zurück. Gewonnen!`); }
      else { await sag(`Geschafft! ${w.name} gehört jetzt zu deinem Team!`); team.push(w.id); stand[w.id] = neuerStand(artVon(w.id), w.lvl); }
      await erfahrung(1);
    } else if (ende === 'niederlage') await sag('Ihr eilt zurück zum Heilhaus ...');
    feld.hidden = true; document.activeElement?.blur();
    return ende;
  };
}
