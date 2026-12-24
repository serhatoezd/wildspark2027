// Die Starter klein für die Welt. Bilder: Spalten vorne, hinten, Seite (Blick nach links); Zeilen stehen, linker, rechter Schritt.
{
  const PX = 1.42 / 236, bild = {}; // PX: Feldgröße eines Bildpunkts, Entwickelte werden größer gezeichnet
  for (const s of [...STARTER, ...Object.values(FORMEN).flat().filter(Boolean)]) { const b = new Image(); b.onload = () => { bild[s.id] = b; }; b.src = `bilder/${s.id}-lauf.webp`; }
  // hoch: Hüpfer, atem: leichtes Atmen im Stehen
  globalThis.kleinerSpark = (g, id, x, y, dir, phase, hoch = 0, atem = 0) => {
    const st = artVon(id).stufe || 0; ell(g, x, y, .32 + st * .1 - hoch * .25, .1 + st * .03 - hoch * .08); g.fillStyle = '#1d4f2660'; g.fill();
    const b = bild[id]; if (!b) return;
    const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = Math.abs(phase) < .45 ? 0 : phase > 0 ? 1 : 2, B = b.width / 3, H = b.height / 3, px = PX * [1, 1.28, 1.3][st], h = H * px * (1 + atem), w = B * px;
    g.save(); g.translate(x, y - hoch - Math.abs(phase) * .03); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingQuality = 'high'; g.drawImage(b, sp * B, z * H, B, H, -w / 2, .035 - h, w, h); g.restore();
  };
}
