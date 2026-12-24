// Die Starter klein für die Welt. Bilder: Spalten vorne, hinten, Seite (Blick nach links); Zeilen stehen, linker, rechter Schritt.
{
  const B = 250, H = 236, HOCH = 1.42, bild = {};
  for (const s of STARTER) { const b = new Image(); b.onload = () => { bild[s.id] = b; }; b.src = `bilder/${s.id}-lauf.webp`; }
  // hoch: Hüpfer, atem: leichtes Atmen im Stehen
  globalThis.kleinesMonster = (g, id, x, y, dir, phase, hoch = 0, atem = 0) => {
    ell(g, x, y, .32 - hoch * .25, .1 - hoch * .08); g.fillStyle = '#1d4f2660'; g.fill();
    const b = bild[id]; if (!b) return;
    const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = Math.abs(phase) < .45 ? 0 : phase > 0 ? 1 : 2, h = HOCH * (1 + atem), w = HOCH * B / H;
    g.save(); g.translate(x, y - hoch - Math.abs(phase) * .03); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingQuality = 'high'; g.drawImage(b, sp * B, z * H, B, H, -w / 2, .035 - h, w, h); g.restore();
  };
}
