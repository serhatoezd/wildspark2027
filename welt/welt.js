// Ablauf der Welt: laufen, ansprechen, Kamera, Bild für Bild zeichnen.
bilderBereit.then(() => {
  let zeit = 0;
  const $ = s => document.querySelector(s), cv = $('#welt'), g = cv.getContext('2d'), oben = $('#oben'), go = oben.getContext('2d'), SPEICHER = 'wildspark-welt';
  // Testmodus (Adresse mit #test): alle Sparks und alle Entwicklungen sind im Team, man startet vor dem Waldtor, mit #tempel vor dem Sonnentempel, mit #sonnensaal mitten darin. Gespeichert wird nichts, der echte Spielstand bleibt unberührt.
  const istTest = () => ['#test', '#tempel', '#sonnensaal'].find(h => h === location.hash), test = istTest(); addEventListener('hashchange', () => { if (istTest() !== test) location.reload(); });
  const ich = { ...START, ...laden(), vx: 0, vy: 0, t: 1, schritt: 0 };
  setzePartner(ich.partner);
  for (const l of LEGENDEN) if (ich.team?.includes(l.id)) legendenWeg.add(l.id); else if (legendeBei(ich.x, ich.y)) ich.y = l.y + 2; // wer gerade auf seinem Platz stand, rückt weiter
  if (!frei(ich.x, ich.y) || !DIR[ich.dir]) Object.assign(ich, START);
  ich.vx = ich.x; ich.vy = ich.y;
  const leute = LEUTE.map(l => ({ ...l, blick: l.dir })), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function testStand(s) {
    const partner = STARTER.some(x => x.id === s.partner) ? s.partner : STARTER[0].id, reihe = [partner, ...STARTER.map(x => x.id).filter(id => id !== partner)];
    const team = (test === '#test' ? [LEGENDEN[0].id] : []).concat(reihe.flatMap(id => [id, ...(FORMEN[id] || []).filter(Boolean).map(f => f.id)])); // jede Entwicklung als eigener Spark
    const lvl = test === '#test' ? 15 : 22, ort = { '#test': { x: 20, y: 3 }, '#tempel': { ...WEGE.tempel.A, gesehen: ['wueste'] }, '#sonnensaal': { x: 43, y: TEMPEL + 13, gesehen: ['wueste', 'tempel'] } }[test];
    return { ...ort, dir: 'up', partner, folgt: test === '#test' ? team[0] : team[2], team, stand: Object.fromEntries(team.map(id => [id, { lvl, ep: epBis(lvl) - 1, kp: 999 }])) };
  }
  function laden() { const s = ladeEcht(); return test ? testStand(s) : s; }
  function ladeEcht() { try { const s = neueNamen(JSON.parse(localStorage.getItem(SPEICHER))); if (Number.isInteger(s?.x) && Number.isInteger(s?.y)) return { x: s.x, y: s.y, dir: s.dir, partner: s.partner, folgt: s.folgt, stand: s.stand, gewesen: s.gewesen, gesehen: s.gesehen, heim: s.heim, team: s.team, baelle: s.baelle ?? s.glaeser, funde: s.funde }; } catch {} return {}; }
  // Level, Erfahrung und KP merkt sich jeder Starter einzeln
  const stand = Object.fromEntries(STARTER.map(s => [s.id, heilerStand(s, ich.stand?.[s.id])])), team = test ? ich.team : heilesTeam(ich.team, partnerId);
  for (const id of team) stand[id] = heilerStand(artVon(id), ich.stand?.[id]);
  if (team.length && !team.some(id => stand[id].kp > 0)) stand[team[0]].kp = 1;
  let funde = Array.isArray(ich.funde) ? ich.funde.filter(f => DINGE.some(d => d.fund === f)) : [];
  let gesehen = Array.isArray(ich.gesehen) ? ich.gesehen.filter(x => GEBIETE.some(g => g.id === x)) : ich.gewesen ? ['schnee'] : [], heim = HAEUSER.some(h => h.heil && h.id === ich.heim) ? ich.heim : 'heilhaus';
  let baelle = Number.isInteger(ich.baelle) ? Math.max(0, Math.min(MAX_BAELLE, ich.baelle)) : MAX_BAELLE;
  // Wer mitläuft, darf jeder Spark aus dem Team sein. partnerId bleibt der Starter.
  let folgt = team.includes(ich.folgt) ? ich.folgt : partnerId;
  // Er läuft immer auf das Feld, das ich gerade verlassen habe
  const er = { x: 0, y: 0, ax: 0, ay: 0, dir: 'down', schritt: 0, still: 0, jubel: -1e9 }, wer = () => folgt && artVon(folgt, stand[folgt]), starter = () => artVon(partnerId, stand[partnerId]);
  const zuMir = () => { const x = ich.x - er.x, y = ich.y - er.y; return !x && !y ? 'down' : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'; };
  function stellePartner() {
    const [a, b] = DIR[ich.dir], n = [[-a, -b], [b, a], [-b, -a], [a, b]].find(([i, j]) => frei(ich.x + i, ich.y + j)) || [0, 0];
    er.x = er.ax = ich.x + n[0]; er.y = er.ay = ich.y + n[1]; er.dir = zuMir();
  }
  if (partnerId) stellePartner();
  const sichern = () => { if (test) return; try { localStorage.setItem(SPEICHER, JSON.stringify({ x: ich.x, y: ich.y, dir: ich.dir, partner: partnerId, folgt, stand, team, baelle, gesehen, heim, funde })); } catch {} };

  // Bilder des Gebiets vormalen. Nur das aktuelle bleibt im Speicher, sonst wird es fürs Handy zu viel.
  let jung, gebiet, stil, boden, baeume, stein, busch, zaun, schild, tor, gras, haus, baumListe, dingBild, waldBaeume, waldKram, wueste;
  const breit = () => gebiet.breit || KW;
  const punkt = v => Math.round(v * FELD) / FELD;
  const stunde = () => gebietVon(ich.y).innen ? 'tag' : TAGESZEIT(); // in den Höhlen ist es immer gleich hell
  function ladeGebiet() {
    if (gebiet === gebietVon(ich.y) && tageszeit === stunde()) return; tageszeit = stunde(); if (boden) boden.c.width = 0; gebiet = gebietVon(ich.y); stil = STIL[gebiet.stil];
    const teil = (n, sp) => maleTeil(stil, n, sp), schnee = gebiet.stil === 'schnee'; boden = maleBoden(gebiet); wueste = gebiet.stil === 'sand' && ['palme', 'palme2', 'kaktus', 'kugelkaktus', 'saeule'].map(n => teil(n)); baeume = wueste || (schnee ? [teil('baum'), teil('tanne')] : [teil('baum'), teil('tanne2')]); jung = teil('jung'); baumListe = baeumeVon(gebiet.von, gebiet.bis);
    // Im Flüsterwald stehen alte Eichen, am Uferweg Birken
    waldBaeume = gebiet.id === 'weite' ? [teil('eiche'), teil('tanne')] : gebiet.id === 'see' ? [teil('birke'), baeume[0]] : ['bluete', 'hain'].includes(gebiet.id) ? [teil('birke'), teil('apfel')] : null;
    waldKram = waldBaeume && [teil('stumpf'), teil('pilze')];
    dingBild = DINGE.filter(d => gebietVon(d.y) === gebiet).map(d => ({ d, b: teil(d.teil) }));
    stein = teil('stein'); busch = teil('busch'); zaun = teil('zaun'); schild = { schild: teil('schild') }; if (schnee) Object.assign(schild, { schneemann: teil('schneemann'), laterne: teil('laterne') }); tor = gebiet.tor ? teil(gebiet.id === 'gruen' ? 'treppe' : 'tor') : null;
    gras = teil('grasvorn'); haus = HAEUSER.filter(h => gebietVon(h.y) === gebiet).map(h => ({ ...maleHaus(stil, h), u: h.y + h.h, o: h }));
  }
  ladeGebiet();
  // Die Welt wird klein gemalt (16 Punkte je Feld) und in ganzen Bildschirmpunkten vergrößert. Schilder mit Schrift liegen scharf darüber (#oben).
  let FEIN = 3; // Leinwandpunkte je Weltpunkt: 3, weil die Figuren eineinhalbmal so fein sind (2 Punkte je Figurenpunkt)
  let B = 0, H = 0, F = 48, dpr = 1, wb = 0, wh = 0;
  function groesse() {
    dpr = Math.min(devicePixelRatio || 1, 2); B = innerWidth; H = innerHeight; let z = pixelMass(Math.min(48, Math.max(32, Math.min(B / 12, H / 12))) / FELD, Math.max(B / breit(), H / (gebiet.bis - gebiet.von)) / FELD);
    // Vielfache von 3 Bildschirmpunkten halten alle Figurenpunkte gleich groß. Weicht das zu stark von der gewünschten Größe ab, bleibt es bei n.
    { const d = devicePixelRatio || 1, n = Math.round(z * d), m = Math.max(1, Math.round(n / 3)) * 3, deckt = m / d * FELD * breit() >= B && m / d * FELD * (gebiet.bis - gebiet.von) >= H; FEIN = Math.abs(m / n - 1) < .24 && deckt ? 3 : n; if (FEIN === 3) z = m / d; }
    F = z * FELD;
    wb = Math.min(breit() * FELD, Math.ceil(B / z)); wh = Math.min((gebiet.bis - gebiet.von) * FELD, Math.ceil(H / z)); RASTER = FELD * FEIN; cv.width = wb * FEIN; cv.height = wh * FEIN; cv.style.width = wb * z + 'px'; cv.style.height = wh * z + 'px'; oben.width = B * dpr; oben.height = H * dpr;
  }
  addEventListener('resize', groesse); groesse();

  // Eingabe
  const tasten = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
  const gedrueckt = []; let daumen = null, tipp = null, rennt = false;
  const weg = d => { const i = gedrueckt.indexOf(d); if (i >= 0) gedrueckt.splice(i, 1); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (kampfAn) { kampfTaste(e); return; }
    if (!evo.hidden) return;
    if (!wahl.hidden) { wahlTaste(e); return; }
    if (!teamBild.hidden) { if (e.key === 'Escape' || e.key.toLowerCase() === 't') schliesseTeam(); return; }
    if (!kartenBild.hidden) { if (e.key === 'Escape' || e.key.toLowerCase() === 'k') schliesseKarte(); return; }
    if (e.key.toLowerCase() === 'k' && !rede) { oeffneKarte(); return; }
    if (e.key.toLowerCase() === 't' && !rede) { oeffneTeam(); return; }
    const d = tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d) { e.preventDefault(); if (!e.repeat) { weg(d); gedrueckt.push(d); tipp = d; halt(); } }
    else if (e.key === ' ' || e.key === 'Enter') { if (rede?.fragt) return; e.preventDefault(); if (!e.repeat) aktion(); }
    if (e.key === 'Shift') rennt = true;
  });
  addEventListener('keyup', e => { const d = tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) weg(d); if (e.key === 'Shift') rennt = false; });
  const loslassen = () => { gedrueckt.length = 0; tipp = null; rennt = false; halt(); fingerWeg(); };
  addEventListener('blur', loslassen); document.addEventListener('visibilitychange', () => document.hidden && loslassen());
  // Finger: irgendwo ziehen lenkt (das Kreuz kommt zum Finger), kurz tippen läuft dorthin
  const kreuz = $('#kreuz'), zeigeDaumen = () => { kreuz.dataset.dir = daumen || ''; };
  let finger = null, neben = null, route = [], ziel = null, kameraX = 0, kameraY = 0;
  const halt = () => { route = []; ziel = null; }, waag = d => d === 'left' || d === 'right';
  function lenke(e) {
    const f = finger; let x = e.clientX - f.mx, y = e.clientY - f.my; const l = Math.hypot(x, y);
    if (!f.an) { if (l < 14) return; f.an = true; halt(); }
    if (l > 58) { const k = (l - 58) / l; f.mx += x * k; f.my += y * k; x -= x * k; y -= y * k; }
    if (!f.kreuz) kreuz.style.opacity = .35;
    kreuz.style.translate = `${f.mx - f.hx}px ${f.my - f.hy}px`;
    if (l < 9) return;
    const ax = Math.abs(x), ay = Math.abs(y), quer = daumen ? (waag(daumen) ? ax * 1.35 > ay : ax > ay * 1.35) : ax > ay, h = x > 0 ? 'right' : 'left', v = y > 0 ? 'down' : 'up';
    daumen = quer ? h : v; neben = quer ? (ay > ax * .4 ? v : null) : ax > ay * .4 ? h : null; zeigeDaumen();
  }
  const fingerWeg = () => { finger = daumen = neben = null; kreuz.style.translate = kreuz.style.opacity = ''; zeigeDaumen(); };
  function fingerAn(e, amKreuz) {
    if (finger || e.button > 0) return; e.preventDefault();
    const r = kreuz.getBoundingClientRect(), hx = r.left + r.width / 2, hy = r.top + r.height / 2;
    finger = { id: e.pointerId, hx, hy, mx: amKreuz ? hx : e.clientX, my: amKreuz ? hy : e.clientY, x: e.clientX, y: e.clientY, seit: performance.now(), an: amKreuz, kreuz: amKreuz };
    if (amKreuz) { halt(); lenke(e); tipp = daumen; }
  }
  kreuz.addEventListener('pointerdown', e => fingerAn(e, true));
  cv.addEventListener('pointerdown', e => fingerAn(e, false));
  addEventListener('pointermove', e => { if (finger?.id === e.pointerId) lenke(e); });
  addEventListener('pointerup', e => { if (finger?.id !== e.pointerId) return; const f = finger; fingerWeg(); if (!f.an && performance.now() - f.seit < 400) getippt(f.x, f.y); });
  addEventListener('pointercancel', e => { if (finger?.id === e.pointerId) fingerWeg(); });
  function getippt(sx, sy) {
    if (rede) { if (!rede.fragt) weiter(); return; }
    halt(); let x = Math.floor(sx / F + kameraX), y = Math.floor(sy / F + kameraY);
    if (!wasDa(x, y) && wasDa(x, y + 1)) y++; // Köpfe ragen ins Feld darüber
    const ding = wasDa(x, y) && !(x === ich.x && y === ich.y), von = new Map([[ich.x + ',' + ich.y, null]]), reihe = [[ich.x, ich.y]]; let best = null, wert = Infinity;
    for (const [a, b] of reihe) {
      const w = Math.abs(a - x) + Math.abs(b - y); if (w < wert) { wert = w; best = [a, b]; } if (w <= (ding ? 1 : 0)) break;
      for (const d in DIR) { const u = a + DIR[d][0], v = b + DIR[d][1], k = u + ',' + v; if (!von.has(k) && !('iq'.includes(KARTE[b][a]) && reihe[0][0] + ',' + reihe[0][1] !== a + ',' + b) && frei(u, v) && !(gesperrt(u, v) && v < b)) { von.set(k, [a, b, d]); reihe.push([u, v]); } }
    }
    for (let p = von.get(best.join()); p; p = von.get(p[0] + ',' + p[1])) route.unshift(p[2]);
    const richtung = ding && wert === 1 ? Object.keys(DIR).find(d => best[0] + DIR[d][0] === x && best[1] + DIR[d][1] === y) : null;
    ziel = { x: richtung ? x : best[0], y: richtung ? y : best[1], dir: richtung };
  }
  $('#aktion').addEventListener('pointerdown', e => { e.preventDefault(); aktion(); });
  $('#aktion').addEventListener('click', e => { if (e.detail === 0) aktion(); });
  const lauf = $('#rennen'), rennUm = () => lauf.setAttribute('aria-pressed', lauf.getAttribute('aria-pressed') !== 'true');
  lauf.addEventListener('pointerdown', e => { e.preventDefault(); rennUm(); }); lauf.addEventListener('click', e => { if (e.detail === 0) rennUm(); });
  addEventListener('contextmenu', e => e.preventDefault());

  // Gespräche
  const box = $('#rede'), rname = $('#name'), rtext = $('#text'); let rede = null;
  const partnerDa = (x, y) => partnerId && er.x === x && er.y === y;
  function wasDa(x, y) { return wasIst(x, y) || (partnerDa(x, y) ? { partner: true, name: wer().name, text: [wer().partner[(Math.random() * 3) | 0]] } : undefined); }
  function sprich(o, danach) { rede = { o, i: 0, n: 0, danach }; rname.textContent = o.name || ''; rname.hidden = !o.name; $('#antwort').hidden = true; box.hidden = false; zeigeText(); }
  function aktion() {
    if (kampfAn || !evo.hidden || !wahl.hidden || !teamBild.hidden || !kartenBild.hidden) return;
    if (rede) return weiter();
    if (ich.t < 1) return;
    const [a, b] = DIR[ich.dir], o = wasDa(ich.x + a, ich.y + b); if (!o) return;
    if (o.partner) { er.jubel = zeit; er.dir = zuMir(); }
    if (o.id === 'linde') lindeSpricht(o);
    else if (o.tor) reise('G');
    else if (o.hinein) reise('H');
    else if (o.fund) { // Schatzkiste
      if (!partnerId || funde.includes(o.fund)) sprich({ text: [partnerId ? 'Die Kiste ist leer.' : 'Eine alte Kiste. Sie klemmt.'] });
      else { funde.push(o.fund); const s = wer(), neu = bekommeEP(s, stand[folgt], o.ep); sichern(); zeigeAbzeichen(); er.jubel = zeit; funken(ich.x + DIR[ich.dir][0] + .5, ich.y + DIR[ich.dir][1] + .3); sprich({ text: ['Du öffnest die alte Kiste. Darin funkelt es!', `Funkelstaub! ${s.name} bekommt ${o.ep} Erfahrung.`, ...(neu.length ? [`${s.name} ist jetzt Level ${neu.at(-1)}!`] : [])] }); }
    }
    else if (o.heil && partnerId) sprich({ name: o.id === 'berghaus' ? 'Berg-Heilhaus' : 'Heilhaus', text: [team.length > 1 ? 'Willkommen! Wir kümmern uns um dein Team.' : `Willkommen! Wir kümmern uns um ${wer().name}.`, `Alle wieder topfit! Und du hast wieder ${MAX_BAELLE} Sparkbälle.`] }, heilen);
    else if (o.laden && partnerId) sprich({ name: o.id === 'ballstube' ? 'Ballstube' : 'Sparkball-Werkstatt', text: [...o.text, baelle < MAX_BAELLE ? `Bitte schön, deine Tasche ist wieder voll: ${MAX_BAELLE} Sparkbälle!` : `Du hast schon ${MAX_BAELLE} Sparkbälle, mehr passen nicht in deine Tasche.`] }, () => { baelle = MAX_BAELLE; sichern(); });
    else if (o.heilt && partnerId) sprich({ name: o.name, text: [...o.text, 'Alle wieder topfit! Und deine Sparkbälle sind auch wieder voll.'] }, heilen);
    else if (LEGENDEN.includes(o)) sprich({ text: o.text, frage: ['Kämpfen!', 'Noch nicht'] }, ja => ja && begegnung(null, o));
    else if (STARTER.includes(o) && !partnerId) sprich({ name: o.name, text: [...o.text, 'Dr. Linde vor dem Labor kann dir mehr erzählen.'] });
    else sprich(o);
    const l = leute.find(l => l.id === o.id); if (l) { l.blick = { up: 'down', down: 'up', left: 'right', right: 'left' }[ich.dir]; l.bis = Infinity; rede.l = l; }
  }
  // Durch ein Tor (G), einen Ausgang (A) oder einen Weg (N, O, W) ins nächste Gebiet
  async function reise(feld) {
    if (kampfAn) return; const ziel = WEGE[gebiet.id][feld]; if (ziel.erst && !gesehen.includes(ziel.erst)) { loslassen(); sprich({ text: ziel.zu }); return; }
    kampfAn = true; loslassen(); const bl = $('#blende'), pause = ms => new Promise(ja => setTimeout(ja, ms));
    if (!ruhig) { bl.classList.add('reise'); await pause(420); }
    Object.assign(ich, { x: ziel.x, y: ziel.y, dir: ziel.dir, t: 1 }); ich.vx = ich.x; ich.vy = ich.y; ladeGebiet(); groesse(); stellePartner(); ruheSchritte = 5; sichern(); await pause(60); bl.classList.remove('reise'); kampfAn = false; ortPruefen();
    const id = gebiet.id, neu = id !== 'gruen' && !gesehen.includes(id); if (neu) { gesehen.push(id); sichern(); }
    if (neu && id === 'weite') sprich({ text: ['Hinter dem Waldtor rauschen überall die Bäume.', 'Das ist Route 2, der Flüsterwald! Folge dem Weg nach Norden, dann kommst du in die Stadt Goldhain.'] });
    if (neu && id === 'see') sprich({ text: ['Vor dir glitzert ein großer See. Das ist Route 3, der Uferweg!', 'Er führt nach Norden in die Hafenstadt Perlhafen. Die wilden Sparks hier haben Level 10 bis 12.'] });
    if (neu && GRUSS[id]) sprich({ text: GRUSS[id] });
    if (neu && id === 'bluete') sprich({ text: ['Hier duftet es nach Honig! Das ist Route 5, die Honigwiese.', 'Im Norden liegt Blütental, die Stadt der Blumen. Die wilden Sparks hier haben Level 9 bis 11.'] });
    if (neu && id === 'schnee') { sprich({ text: ['Hinter dem Bergtor führt ein Pfad hoch in die Berge. Alles ist weiß!', 'Willkommen auf Route 4, den Frostgipfeln! Die wilden Sparks sind hier stärker als im Tal.', 'Das rote Berg-Heilhaus mit dem Plus findest du gleich rechts oben am Weg.'] }); }
  }
  function lindeSpricht(o) {
    if (!partnerId) return sprich(o, oeffneWahl);
    sprich({ name: o.name, text: [`${starter().name} sieht glücklich aus! Ihr zwei passt gut zusammen.`, 'Möchtest du lieber mit einem anderen Partner losziehen?'], frage: ['Tauschen', 'Nein, passt so'] }, ja => ja && oeffneWahl());
  }
  function zeigeText() { rede.voll = rede.o.text[rede.i]; rede.n = ruhig ? rede.voll.length : 0; rtext.textContent = rede.voll.slice(0, rede.n); $('#ansage').textContent = (rede.o.name ? rede.o.name + ': ' : '') + rede.voll; box.classList.remove('fertig'); if (ruhig) textFertig(); }
  function textFertig() {
    rede.n = rede.voll.length; rtext.textContent = rede.voll;
    if (rede.o.frage && rede.i === rede.o.text.length - 1) { rede.fragt = true; const a = $('#antwort'); a.hidden = false; [...a.children].forEach((b, i) => { b.textContent = rede.o.frage[i]; }); a.children[0].focus({ preventScroll: true }); }
    else box.classList.add('fertig');
  }
  function weiter() {
    if (rede.fragt) return;
    if (rede.n < rede.voll.length) return textFertig();
    if (++rede.i < rede.o.text.length) return zeigeText();
    schliesse(true);
  }
  function schliesse(ja) { const r = rede; if (r.l) r.l.bis = zeit + 1500; rede = null; box.hidden = true; document.activeElement?.blur(); r.danach?.(ja); }
  box.addEventListener('click', () => rede && weiter());
  [...$('#antwort').children].forEach((b, i) => b.addEventListener('click', e => { e.stopPropagation(); if (rede?.fragt) schliesse(i === 0); }));

  // Starter auswählen
  const wahl = $('#wahl'), karten = $('#karten'); let gewaehlt = 0;
  karten.innerHTML = STARTER.map(s => `<button class="${s.el}"><img src="pixel/${s.id}-ruhig.webp" alt=""><span>${s.name}</span></button>`).join('');
  [...karten.children].forEach((b, i) => b.addEventListener('click', () => zeigeWahl(i)));
  function zeigeWahl(i) {
    gewaehlt = i; const s = STARTER[i]; wahl.className = s.el;
    [...karten.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const b = $('#gross'); b.src = `pixel/${s.id}-ruhig.webp`; b.alt = s.name; b.style.animation = 'none'; b.offsetWidth; b.style.animation = '';
    $('#wname').textContent = s.name; $('#wtyp').textContent = s.typ; $('#winfo').textContent = s.info;
    $('#werte').innerHTML = Object.entries(s.werte).map(([n, v]) => `<dt>${n}</dt><dd aria-label="${v} von 5">${'<i class="an"></i>'.repeat(v)}${'<i></i>'.repeat(5 - v)}</dd>`).join('');
    $('#nimm').textContent = s.id === partnerId ? `Bei ${s.name} bleiben` : `${s.name} wählen`;
  }
  function oeffneWahl() { loslassen(); wahl.hidden = false; zeigeWahl(Math.max(0, STARTER.findIndex(s => s.id === partnerId))); $('#nimm').focus({ preventScroll: true }); }
  function schliesseWahl() { wahl.hidden = true; document.activeElement?.blur(); }
  function wahlTaste(e) { const d = tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d === 'left' || d === 'right') { e.preventDefault(); zeigeWahl((gewaehlt + (d === 'left' ? 2 : 1)) % 3); } else if (e.key === 'Escape') schliesseWahl(); }
  $('#spaeter').addEventListener('click', schliesseWahl);
  $('#nimm').addEventListener('click', () => {
    const s = STARTER[gewaehlt], neu = s.id !== partnerId; schliesseWahl(); if (!neu) return;
    const alt = team.indexOf(partnerId); if (team.includes(s.id)) { /* nur im Testmodus: schon dabei */ } else if (alt < 0) team.unshift(s.id); else team[alt] = s.id;
    setzePartner(s.id); folgt = s.id; stellePartner(); sichern(); zeigeAbzeichen(); er.jubel = zeit; funken(er.x + .5, er.y + .4);
    sprich({ name: s.name, text: [`${s.name} ist jetzt dein Partner!`, 'Ab jetzt seid ihr ein Team. Dreh dich um und sprich deinen Partner an!'] }, () => sprich({ name: 'Dr. Linde', text: ['Eine gute Wahl! Die Raschelwiese im Norden steht euch jetzt offen.', `Im hohen Gras warten wilde Sparks. Wird ${s.name} müde, geht zusammen ins Heilhaus mit dem roten Dach und dem Plus.`, `Und nimm diese ${MAX_BAELLE} Sparkbälle mit! Ist ein wilder Spark müde, kannst du ihn damit fangen.`] }));
  });
  const kpBalken = (b, s, id) => { const st = stand[id], p = st.kp / maxKP(s.werte, st.lvl); b.style.width = p * 100 + '%'; b.className = p > .5 ? '' : p > .22 ? 'gelb' : 'rot'; };
  function zeigeAbzeichen() { const s = team.length ? artVon(team[0], stand[team[0]]) : null, a = $('#partner'); a.hidden = !s; if (s) { a.className = s.el; a.querySelector('img').src = `pixel/${s.id}-ruhig.webp`; breitBild(a.querySelector('img')); a.querySelector('b').textContent = s.name; a.querySelector('span').textContent = 'Level ' + stand[team[0]].lvl + (team.length > 1 ? ` · Team ${team.length}` : ''); kpBalken(a.querySelector('.kp i'), s, team[0]); } }

  // Team ansehen und bestimmen, wer zuerst kämpft und wer mitläuft
  // Weltkarte
  const kartenBild = $('#weltkarte');
  function oeffneKarte() { if (kampfAn || rede) return; loslassen(); zeigeWeltkarte(ich.x, ich.y, team); $('#kzu').focus({ preventScroll: true }); }
  function schliesseKarte() { kartenBild.hidden = true; document.activeElement?.blur(); }
  $('#karteauf').addEventListener('click', oeffneKarte); $('#kzu').addEventListener('click', schliesseKarte);
  const teamBild = $('#team'); const offen = new Set(); let neuDabei = false;
  // Sparks mit weiten Flügeln bekommen in kleinen Rahmen mehr Breite
  function breitBild(b) { const p = () => b.classList.toggle('breit', b.naturalWidth > b.naturalHeight * 1.6); b.onload = p; if (b.complete) p(); }
  function maleTeam() {
    const l = $('#tliste'); l.innerHTML = '';
    team.forEach((id, i) => {
      const st = stand[id], s = artVon(id, st), k = document.createElement('div'), mit = id === folgt; k.className = 'tkarte ' + s.el;
      k.innerHTML = `<button class="erst"><img src="pixel/${s.id}-ruhig.webp" alt=""><span><b></b><small></small><i class="kp"><i></i></i><small></small></span></button><details class="kann"><summary>Attacken</summary></details><button class="folge"></button>`;
      const [b, d, f] = k.children, [n, a] = b.querySelectorAll('b,small'), z = b.querySelectorAll('small')[1]; b.setAttribute('aria-pressed', i === 0); f.setAttribute('aria-pressed', mit);
      n.textContent = s.name; a.textContent = `Level ${st.lvl} · ${typText(s)}`; const sf = stufeVon(id), c = document.createElement('em'); c.className = 'stufe'; c.textContent = sf.name; c.style.setProperty('--s', sf.farbe); n.append(' ', c); z.textContent = (st.kp ? `${st.kp} / ${maxKP(s.werte, st.lvl)} KP` : 'erschöpft') + (i ? '' : ' · kämpft zuerst'); kpBalken(b.querySelector('.kp i'), s, id);
      d.open = offen.has(id); d.addEventListener('toggle', () => { d.open ? offen.add(id) : offen.delete(id); }); for (const x of ATTACKEN[s.id]) { const q = document.createElement('p'), y = document.createElement('b'), g = document.createElement('small'); y.textContent = x.name; if (x === ATTACKEN[s.id][2]) q.className = 'spezial'; g.textContent = x.mal ? ` · Hilfe, ${x.mal}× je Kampf` : x.prozent ? ' · Stärke nach KP' : ` · Stärke ${x.staerke}`; if (q.className) g.textContent += ` · kann nur ${s.name}`; q.append(y, g, document.createElement('br'), x.text); d.append(q); }
      f.textContent = mit ? 'Läuft mit dir' : 'Soll mitlaufen'; f.setAttribute('aria-label', `${s.name}: ${f.textContent}`);
      b.addEventListener('click', () => { team.splice(i, 1); team.unshift(id); sichern(); zeigeAbzeichen(); maleTeam(); l.querySelector('.erst').focus({ preventScroll: true }); });
      f.addEventListener('click', () => { if (id === folgt) return; folgt = id; neuDabei = true; sichern(); maleTeam(); l.children[i].querySelector('.folge').focus({ preventScroll: true }); }); l.append(k);
    });
    l.querySelectorAll('.erst img').forEach(breitBild); $('#tbaelle span').textContent = baelle === 1 ? 'Noch 1 Sparkball' : `Noch ${baelle} Sparkbälle`; const g = WILDE.filter(w => team.includes(w.id)).length;
    $('#tbuch').textContent = g === WILDE.length ? 'Alle Sparks gefangen!' : `Im Team: ${g} von ${WILDE.length}`; $('#tarten').innerHTML = Object.values(STUFEN).flatMap(s => s.sparks).map(id => WILDE.find(w => w.id === id)).filter(Boolean).map(w => { const da = team.includes(w.id), sf = stufeVon(w.id); return `<figure class="${da ? w.el : ''}"><em class="stufe" style="--s:${sf.farbe}">${sf.name}</em><img class="${da ? '' : 'fremd'}" src="pixel/${w.id}-ruhig.webp" alt=""><figcaption>${da ? w.name : '???'}</figcaption></figure>`; }).join('');
  }
  const typDa = new Set(Object.keys(ATTACKEN).map(id => artVon(id)).flatMap(s => [s.el, s.el2])); // nur Typen zeigen, die es im Spiel gibt
  $('#ttypen div').innerHTML = Object.entries(SCHLAEGT).filter(([a]) => typDa.has(a)).map(([a, b]) => [a, b.filter(x => typDa.has(x))]).filter(([, b]) => b.length).map(([a, b]) => `<p><b class="${a}">${ELEMENTE[a]}</b> gegen ${b.map(x => `<b class="${x}">${ELEMENTE[x]}</b>`).join(' ')}</p>`).join('');
  function oeffneTeam() { if (!team.length || kampfAn || rede) return; loslassen(); maleTeam(); teamBild.hidden = false; teamBild.scrollTop = 0; $('#tzu').focus({ preventScroll: true }); }
  function schliesseTeam() { teamBild.hidden = true; document.activeElement?.blur(); if (neuDabei) { neuDabei = false; er.jubel = zeit; funken(er.x + .5, er.y + .4); } }
  $('#partner').addEventListener('click', oeffneTeam); $('#tzu').addEventListener('click', schliesseTeam);

  // Ortsname einblenden
  const ortEl = $('#ort'); let ort = '', ortUhr;
  function ortPruefen() { const platz = ortVon(ich.y, ich.x), { name: o, heil } = platz; if (o === ort) return; if (heil && heil !== heim) { heim = heil; sichern(); } ort = o; ortEl.textContent = mitRoute(platz); ortEl.classList.add('da'); clearTimeout(ortUhr); ortUhr = setTimeout(() => ortEl.classList.remove('da'), 2400); }

  // Kämpfe im hohen Gras
  let kampfAn = false, ruheSchritte = 4;
  function heilen() { for (const id of team) stand[id].kp = maxKP(artVon(id, stand[id]).werte, stand[id].lvl); baelle = MAX_BAELLE; er.jubel = zeit; funken(er.x + .5, er.y + .4); sichern(); zeigeAbzeichen(); }
  async function begegnung(t, legende) {
    kampfAn = true; loslassen(); const s = wer(), bl = $('#blende');
    if (!ruhig) { bl.classList.add('an'); await new Promise(ja => setTimeout(ja, 480)); setTimeout(() => bl.classList.remove('an'), 60); }
    const lage = { team, stand, baelle, x: ich.x, y: ich.y, trainer: t, legende }, vorher = team.length, e = await kaempfe(lage); baelle = lage.baelle; kampfAn = false; ruheSchritte = 5; zeigeAbzeichen();
    if (legende && team.includes(legende.id)) legendenWeg.add(legende.id);
    if (legende && e !== 'gefangen' && e !== 'niederlage') sprich({ text: [`${legende.name} setzt sich wieder hin. Er wartet hier auf dich.`] });
    if (e === 'niederlage') { const h = HAEUSER.find(h => h.id === heim), t = tuer(h); ich.x = ich.vx = t.x; ich.y = ich.vy = t.y + 1; ich.t = 1; ich.dir = 'down'; ladeGebiet(); groesse(); stellePartner(); heilen(); ortPruefen(); sprich({ name: 'Heilhaus', text: [team.length > 1 ? 'Da seid ihr ja! Dein Team hat sich gut ausgeruht und ist wieder fit.' : `Da seid ihr ja! ${s.name} hat sich gut ausgeruht und ist wieder fit.`, 'Tipp: Achte auf den Typ. Wasser schlägt Feuer, Feuer schlägt Pflanze, Pflanze schlägt Wasser. Alle Typen findest du in deinem Team-Bild.'] }); }
    if (e === 'gefangen' && team.length > vorher) { const n = team.length; sprich({ text: n === WILDE.length ? ['Unglaublich, du hast alle Sparks gefangen!'] : [`Du hast jetzt ${n} von ${WILDE.length} Sparks. Tippe oben links, um dein Team zu sehen. Dort suchst du auch aus, wer mit dir läuft.`] }); }
    sichern(); zeigeAbzeichen(); if (e !== 'niederlage') pruefeEntwicklung(); return e;
  }
  // Entwicklung: fragt nach dem Kampf, wenn das Level reicht. Wer ablehnt, wird beim nächsten Level wieder gefragt.
  const evo = $('#evo');
  function pruefeEntwicklung() {
    // Im Testmodus sind alle Formen schon da, dort zählt nur, wer gerade ein Level aufgestiegen ist
    const id = team.find(id => { const st = stand[id]; return naechsteForm(id, st) && st.nein !== st.lvl && !(test && st.lvl === 15); }); if (!id) return;
    const st = stand[id], alt = artVon(id, st), frage = () => sprich({ text: [`Nanu? ${alt.name} fängt an zu leuchten!`, `${alt.name} möchte sich entwickeln. Seid ihr bereit?`], frage: ['Ja, los!', 'Noch nicht'] }, ja => { if (ja) zeigeEntwicklung(id, alt); else { st.nein = st.lvl; } });
    if (rede) { const d = rede.danach; rede.danach = j => { d?.(j); frage(); }; } else frage();
  }
  async function zeigeEntwicklung(id, alt) {
    loslassen(); const st = stand[id], neu = entwickle(id, st), a = $('#evoalt'), n = $('#evoneu'), tx = $('#evotext'), pause = ms => new Promise(ja => setTimeout(ja, ruhig ? 100 : ms)); delete st.nein; sichern();
    a.src = `pixel/${alt.id}-ruhig.webp`; n.src = `pixel/${neu.id}-ruhig.webp`; n.alt = neu.name; const g = s => [.62, .82, 1][s.stufe || 0]; a.style.scale = g(alt); n.style.scale = g(neu); evo.className = neu.el; tx.textContent = `${alt.name} entwickelt sich ...`; $('#evozu').hidden = true; evo.hidden = false;
    await Promise.all([a.decode(), n.decode()].map(p => p.catch(() => {}))); await pause(900); evo.classList.add('hell'); await pause(800);
    if (!ruhig) for (let i = 0, d = 420; i < 13; i++, d = Math.max(70, d * .8)) { evo.classList.toggle('tausch', i % 2 === 0); await pause(d); }
    evo.classList.add('tausch', 'blitz'); await pause(420); evo.classList.remove('hell'); evo.classList.add('fertig'); tx.textContent = `Dein ${alt.name} ist jetzt ${neu.name}!`; zeigeAbzeichen(); er.jubel = zeit; await pause(700); $('#evozu').hidden = false; $('#evozu').focus({ preventScroll: true });
  }
  $('#evozu').addEventListener('click', () => { evo.hidden = true; document.activeElement?.blur(); funken(er.x + .5, er.y + .3); });
  const wackeln = new Map(), blaetter = [];
  const sterne = [];
  function funken(x, y) { if (!ruhig) for (let i = 0; i < 18; i++) { const w = i / 18 * 6.28; sterne.push({ x, y, a: Math.cos(w) * (1.2 + Math.random()), b: Math.sin(w) * (1.2 + Math.random()), t: 0 }); } }
  function betritt() {
    sichern(); ortPruefen(); if (TRITT.includes(KARTE[ich.y][ich.x])) { reise(KARTE[ich.y][ich.x]); return; }
    if (KARTE[ich.y][ich.x] === 'w') { wackeln.set(ich.x + ',' + ich.y, zeit); if (!ruhig) for (let i = 0; i < 5; i++) blaetter.push({ x: ich.x + .5, y: ich.y + .5, a: (Math.random() - .5) * 2.4, b: -1.4 - Math.random(), t: 0, r: Math.random() * 6 }); if (partnerId && --ruheSchritte < 0 && Math.random() < .13) begegnung(); }
    else if (gebiet.innen && '.*'.includes(KARTE[ich.y][ich.x]) && partnerId && --ruheSchritte < -4 && Math.random() < .045) begegnung(); // in den Höhlen überall
  }
  let gedreht = 0;
  function bewege(dt) {
    let rest = dt;
    while (rest > 0) {
      if (ich.t < 1) {
        const v = (rennt || lauf.getAttribute('aria-pressed') === 'true' ? 7.6 : 4.6) / (ich.sprung ? 1.5 : 1), n = Math.min(rest, (1 - ich.t) / v);
        ich.t = Math.min(1, ich.t + n * v + 1e-9); rest -= n; const [a, b] = DIR[ich.dir];
        ich.vx = ich.x - a * (1 - ich.t); ich.vy = ich.y - b * (ich.sprung ? 2 : 1) * (1 - ich.t);
        if (ich.t < 1) return; ich.schritt++; betritt();
      }
      let d = rede || kampfAn ? null : daumen || gedrueckt.at(-1) || tipp || route[0]; tipp = null;
      // Auf dem Eis rutscht man weiter, bis etwas im Weg steht
      if (KARTE[ich.y][ich.x] === 'i' && ich.rutscht && !kampfAn) { const [a, b] = DIR[ich.dir]; if (frei(ich.x + a, ich.y + b)) { d = ich.dir; route.length = 0; ziel = null; } else ich.rutscht = false; }
      // Treibsand zieht nach unten, bis ein Stein im Weg liegt
      if (KARTE[ich.y][ich.x] === 'q' && !rede && !kampfAn && frei(ich.x, ich.y + 1)) { d = 'down'; route.length = 0; ziel = null; }
      if (!d) { if (ziel && !rede) { const z = ziel; halt(); if (z.dir) { ich.dir = z.dir; aktion(); } } return; }
      { const [a, b] = DIR[d], n = d === daumen && neben && DIR[neben]; if (n && !frei(ich.x + a, ich.y + b) && !wasIst(ich.x + a, ich.y + b) && frei(ich.x + n[0], ich.y + n[1])) d = neben; } // an Ecken entlang rutschen
      if (d !== ich.dir) { ich.dir = d; gedreht = zeit; }
      const [a, b] = DIR[d], hopp = sprungVon(ich.x, ich.y, d); if (!hopp && !frei(ich.x + a, ich.y + b)) { halt(); if (KARTE[ich.y + b]?.[ich.x + a] === 'G') reise('G'); else if (wasIst(ich.x + a, ich.y + b)?.hinein) reise('H'); return; }
      if (gesperrt(ich.x + a, ich.y + b) && ich.y > ich.y + b) { loslassen(); sprich({ name: 'Dr. Linde', text: ['Warte! Ohne Partner ist es im hohen Gras zu gefährlich.', 'Komm zuerst zu mir vor das Labor im Dorf.'] }); return; }
      if (ich.steht && !route.length && zeit - gedreht < 90) return; // kurzer Tipp dreht nur um
      er.ax = er.x; er.ay = er.y; er.x = ich.x; er.y = ich.y; er.schritt++; { const x = er.x - er.ax, y = er.y - er.ay; if (x || y) er.dir = x ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'; }
      ich.x += a; ich.y += hopp ? 2 : b; ich.sprung = hopp; ich.t = 0; ich.rutscht = KARTE[ich.y][ich.x] === 'i'; route.shift();
    }
  }
  // Vor dem Heilhaus steigen kleine grüne Plus auf, vor dem Ballladen Sterne
  function tuerLicht(h) {
    if (ruhig) return; const x = tuer(h).x + .5, y = tuer(h).y + 1.12;
    for (let i = 0; i < 3; i++) { const t = (zeit / 2600 + i / 3) % 1; if (t < .85) maleZeichen(g, h.heil ? 'plus' : 'stern', x + [-1.05, .95, -.8][i] + Math.round(Math.sin(t * 6 + i) * 2) / FELD, y - t * 1.6); }
  }
  let sturm = 0, imGrasPartner; function zeichne() {
    const px = raster(ich.vx + .5), py = raster(ich.vy + .5), beiMir = (x, y) => [px + raster(x - ich.vx), py + raster(y - ich.vy + .35)], bw = wb / FELD, bh = wh / FELD;
    const mx = (wb >> 1) / FELD, my = ((wh >> 1) - 6) / FELD, kx = Math.max(0, Math.min(breit() - bw, px - mx)), ky = Math.max(gebiet.von, Math.min(gebiet.bis - bh, py - my));
    const q = FELD, ox = raster(kx), oy = raster(ky); kameraX = ox; kameraY = oy;
    g.setTransform(q * FEIN, 0, 0, q * FEIN, -ox * q * FEIN, -oy * q * FEIN); g.imageSmoothingEnabled = false;
    const bs = FELD, bx = Math.floor(ox * bs + .01) / bs, by = Math.floor(oy * bs + .01) / bs, sw = Math.min(bw + 1 / bs, breit() - bx), sh = Math.min(bh + 1 / bs, gebiet.bis - by); g.drawImage(boden.c, bx * bs, (by - gebiet.von) * bs, sw * bs, sh * bs, bx, by, sw, sh);
    const x0 = Math.max(0, Math.floor(ox) - 1), x1 = Math.min(breit() - 1, Math.ceil(ox + bw) + 1), y0 = Math.max(gebiet.von, Math.floor(oy) - 1), y1 = Math.min(gebiet.bis - 1, Math.ceil(oy + bh) + 2), dinge = [];
    g.lineCap = 'round';
    if (ziel) { const k = ruhig ? 0 : Math.round(Math.sin(zeit / 160)) / FELD; schattenPunkte(g, ziel.x + .5, ziel.y + .72, .38 + k, .2 + k / 2, '#ffffff'); schattenPunkte(g, ziel.x + .5, ziel.y + .72, .3 + k, .13 + k / 2, '#f2c14e'); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = KARTE[y][x], m = (b, dx, dy, u = y + 1) => dinge.push([u, () => g.drawImage(b.c, punkt(x + dx), punkt(y + dy), b.w, b.h)]);
      if (c === '~') { if (gebiet.stil === 'schnee') continue; if (ruhig || (x * 7 + y * 3) % 3) continue; const t = Math.floor(zeit / 260 + zufallBei(x, y) * 40) % 14; if (t < 6) { const n = 2 + (t < 3 ? t : 5 - t) * 2; g.fillStyle = gebiet.stil === 'glut' ? '#ffe48a' : tageszeit === 'tag' ? '#ffffff' : '#b9c8ff'; g.fillRect(x + (16 - n) / FELD, y + (14 + zufallBei(y, x) * 8 | 0) / FELD, n * 2 / FELD, 1 / FELD); } }
      else if (c === 'q') { if (ruhig || (x * 5 + y * 3) % 4) continue; const t = (zeit / 900 + zufallBei(x, y)) % 1; g.fillStyle = '#f4dca4'; g.fillRect(x + (zufallBei(y, x) * 12 | 0) / FELD, y + (t * 14 | 0) / FELD, 3 / FELD, 1 / FELD); }
      else if (c === 'S') { const wq = zufallBei(x + 3, y), b = gebiet.id === 'tempel' ? wueste[4] : waldKram && y > gebiet.von + (gebiet.wald ?? 23) && zufallBei(x + 5, y) > .35 ? waldKram[(x + y) % 2] : gebiet.innen || (x + y) % 2 || KARTE[y][x - 1] === 'q' || KARTE[y][x + 1] === 'q' || [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([i, j]) => KARTE[y + j]?.[x + i] === 'i') ? stein : wueste ? wq < .55 ? wueste[2] : wueste[3] : busch; m(b, .5 - b.w / 2, .97 - b.h, y + .9); }
      else if (c === 'Z') { if (KARTE[y][x - 1] !== 'Z') m(zaun, 1 - zaun.w / 2, .95 - zaun.h, y + .9); }
    }
    for (const o of baumListe) if (o.y >= y0 && o.y <= y1 + 1 && o.x > x0 - 1 && o.x < x1 + 2) { const wald = waldBaeume && o.y > gebiet.von + (gebiet.wald ?? 23), q = zufallBei(o.x, o.y), b = o.klein ? jung : wueste ? wueste[q > .55 ? 1 : 0] : wald ? waldBaeume[q > .7 ? 1 : 0] : baeume[q > .82 ? 1 : 0]; dinge.push([o.y + .95, () => g.drawImage(b.c, punkt(o.x - b.w / 2), punkt(o.y + 1 - b.h), b.w, b.h)]); }
    // Wer im hohen Gras steht, dem gehen die Halme bis über die Füße
    const imGras = (x, y) => { const r = Math.round(y); for (let a = Math.floor(x + .02); a <= Math.ceil(x - .02); a++) if (KARTE[r]?.[a] === 'w') { const seit = zeit - (wackeln.get(a + ',' + r) ?? -1e9), k = !ruhig && seit < 450 ? Math.round(Math.sin(seit / 45) * 1.4) / FELD : 0; dinge.push([y + .87, () => g.drawImage(gras.c, a + k, r + .5, 1, .5)]); } };
    if (!ich.sprung) imGras(ich.vx, ich.vy); imGrasPartner = imGras;
    for (const h of haus) {
      // Wer hinter einem hohen Center läuft, bleibt sichtbar: das Haus wird durchsichtig
      const dahinter = h.haus && Math.abs(ich.vx - tuer(h.o).x) < 3.4 && ich.vy < h.o.y + 1 && ich.vy + .9 > h.y + h.rand;
      h.klar = ruhig ? (dahinter ? .45 : 1) : (h.klar ?? 1) + ((dahinter ? .45 : 1) - (h.klar ?? 1)) * .15;
      dinge.push([h.u, () => { g.globalAlpha = h.klar; g.drawImage(h.c, h.x, h.y, h.w, h.h); g.globalAlpha = 1; }]);
      if (h.o.heil || h.o.laden) dinge.push([h.u + .001, () => tuerLicht(h.o)]);
    }
    for (const { d, b } of dingBild) { const u = d.y + d.h, wipp = d.teil === 'boot' && !ruhig ? Math.sin(zeit / 700 + d.x) * .04 : 0; dinge.push([u - .06, () => g.drawImage(b.c, punkt(d.x + d.w / 2 - b.w / 2), punkt(u - .02 - b.h + wipp), b.w, b.h)]); }
    if (tor) dinge.push([gebiet.von + 1.99, () => g.drawImage(tor.c, punkt(gebiet.tor + 1 - tor.w / 2), punkt(gebiet.von + 2.05 - tor.h), tor.w, tor.h)]);
    for (const s of SCHILDER) if (s.y >= y0 && s.y <= y1) { const b = schild[s.teil || 'schild']; dinge.push([s.y + .95, () => g.drawImage(b.c, punkt(s.x + .5 - b.w / 2), punkt(s.y + .97 - b.h), b.w, b.h)]); }
    for (const [i, s] of STARTER.entries()) if (s.id !== partnerId) {
      const n = Math.floor(zeit / 2600 + i * 1.7), blick = ruhig ? 'down' : ['down', 'left', 'down', 'right', 'down'][(n * 3 + i) % 5];
      dinge.push([s.y + .85, () => kleinerSpark(g, s.id, s.x + .5, s.y + .85, blick, 0)]);
    }
    for (const l of wartende()) if (l.y >= y0 - 1 && l.y <= y1 + 3) { // Legenden schauen einen an, wenn man näher kommt
      const a = ich.vx - l.x, b = ich.vy - l.y, blick = Math.hypot(a, b) > 5 || Math.abs(a) <= Math.abs(b) ? (b < 0 && Math.hypot(a, b) <= 5 ? 'up' : 'down') : a > 0 ? 'right' : 'left';
      dinge.push([l.y + .85, () => kleinerSpark(g, l.id, l.x + .5, l.y + .85, blick, 0)]);
    }
    if (partnerId) {
      const lauf = ich.t < 1 && (er.x !== er.ax || er.y !== er.ay), t = lauf ? ich.t : 1, fx = er.ax + (er.x - er.ax) * t, fy = er.ay + (er.y - er.ay) * t, x = fx + (fx - ich.vx) * abstandZu(wer().id), y = fy + (fy - ich.vy) * (fy > ich.vy ? abstandHoch(wer().id) : .28), j = (zeit - er.jubel) / 260;
      if (ich.t < 1) er.still = zeit; else if (zeit - er.still > 700) er.dir = zuMir();
      const ph = lauf ? Math.sin(t * Math.PI) * (er.schritt % 2 ? 1 : -1) : 0, hoch = !ruhig && !lauf && j < 3 ? Math.abs(Math.sin(j * Math.PI)) * .28 : 0;
      imGrasPartner(x, y - .02); dinge.push([y + .84, () => kleinerSpark(g, wer().id, ...beiMir(x, y), er.dir, ph, hoch)]);
    }
    for (const l of leute) { if (zeit > (l.bis ?? 0)) { l.blick = l.dir; if (Math.random() < .5) l.blick = ['left', 'right', 'down', l.dir][(Math.random() * 4) | 0]; l.bis = zeit + 1800 + Math.random() * 3000; } dinge.push([l.y + .85, () => { if (l.id === 'bruno' && l.blick === 'up') { g.beginPath(); g.moveTo(l.x + .7, l.y + .3); g.lineTo(l.x + 1.05, l.y - .75); g.strokeStyle = '#6b4a30'; g.lineWidth = .05; g.stroke(); g.beginPath(); g.moveTo(l.x + 1.05, l.y - .75); g.lineTo(l.x + 1.05, l.y - .35); g.strokeStyle = '#ffffffb0'; g.lineWidth = .015; g.stroke(); ell(g, l.x + 1.05, l.y - .33, .05, .05); malt(g, '#e8705a', INK, .015); } figur(g, l.x + .5, l.y + .85, l.bild || l.id, l.blick, 0); }]); }
    const phase = ich.t < 1 ? Math.sin(ich.t * Math.PI) * (ich.schritt % 2 ? 1 : -1) : 0;
    dinge.push([ich.vy + .86, () => figur(g, px, py + raster(.35 - (ich.sprung && ich.t < 1 ? Math.sin(ich.t * Math.PI) * .55 : 0)), 'held', ich.dir, phase)]);
    dinge.sort((a, b) => a[0] - b[0]); for (const d of dinge) d[1]();
    const P = 1 / FELD, tupf = (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(punkt(x), punkt(y), a * P, b * P); };
    for (const b of blaetter) { const x = b.x + b.a * b.t, y = b.y + b.b * b.t + 3 * b.t * b.t, q = Math.floor(b.r + b.t * 9) % 2; tupf(x, y, q ? 4 : 2, q ? 2 : 4, stil.blatt[1]); tupf(x, y, q ? 3 : 1, q ? 1 : 3, stil.blatt[0]); }
    for (const b of sterne) maleZeichen(g, 'stern', b.x + b.a * b.t, b.y + b.b * b.t);
    // Sandsturm: gelber Dunst und Sand, der waagerecht fliegt
    { const da = eckeVon(ich.x, ich.y)?.sturm ? 1 : 0; sturm += Math.sign(da - sturm) * Math.min(Math.abs(da - sturm), ruhig ? 1 : .02); if (gebiet.stil !== 'sand') sturm = 0;
      if (sturm > 0) { g.globalAlpha = sturm * .26; g.fillStyle = '#e8b868'; g.fillRect(ox, oy, bw + 1, bh + 1); g.globalAlpha = sturm * .8; const w = bw + 4, h = bh + 1; if (!ruhig) for (let i = 0; i < 90; i++) { const a = zufallBei(i, 3), y = ((zufallBei(i, 7) * h + zeit / 1000 * (.6 + a) + Math.sin(zeit / 500 + i) * .2 - oy) % h + h) % h, x = w - (((zufallBei(i, 11) * w + zeit / 1000 * (7 + a * 9) + ox) % w + w) % w); tupf(ox + x - 2, oy + y - .5, 5 + a * 16 | 0, a > .7 ? 2 : 1, a > .5 ? '#fff0c0' : '#c89850'); } g.globalAlpha = 1; } }
    if (gebiet.stil === 'schnee' && !gebiet.innen && !ruhig) for (let i = 0; i < 60; i++) { const a = zufallBei(i, 3), v = .5 + a * .7, h = bh + 1, w = bw + 1, y = ((zufallBei(i, 7) * h + zeit / 1000 * v - oy) % h + h) % h, x = ((zufallBei(i, 11) * w + Math.sin(zeit / 1700 + i) * .35 - ox) % w + w) % w, n = a > .5 ? 3 : 2; tupf(ox + x - .5, oy + y - .5 + P, n, n, '#7fa6cf'); tupf(ox + x - .5, oy + y - .5, n, n, '#ffffff'); }
    if (!partnerId && !rede) { const l = LEUTE[0]; maleZeichen(g, 'ausruf', l.x + .5, l.y - .72 + (ruhig ? 0 : Math.sin(zeit / 220) * .07)); }
    g.setTransform(q * FEIN, 0, 0, q * FEIN, -ox * q * FEIN, -oy * q * FEIN);
    // Hinweis über ansprechbaren Dingen
    if (!rede && ich.t >= 1) { const [a, b] = DIR[ich.dir], o = wasIst(ich.x + a, ich.y + b) || partnerDa(ich.x + a, ich.y + b); $('#aktion').classList.toggle('an', !!o); if (o && o !== true && !(o.id === 'linde' && !partnerId) && KARTE[ich.y + b]?.[ich.x + a] !== '~') { const gross = LEGENDEN.includes(o), x = gross ? o.x + .5 : ich.x + a + .5, h = STARTER.includes(o) ? 1.1 : LEUTE.includes(o) ? .95 : o.teil === 'schneemann' || o.teil === 'laterne' ? .75 : .35, y = (gross ? o.y - 1.5 : ich.y + b - h) + (ruhig ? 0 : Math.sin(zeit / 250) * .05); maleZeichen(g, 'punkte', x, y); } } else $('#aktion').classList.toggle('an', !!rede);
  }
  let vor = 0, gezaehlt = 0; const feldKampf = $('#kampf');
  function bildlauf(t) {
    const dt = Math.max(0, Math.min(.1, (t - vor) / 1000 || 0)); vor = t; zeit = t;
    ich.steht = ich.t >= 1 && !(daumen || gedrueckt.length || route.length) || (ich.steht && ich.t >= 1); if (ich.t < 1) ich.steht = false;
    bewege(dt);
    if (rede && rede.n < rede.voll.length) { rede.n = Math.min(rede.voll.length, rede.n + dt * 45); rtext.textContent = rede.voll.slice(0, rede.n | 0); if (rede.n >= rede.voll.length) textFertig(); }
    for (const b of blaetter) b.t += dt; while (blaetter[0]?.t > .7) blaetter.shift();
    for (const b of sterne) b.t += dt * 1.3; while (sterne[0]?.t >= 1) sterne.shift();
    if (feldKampf.hidden && ++gezaehlt > 600) { gezaehlt = 0; if (stunde() !== tageszeit) ladeGebiet(); }
    if (feldKampf.hidden) zeichne(); requestAnimationFrame(bildlauf);
  }
  $('#test').hidden = !test; $('#test').addEventListener('click', () => { location.hash = ''; });
  $('#laden').remove(); ortPruefen(); zeigeAbzeichen();
  const begruesse = () => { if (!partnerId) sprich({ text: ['Heute ist ein großer Tag: Du bekommst deinen ersten Spark!', 'Dr. Linde wartet vor dem Labor auf dich. Folge dem Weg nach rechts bis zum blauen Dach.', ...(matchMedia('(hover:hover) and (pointer:fine)').matches ? [] : ['Tippe auf eine Stelle, um dorthin zu laufen, oder zieh mit dem Finger in eine Richtung.'])] }); };
  begruesse();
  requestAnimationFrame(bildlauf);
}).catch(e => { const l = document.querySelector('#laden'); if (l) l.textContent = 'Die Bilder konnten nicht geladen werden. Bitte lade die Seite neu.'; console.error(e); });
