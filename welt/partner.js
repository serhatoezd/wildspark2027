// Der Spark, der hinter einem herläuft, klein für die Welt. Bilder: Spalten vorne, hinten, Seite (Blick nach links); Zeilen stehen, linker, rechter Schritt.
{
  const PX = 1 / FELD, bild = {}, FLIEGT = [], SPRINGT = [], FEINER = {}; // Bildpunkte je Weltpunkt, sonst 1,5 wie bei Kael
  // Größe je Spark: [Höhe in Feldern, Faktor für das alte Laufbild, nur noch für werkzeug/pixelbau.py]. Der Held ist etwa 1,75 Felder groß, letzte Entwicklungen überragen ihn. Gilt im Kampf; in der Welt sind die ersten Entwicklungen kleiner gezeichnet (etwa 1,1 Felder).
  const GROESSE = { tidrake: [1.28, 1.033], lunignis: [1.6, 1.297], chompetal: [1.3, 1.019], noxtempest: [2.5, 1] };
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Jedes Laufbild wird erst geladen, wenn der Spark zum ersten Mal zu sehen ist
  const hole = id => { if (!(id in bild)) { bild[id] = null; const b = new Image(); b.onload = () => { bild[id] = b; }; b.src = `pixel/${id}-lauf.webp`; } return bild[id]; };
  globalThis.groesseVon = id => GROESSE[id][0];
  // Wie weit ein Spark seitlich hinter dem Helden bleibt, damit er ihn nicht berührt
  globalThis.abstandZu = id => { if (id === 'tidrake') return .15; if (id === 'chompetal') return .1; const b = hole(id); return Math.max(.34, b ? (b.width / 4.5 - 2) * PX / 2 - .48 : 0); };
  // Große Sparks gehen vor und hinter dem Helden etwas weiter weg, damit er sichtbar bleibt
  globalThis.abstandHoch = id => .28 + Math.max(0, GROESSE[id][0] - 1.4) * .45;
  // hoch: Hüpfer. Im Stehen bleibt das Bild ganz ruhig: Strecken würde die Punkte verzerren.
  globalThis.kleinerSpark = (g, id, x, y, dir, phase, hoch = 0) => {
    const br = .15 + GROESSE[id][0] * .12, p = Math.abs(phase), fliegt = FLIEGT.includes(id), t = ruhig ? 0 : performance.now();
    if (fliegt) hoch += .22 + Math.sin(t / 420) * .05; else if (SPRINGT.includes(id)) hoch += p * .24;
    x = raster(x); y = raster(y); g.save(); g.translate(x, y); schattenPunkte(g, 0, 0, br - hoch * .25, br * .31 - hoch * .08); g.restore();
    const b = hole(id); if (!b) return;
    const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = fliegt ? Math.floor(t / (p ? 130 : 230)) % 2 : p < .45 ? 0 : phase > 0 ? 1 : 2, B = b.width / 3, H = b.height / 3, k = FEINER[id] ?? 1.5, h = H * PX / k, w = B * PX / k;
    g.save(); g.translate(x, raster(y - hoch - (p > .45 && !fliegt ? .06 : 0))); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingEnabled = false; g.drawImage(getoent(b, true), sp * B, z * H, B, H, -(B >> 1) * PX / k, PX - h, w, h); g.restore();
  };
}
