// Weltkarte: die gemalte Insel von oben mit Städten, Routen und dem eigenen Standort. Die Orte auf dem Bild stehen in karte.js (INSEL).
{
  const $k = s => document.querySelector(s), prozent = (e, [x, y]) => { e.style.left = x / INSEL.breite * 100 + '%'; e.style.top = y / INSEL.hoehe * 100 + '%'; };
  const info = o => { if (o.bald) return 'Kommt bald! Hier wird noch gebaut.'; if (!o.wild) return o.info; const l = o.wild.map(wildLevel); return `Wilde Sparks mit Level ${Math.min(...l)} bis ${Math.max(...l) + 2}`; };
  let hier = null, dabei = [];
  // Erst alle dunklen Ränder, dann die Farbe, damit Kreuzungen sauber aussehen. Über Wasser ist die Route gepunktet. Runde Punkte sind besondere Orte.
  const zug = l => 'M' + l.join('L'), orte = INSEL.orte.map((o, i) => ({ o, i })), routen = orte.filter(r => r.o.route), art = o => o.bald ? ' bald' : '';
  const land = o => o.see ? zug(o.linie.slice(0, o.see)) + zug(o.linie.slice(o.see)) : zug(o.linie), see = o => o.see ? zug([o.linie[o.see - 1], o.linie[o.see]]) : '';
  const blitz = 'M4-13-9 2-1 2-4 13 9-3 1-3Z';
  $k('#klinien').innerHTML = routen.map(r => `<path class="rand" d="${land(r.o)}"/>` + (r.o.see ? `<path class="rand see" d="${see(r.o)}"/>` : '')).join('')
    + routen.map(r => `<g class="route${art(r.o)}" data-i="${r.i}"><path d="${land(r.o)}"/>${r.o.see ? `<path class="see" d="${see(r.o)}"/>` : ''}</g>`).join('')
    + orte.filter(r => r.o.punkt).map(({ o, i }) => `<g class="${o.stadt ? 'feld' : 'punkt'}${art(o)}" data-i="${i}" transform="translate(${o.punkt})">${o.stadt ? `<rect class="aus" x="-27" y="-27" width="54" height="54" rx="8"/><rect class="in" x="-20" y="-20" width="40" height="40" rx="5"/><circle r="15"/><path d="${blitz}"/>` : '<circle class="aus" r="23"/><circle class="in" r="15"/><circle r="6"/>'}</g>`).join('');
  $k('#klinien').addEventListener('click', e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i) waehle(INSEL.orte[i]); });
  // Einen Ort auswählen: Name, Level und die Sparks dort stehen dann oben. Noch nicht gefangene sind nur ein Schatten.
  function waehle(o) {
    $k('#kwo').textContent = o === hier ? 'Du bist hier:' : o.route ? 'Route:' : 'Ort:'; $k('#kort').textContent = mitRoute(o); $k('#kinfo').textContent = info(o);
    const da = o.wild ? WILDE.filter(w => !w.ort || w.ort === gebietBei(o.wild[0])).sort((a, b) => !!b.ort - !!a.ort) : [];
    $k('#ksparks').innerHTML = da.map(w => { const hab = dabei.includes(w.id); return `<li class="${hab ? '' : 'fremd'}"><img src="pixel/${w.id}-ruhig.webp" alt="${hab ? w.name : 'Noch nicht gefangen'}"></li>`; }).join('');
    INSEL.orte.forEach((x, i) => { $k('#knamen').children[i].firstChild.setAttribute('aria-pressed', x === o); $k(`#klinien [data-i="${i}"]`).classList.toggle('an', x === o); });
  }
  for (const o of INSEL.orte) {
    const li = document.createElement('li'), b = document.createElement('button'); b.textContent = o.route ? `Route ${o.route}` : o.name; b.className = (o.route ? 'weg' : o.stadt ? 'stadt' : 'platz') + art(o); b.addEventListener('click', () => waehle(o)); prozent(li, o.schild); li.append(b); $k('#knamen').append(li);
  }
  $k('#kflaeche').style.aspectRatio = `${INSEL.breite}/${INSEL.hoehe}`; $k('#kflaeche').style.setProperty('--v', INSEL.breite / INSEL.hoehe);
  // Karte öffnen und den Standort zeigen
  globalThis.zeigeWeltkarte = (x, y, team = []) => {
    hier = inselOrt(y); dabei = team; waehle(hier); $k('#weltkarte').hidden = false;
    [...$k('#knamen').children].forEach((li, i) => { const da = INSEL.orte[i] === hier; li.classList.toggle('hier', da); if (da) li.setAttribute('aria-current', 'location'); else li.removeAttribute('aria-current'); });
    const p = inselPunkt(x, y), r = $k('.krahmen'); prozent($k('#kstand'), p);
    r.scrollTo(p[0] / INSEL.breite * r.scrollWidth - r.clientWidth / 2, p[1] / INSEL.hoehe * r.scrollHeight - r.clientHeight / 2); // Am Handy ist die Karte breiter als der Bildschirm: bei der Figur anfangen
    const c = $k('#kstand canvas'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 96, 96); g.setTransform(64, 0, 0, 64, 48, 122); figur(g, 0, 0, 'held', 'down', 0, true);
  };
}
