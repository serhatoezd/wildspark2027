// Der Spark, der hinter einem herläuft, klein für die Welt. Bilder: Spalten vorne, hinten, Seite (Blick nach links); Zeilen stehen, linker, rechter Schritt.
{
  const PX = 1.42 / 236, GROSS = [1, 1.28, 1.3], bild = {}, FLIEGT = ['embermoth', 'galewisp'], SPRINGT = ['bubbletoad', 'toadmiral']; // PX: Feldgröße eines Bildpunkts, Entwickelte werden größer gezeichnet
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Jedes Laufbild wird erst geladen, wenn der Spark zum ersten Mal zu sehen ist
  const hole = id => { if (!(id in bild)) { bild[id] = null; const b = new Image(); b.onload = () => { bild[id] = b; }; b.src = `bilder/${id}-lauf.webp`; } return bild[id]; };
  const punkt = id => PX * GROSS[artVon(id).stufe || 0];
  // Wie weit ein Spark seitlich hinter dem Helden bleibt, damit er ihn nicht berührt
  globalThis.abstandZu = id => { if (STARTER.some(s => s.id === id)) return .1; const b = STARTER.some(s => s.id === ursprung(id)) ? null : hole(id); return Math.max(.34, b ? (b.width / 3 - 30) * punkt(id) / 2 - .5 : 0); };
  // hoch: Hüpfer, atem: leichtes Atmen im Stehen
  globalThis.kleinerSpark = (g, id, x, y, dir, phase, hoch = 0, atem = 0) => {
    const st = artVon(id).stufe || 0, p = Math.abs(phase), fliegt = FLIEGT.includes(id), t = ruhig ? 0 : performance.now();
    if (fliegt) hoch += .22 + Math.sin(t / 420) * .05; else if (SPRINGT.includes(id)) hoch += p * .24;
    ell(g, x, y, .32 + st * .1 - hoch * .25, .1 + st * .03 - hoch * .08); g.fillStyle = '#1d4f2660'; g.fill();
    const b = hole(id); if (!b) return;
    const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = fliegt ? Math.floor(t / (p ? 130 : 230)) % 2 : p < .45 ? 0 : phase > 0 ? 1 : 2, B = b.width / 3, H = b.height / 3, px = punkt(id), h = H * px * (1 + (fliegt ? 0 : atem)), w = B * px;
    g.save(); g.translate(x, y - hoch - p * .03); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingQuality = 'high'; g.drawImage(b, sp * B, z * H, B, H, -w / 2, .035 - h, w, h); g.restore();
  };
}
