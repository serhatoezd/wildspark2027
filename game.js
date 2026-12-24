// Anzeige und Ablauf. Die Regeln stehen in logic.js, die Zeichnungen in art.js.
{
  const KEY = 'wildspark-save';
  const $ = s => document.querySelector(s), app = $('#app'), dialog = $('#reset');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let save = null, battle = null, run = 0; // run: bricht laufende Abläufe beim Seitenwechsel ab

  const load = () => { try { return readSave(localStorage.getItem(KEY)); } catch { return null; } };
  const store = () => { try { save ? localStorage.setItem(KEY, JSON.stringify(save)) : localStorage.removeItem(KEY); } catch { /* ohne Speicher spielbar */ } };
  const show = html => { run++; app.innerHTML = html; scrollTo(0, 0); };
  const on = (sel, f) => app.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => f(b)));
  const tag = el => `<span class="tag ${el}">${ELEMENTS[el].name}</span>`;
  const form = () => formOf(save.level);
  const parade = (ids, f, cls = '') => `<div class="parade">${ids.map(id => monsterSvg(id, f, cls)).join('')}</div>`;

  function title() {
    show(`<section class="page">${sceneSvg('meadow')}
      <div class="hero"><h1>Wildspark</h1>${parade(['cinderlynx', 'splashotter', 'emberpup', 'leafhog', 'bubbletoad'], 0)}</div>
      <div class="sheet"><div class="in"><p>Stell ein Team aus drei Monstern zusammen, besiege fünf Gegner und werde Champion.</p>
      <div class="row">${save ? '<button id="go">Weiterspielen</button><button id="new" class="plain">Neu beginnen</button>' : '<button id="go">Team wählen</button>'}</div></div></div></section>`);
    on('#go', () => (save ? camp() : pick()));
    on('#new', () => dialog.showModal());
  }

  function pick() {
    const team = [];
    show(`<section class="pick"><h1>Wähle drei Monster</h1>
      <p class="circle">Feuer schlägt Pflanze, Pflanze schlägt Wasser, Wasser schlägt Feuer.</p>
      <div class="cards">${Object.entries(MONSTERS).map(([id, m]) => `<button class="card ${m.el}" data-id="${id}" aria-pressed="false"><span class="top" style="display:block">${monsterSvg(id, 0)}</span><span class="txt"><b>${m.forms[0]}</b>${tag(m.el)}<br>Kraft ${m.hp}, Angriff ${m.atk}</span></button>`).join('')}</div>
      <div class="bar"><span id="count" aria-live="polite">0 von 3 gewählt</span><button id="ok" disabled>Los geht’s</button></div></section>`);
    on('.card', b => {
      const i = team.indexOf(b.dataset.id);
      if (i >= 0) team.splice(i, 1); else if (team.length < 3) team.push(b.dataset.id);
      b.setAttribute('aria-pressed', team.includes(b.dataset.id));
      app.querySelectorAll('.card').forEach(c => { c.disabled = team.length === 3 && !team.includes(c.dataset.id); });
      $('#count').textContent = `${team.length} von 3 gewählt`;
      $('#ok').disabled = team.length < 3;
    });
    on('#ok', () => { save = { team, level: 1, stage: 0 }; store(); camp(); });
  }

  const way = () => `<ol class="way">${FOES.map((f, i) => `<li class="${i < save.stage ? 'done' : i === save.stage ? 'now' : ''}">${f.name.replace('Champion ', '')}</li>`).join('')}</ol>`;

  function camp() {
    if (save.stage >= FOES.length) return champion();
    const f = FOES[save.stage];
    show(`<section class="page">${sceneSvg(f.scene)}<div class="hero">${parade(f.team, formOf(f.level))}</div>
      <div class="sheet"><div class="in">${way()}<div><h2>${f.name}, ${f.place}</h2><p>„${f.hello}“</p></div>
      <p>Dein Team ist auf Level ${save.level}, das von ${f.name} auf Level ${f.level}.</p>
      <div class="row"><button id="go">Kampf starten</button><button id="new" class="plain">Neu beginnen</button></div></div></div></section>`);
    on('#go', fight);
    on('#new', () => dialog.showModal());
  }

  const hud = who => {
    const s = battle[who], m = active(s), p = m.hp / m.max * 100;
    return `<b>${m.name}</b> ${tag(m.el)}<div class="hp"><i class="${p < 25 ? 'low' : p < 55 ? 'mid' : ''}" style="width:${p}%"></i></div>
      <div class="state"><span>${m.hp} von ${m.max}</span><span class="dots" role="img" aria-label="${s.team.filter(x => x.hp > 0).length} Monster übrig">${s.team.map(x => `<i class="${x.hp ? '' : 'ko'}"></i>`).join('')}</span></div>`;
  };
  const log = t => { $('#log').textContent = t; };
  const drawHud = who => { $(`.hud.${who}`).innerHTML = hud(who); };
  const drawShield = who => $(`.spot.${who} .body`).classList.toggle('shielded', active(battle[who]).guard);
  function drawMon(who) { const m = active(battle[who]); $(`.spot.${who} .body`).innerHTML = monsterSvg(m.id, m.form); drawHud(who); drawShield(who); }
  function play(who, cls, ms) {
    const b = $(`.spot.${who} .body`);
    b.classList.add(...cls.split(' '));
    return wait(ms).then(() => b.classList.remove(...cls.split(' ')));
  }

  function fight() {
    const f = FOES[save.stage];
    battle = createBattle(save.team, save.level, f);
    show(`<section class="battle"><div class="stage">${sceneSvg(f.scene)}
      <div class="hud foe"></div><div class="hud you"></div><button class="menu plain">Aufgeben</button>
      <div class="spot foe"><div class="body"></div></div><div class="spot you"><div class="body"></div></div></div>
      <div class="panel"><div id="log" role="status"></div><div class="acts"></div></div></section>`);
    drawMon('foe'); drawMon('you');
    on('.menu', camp);
    log(`${f.name} schickt ${active(battle.foe).name}. Was soll ${active(battle.you).name} tun?`);
    actions();
  }

  function actions() {
    const me = active(battle.you), foe = active(battle.foe), eff = effect(me.el, foe.el);
    const hint = eff > 1 ? `stark gegen ${foe.name}` : eff < 1 ? `schwach gegen ${foe.name}` : 'mittlere Wirkung';
    const others = battle.you.team.some((_, i) => canSwitch(battle.you, i));
    $('.acts').innerHTML = `<button data-m="0">${me.moves[0]}<small>Trifft immer</small></button>
      <button data-m="1" class="el ${me.el}">${me.moves[1]}<small>Trifft zu 80 %, ${hint}</small></button>
      <button id="guard" ${me.charged && me.guard ? 'disabled' : ''}>Schutz<small>Halber Schaden, nächster Angriff stärker</small></button>
      <button id="swap" ${others ? '' : 'disabled'}>Wechseln<small>${others ? 'Kostet deinen Zug' : 'Kein Monster übrig'}</small></button>`;
    on('.acts [data-m]', b => round({ type: 'attack', move: +b.dataset.m }));
    on('#guard', () => round({ type: 'guard' }));
    on('#swap', () => {
      $('.acts').innerHTML = battle.you.team.map((m, i) => (i === battle.you.at ? '' : `<button class="el ${m.el}" data-i="${i}" ${canSwitch(battle.you, i) ? '' : 'disabled'}>${m.name}<small>${m.hp ? `${ELEMENTS[m.el].name}, Kraft ${m.hp} von ${m.max}` : 'Besiegt'}</small></button>`)).join('') + '<button class="wide" id="back">Zurück</button>';
      on('[data-i]', b => round({ type: 'switch', to: +b.dataset.i }));
      on('#back', () => { actions(); $('#swap').focus(); });
      $('.acts button:not(:disabled)').focus();
    });
  }

  async function round(action) {
    const id = run;
    $('.acts').querySelectorAll('button').forEach(b => { b.disabled = true; });
    for (const who of ['you', 'foe']) {
      if (battle.winner) break;
      const events = takeTurn(battle, who, who === 'you' ? action : chooseAction(battle, 'foe'));
      for (const e of events) { await animate(e, events); if (id !== run) return; }
      await wait(350);
      if (id !== run) return;
    }
    if (battle.winner) return battle.winner === 'you' ? won() : lost();
    log(`Was soll ${active(battle.you).name} tun?`);
    actions();
    $('.acts button').focus({ preventScroll: true });
  }

  async function animate(e, events) {
    const poss = e.who === 'foe' ? 'Gegnerisches ' : '';
    if (e.type === 'attack') { log(`${poss}${e.name} setzt ${e.move} ein!`); await wait(450); await play(e.who, `lunge-${e.who}`, 330); }
    if (e.type === 'miss') { log('Daneben!'); await wait(800); }
    if (e.type === 'guard') { drawShield(e.who); log(`${poss}${e.name} schützt sich und sammelt Kraft.`); await wait(1000); }
    if (e.type === 'switch') { log(`${e.name} kommt in den Kampf!`); drawMon(e.who); await play(e.who, 'come', 800); }
    if (e.type === 'damage') {
      const el = events[0].el || '', n = document.createElement('span'), spot = $(`.spot.${e.who}`);
      // Lebensleiste direkt am Ereignis zeigen: nach einem K. o. ist in battle schon das nächste Monster aktiv.
      const bar = $(`.hud.${e.who} .hp i`), max = +$(`.hud.${e.who} .state span`).textContent.split(' ')[2];
      bar.style.width = `${e.hp / max * 100}%`;
      bar.className = e.hp / max < .25 ? 'low' : e.hp / max < .55 ? 'mid' : '';
      $(`.hud.${e.who} .state span`).textContent = `${e.hp} von ${max}`;
      n.className = `num${e.eff > 1 ? ' big' : ''}`; n.textContent = e.amount; spot.append(n); setTimeout(() => n.remove(), 900);
      $(`.spot.${e.who} .body`).classList.remove('shielded');
      if (e.eff !== 1 || e.guarded) log([e.eff > 1 && 'Sehr wirksam!', e.eff < 1 && 'Nicht sehr wirksam.', e.guarded && 'Der Schutz fängt viel ab.'].filter(Boolean).join(' '));
      await play(e.who, `hit boom ${el}`.trim(), 500); await wait(400);
    }
    if (e.type === 'faint') { log(`${poss}${e.name} ist besiegt.`); await wait(300); const b = $(`.spot.${e.who} .body`); b.classList.add('gone'); await wait(800); b.classList.remove('gone'); b.innerHTML = ''; }
    if (e.type === 'enter') { log(`${poss}${e.name} rückt nach!`); drawMon(e.who); await play(e.who, 'come', 900); }
  }

  function won() {
    const f = FOES[save.stage], before = form();
    save = afterWin(save); store();
    if (save.stage >= FOES.length) return champion();
    const now = form(), evo = now > before;
    show(`<section class="page">${sceneSvg(f.scene)}<div class="hero">${parade(save.team, now, evo ? 'evolve' : '')}</div>
      <div class="sheet"><div class="in">${way()}<div><h2>${evo ? now === 2 ? 'Dein Team erreicht die Endform!' : 'Dein Team entwickelt sich!' : 'Gewonnen!'}</h2>
      <p>${evo ? save.team.map(id => `${MONSTERS[id].forms[before]} ist jetzt ${MONSTERS[id].forms[now]}.`).join(' ') : `Du hast ${f.name} besiegt.`} Alle Monster sind jetzt auf Level ${save.level} und wieder fit.</p></div>
      <div class="row"><button id="go">Weiter</button></div></div></div></section>`);
    on('#go', camp);
  }
  function lost() {
    const f = FOES[save.stage];
    show(`<section class="page">${sceneSvg(f.scene)}<div class="hero">${parade(save.team, form(), 'out')}</div>
      <div class="sheet"><div class="in"><div><h2>Diesmal gewinnt ${f.name}</h2><p>Dein Fortschritt bleibt erhalten und dein Team ist wieder fit. Tipp: Wechsle zu dem Element, das den Gegner schlägt.</p></div>
      <div class="row"><button id="again">Nochmal versuchen</button><button id="go" class="plain">Zurück</button></div></div></div></section>`);
    on('#again', fight); on('#go', camp);
  }
  function champion() {
    show(`<section class="page">${sceneSvg('arena')}<div class="hero"><h1>Champion!</h1>${parade(save.team, 2)}</div>
      <div class="sheet"><div class="in"><p>Du hast alle fünf Gegner besiegt. ${save.team.map(id => MONSTERS[id].forms[2]).join(', ')}: Dieses Team kennt jetzt jeder.</p>
      <div class="row"><button id="new">Mit neuem Team spielen</button></div></div></div></section>`);
    on('#new', () => dialog.showModal());
  }

  $('#reset-no').addEventListener('click', () => dialog.close());
  $('#reset-yes').addEventListener('click', () => { dialog.close(); save = null; store(); pick(); });
  save = load();
  title();
}
