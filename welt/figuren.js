// Personen, gezeichnet in werkzeug/pixelfigur.py. Seitenansichten schauen nach links und werden für rechts gespiegelt.
// Helden: Spalten vorne, hinten, Seite; Zeilen stehen, linker Schritt, rechter Schritt.
// Leute (leute.webp Lichtenau, leute2.webp Goldhain und Wald, leute3.webp Perlhafen und Schnee): eine Spalte je Person; Zeilen vorne, hinten, Seite.
{
  const SPALTE = {}; Object.entries({ leute: ['linde', 'mila', 'bruno', 'tara'], leute2: ['korbin', 'zara', 'finn', 'runa'], leute3: ['hauke', 'amira', 'pia', 'gregor'] }).forEach(([blatt, l]) => l.forEach((id, i) => { SPALTE[id] = [blatt, i]; }));
  const PX = 1 / FELD;
  const bild = {}; let held = HELDEN[0].id; globalThis.setzeHeld = id => { held = id; };
  for (const n of [...HELDEN.map(h => h.id), 'leute', 'leute2', 'leute3']) { const b = new Image(); b.onload = () => { bild[n] = b; }; b.src = `pixel/${n === 'held1' ? 'fein/' : ''}${n}.webp`; }
  globalThis.figur = (g, x, y, id, dir, phase, hell) => {
    schattenPunkte(g, x, y, id === 'bruno' ? .42 : .34, .12);
    const ich = !(id in SPALTE), b = bild[id === 'held' ? held : ich ? id : SPALTE[id][0]]; if (!b) return;
    const sicht = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, w = 32, h = 32, k = ich ? b.width / 96 : 1; // k = 2: doppelt so fein gezeichnet
    const sx = ich ? sicht : SPALTE[id][1], sy = !ich ? sicht : Math.abs(phase) < .45 ? 0 : phase > 0 ? 1 : 2;
    g.save(); g.translate(Math.round(x * FELD) / FELD, Math.round(y * FELD) / FELD); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingEnabled = false; g.drawImage(hell ? b : getoent(b, true), sx * w * k, sy * h * k, w * k, h * k, -(w >> 1) * PX, PX * 3 - h * PX, w * PX, h * PX); g.restore();
  };
}
