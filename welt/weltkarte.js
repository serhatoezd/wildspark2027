// Weltkarte: die gemalte Insel mit Ortsnamen und dem eigenen Standort. Die Orte auf dem Bild stehen in karte.js (INSEL).
{
  const $k = s => document.querySelector(s), prozent = (e, [x, y]) => { e.style.left = x / INSEL.breite * 100 + '%'; e.style.top = y / INSEL.hoehe * 100 + '%'; };
  const info = o => { const l = o.wild === undefined ? 0 : wildLevel(o.wild); return l ? `Wilde Sparks mit Level ${l} bis ${l + 2}` : o.info; };
  let hier = null;
  // Einen Ort auswählen: Name und Level stehen dann oben
  function waehle(o) {
    $k('#kwo').textContent = o === hier ? 'Du bist hier:' : 'Ort:'; $k('#kort').textContent = o.name; $k('#kinfo').textContent = info(o);
    for (const b of $k('#knamen').querySelectorAll('button')) b.setAttribute('aria-pressed', b.textContent === o.name);
  }
  for (const o of INSEL.orte) {
    const li = document.createElement('li'), b = document.createElement('button'); b.textContent = o.name; b.className = o.stadt ? 'stadt' : ''; b.addEventListener('click', () => waehle(o)); prozent(li, o.schild); li.append(b); $k('#knamen').append(li);
  }
  $k('#kflaeche').style.aspectRatio = `${INSEL.breite}/${INSEL.hoehe}`; $k('#kflaeche').style.setProperty('--v', INSEL.breite / INSEL.hoehe);
  // Karte öffnen und den Standort zeigen
  globalThis.zeigeWeltkarte = (x, y) => {
    hier = inselOrt(y); waehle(hier); $k('#weltkarte').hidden = false;
    [...$k('#knamen').children].forEach((li, i) => { const da = INSEL.orte[i] === hier; li.classList.toggle('hier', da); if (da) li.setAttribute('aria-current', 'location'); else li.removeAttribute('aria-current'); });
    prozent($k('#kstand'), inselPunkt(x, y));
    const c = $k('#kstand canvas'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 96, 96); g.setTransform(88, 0, 0, 88, 48, 152); figur(g, 0, 0, 'held', 'down', 0);
  };
}
