// Ablauf der Welt: laufen, ansprechen, Kamera, Bild für Bild zeichnen.
bilderBereit.then(() => {
  let zeit = 0;
  const $ = s => document.querySelector(s), cv = $('#welt'), g = cv.getContext('2d'), SPEICHER = 'wildspark-welt';
  // Testmodus (Adresse mit #test): alle Sparks und alle Entwicklungen sind im Team, die Arena ist offen. Gespeichert wird nichts, der echte Spielstand bleibt unberührt.
  const istTest = () => location.hash === '#test', test = istTest(); addEventListener('hashchange', () => { if (istTest() !== test) location.reload(); });
  const ich = { ...START, ...laden(), vx: 0, vy: 0, t: 1, schritt: 0 };
  setzePartner(ich.partner);
  const istHeld = id => HELDEN.some(h => h.id === id); if (istHeld(ich.held)) setzeHeld(ich.held); else ich.held = null;
  if (!frei(ich.x, ich.y) || !DIR[ich.dir]) Object.assign(ich, START);
  ich.vx = ich.x; ich.vy = ich.y;
  const leute = LEUTE.map(l => ({ ...l, blick: l.dir })), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function testStand(s) {
    const partner = STARTER.some(x => x.id === s.partner) ? s.partner : STARTER[0].id, reihe = [partner, ...STARTER.map(x => x.id).filter(id => id !== partner)];
    const team = [...reihe, ...WILDE.map(w => w.id)].flatMap(id => [id, ...(FORMEN[id] || []).filter(Boolean).map(f => f.id)]); // jede Entwicklung als eigener Spark
    return { x: 20, y: 3, dir: 'up', champion: true, held: s.held || HELDEN[0].id, partner, folgt: team[2], team, besiegt: [0, 1, 2], stand: Object.fromEntries(team.map(id => [id, { lvl: 15, ep: epBis(15) - 1, kp: 999 }])) };
  }
  function laden() { const s = ladeEcht(); return test ? testStand(s) : s; }
  function ladeEcht() { try { const s = JSON.parse(localStorage.getItem(SPEICHER)); if (Number.isInteger(s?.x) && Number.isInteger(s?.y)) return { x: s.x, y: s.y, dir: s.dir, partner: s.partner, folgt: s.folgt, held: s.held, stand: s.stand, besiegt: s.besiegt, champion: s.champion, gewesen: s.gewesen, team: s.team, baelle: s.baelle ?? s.glaeser }; } catch {} return {}; }
  // Level, Erfahrung und KP merkt sich jeder Starter einzeln
  const stand = Object.fromEntries(STARTER.map(s => [s.id, heilerStand(s, ich.stand?.[s.id])])), team = test ? ich.team : heilesTeam(ich.team, partnerId);
  for (const id of team) stand[id] = heilerStand(artVon(id), ich.stand?.[id]);
  if (team.length && !team.some(id => stand[id].kp > 0)) stand[team[0]].kp = 1;
  const besiegt = [0, 1, 2].filter(n => Array.isArray(ich.besiegt) && ich.besiegt.includes(n)); let champion = ich.champion === true, gewesen = ich.gewesen === true;
  // Trainer sind die Helden, die man gerade nicht spielt
  const trainerHeld = nr => HELDEN.filter(h => h.id !== (ich.held || HELDEN[0].id))[nr];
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
  const sichern = () => { if (test) return; try { localStorage.setItem(SPEICHER, JSON.stringify({ x: ich.x, y: ich.y, dir: ich.dir, partner: partnerId, folgt, held: ich.held, stand, team, baelle, besiegt, champion, gewesen })); } catch {} };

  // Bilder des Gebiets vormalen. Nur das aktuelle bleibt im Speicher, sonst wird es fürs Handy zu viel.
  let gebiet, stil, boden, baeume, stein, busch, zaun, schild, tor, gras, haus, grasReihen;
  const art = (x, y) => Math.floor(zufallBei(x, y) * baeume.length);
  // Hohes Gras: die drei Halmreihen eines Feldes. 0 und 1 stehen hinter einer Figur auf dem Feld, 2 davor.
  const halme = (x, y) => { const q = zufallBei(x, y); return [[0, y + .42 + q * .12, -.2 + q * .3, .74], [1, y + .74 + q * .1, .2 - q * .35, .7], [0, y + 1.06, .1 - q * .3, .56]].map(([i, u, dx, h]) => ({ b: gras[(i + (q * 7 | 0)) % 2], u, dx, h })); };
  const malHalm = (g, x, { b, u, dx, h }) => g.drawImage(b.c, x + .5 - b.w / 2 + dx, u - h, b.w, h + .06);
  // Ganze Reihen vormalen, sonst müsste das Handy in jedem Bild über 100 Halme einzeln malen
  function ladeGebiet() {
    if (gebiet === gebietVon(ich.y)) return; if (boden) boden.c.width = 0; gebiet = gebietVon(ich.y); stil = STIL[gebiet.id];
    const teil = (n, w) => maleTeil(stil, n, w), schnee = gebiet.id === 'schnee'; boden = maleBoden(88, gebiet); baeume = [teil(schnee ? 'tanne' : 'baum', 2.2), teil(schnee ? 'baum' : 'apfel', 2.2), teil('tanne', 2.1)]; if (schnee) baeume.push(teil('apfel', 2.2));
    stein = teil('stein', 1.08); busch = teil('busch', 1.35); zaun = teil('zaun', 2.1); schild = { schild: teil('schild', .84) }; if (schnee) Object.assign(schild, { schneemann: teil('schneemann', 1.25), laterne: teil('laterne', .86) }); tor = schnee ? null : teil('tor', 3.3);
    gras = [maleGras(stil, false), maleGras(stil, true)]; haus = HAEUSER.filter(h => gebietVon(h.y) === gebiet).map(h => ({ ...maleHaus(stil, 90, h), u: h.y + h.h })); grasReihen = maleReihen();
  }
  const GS = 88; function maleReihen() { const grasReihen = []; for (let y = gebiet.von; y < gebiet.bis; y++) for (let x = 0; x < KW; x++) if (KARTE[y][x] === 'w') {
    const a = x; while (KARTE[y][x + 1] === 'w') x++; const n = x - a + 1, alle = Array.from({ length: n }, (_, i) => halme(a + i, y).map(k => [a + i, k]));
    for (const [teile, fuss] of [[[0, 1], y + .8], [[2], y + 1.06]]) { const c = document.createElement('canvas'), oben = fuss - 1.2; c.width = (n + 2) * GS; c.height = 1.35 * GS; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.setTransform(GS, 0, 0, GS, -(a - 1) * GS, -oben * GS); for (const t of teile) for (const f of alle) malHalm(q, ...f[t]); grasReihen.push({ c, x: a - 1, y: oben, w: n + 2, fuss, u: teile[0] ? y + 1.06 : y + .8, reihe: y }); }
  } return grasReihen; }
  ladeGebiet();
  let B = 0, H = 0, F = 48, dpr = 1;
  let schaerfe = 2; // sinkt, wenn das Gerät nicht mitkommt
  function groesse() { dpr = Math.min(devicePixelRatio || 1, schaerfe); B = innerWidth; H = innerHeight; cv.width = B * dpr; cv.height = H * dpr; F = Math.max(Math.min(68, Math.max(40, Math.min(B / 9, H / 9.5))), B / KW, H / (gebiet.bis - gebiet.von)); }
  addEventListener('resize', groesse); groesse();

  // Eingabe
  const tasten = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
  const gedrueckt = []; let daumen = null, tipp = null, rennt = false;
  const weg = d => { const i = gedrueckt.indexOf(d); if (i >= 0) gedrueckt.splice(i, 1); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (kampfAn) { kampfTaste(e); return; }
    if (!pokal.hidden || !evo.hidden) return;
    if (!wahl.hidden) { wahlTaste(e); return; }
    if (!heldWahl.hidden) { heldTaste(e); return; }
    if (!teamBild.hidden) { if (e.key === 'Escape' || e.key.toLowerCase() === 't') schliesseTeam(); return; }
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
      for (const d in DIR) { const u = a + DIR[d][0], v = b + DIR[d][1], k = u + ',' + v; if (!von.has(k) && frei(u, v) && !(gesperrt(u, v) && v < b)) { von.set(k, [a, b, d]); reihe.push([u, v]); } }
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
    if (kampfAn || !pokal.hidden || !evo.hidden || !wahl.hidden || !heldWahl.hidden || !teamBild.hidden) return;
    if (rede) return weiter();
    if (ich.t < 1) return;
    const [a, b] = DIR[ich.dir], o = wasDa(ich.x + a, ich.y + b); if (!o) return;
    if (o.partner) { er.jubel = zeit; er.dir = zuMir(); }
    if (o.id === 'linde') lindeSpricht(o);
    else if (o.team) trainerSpricht(o);
    else if (o.tor && champion) reise('schnee');
    else if (o.id === 'tara' || o.tor) taraSpricht();
    else if (o.heil && partnerId) sprich({ name: o.id === 'berghaus' ? 'Berg-Heilhaus' : 'Heilhaus', text: [team.length > 1 ? 'Willkommen! Wir kümmern uns um dein Team.' : `Willkommen! Wir kümmern uns um ${wer().name}.`, `Alle wieder topfit! Und du hast wieder ${MAX_BAELLE} Sparkbälle.`] }, heilen);
    else if (o.id === 'zuhause') sprich(o, ja => ja && oeffneHeld());
    else if (STARTER.includes(o) && !partnerId) sprich({ name: o.name, text: [...o.text, 'Dr. Linde vor dem Labor kann dir mehr erzählen.'] });
    else sprich(o);
    const l = leute.find(l => l.id === o.id); if (l) { l.blick = { up: 'down', down: 'up', left: 'right', right: 'left' }[ich.dir]; l.bis = Infinity; rede.l = l; }
  }
  function trainerSpricht(o) {
    const name = trainerHeld(o.nr).name;
    if (!partnerId) return sprich({ name, text: ['Ohne Partner kannst du nicht kämpfen. Geh zu Dr. Linde!'] });
    if (besiegt.includes(o.nr)) return sprich({ name, text: o.nach });
    sprich({ name, text: o.vor, frage: ['Kämpfen', 'Später'] }, ja => ja && begegnung({ ...o, name }));
  }
  function taraSpricht() {
    const name = 'Tara', n = 3 - besiegt.length;
    if (!partnerId || n > 0) return sprich({ name, text: ['Halt! Hinter diesem Tor liegt die Arena.', n === 3 ? 'Besiege zuerst die drei Trainer auf dem Weg hierher, dann lasse ich dich hinein.' : n === 1 ? 'Gut gekämpft! Dir fehlt nur noch ein Trainer.' : `Gut gekämpft! Dir fehlen noch ${n} Trainer.`] });
    sprich({ name, text: [champion ? 'Willkommen zurück, Champion! Das Publikum ruft schon deinen Namen.' : 'Du hast alle drei Trainer besiegt. Das Tor steht dir offen!', 'In der Arena warten zwei Kämpfe hintereinander. Dazwischen heilen wir dein Team. Bereit?'], frage: ['In die Arena', 'Noch nicht'] }, ja => ja && arena());
  }
  // Durch das Arenator in den Schnee und zurück
  async function reise(id) {
    if (kampfAn) return; kampfAn = true; loslassen(); const bl = $('#blende'), pause = ms => new Promise(ja => setTimeout(ja, ms));
    if (!ruhig) { bl.classList.add('reise'); await pause(420); }
    Object.assign(ich, ANKUNFT[id], { t: 1 }); ich.vx = ich.x; ich.vy = ich.y; ladeGebiet(); groesse(); stellePartner(); ruheSchritte = 5; sichern(); await pause(60); bl.classList.remove('reise'); kampfAn = false; ortPruefen();
    if (id === 'schnee' && !gewesen) { gewesen = true; sichern(); sprich({ text: ['Hinter der Arena führt ein Pfad hoch in die Berge. Alles ist weiß!', 'Willkommen auf den Frostgipfeln, Champion! Die wilden Sparks sind hier stärker als im Tal.', 'Das Berg-Heilhaus mit dem Herz findest du gleich rechts oben am Weg.'] }); }
  }
  async function arena() {
    for (const t of TRAINER.filter(t => t.arena)) {
      const name = trainerHeld(t.nr).name, letzter = t.nr === 4; for (const id of team) stand[id].kp = maxKP(artVon(id, stand[id]).werte, stand[id].lvl);
      if (letzter) await new Promise(ja => sprich({ name: 'Tara', text: ['Was für ein Kampf! Dein Team ist wieder fit.', `Jetzt kommt das Finale gegen ${name}. Und zwar mit drei entwickelten Sparks!`] }, ja));
      if (await begegnung({ ...t, name }) !== 'sieg') return;
    }
    champion = true; sichern(); zeigePokal(); // danach ist das Tor offen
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
  karten.innerHTML = STARTER.map(s => `<button class="${s.el}"><img src="bilder/${s.id}.webp" alt=""><span>${s.name}</span></button>`).join('');
  [...karten.children].forEach((b, i) => b.addEventListener('click', () => zeigeWahl(i)));
  function zeigeWahl(i) {
    gewaehlt = i; const s = STARTER[i]; wahl.className = s.el;
    [...karten.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const b = $('#gross'); b.src = `bilder/${s.id}.webp`; b.alt = s.name; b.style.animation = 'none'; b.offsetWidth; b.style.animation = '';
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
    sprich({ name: s.name, text: [`${s.name} ist jetzt dein Partner!`, 'Ab jetzt seid ihr ein Team. Dreh dich um und sprich deinen Partner an!'] }, () => sprich({ name: 'Dr. Linde', text: ['Eine gute Wahl! Die Raschelwiese im Norden steht euch jetzt offen.', `Im hohen Gras warten wilde Sparks. Wird ${s.name} müde, geht zusammen ins Heilhaus mit dem Herz auf dem Dach.`, `Und nimm diese ${MAX_BAELLE} Sparkbälle mit! Ist ein wilder Spark müde, kannst du ihn damit fangen.`] }));
  });
  const kpBalken = (b, s, id) => { const st = stand[id], p = st.kp / maxKP(s.werte, st.lvl); b.style.width = p * 100 + '%'; b.className = p > .5 ? '' : p > .22 ? 'gelb' : 'rot'; };
  function zeigeAbzeichen() { const s = team.length ? artVon(team[0], stand[team[0]]) : null, a = $('#partner'); a.hidden = !s; if (s) { a.className = s.el; a.querySelector('img').src = `bilder/${s.id}.webp`; breitBild(a.querySelector('img')); a.querySelector('b').textContent = s.name; a.querySelector('span').textContent = 'Level ' + stand[team[0]].lvl + (team.length > 1 ? ` · Team ${team.length}` : ''); kpBalken(a.querySelector('.kp i'), s, team[0]); } }

  // Team ansehen und bestimmen, wer zuerst kämpft und wer mitläuft
  const teamBild = $('#team'); const offen = new Set(); let neuDabei = false;
  // Sparks mit weiten Flügeln bekommen in kleinen Rahmen mehr Breite
  function breitBild(b) { const p = () => b.classList.toggle('breit', b.naturalWidth > b.naturalHeight * 1.6); b.onload = p; if (b.complete) p(); }
  function maleTeam() {
    const l = $('#tliste'); l.innerHTML = '';
    team.forEach((id, i) => {
      const st = stand[id], s = artVon(id, st), k = document.createElement('div'), mit = id === folgt; k.className = 'tkarte ' + s.el;
      k.innerHTML = `<button class="erst"><img src="bilder/${s.id}.webp" alt=""><span><b></b><small></small><i class="kp"><i></i></i><small></small></span></button><details class="kann"><summary>Attacken</summary></details><button class="folge"></button>`;
      const [b, d, f] = k.children, [n, a] = b.querySelectorAll('b,small'), z = b.querySelectorAll('small')[1]; b.setAttribute('aria-pressed', i === 0); f.setAttribute('aria-pressed', mit);
      n.textContent = s.name; a.textContent = `Level ${st.lvl} · ${ELEMENTE[s.el]}`; const sf = stufeVon(id), c = document.createElement('em'); c.className = 'stufe'; c.textContent = sf.name; c.style.setProperty('--s', sf.farbe); n.append(' ', c); z.textContent = (st.kp ? `${st.kp} / ${maxKP(s.werte, st.lvl)} KP` : 'erschöpft') + (i ? '' : ' · kämpft zuerst'); kpBalken(b.querySelector('.kp i'), s, id);
      d.open = offen.has(id); d.addEventListener('toggle', () => { d.open ? offen.add(id) : offen.delete(id); }); for (const x of ATTACKEN[s.id]) { const q = document.createElement('p'), y = document.createElement('b'), g = document.createElement('small'); y.textContent = x.name; if (x === ATTACKEN[s.id][2]) q.className = 'spezial'; g.textContent = x.mal ? ` · Hilfe, ${x.mal}× je Kampf` : x.prozent ? ' · Stärke nach KP' : ` · Stärke ${x.staerke}`; if (q.className) g.textContent += ` · kann nur ${s.name}`; q.append(y, g, document.createElement('br'), x.text); d.append(q); }
      f.textContent = mit ? 'Läuft mit dir' : 'Soll mitlaufen'; f.setAttribute('aria-label', `${s.name}: ${f.textContent}`);
      b.addEventListener('click', () => { team.splice(i, 1); team.unshift(id); sichern(); zeigeAbzeichen(); maleTeam(); l.querySelector('.erst').focus({ preventScroll: true }); });
      f.addEventListener('click', () => { if (id === folgt) return; folgt = id; neuDabei = true; sichern(); maleTeam(); l.children[i].querySelector('.folge').focus({ preventScroll: true }); }); l.append(k);
    });
    l.querySelectorAll('.erst img').forEach(breitBild); $('#tbaelle span').textContent = baelle === 1 ? 'Noch 1 Sparkball' : `Noch ${baelle} Sparkbälle`; const g = WILDE.filter(w => team.includes(w.id)).length;
    $('#tbuch').textContent = g === WILDE.length ? 'Alle wilden Sparks gefangen!' : `Gefangen: ${g} von ${WILDE.length}`; $('#tarten').innerHTML = Object.values(STUFEN).flatMap(s => s.sparks).map(id => WILDE.find(w => w.id === id)).filter(Boolean).map(w => { const da = team.includes(w.id), sf = stufeVon(w.id); return `<figure class="${da ? w.el : ''}"><em class="stufe" style="--s:${sf.farbe}">${sf.name}</em><img class="${da ? '' : 'fremd'}" src="bilder/${w.id}.webp" alt=""><figcaption>${da ? w.name : '???'}</figcaption></figure>`; }).join('');
  }
  $('#ttypen div').innerHTML = Object.entries(SCHLAEGT).map(([a, b]) => `<p><b class="${a}">${ELEMENTE[a]}</b> gegen ${b.map(x => `<b class="${x}">${ELEMENTE[x]}</b>`).join(' ')}</p>`).join('');
  function oeffneTeam() { if (!team.length || kampfAn || rede) return; loslassen(); maleTeam(); teamBild.hidden = false; teamBild.scrollTop = 0; $('#tzu').focus({ preventScroll: true }); }
  function schliesseTeam() { teamBild.hidden = true; document.activeElement?.blur(); if (neuDabei) { neuDabei = false; er.jubel = zeit; funken(er.x + .5, er.y + .4); } }
  $('#partner').addEventListener('click', oeffneTeam); $('#tzu').addEventListener('click', schliesseTeam);

  // Spielfigur auswählen: beim ersten Start und später zu Hause
  const heldWahl = $('#held'), helden = $('#helden'); let hNr = 0, hDanach = null;
  helden.innerHTML = HELDEN.map(h => `<button style="background:${h.farbe}"><i style="background-image:url(bilder/${h.id}.webp)"></i><span>${h.name}</span></button>`).join('');
  [...helden.children].forEach((b, i) => b.addEventListener('click', () => zeigeHeld(i)));
  function zeigeHeld(i) { hNr = i; const h = HELDEN[i]; [...helden.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#hinfo').textContent = `${h.name}: ${h.info}`; $('#hnimm').textContent = h.id === ich.held ? `Bei ${h.name} bleiben` : `Als ${h.name} spielen`; }
  function oeffneHeld(danach) { loslassen(); hDanach = danach; heldWahl.hidden = false; $('#hzurueck').hidden = !ich.held; zeigeHeld(Math.max(0, HELDEN.findIndex(h => h.id === ich.held))); $('#hnimm').focus({ preventScroll: true }); }
  function schliesseHeld() { heldWahl.hidden = true; document.activeElement?.blur(); }
  function heldTaste(e) {
    const d = tasten[e.key.length === 1 ? e.key.toLowerCase() : e.key], n = HELDEN.length, reihe = getComputedStyle(helden).gridTemplateColumns.split(' ').length;
    if (d) { e.preventDefault(); zeigeHeld((hNr + { left: n - 1, right: 1, up: n - reihe, down: reihe }[d]) % n); } else if (e.key === 'Escape' && ich.held) schliesseHeld();
  }
  $('#hzurueck').addEventListener('click', schliesseHeld);
  $('#hnimm').addEventListener('click', () => { const h = HELDEN[hNr], neu = h.id !== ich.held; ich.held = h.id; setzeHeld(h.id); sichern(); schliesseHeld(); if (neu) funken(ich.x + .5, ich.y + .3); hDanach?.(); });

  // Ortsname einblenden
  const ortEl = $('#ort'); let ort = '', ortUhr;
  function ortPruefen() { const o = ortVon(ich.y); if (o === ort) return; ort = o; ortEl.textContent = o; ortEl.classList.add('da'); clearTimeout(ortUhr); ortUhr = setTimeout(() => ortEl.classList.remove('da'), 2400); }

  // Kämpfe im hohen Gras
  let kampfAn = false, ruheSchritte = 4;
  function heilen() { for (const id of team) stand[id].kp = maxKP(artVon(id, stand[id]).werte, stand[id].lvl); baelle = MAX_BAELLE; er.jubel = zeit; funken(er.x + .5, er.y + .4); sichern(); zeigeAbzeichen(); }
  async function begegnung(t) {
    kampfAn = true; loslassen(); const s = wer(), bl = $('#blende');
    if (!ruhig) { bl.classList.add('an'); await new Promise(ja => setTimeout(ja, 480)); setTimeout(() => bl.classList.remove('an'), 60); }
    const lage = { team, stand, baelle, x: ich.x, y: ich.y, trainer: t }, e = await kaempfe(lage); baelle = lage.baelle; kampfAn = false; ruheSchritte = 5; zeigeAbzeichen();
    if (e === 'niederlage') { const h = HAEUSER.find(h => h.heil && gebietVon(h.y) === gebiet), t = tuer(h); ich.x = ich.vx = t.x; ich.y = ich.vy = t.y + 1; ich.t = 1; ich.dir = 'down'; stellePartner(); heilen(); ortPruefen(); sprich({ name: 'Heilhaus', text: [team.length > 1 ? 'Da seid ihr ja! Dein Team hat sich gut ausgeruht und ist wieder fit.' : `Da seid ihr ja! ${s.name} hat sich gut ausgeruht und ist wieder fit.`, 'Tipp: Achte auf den Typ. Wasser schlägt Feuer, Feuer schlägt Pflanze, Pflanze schlägt Wasser. Alle acht Typen findest du in deinem Team-Bild.'] }); }
    if (e === 'sieg' && t && !t.arena) { besiegt.push(t.nr); sprich({ name: t.name, text: [...t.sieg, besiegt.length === 3 ? 'Das war der dritte Sieg. Tara lässt dich jetzt in die Arena!' : `Du hast ${besiegt.length} von 3 Trainern besiegt.`] }); }
    if (e === 'gefangen') { const n = team.length - 1; sprich({ text: n === WILDE.length ? ['Unglaublich, du hast alle wilden Sparks gefangen!'] : [`Du hast jetzt ${n} von ${WILDE.length} wilden Sparks. Tippe oben links, um dein Team zu sehen. Dort suchst du auch aus, wer mit dir läuft.`] }); }
    sichern(); zeigeAbzeichen(); if (e !== 'niederlage' && !t?.arena) pruefeEntwicklung(); return e;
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
    a.src = `bilder/${alt.id}.webp`; n.src = `bilder/${neu.id}.webp`; n.alt = neu.name; const g = s => [.62, .82, 1][s.stufe || 0]; a.style.scale = g(alt); n.style.scale = g(neu); evo.className = neu.el; tx.textContent = `${alt.name} entwickelt sich ...`; $('#evozu').hidden = true; evo.hidden = false;
    await Promise.all([a.decode(), n.decode()].map(p => p.catch(() => {}))); await pause(900); evo.classList.add('hell'); await pause(800);
    if (!ruhig) for (let i = 0, d = 420; i < 13; i++, d = Math.max(70, d * .8)) { evo.classList.toggle('tausch', i % 2 === 0); await pause(d); }
    evo.classList.add('tausch', 'blitz'); await pause(420); evo.classList.remove('hell'); evo.classList.add('fertig'); tx.textContent = `Dein ${alt.name} ist jetzt ${neu.name}!`; zeigeAbzeichen(); er.jubel = zeit; await pause(700); $('#evozu').hidden = false; $('#evozu').focus({ preventScroll: true });
  }
  $('#evozu').addEventListener('click', () => { evo.hidden = true; document.activeElement?.blur(); funken(er.x + .5, er.y + .3); });
  // Siegerehrung mit Konfetti
  const pokal = $('#pokal');
  function zeigePokal() {
    loslassen(); $('#pokal p').textContent = `${HELDEN.find(h => h.id === ich.held)?.name || 'Du'} und das Team haben die Arena gewonnen!`; $('#pteam').innerHTML = team.map(id => artVon(id, stand[id])).map(s => `<img src="bilder/${s.id}.webp" alt="${s.name}">`).join(''); pokal.hidden = false; $('#pzu').focus({ preventScroll: true });
    if (ruhig) return; const c = $('#konfetti'), q = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; const t = Array.from({ length: 130 }, () => ({ x: Math.random() * c.width, y: -Math.random() * c.height, v: 90 + Math.random() * 150, r: Math.random() * 6, f: ['#3454c4', '#35c4d7', '#ef7a5f', '#ffffff', '#5bb53a'][(Math.random() * 5) | 0] })); let a = performance.now();
    (function bild(n) { if (pokal.hidden) return; const d = Math.min(.05, (n - a) / 1000); a = n; q.clearRect(0, 0, c.width, c.height); for (const k of t) { k.y += k.v * d; k.r += d * 4; if (k.y > c.height + 20) k.y = -20; q.save(); q.translate(k.x + Math.sin(k.r) * 14, k.y); q.rotate(k.r); q.fillStyle = k.f; q.fillRect(-6, -4, 12, 8); q.restore(); } requestAnimationFrame(bild); })(a);
  }
  $('#pzu').addEventListener('click', () => { pokal.hidden = true; document.activeElement?.blur(); if (!gewesen) sprich({ name: 'Tara', text: ['Herzlichen Glückwunsch, Champion!', 'Das große Tor steht dir jetzt offen. Dahinter führt ein Pfad hinauf in den Schnee. Lauf einfach hinein!'] }); });
  const wackeln = new Map(), blaetter = [];
  const sterne = [];
  function funken(x, y) { if (!ruhig) for (let i = 0; i < 18; i++) { const w = i / 18 * 6.28; sterne.push({ x, y, a: Math.cos(w) * (1.2 + Math.random()), b: Math.sin(w) * (1.2 + Math.random()), t: 0 }); } }
  function betritt() {
    sichern(); ortPruefen(); if (KARTE[ich.y][ich.x] === 'A') { reise('gruen'); return; }
    if (KARTE[ich.y][ich.x] === 'w') { wackeln.set(ich.x + ',' + ich.y, zeit); if (!ruhig) for (let i = 0; i < 5; i++) blaetter.push({ x: ich.x + .5, y: ich.y + .5, a: (Math.random() - .5) * 2.4, b: -1.4 - Math.random(), t: 0, r: Math.random() * 6 }); if (partnerId && --ruheSchritte < 0 && Math.random() < .13) begegnung(); }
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
      let d = rede || kampfAn ? null : daumen || gedrueckt.at(-1) || tipp || route[0]; tipp = null;
      if (!d) { if (ziel && !rede) { const z = ziel; halt(); if (z.dir) { ich.dir = z.dir; aktion(); } } return; }
      { const [a, b] = DIR[d], n = d === daumen && neben && DIR[neben]; if (n && !frei(ich.x + a, ich.y + b) && !wasIst(ich.x + a, ich.y + b) && frei(ich.x + n[0], ich.y + n[1])) d = neben; } // an Ecken entlang rutschen
      if (d !== ich.dir) { ich.dir = d; gedreht = zeit; }
      const [a, b] = DIR[d]; if (!frei(ich.x + a, ich.y + b)) { halt(); if (champion && KARTE[ich.y + b]?.[ich.x + a] === 'G') reise('schnee'); return; }
      if (gesperrt(ich.x + a, ich.y + b) && ich.y > ich.y + b) { loslassen(); sprich({ name: 'Dr. Linde', text: ['Warte! Ohne Partner ist es im hohen Gras zu gefährlich.', 'Komm zuerst zu mir vor das Labor im Dorf.'] }); return; }
      if (ich.steht && !route.length && zeit - gedreht < 90) return; // kurzer Tipp dreht nur um
      er.ax = er.x; er.ay = er.y; er.x = ich.x; er.y = ich.y; er.schritt++; { const x = er.x - er.ax, y = er.y - er.ay; if (x || y) er.dir = x ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'; }
      ich.x += a; ich.y += b; ich.t = 0; route.shift();
    }
  }
  function zeichne() {
    const px = ich.vx + .5, py = ich.vy + .5, bw = B / F, bh = H / F;
    const kx = Math.max(0, Math.min(KW - bw, px - bw / 2)), ky = Math.max(gebiet.von, Math.min(gebiet.bis - bh, py - bh / 2 + .2));
    const q = F * dpr, ox = Math.round(kx * q) / q, oy = Math.round(ky * q) / q; kameraX = ox; kameraY = oy;
    g.setTransform(q, 0, 0, q, -ox * q, -oy * q);
    const sw = Math.min(bw, KW - ox), sh = Math.min(bh, gebiet.bis - oy), bs = 88; g.drawImage(boden.c, ox * bs, (oy - gebiet.von) * bs, sw * bs, sh * bs, ox, oy, sw, sh);
    const x0 = Math.max(0, Math.floor(ox) - 1), x1 = Math.min(KW - 1, Math.ceil(ox + bw) + 1), y0 = Math.max(gebiet.von, Math.floor(oy) - 1), y1 = Math.min(gebiet.bis - 1, Math.ceil(oy + bh) + 2), dinge = [];
    g.lineCap = 'round';
    if (ziel) { const k = ruhig ? 0 : Math.sin(zeit / 160) * .03; ell(g, ziel.x + .5, ziel.y + .72, .36 + k, .17 + k / 2); malt(g, '#fffaf080', '#fffaf0', .05); }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = KARTE[y][x], m = (b, dx, dy, u = y + 1) => dinge.push([u, () => g.drawImage(b.c, x + dx, y + dy, b.w, b.h)]);
      if (c === '~') { if (gebiet.id === 'schnee') continue; const w = ruhig ? 1 : zeit / 1400 + x * 1.7 + y * 2.3, s = Math.sin(w); if ((x * 7 + y * 3) % 3 === 0) { g.strokeStyle = `rgba(240,253,252,${.35 + .35 * s})`; g.lineWidth = .045; g.beginPath(); g.moveTo(x + .2 + s * .1, y + .5); g.quadraticCurveTo(x + .4 + s * .1, y + .4, x + .6 + s * .1, y + .5); g.stroke(); } }
      else if (c === 'T') { const b = baeume[art(x, y)]; m(b, .5 - b.w / 2, 1 - b.h, y + .95); }
      else if (c === 'S') { const b = (x + y) % 2 ? stein : busch; m(b, .5 - b.w / 2, .97 - b.h, y + .9); }
      else if (c === 'Z') { if (KARTE[y][x - 1] !== 'Z') m(zaun, 1 - zaun.w / 2, .95 - zaun.h, y + .9); }
      else if (c === 'w') { const seit = zeit - (wackeln.get(x + ',' + y) ?? -1e9); if (!ruhig && seit < 600) { const k = Math.sin(seit / 45) * .16 * (1 - seit / 600); for (const f of halme(x, y)) dinge.push([f.u + .001, () => { g.save(); g.transform(1, 0, -k, 1, k * f.u, 0); malHalm(g, x, f); g.restore(); }]); } }
    }
    for (const f of grasReihen) if (f.reihe >= y0 && f.reihe <= y1 && f.x < x1 + 1 && f.x + f.w > x0) { const k = ruhig ? 0 : Math.sin(zeit / 900 + f.reihe * .9) * .035; dinge.push([f.u, () => { g.save(); g.transform(1, 0, -k, 1, k * f.fuss, 0); g.drawImage(f.c, f.x, f.y, f.w, 1.35); g.restore(); }]); }
    for (const h of haus) dinge.push([h.u, () => g.drawImage(h.c, h.x, h.y, h.w, h.h)]);
    if (tor) dinge.push([1.99, () => g.drawImage(tor.c, 21 - tor.w / 2, 2.05 - tor.h, tor.w, tor.h)]);
    for (const s of SCHILDER) if (s.y >= y0 && s.y <= y1) { const b = schild[s.teil || 'schild']; dinge.push([s.y + .95, () => g.drawImage(b.c, s.x + .5 - b.w / 2, s.y + .97 - b.h, b.w, b.h)]); }
    for (const [i, s] of STARTER.entries()) if (s.id !== partnerId) {
      const n = Math.floor(zeit / 2600 + i * 1.7), blick = ruhig ? 'down' : ['down', 'left', 'down', 'right', 'down'][(n * 3 + i) % 5];
      dinge.push([s.y + .85, () => kleinerSpark(g, s.id, s.x + .5, s.y + .85, blick, 0, 0, ruhig ? 0 : Math.sin(zeit / 380 + i * 2) * .02)]);
    }
    if (partnerId) {
      const lauf = ich.t < 1 && (er.x !== er.ax || er.y !== er.ay), t = lauf ? ich.t : 1, fx = er.ax + (er.x - er.ax) * t, fy = er.ay + (er.y - er.ay) * t, x = fx + (fx - ich.vx) * abstandZu(wer().id), y = fy + (fy - ich.vy) * (fy > ich.vy ? abstandHoch(wer().id) : .28), j = (zeit - er.jubel) / 260;
      if (ich.t < 1) er.still = zeit; else if (zeit - er.still > 700) er.dir = zuMir();
      const ph = lauf ? Math.sin(t * Math.PI) * (er.schritt % 2 ? 1 : -1) : 0, hoch = !ruhig && !lauf && j < 3 ? Math.abs(Math.sin(j * Math.PI)) * .28 : 0;
      dinge.push([y + .84, () => kleinerSpark(g, wer().id, x + .5, y + .84, er.dir, ph, hoch, ruhig || lauf ? 0 : Math.sin(zeit / 380) * .02)]);
    }
    for (const l of leute) { if (zeit > (l.bis ?? 0)) { l.blick = l.dir; if (Math.random() < .5) l.blick = ['left', 'right', 'down', l.dir][(Math.random() * 4) | 0]; l.bis = zeit + 1800 + Math.random() * 3000; } dinge.push([l.y + .85, () => { if (l.id === 'bruno' && l.blick === 'up') { g.beginPath(); g.moveTo(l.x + .7, l.y + .3); g.lineTo(l.x + 1.05, l.y - .75); g.strokeStyle = '#6b4a30'; g.lineWidth = .05; g.stroke(); g.beginPath(); g.moveTo(l.x + 1.05, l.y - .75); g.lineTo(l.x + 1.05, l.y - .35); g.strokeStyle = '#ffffffb0'; g.lineWidth = .015; g.stroke(); ell(g, l.x + 1.05, l.y - .33, .05, .05); malt(g, '#e8705a', INK, .015); } figur(g, l.x + .5, l.y + .85, l.id, l.blick, 0); }]); }
    for (const t of DRAUSSEN) { const im = rede?.o.nr === t.nr || (Math.abs(ich.x - t.x) + Math.abs(ich.y - t.y) < 4), dx = ich.x - t.x, dy = ich.y - t.y, blick = im && (dx || dy) ? Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up' : t.dir; dinge.push([t.y + .85, () => { figur(g, t.x + .5, t.y + .85, trainerHeld(t.nr).id, blick, 0); if (partnerId && !besiegt.includes(t.nr) && !rede && Math.abs(ich.x - t.x) + Math.abs(ich.y - t.y) > 1) { const x = t.x + .5, y = t.y - 1.02 + (ruhig ? 0 : Math.sin(zeit / 220) * .06); rund(g, x - .15, y - .4, .3, .46, .1); malt(g, '#ef7a5f', INK, .035); g.beginPath(); g.moveTo(x, y - .31); g.lineTo(x, y - .15); malt(g, null, INK, .065); ell(g, x, y - .04, .035, .035); malt(g, INK, null); } }]); }
    const phase = ich.t < 1 ? Math.sin(ich.t * Math.PI) * (ich.schritt % 2 ? 1 : -1) : 0;
    dinge.push([ich.vy + .86, () => figur(g, ich.vx + .5, ich.vy + .85, 'held', ich.dir, phase)]);
    dinge.sort((a, b) => a[0] - b[0]); for (const d of dinge) d[1]();
    for (const b of blaetter) { g.save(); g.translate(b.x + b.a * b.t, b.y + b.b * b.t + 3 * b.t * b.t); g.rotate(b.r + b.t * 7); ell(g, 0, 0, .09, .04); g.globalAlpha = Math.max(0, 1 - b.t / .7); malt(g, ...stil.blatt, .015); g.restore(); }
    for (const b of sterne) { ell(g, b.x + b.a * b.t, b.y + b.b * b.t, .07 * (1 - b.t), .07 * (1 - b.t)); malt(g, '#ffe28a', INK, .015); }
    if (gebiet.id === 'schnee' && !ruhig) { g.fillStyle = '#fff'; g.strokeStyle = '#7fa6cf90'; g.lineWidth = .012; for (let i = 0; i < 60; i++) { const a = zufallBei(i, 3), r = .03 + a * .04, v = .5 + a * .7, h = bh + 1, w = bw + 1, y = ((zufallBei(i, 7) * h + zeit / 1000 * v - oy) % h + h) % h, x = ((zufallBei(i, 11) * w + Math.sin(zeit / 1700 + i) * .35 - ox) % w + w) % w; ell(g, ox + x - .5, oy + y - .5, r, r); g.fill(); g.stroke(); } }
    if (!partnerId && !rede) { const l = LEUTE[0], x = l.x + .5, y = l.y - .78 + (ruhig ? 0 : Math.sin(zeit / 220) * .07); rund(g, x - .16, y - .42, .32, .5, .1); malt(g, '#f2c14e', INK, .035); g.beginPath(); g.moveTo(x, y - .32); g.lineTo(x, y - .14); malt(g, null, INK, .07); ell(g, x, y - .02, .038, .038); malt(g, INK, null); }
    // Hinweis über ansprechbaren Dingen
    if (!rede && ich.t >= 1) { const [a, b] = DIR[ich.dir], o = wasIst(ich.x + a, ich.y + b) || partnerDa(ich.x + a, ich.y + b); $('#aktion').classList.toggle('an', !!o); if (o && o !== true && !(o.id === 'linde' && !partnerId) && KARTE[ich.y + b]?.[ich.x + a] !== '~') { const x = ich.x + a + .5, h = STARTER.includes(o) ? 1.1 : LEUTE.includes(o) || o.team ? .95 : o.teil === 'schneemann' || o.teil === 'laterne' ? .75 : .35, y = ich.y + b - h + (ruhig ? 0 : Math.sin(zeit / 250) * .05); rund(g, x - .24, y - .34, .48, .36, .12); malt(g, '#fffaf0', INK, .03); for (const k of [-.11, 0, .11]) { ell(g, x + k, y - .16, .032, .032); malt(g, INK, null); } } } else $('#aktion').classList.toggle('an', !!rede);
  }
  let vor = 0, langsam = 0, gezaehlt = 0; const feldKampf = $('#kampf');
  function bildlauf(t) {
    const dt = Math.max(0, Math.min(.1, (t - vor) / 1000 || 0)); vor = t; zeit = t;
    ich.steht = ich.t >= 1 && !(daumen || gedrueckt.length || route.length) || (ich.steht && ich.t >= 1); if (ich.t < 1) ich.steht = false;
    bewege(dt);
    if (rede && rede.n < rede.voll.length) { rede.n = Math.min(rede.voll.length, rede.n + dt * 45); rtext.textContent = rede.voll.slice(0, rede.n | 0); if (rede.n >= rede.voll.length) textFertig(); }
    for (const b of blaetter) b.t += dt; while (blaetter[0]?.t > .7) blaetter.shift();
    for (const b of sterne) b.t += dt * 1.3; while (sterne[0]?.t >= 1) sterne.shift();
    if (feldKampf.hidden && !document.hidden) { if (dt < .1) { langsam += dt; if (++gezaehlt === 60) { if (langsam / 60 > .027 && dpr > 1) { schaerfe = Math.max(1, dpr - .35); groesse(); } langsam = gezaehlt = 0; } } }
    if (feldKampf.hidden) zeichne(); requestAnimationFrame(bildlauf);
  }
  $('#test').hidden = !test; $('#test').addEventListener('click', () => { location.hash = ''; });
  $('#laden').remove(); ortPruefen(); zeigeAbzeichen();
  const begruesse = () => { if (!partnerId) sprich({ text: ['Heute ist ein großer Tag: Du bekommst deinen ersten Spark!', 'Dr. Linde wartet vor dem Labor auf dich. Folge dem Weg nach rechts bis zum blauen Dach.', ...(matchMedia('(hover:hover) and (pointer:fine)').matches ? [] : ['Tippe auf eine Stelle, um dorthin zu laufen, oder zieh mit dem Finger in eine Richtung.'])] }); };
  if (ich.held) begruesse(); else oeffneHeld(begruesse);
  requestAnimationFrame(bildlauf);
}).catch(e => { const l = document.querySelector('#laden'); if (l) l.textContent = 'Die Bilder konnten nicht geladen werden. Bitte lade die Seite neu.'; console.error(e); });
