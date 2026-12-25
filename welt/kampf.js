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
  const KLEIN = .75; // so groß sind die Sparks im Kampf, 1 würde das Feld fast füllen
  let platz = null; const B3 = globalThis.Buehne3D, drei = () => !!B3?.aktiv(), vor = (a, b) => a.offsetLeft + a.offsetWidth / 2 < b.offsetLeft + b.offsetWidth / 2;
  function stelleAuf() {
    const w = feld.clientWidth, h = feld.clientHeight, unten = $('#kunten').offsetHeight, hf = h - unten - 10, breit = Math.min(w, 1250), l = (w - breit) / 2, quer = h <= 480;
    const m = Math.round(Math.min(breit * .4, hf * (quer ? .6 : .43), 330)), mi = Math.round(Math.min(breit * .56, hf * (quer ? .86 : .62), 470));
    if (drei()) { $('#tich').style.bottom = unten + 22 + 'px'; const d = Math.min(devicePixelRatio || 1, 2); fx.width = w * d; fx.height = h * d; return B3.aufstellen(w, h, h - unten - 8); }
    const wild = { x: l + breit * (quer ? .68 : .735), y: hf * (quer ? .72 : .56) }, ich = { x: l + Math.max(mi * .5 + 6, breit * .29), y: hf - 5 };
    // Kasten genau so groß wie der gemalte Spark. Er bleibt ganz im Bild (links, rechts, oben) und höchstens so breit wie erlaubt.
    const setze = (e, q, b, max, links, rechts, schild, eigen) => {
      const f = e.naturalWidth / e.naturalHeight || 1, weit = f > 1.6; if (weit) max *= eigen ? 1.2 : 1.35; // weite Flügel dürfen mehr Platz haben, sonst wird der ganze Spark zu klein
      let br = Math.min(b * Math.max(1, Math.min(f * .8, 1.6)), b * f, eigen && f < 1.4 ? max * .92 : max); let ho = Math.min(br / f, q.y - 6); br = ho * f; if (eigen) q.y = Math.min(q.y, eigen + ho * (weit ? .3 : .48)); // flache Sparks stehen höher, sonst verdeckt das eigene Schild den Kopf
      // Passt er nicht neben das Namensschild, dann darunter: größere der beiden Möglichkeiten
      if (schild && rechts - br < schild.x && q.y - ho < schild.y) { const neben = Math.min(br, rechts - schild.x), darunter = Math.min(br, (q.y - schild.y) * f); br = Math.max(neben, darunter); ho = br / f; if (neben >= darunter) links = Math.max(links, schild.x); }
      if (eigen && !weit) rechts = Math.max(links + br, Math.min(rechts, $('#tich').offsetLeft - 2)); // der Kopf schaut nach rechts und soll nicht hinter dem Schild stecken
      q.x = Math.max(links + br / 2, Math.min(rechts - br / 2, q.x)); q.br = br; e.style.width = Math.round(br) + 'px'; e.style.height = Math.round(ho) + 'px'; e.style.left = Math.round(q.x - br / 2) + 'px'; e.style.top = Math.round(q.y - ho) + 'px';
    }, tw = $('#twild'), hochkant = w < 600 && !quer;
    setze($('#kwild'), wild, Math.round(m * (.42 + groesseVon(platz.wild) * .44) * KLEIN), w * .56 * KLEIN, 4, w - 4, { x: tw.offsetLeft + tw.offsetWidth - 10, y: tw.offsetTop + tw.offsetHeight - 12 }); setze($('#kich'), ich, Math.round(mi * (.5 + groesseVon(platz.ich) * .3) * KLEIN), w * (hochkant ? .64 : .56) * KLEIN, 4, w - 4, null, hochkant && h - unten - 22 - $('#tich').offsetHeight); $('#tich').style.bottom = unten + 22 + 'px';
    maleSzene(platz.art, platz.zeit, $('#kbild'), $('#kvorn'), { w, h, hf, m, mi, wild, ich, el: platz.el, elw: platz.elw, saat: platz.saat, gebiet: platz.gebiet });
    const d = Math.min(devicePixelRatio || 1, 2); fx.width = w * d; fx.height = h * d;
  }
  // Sparks für den 3D-Kampfplatz laden, dann aufstellen. Klappt 3D nicht, wird wie früher gemalt.
  const stelleHin = async () => { if (drei()) await B3.stelle(platz.ich, platz.wild); stelleAuf(); };
  globalThis.kampfNeuAufstellen = () => { if (platz) stelleAuf(); };
  addEventListener('resize', () => { if (!feld.hidden) stelleAuf(); });

  // Schadenszahl springt aus dem getroffenen Spark
  const zahl = (e, t, klasse) => { const n = document.createElement('span'); n.className = 'schaden ' + klasse; n.textContent = t; n.style.left = e.offsetLeft + e.offsetWidth / 2 + 'px'; n.style.top = e.offsetTop + e.offsetHeight * .3 + 'px'; arena.append(n); setTimeout(() => n.remove(), 1100); };
  const jubel = e => ruhig ? null : beweg(e, [{ transform: 'none' }, { transform: 'translateY(-13%) scale(.96,1.05)' }, { transform: 'scale(1.05,.95)' }, { transform: 'translateY(-9%)' }, { transform: 'none' }], 620);
  const umfallen = (e, seite) => { if (ruhig) { e.style.opacity = 0; return; } return beweg(e, [{ transform: 'none', opacity: 1 }, { transform: `rotate(${seite * 5}deg) translateY(-4%)`, offset: .25 }, { transform: `rotate(${seite * 26}deg) translateY(22%) scale(.94)`, opacity: 1, offset: .75 }, { transform: `rotate(${seite * 30}deg) translateY(34%) scale(.9)`, opacity: 0 }], 720, 'ease-in').then(() => { e.style.opacity = 0; }); };

  const balken = (e, k, ep) => { const p = k.kp / k.max, b = e.querySelector('.kp i'); b.style.width = p * 100 + '%'; b.parentElement.style.setProperty('--kp', p * 100 + '%'); b.className = p > .5 ? '' : p > .22 ? 'gelb' : 'rot'; const nm = e.querySelector('b'); nm.textContent = k.name; e.querySelector('.lvl').textContent = 'Lv. ' + k.lvl; nm.style.fontSize = ''; for (let g = parseFloat(getComputedStyle(nm).fontSize); g > 11 && nm.scrollWidth > nm.clientWidth; g -= .5) nm.style.fontSize = g - 1 + 'px'; // lange Namen etwas kleiner statt abgeschnitten
    const n = e.querySelector('.zahl'); if (n) n.textContent = `${k.kp} / ${k.max} KP`; e.querySelector('.kp').setAttribute('aria-label', `${k.kp} von ${k.max} KP`); if (ep != null) e.querySelector('.ep i').style.width = ep * 100 + '%'; };
  // Schildchen für Zustände und veränderte Werte
  const marken = k => [...Object.keys(k.zustand).map(n => [ZUSTAND[n].name, n]), ...(k.liegt ? [['liegt', 'wirr']] : []), ...(k.muede ? [['müde', 'schlaf']] : []), ...(k.laedt ? [['lädt', 'laehm']] : []), ...(k.schild ? [['Schild ' + k.schild, 'gut']] : []), ...(k.block ? [['im Haus', 'gut']] : []), ...(k.unter ? [['unter der Erde', 'gut']] : []), ...(k.stachel ? [['Stacheln', 'gut']] : []), ...(k.geladen ? [['nächster ×2', 'gut']] : []), ...(k.halb ? [['nächster ½', 'schlecht']] : []), ...Object.keys(WERT).filter(w => k[w]).map(w => [`${WERT[w]} ${(k[w] > 0 ? '▲' : '▼').repeat(Math.abs(k[w]))}`, k[w] > 0 ? 'gut' : 'schlecht'])];
  const maleMarken = (e, k) => { const m = e.querySelector('.marken'); m.innerHTML = ''; for (const [t, art] of marken(k)) { const i = document.createElement('i'); i.className = art; i.textContent = t; m.append(i); } };
  const knopf = (klasse, oben, unten, wert, aus) => { const b = document.createElement('button'); b.className = klasse; b.disabled = aus; const n = document.createElement('b'); n.textContent = oben; b.append(n, ...[].concat(unten).map(t => { const s = document.createElement('small'); s.textContent = t; return s; })); b.addEventListener('click', () => wahlJa?.(wert)); knoepfe.append(b); };
  const fang = $('#kfang'), wechsel = $('#kwechsel'), aktionen = $('#kaktionen');
  const vonHinten = id => `bilder/${id}-hinten.webp`;
  function maleKnoepfe(ich, w, lage) {
    knoepfe.style.minHeight = ''; knoepfe.innerHTML = ''; ich.att.forEach(a => knopf(a.el + (a === ich.att[2] ? ' spezial' : ''), a.name, [], a, !a.rest));
    const da = lage.team.includes(w.id); fang.hidden = !!lage.trainer; fang.querySelector('span').textContent = da ? 'Hast du schon' : `Fangen (${lage.baelle})`; fang.disabled = da || !lage.baelle; flucht.textContent = lage.trainer ? 'Aufgeben' : 'Weglaufen';
    wechsel.textContent = 'Wechseln'; wechsel.disabled = !lage.team.some(id => id !== ich.platz && lage.stand[id].kp > 0); flucht.disabled = false;
  }
  const warteWahl = () => { feld.classList.add('dran'); knoepfe.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); return new Promise(ja => { wahlJa = a => { wahlJa = null; feld.classList.remove('dran'); document.activeElement?.blur(); ja(a); }; }); };
  // Wer soll rein? Bei muss gibt es kein Zurück.
  async function waehleMonster(ich, lage, muss) {
    knoepfe.style.minHeight = knoepfe.offsetHeight + 'px'; knoepfe.innerHTML = ''; for (const id of lage.team) if (id !== ich.platz) { const st = lage.stand[id], s = artVon(id, st); knopf(s.el, s.name, st.kp ? `Lv. ${st.lvl} · ${st.kp} / ${maxKP(s.werte, st.lvl)} KP` : 'erschöpft', id, !st.kp); }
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
  // Zeigt Meldungen der Reihe nach: Zahl oder Wort am Spark, kleine Szene, Text
  async function folgen(liste, bildVon) {
    for (const f of liste) {
      const e = bildVon(f.k); zeige();
      if (f.art === 'heilt') { if (f.wert) { zahl(e, '+' + f.wert, 'gut'); if (!ruhig) funkeln(e, 'heilen', 10); } } else if (f.wert) { zahl(e, f.wert, 'leicht'); if (!ruhig) { if (f.art === 'feuer') zustandFx(e, 'brand'); else if (f.art === 'pflanze') zustandFx(e, 'dorn'); beweg(e, [{ filter: 'none' }, { filter: 'brightness(3)' }, { filter: 'none' }], 260); } }
      else if (f.kurz) { zahl(e, f.kurz, 'wort ' + (f.art === 'gut' || f.hoch ? 'gut' : 'mies')); if (f.zustand && !ruhig) zustandFx(e, f.zustand); }
      await sag(f.text);
    }
  }
  async function zug(a, von, auf, ev, ea) {
    const v = vorZug(von, z), bildVon = k => k === von ? ev : ea; zeige();
    if (v.text) { if (v.wert) { zahl(ev, v.wert, ''); if (!ruhig) einschlagFx(ev, 'normal', 1); } else if (!ruhig && !v.darf) zustandFx(ev, von.zustand.schlaf ? 'schlaf' : von.zustand.laehm ? 'laehm' : 'wirr'); await sag(v.text); }
    if (!v.darf || a.pause) return;
    text.textContent = `${ev.id === 'kwild' ? gegner : ''}${von.name} setzt ${a.name} ein!`; const k = ev.id === 'kich' ? 'ich' : 'wild'; if (!drei() || ruhig) await warte(ruhig ? 1200 : 560); else if (!await B3.zeigeFilm(k, a.name)) { B3.kamera('nah', k); await warte(820); }
    const r = fuehreAus(a, von, auf, z), hilft = r.art !== 'treffer' && r.art !== 'daneben'; if (drei() && !hilft) B3.kamera(k === 'wild' && (a.staerke > 45 || z() < .35) ? 'umkehr' : 'basis'); // Selbsthilfe bleibt nah am Spark
    const seite = vor(ev, ea) ? 1 : -1, zurueck = () => { if (drei() && B3.sicht() !== 'basis') B3.kamera('basis'); };
    if (r.art === 'laden') { if (!ruhig) await hilfeFx(ev, 'kraft', a.el, 'Aufladen'); zurueck(); zeige(); return sag(r.text); }
    if (r.art === 'daneben') { if (!ruhig) { await attackeFx(a, ev, { offsetLeft: ea.offsetLeft + seite * ea.offsetWidth * .75, offsetTop: ea.offsetTop - ea.offsetHeight * .3, offsetWidth: ea.offsetWidth, offsetHeight: ea.offsetHeight, animate: () => ({ finished: Promise.resolve() }) }); if (!r.text) await beweg(ea, [{ transform: 'none' }, { transform: `translateX(${-seite * 16}%) rotate(${-seite * 5}deg)` }, { transform: 'none' }], 340); } zeige(); zahl(ea, r.text ? 'abgewehrt' : 'daneben', 'leicht'); return sag(r.text || 'Daneben!'); }
    if (r.art !== 'treffer') { if (!ruhig) await hilfeFx(ev, r.art, a.el, a.name); zurueck(); return folgen(r.folgen, bildVon); }
    const wucht = (a.staerke > 60 ? 2 : 1) + (r.wirkung > 1 ? .6 : 0) + (r.voll ? 1 : 0); if (!ruhig) await attackeFx(a, ev, ea);
    zeige(); const viele = r.hiebe.length > 1;
    for (const [i, h] of r.hiebe.entries()) {
      if (i) await pause(210); zahl(ea, h.wert || (r.folgen.some(f => f.kurz === 'Schild') ? 'Schild' : 'daneben'), h.voll ? 'voll' : !h.wert ? 'leicht' : r.wirkung > 1 ? 'stark' : r.wirkung < 1 ? 'leicht' : ''); if (ruhig || !h.wert) continue;
      if (viele) { einschlagFx(ea, a.el, .4, a); ruettle(4); beweg(ea, [{ transform: 'none', filter: 'none' }, { transform: `translate(${seite * 5}%,0) rotate(${(i % 2 ? -1 : 1) * 3}deg)`, filter: 'brightness(4) saturate(0)' }, { transform: 'none', filter: 'none' }], 200); }
      else { einschlagFx(ea, a.el, wucht, a); ruettle(5 + wucht * 4); await beweg(ea, [{ transform: 'none', filter: 'brightness(1)' }, { transform: `translate(${seite * (5 + wucht * 3)}%,${-seite * 2}%) scale(.95,1.03)`, filter: 'brightness(6) saturate(0)', offset: .12 }, { transform: `translate(${seite * (3 + wucht * 2)}%,0) scale(1.03,.96)`, filter: 'brightness(1)', offset: .3 }, { transform: `translate(${-seite * 2}%,0)`, filter: 'brightness(2.5)', offset: .45 }, { transform: `translate(${seite * 1.5}%,0)`, filter: 'brightness(1)', offset: .65 }, { transform: 'none', filter: 'none' }], 520); }
    }
    if (!ruhig) await pause(viele ? 380 : 180);
    if (drei() && !ruhig && r.wirkung > 1 && auf.kp > 0 && !r.folgen.length) { await pause(380); B3.kamera('nah', ea.id === 'kich' ? 'ich' : 'wild', 420); await pause(150); } // erst verpufft der Treffer, dann geht die Kamera hin
    if (r.voll) await sag('Volltreffer!');
    if (r.wirkung > 1) await sag('Das war sehr stark!'); else if (r.wirkung < 1) await sag('Das wirkt nur schwach ...');
    zurueck(); await folgen(r.folgen, bildVon);
  }
  // Sparkball: fliegt im Bogen, prallt am Spark ab, geht neben ihm auf und saugt ihn ein, fällt zu Boden und wackelt.
  // Alle Wege sind Verschiebungen von der Ruhelage am Boden, gedreht wird immer um die Mitte.
  const laeuft = (e, bilder, opt) => ruhig ? Promise.resolve() : e.animate(bilder, { fill: 'forwards', ...opt }).finished.catch(() => {});
  async function wirf(w, ew, z) {
    const ball = $('#kball'), m = ew.offsetWidth, g = Math.max(46, m * .3), x = ew.offsetLeft + m / 2, mh = ew.offsetHeight, y = ew.offsetTop + mh, p = fangChance(w), ok = z() < p, wackler = ok ? 3 : 1 + Math.floor(z() * 2);
    ball.style.cssText = `width:${g}px;left:${x - g / 2}px;top:${y - g * 1.05}px`; ball.className = ''; ball.hidden = false;
    const boden = y - g * .55, start = [-g * 1.5 - x, $('#arena').clientHeight * .8 - boden], treff = [-m * .1, -mh * .42], oben = [Math.min(m * .5, $('#arena').clientWidth - x - g * .7), -mh * .52];
    await laeuft(ball, wurfbogen(start, treff, m * .95, -1080, 0, 1.9, 1), { duration: 680, easing: 'cubic-bezier(.3,.5,.7,.9)' });
    if (!ruhig) { aufprall(x + treff[0], boden + treff[1], m); laeuft(ew, [{ transform: 'none' }, { transform: 'translate(5%,2%) scale(1.05,.93)' }, { transform: 'none' }], { duration: 200 }); }
    await laeuft(ball, wurfbogen(treff, oben, m * .24, 0, 360, 1, 1), { duration: 340, easing: 'ease-out' });
    await pause(90); ball.className = 'offen'; await pause(150);
    const wegX = oben[0], wegY = boden + oben[1] - (ew.offsetTop + ew.offsetHeight / 2); if (!ruhig) lichtstrahl(x + oben[0] - g * .1, boden + oben[1], ew, 620);
    await laeuft(ew, [{ transform: 'none', filter: 'none', opacity: 1 }, { transform: 'scale(1.04)', filter: 'brightness(5) saturate(.3)', opacity: 1, offset: .35 }, { transform: `translate(${wegX * .55}px,${wegY * .5}px) scale(.45)`, filter: 'brightness(6)', opacity: 1, offset: .75 }, { transform: `translate(${wegX}px,${wegY}px) scale(.04)`, filter: 'brightness(7)', opacity: 0 }], { duration: 620, easing: 'ease-in' });
    ew.style.opacity = 0; ball.className = 'voll'; await pause(220);
    // Fallen und zweimal aufspringen
    const fall = [], hops = [[0, .42, null], [.42, .74, .26], [.74, 1, .09]];
    for (const [von, bis, hoch] of hops) for (let i = 0; i <= 8; i++) { const t = i / 8, h = hoch === null ? oben[1] * (1 - t * t) : -mh * hoch * 4 * t * (1 - t), o = von + (bis - von) * t; fall.push({ offset: o, transform: `translate(${oben[0] * (1 - o)}px,${h}px) rotate(${-360 * o}deg)` }); }
    await laeuft(ball, fall, { duration: 760, easing: 'linear' }); ball.className = '';
    // Beim Wackeln rollt der Ball ein Stück hin und zurück
    const rolle = grad => ({ transform: `translateX(${grad * Math.PI / 180 * g / 2}px) rotate(${grad}deg)` });
    for (let i = 0; i < wackler; i++) { await pause(380); ball.className = 'voll'; await laeuft(ball, [0, -28, 22, -10, 0].map(rolle), { duration: 520, easing: 'ease-in-out' }); ball.className = ''; }
    await pause(380);
    if (ok) { funkeln(ball, 'heilen', 26); ball.className = 'voll'; await laeuft(ball, [{ transform: 'none' }, { transform: 'translateY(-10px) scale(1.18)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }); ball.className = ''; await pause(250); }
    else { ball.className = 'offen'; await pause(200); ball.hidden = true; ew.style.opacity = ''; funkeln(ew, w.el, 18); await laeuft(ew, [{ transform: 'translateY(38%) scale(.08)', filter: 'brightness(6)', opacity: 1 }, { transform: 'translateY(-5%) scale(1.1)', filter: 'brightness(2)', opacity: 1, offset: .6 }, { transform: 'none', filter: 'none', opacity: 1 }], { duration: 400, easing: 'ease-out' }); ew.getAnimations?.().forEach(a => a.animationName || a.cancel()); }
    return ok;
  }
  let zeige = () => {};
  // lage: { team, stand, baelle, x, y } wird im Kampf verändert, bei Trainern dazu trainer: { name, team: [[id, level], ...] }. Ergebnis: 'sieg', 'gefangen', 'flucht' oder 'niederlage'
  globalThis.kaempfe = async lage => {
    const { team, stand, trainer: t } = lage, reserve = t ? t.team.map(([id, l]) => trainerMonster(id, l)) : [], ei = $('#kich'), ew = $('#kwild'), ti = $('#tich'), tw = $('#twild'), drin = new Map();
    let ich, s, st, w = t ? reserve.shift() : wildesMonster(lage.y, z); gegner = t ? `${t.name}s ` : 'Der wilde ';
    const hole = id => { if (ich) frisch(ich); st = stand[id]; s = artVon(id, st); ich = drin.get(id) || kaempfer(s, st.lvl, st.kp, ATTACKEN[s.id]); drin.set(id, ich); ich.platz = id; ladeFx(ich.att); ei.src = vonHinten(s.id); if (platz) platz.ich = s.id; ei.alt = s.name; ei.className = ''; ei.style.opacity = ''; ti.className = 'tafel ' + s.el; };
    const merke = () => { st.kp = ich.kp; };
    zeige = () => { maleMarken(ti, ich); maleMarken(tw, w); ei.classList.toggle('unter', ich.unter); ew.classList.toggle('unter', w.unter); w.ruf = w.name === ich.name ? `Gegner ${w.name}` : ''; balken(ti, ich, st.lvl >= MAX_LEVEL ? 1 : st.ep / epBis(st.lvl)); balken(tw, w); tw.querySelector('.rest').innerHTML = t ? t.team.map((_, i) => `<i class="${i < t.team.length - reserve.length - 1 ? 'aus' : ''}"></i>`).join('') : ''; };
    const wechsle = async id => { merke(); if (ich.kp > 0) await sag(`${ich.name}, komm zurück!`); hole(id); platz.el = s.el; if (!ruhig) ei.style.opacity = 0; await ei.decode().catch(() => {}); await stelleHin(); zeige(); if (!ruhig) await ausBall(ei, $('#kball'), -1); await sag(`Los, ${s.name}!`); };
    hole(team.find(id => stand[id].kp > 0) || team[0]);
    const zeigeGegner = () => { ladeFx(w.att); ew.src = `bilder/${w.id}.webp`; ew.alt = w.name; tw.className = 'tafel ' + w.el; const st = stufeVon(w.id), sr = tw.querySelector('.stufe'); sr.textContent = st.name; sr.style.setProperty('--s', st.farbe); ew.className = ''; if (platz) { platz.elw = w.el; platz.wild = w.id; } };
    platz = null; zeigeGegner(); ew.style.opacity = ''; ew.getAnimations?.().forEach(a => a.animationName || a.cancel()); $('#kball').hidden = true; maleKnoepfe(ich, w, lage); text.textContent = ''; platz = { gebiet: gebietVon(lage.y).stil, art: ortFuer(lage.x, lage.y), zeit: zeitFuer(z), saat: 1 + Math.floor(z() * 1e6), el: s.el, elw: w.el, ich: s.id, wild: w.id };
    arena.style.visibility = 'hidden'; feld.hidden = false; zeige(); if (B3) try { B3.baue(platz); } catch (e) { console.warn('3D-Kampfplatz', e); } await Promise.all([ei.decode(), ew.decode()].map(p => p.catch(() => {}))); await stelleHin(); if (drei() && !ruhig) { B3.kamera('weit'); B3.kamera('basis', null, 1500); } arena.style.visibility = ''; // erst zeigen, wenn alles an seinem Platz steht
    if (!ruhig) { ei.style.opacity = 0; if (t) ew.style.opacity = 0; else { await beweg(ew, [{ transform: 'translate(70%,-30%) scale(.8)', opacity: 0 }, { transform: 'translate(30%,-42%)', opacity: 1, offset: .45 }, { transform: 'scale(1.08,.9)', offset: .8 }, { transform: 'none' }], 560); staub(ew); } }
    let ende; const waehle = () => zwang(w) || wildWahl(w, ich, z), wildDran = () => zug(waehle(), w, ich, ew, ei);
    // Brand, Dornen und Ähnliches am Rundenende. Wer schon gewonnen hat, dem passiert nichts mehr.
    const rundeAus = async () => { for (const [k, n] of [[w, ich], [ich, w]]) if (k.kp > 0 && n.kp > 0) await folgen(rundenEnde(k), () => k === w ? ew : ei); zeige(); };
    if (t) { await sag(`${t.name} fordert dich heraus!`); if (!ruhig) await ausBall(ew, $('#kball'), 1); await sag(`${t.name} schickt ${w.name} in den Kampf!`); } else if (stufeVon(w.id) === STUFEN.selten) { if (!ruhig) funkeln(ew, 'heilen', 34); await sag(`Wow, ein seltener ${w.name} springt aus dem Gras!`); } else await sag(`Ein wilder ${w.name} springt aus dem Gras!`);
    if (drei()) B3.kamera('basis'); if (!ruhig) await ausBall(ei, $('#kball'), -1); await sag(`Los, ${s.name}!`);
    const erfahrung = async faktor => {
      const ep = Math.round(epFuerSieg(w.lvl) * faktor); await sag(`${s.name} bekommt ${ep} Erfahrung.`);
      const neu = bekommeEP(s, st, ep); ich.kp = st.kp; ich.lvl = st.lvl; ich.max = maxKP(s.werte, st.lvl); const n = kaempfer(s, st.lvl, st.kp, []); ich.ang = n.ang; ich.ver = n.ver; ich.tempo = n.tempo; zeige();
      if (neu.length) { if (drei()) B3.kamera('nah', 'ich'); funkeln(ei, 'heilen', 26); await jubel(ei); await sag(`${s.name} erreicht Level ${st.lvl}!`); } else await pause(350);
    };
    while (!ende) {
      maleKnoepfe(ich, w, lage); let a = zwang(ich); if (!a) { text.textContent = `Was soll ${s.name} tun?`; a = await warteWahl(); }
      if (a === 'wechseln') { a = await waehleMonster(ich, lage, false); if (a === 'wechseln') continue; if (a !== 'flucht') { await wechsle(a); await wildDran(); a = null; } }
      if (a === 'flucht') { await sag(t ? 'Du gibst diesmal auf. Übung macht stark!' : 'Ihr lauft schnell weg.'); ende = 'flucht'; }
      else if (a === 'fangen') { lage.baelle--; maleKnoepfe(ich, w, lage); await sag('Du wirfst einen Sparkball!'); if (await wirf(w, ew, z)) ende = 'gefangen'; else { await sag(`Oh! ${w.name} ist wieder herausgesprungen.`); await wildDran(); } }
      else if (a) { const b = waehle(), reihe = [[a, ich, w, ei, ew], [b, w, ich, ew, ei]]; if (!zuerst(ich, w, z, a, b)) reihe.reverse(); for (const [x, v, n, ev, ea] of reihe) if (v.kp > 0 && n.kp > 0) await zug(x, v, n, ev, ea); }
      if (!ende) await rundeAus(); merke();
      if (w.kp <= 0 && t) {
        await umfallen(ew, 1); await sag(`${gegner}${w.name} ist erschöpft!`); if (ich.kp > 0) await erfahrung(1.5);
        if (reserve.length) { w = reserve.shift(); zeigeGegner(); if (!ruhig) ew.style.opacity = 0; zeige(); await ew.decode().catch(() => {}); await stelleHin(); if (ruhig) ew.style.opacity = ''; else await ausBall(ew, $('#kball'), 1); await sag(`${t.name} schickt ${w.name} in den Kampf!`); } else ende = 'sieg';
      } else if (w.kp <= 0) ende = 'sieg';
      if (!ende && ich.kp <= 0) { await umfallen(ei, -1); await sag(`${s.name} ist zu erschöpft zum Kämpfen.`); if (team.some(id => stand[id].kp > 0)) { const n = await waehleMonster(ich, lage, true); await wechsle(n); } else ende = 'niederlage'; }
    }
    if (ende === 'sieg' && t) await sag(`Du hast gegen ${t.name} gewonnen!`);
    else if (ende === 'sieg' || ende === 'gefangen') {
      if (ende === 'sieg') { await umfallen(ew, 1); await sag(`Der wilde ${w.name} zieht sich zurück. Gewonnen!`); }
      else { await sag(`Geschafft! ${w.name} gehört jetzt zu deinem Team!`); team.push(w.id); stand[w.id] = neuerStand(artVon(w.id), w.lvl); }
      await erfahrung(1);
    } else if (ende === 'niederlage') await sag('Ihr eilt zurück zum Heilhaus ...');
    feld.hidden = true; document.activeElement?.blur();
    return ende;
  };
}
