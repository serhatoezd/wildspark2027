// Personen aus gemalten Bildern. Seitenansichten schauen nach links und werden für rechts gespiegelt.
// Helden: Spalten vorne, hinten, Seite; Zeilen stehen, linker Schritt, rechter Schritt.
// Dorfleute (leute.webp): eine Spalte je Person; Zeilen vorne, hinten, Seite.
{
  const SPALTE = { linde: 0, mila: 1, bruno: 2, tara: 3 }, PX = 1.86 / 244; // Feldgröße eines Bildpunkts
  const bild = {}; let held = HELDEN[0].id; globalThis.setzeHeld = id => { held = id; };
  for (const n of [...HELDEN.map(h => h.id), 'leute']) { const b = new Image(); b.onload = () => { bild[n] = b; }; b.src = `bilder/${n}.webp`; }
  globalThis.figur = (g, x, y, id, dir, phase) => {
    ell(g, x, y, id === 'bruno' ? .4 : .32, .11); g.fillStyle = '#1d4f2660'; g.fill();
    const ich = !(id in SPALTE), b = bild[id === 'held' ? held : ich ? id : 'leute']; if (!b) return;
    const sicht = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, w = ich ? 240 : 250, h = ich ? 244 : 246;
    const sx = ich ? sicht : SPALTE[id], sy = !ich ? sicht : Math.abs(phase) < .45 ? 0 : phase > 0 ? 1 : 2;
    g.save(); g.translate(x, y - Math.abs(phase) * .03); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingQuality = 'high'; g.drawImage(b, sx * w, sy * h, w, h, -w * PX / 2, .035 - h * PX, w * PX, h * PX); g.restore();
  };
}
