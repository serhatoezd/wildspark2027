// Weltkarte: die ganze Welt klein gemalt, mit Namen und dem eigenen Standort.
// Zwei Spalten: links geht es von unten nach oben, dann rechts unten weiter.
{
  const S = 12, SPALTEN = [['weite', 'gruen'], ['schnee', 'see']], FUGE = 5;
  const HOEHE = Math.max(...SPALTEN.map(s => s.reduce((n, id) => n + GEBIETE.find(g => g.id === id).bis - GEBIETE.find(g => g.id === id).von, 0))), BREITE = KW * 2 + FUGE;
  const LAGE = {}; // linke obere Ecke jedes Gebiets auf der Karte, in Feldern; unten bündig
  SPALTEN.forEach((ids, i) => { let y = HOEHE; for (const id of [...ids].reverse()) { const g = GEBIETE.find(g => g.id === id); y -= g.bis - g.von; LAGE[id] = { x: i * (KW + FUGE), y }; } });
  const punkt = (x, y) => { const g = gebietVon(y), l = LAGE[g.id]; return { x: l.x + x, y: l.y + y - g.von }; };
  const level = y => { const l = wildLevel(y); return `Level ${l}–${l + 2}`; };
  // ort: Namen aus ORTE, die zu diesem Schild gehören
  const NAMEN = [
    { name: 'Dorf Lichtenau', stadt: true, x: 15, y: 40, ort: ['Dorf Lichtenau'] }, { name: 'Raschelwiese', x: 15, y: 15, info: level(15), ort: ['Raschelwiese', 'Silberbach', 'Vor dem Waldtor'] },
    { name: 'Flüsterwald', x: 15, y: WEITE + 39, info: level(WEITE + 39), ort: ['Flüsterwald'] }, { name: 'Goldhain', stadt: true, x: 15, y: WEITE + 15, ort: ['Goldhain'] },
    { name: 'Uferweg', x: 15, y: SEE + 43, info: level(SEE + 43), ort: ['Uferweg'] }, { name: 'Perlhafen', stadt: true, x: 15, y: SEE + 11, ort: ['Perlhafen'] },
    { name: 'Frostgipfel', x: 15, y: NORD + 32, info: level(NORD + 32), ort: ['Frostgipfel'] }, { name: 'Spiegelsee', x: 15, y: NORD + 17, ort: ['Spiegelsee'] }, { name: 'Kristallhöhle', x: 15, y: NORD + 6, ort: ['Kristallhöhle'] },
  ];
  let bild = null;
  function maleGebiet(g, gebiet) {
    const { x, y } = LAGE[gebiet.id], st = STIL[gebiet.stil], schnee = gebiet.id === 'schnee', teil = (n, w) => maleTeil(st, n, w, S * 2), dinge = [];
    const boden = maleBoden(S, gebiet), wald = { weite: ['eiche', 'tanne'], see: ['birke', 'tanne'] }[gebiet.id];
    const baeume = [teil('baum', 2.2), teil('apfel', 2.2), teil('tanne', 2.1)], wild = wald && [teil(wald[0], 2.3), baeume[0], teil(wald[1], 2.1)], stein = teil('stein', 1.1), gras = maleGras(st, false), schild = {};
    const setze = (b, mx, u) => dinge.push([u, b, mx - b.w / 2, u - b.h]);
    for (let j = gebiet.von; j < gebiet.bis; j++) for (let i = 0; i < KW; i++) {
      const c = KARTE[j][i], n = Math.floor(zufallBei(i, j) * 3);
      if (c === 'T') setze((wild && j > gebiet.von + 23 ? wild : baeume)[n], i + .5, j + .95);
      else if (c === 'S') setze(stein, i + .5, j + .9);
      else if (c === 'w') setze(gras, i + .5, j + 1);
    }
    for (const h of HAEUSER) if (gebietVon(h.y) === gebiet) { const b = maleHaus(st, S * 2, h); dinge.push([h.y + h.h, b, b.x, b.y]); }
    for (const d of DINGE) if (gebietVon(d.y) === gebiet) setze(schild[d.teil + d.b] ||= teil(d.teil, d.b), d.x + d.w / 2, d.y + d.h);
    if (gebiet.tor) setze(teil('tor', 3.3), gebiet.tor + 1, gebiet.von + 2.05);
    dinge.sort((a, b) => a[0] - b[0]);
    g.save(); g.beginPath(); g.rect(x, y, KW, gebiet.bis - gebiet.von); g.clip(); g.translate(x, y - gebiet.von);
    g.drawImage(boden.c, 0, gebiet.von, KW, gebiet.bis - gebiet.von); for (const [, b, a, o] of dinge) g.drawImage(b.c, a, o, b.w, b.h);
    g.restore(); boden.c.width = 0;
  }
  function maleKarte() {
    const c = $k('#kkarte'); c.width = BREITE * S; c.height = HOEHE * S; const g = c.getContext('2d'); g.scale(S, S); g.imageSmoothingQuality = 'high'; g.lineJoin = g.lineCap = 'round';
    for (const gebiet of GEBIETE) maleGebiet(g, gebiet);
    for (const [i, ids] of SPALTEN.entries()) { const y = LAGE[ids[0]].y; g.strokeStyle = INK; g.lineWidth = .5; g.strokeRect(i * (KW + FUGE) + .25, y + .25, KW - .5, HOEHE - y - .5); }
    // Der Weg von Goldhain nach unten zum Uferweg
    const a = punkt(15, WEITE + 1), b = punkt(15, SEE + 48), m = KW + FUGE / 2; g.setLineDash([.1, 1.9]); g.lineWidth = 1; g.strokeStyle = '#c8452c';
    g.beginPath(); g.moveTo(a.x + 1.6, a.y + .3); g.lineTo(m - 1, a.y + .3); g.quadraticCurveTo(m, a.y + .3, m, a.y + 1.3); g.lineTo(m, b.y - 1); g.quadraticCurveTo(m, b.y, m + 1, b.y); g.lineTo(b.x - 1.6, b.y); g.stroke();
    $k('#knamen').innerHTML = NAMEN.map((n, i) => { const p = punkt(n.x, n.y); return `<li data-i="${i}" class="${n.stadt ? 'stadt' : ''}" style="left:${p.x / BREITE * 100}%;top:${p.y / HOEHE * 100}%">${n.name}${n.info ? `<small>${n.info}</small>` : ''}</li>`; }).join('');
    bild = c;
  }
  const $k = s => document.querySelector(s);
  $k('#kflaeche').style.aspectRatio = `${BREITE}/${HOEHE}`; $k('#kflaeche').style.setProperty('--v', BREITE / HOEHE);
  // Karte öffnen und den Standort zeigen
  globalThis.zeigeWeltkarte = (x, y) => {
    $k('#weltkarte').hidden = false; if (!bild) maleKarte();
    const ort = ortVon(y).name, p = punkt(x + .5, y + .5), ich = $k('#kstand'); $k('#kort').textContent = ort;
    for (const li of $k('#knamen').children) { const hier = NAMEN[li.dataset.i].ort.includes(ort); li.classList.toggle('hier', hier); if (hier) li.setAttribute('aria-current', 'location'); else li.removeAttribute('aria-current'); }
    ich.style.left = p.x / BREITE * 100 + '%'; ich.style.top = p.y / HOEHE * 100 + '%';
    const c = ich.querySelector('canvas'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 96, 96); g.setTransform(88, 0, 0, 88, 48, 152); figur(g, 0, 0, 'held', 'down', 0);
  };
}
