// Weltkarte: die gemalte Insel mit Städten, Routen und dem eigenen Standort. Die Orte auf dem Bild stehen in karte.js (INSEL).
{
  const $k = s => document.querySelector(s), prozent = (e, [x, y]) => { e.style.left = x / INSEL.breite * 100 + '%'; e.style.top = y / INSEL.hoehe * 100 + '%'; };
  const info = o => { if (!o.wild) return o.info; const l = o.wild.map(wildLevel); return `Wilde Sparks mit Level ${Math.min(...l)} bis ${Math.max(...l) + 2}`; };
  let hier = null, dabei = [];
  // Linien und Felder. Erst alle dunklen Ränder, dann die Farbe, damit Kreuzungen sauber aussehen.
  const linie = o => o.linie.map((p, i, l) => i && i < l.length - 1 ? `Q${p} ${(p[0] + l[i + 1][0]) / 2},${(p[1] + l[i + 1][1]) / 2}` : (i ? 'L' : 'M') + p).join('');
  const routen = INSEL.orte.map((o, i) => ({ o, i })).filter(r => r.o.route), felder = INSEL.orte.map((o, i) => ({ o, i })).filter(r => r.o.punkt);
  $k('#klinien').innerHTML = routen.map(r => `<path class="rand" d="${linie(r.o)}"/>`).join('') + routen.map(r => `<path class="route" data-i="${r.i}" d="${linie(r.o)}"/>`).join('')
    + felder.map(({ o, i }) => `<rect class="feld${o.hoehle ? ' hoehle' : ''}" data-i="${i}" x="${o.punkt[0] - 19}" y="${o.punkt[1] - 19}" width="38" height="38" rx="8"/>`).join('');
  $k('#klinien').addEventListener('click', e => { const i = e.target.dataset.i; if (i) waehle(INSEL.orte[i]); });
  // Einen Ort auswählen: Name, Level und die Sparks dort stehen dann oben. Noch nicht gefangene sind nur ein Schatten.
  function waehle(o) {
    $k('#kwo').textContent = o === hier ? 'Du bist hier:' : o.route ? 'Route:' : 'Ort:'; $k('#kort').textContent = mitRoute(o); $k('#kinfo').textContent = info(o);
    const da = o.wild ? WILDE.filter(w => !w.ort || w.ort === gebietBei(o.wild[0])).sort((a, b) => !!b.ort - !!a.ort) : [];
    $k('#ksparks').innerHTML = da.map(w => { const hab = dabei.includes(w.id); return `<li class="${hab ? '' : 'fremd'}"><img src="bilder/${w.id}.webp" alt="${hab ? w.name : 'Noch nicht gefangen'}"></li>`; }).join('');
    INSEL.orte.forEach((x, i) => { $k('#knamen').children[i].firstChild.setAttribute('aria-pressed', x === o); $k(`#klinien [data-i="${i}"]`).classList.toggle('an', x === o); });
  }
  for (const o of INSEL.orte) {
    const li = document.createElement('li'), b = document.createElement('button'); b.textContent = o.route ? `Route ${o.route}` : o.name; b.className = o.route ? 'weg' : 'stadt'; b.addEventListener('click', () => waehle(o)); prozent(li, o.schild); li.append(b); $k('#knamen').append(li);
  }
  $k('#kflaeche').style.aspectRatio = `${INSEL.breite}/${INSEL.hoehe}`; $k('#kflaeche').style.setProperty('--v', INSEL.breite / INSEL.hoehe);
  // Karte öffnen und den Standort zeigen
  globalThis.zeigeWeltkarte = (x, y, team = []) => {
    hier = inselOrt(y); dabei = team; waehle(hier); $k('#weltkarte').hidden = false;
    [...$k('#knamen').children].forEach((li, i) => { const da = INSEL.orte[i] === hier; li.classList.toggle('hier', da); if (da) li.setAttribute('aria-current', 'location'); else li.removeAttribute('aria-current'); });
    prozent($k('#kstand'), inselPunkt(x, y));
    const c = $k('#kstand canvas'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 96, 96); g.setTransform(88, 0, 0, 88, 48, 152); figur(g, 0, 0, 'held', 'down', 0);
  };
}
