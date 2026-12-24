// Geräusche: keine Musik, nur Natur, Kampf und Publikum. klang('feuer') spielt einmal, umgebung({ wiese: 1 }) stellt die Dauergeräusche ein.
{
  const SCHLEIFEN = { wiese: 18.8, bach: 13.8, arena: 13.8 }, NAMEN = [...Object.keys(SCHLEIFEN), 'wasser', 'welle', 'feuer', 'vulkan', 'blatt', 'biss', 'treffer', 'wurf', 'ball', 'wackeln', 'gras', 'heilen', 'entwicklung', 'jubel'];
  const SPEICHER = 'wildspark-ton', knopf = document.querySelector('#ton'), daten = {}, laute = {}, soll = {};
  let an = true, ctx = null, alles = null;
  try { an = localStorage.getItem(SPEICHER) !== 'aus'; } catch {}

  // Browser erlauben Ton erst nach dem ersten Tippen oder Tastendruck
  function starte() {
    if (!an) return;
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
      ctx = new AC(); alles = ctx.createGain(); alles.gain.value = 1; alles.connect(ctx.destination);
      for (const n of NAMEN) fetch(`klang/${n}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ja, nein) => ctx.decodeAudioData(b, ja, nein))).then(b => { daten[n] = b; if (n in SCHLEIFEN) schleife(n); }).catch(e => console.warn('Geräusch fehlt:', n, e));
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  function schleife(n) {
    const q = ctx.createBufferSource(), l = laute[n] = ctx.createGain(); q.buffer = daten[n]; q.loop = true; q.loopStart = .1; q.loopEnd = .1 + SCHLEIFEN[n];
    l.gain.value = 0; q.connect(l).connect(alles); q.start(0, .1 + Math.random() * SCHLEIFEN[n]); blende(n);
  }
  const blende = n => laute[n]?.gain.setTargetAtTime(soll[n] || 0, ctx.currentTime, .5);
  const zeigeKnopf = () => { knopf.setAttribute('aria-pressed', an); knopf.setAttribute('aria-label', an ? 'Geräusche sind an' : 'Geräusche sind aus'); };

  globalThis.umgebung = neu => { for (const n in SCHLEIFEN) if ((soll[n] || 0) !== (neu[n] || 0)) { soll[n] = neu[n] || 0; blende(n); } };
  globalThis.klang = (n, { laut = 1, tempo = 1, nach = 0 } = {}) => {
    if (!an || !daten[n] || ctx.state !== 'running') return;
    const q = ctx.createBufferSource(), l = ctx.createGain(); q.buffer = daten[n]; q.playbackRate.value = tempo * (.95 + Math.random() * .1); l.gain.value = laut; q.connect(l).connect(alles); q.start(ctx.currentTime + nach / 1000);
  };
  // Welches Geräusch gehört zu welcher Attacke? Der Schlüssel ist die Art der Animation aus effekte.js.
  const ARTEN = { welle: ['welle'], blase: ['wasser', { tempo: .75 }], feuerkreis: ['feuer', { tempo: .75 }], ausbruch: ['vulkan'], hagel: ['vulkan', { tempo: 1.25 }], regen: ['blatt', { tempo: .85 }], sturm: ['blatt', { tempo: .75 }] };
  globalThis.klangAttacke = a => {
    const art = attackenArt(a);
    if (art === 'biss') return; // schnappt in effekte.js genau beim Zubeißen
    if (ARTEN[art]) klang(...ARTEN[art]); else if (a.el === 'normal') klang('wurf', { laut: .5, tempo: .8, nach: 180 }); else klang({ wasser: 'wasser', feuer: 'feuer', pflanze: 'blatt' }[a.el]);
  };

  function schalte() { an = !an; try { localStorage.setItem(SPEICHER, an ? 'an' : 'aus'); } catch {} zeigeKnopf(); if (an) starte(); else ctx?.suspend().catch(() => {}); }
  knopf.addEventListener('click', () => { schalte(); knopf.blur(); });
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) schalte(); else starte(); });
  for (const t of ['pointerup', 'click']) addEventListener(t, e => { if (!knopf.contains(e.target)) starte(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend().catch(() => {}); else if (ctx) starte(); });
  zeigeKnopf();
}
