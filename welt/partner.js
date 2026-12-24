// Der Spark, der hinter einem herläuft, klein für die Welt. Starter: Bilder: Spalten vorne, hinten, Seite (Blick nach links); Zeilen stehen, linker, rechter Schritt.
{
  const PX = 1.42 / 236, bild = {}, LAUFWILD = ['leafhog']; // PX: Feldgröße eines Bildpunkts, Entwickelte werden größer gezeichnet
  for (const s of [...STARTER, ...Object.values(FORMEN).flat().filter(Boolean), ...WILDE.filter(w => LAUFWILD.includes(w.id))]) { const b = new Image(); b.onload = () => { bild[s.id] = b; }; b.src = `bilder/${s.id}-lauf.webp`; }
  // Wilde Sparks ohne Laufbilder (nicht in LAUFWILD): Sie hüpfen mit dem Kampfbild, vorne und Seite nach links, hinten nach rechts gedreht
  for (const w of WILDE) if (!LAUFWILD.includes(w.id)) for (const h of ['', '-hinten']) { const b = new Image(); b.onload = () => { bild[w.id + h] = b; }; b.src = `bilder/${w.id}${h}.webp`; }
  function wilderSpark(g, id, x, y, dir, phase, hoch, atem) {
    const p = Math.abs(phase), fliegt = id === 'embermoth', h0 = hoch + p * .13 + (fliegt ? .2 + atem * 2 : 0);
    ell(g, x, y, .34 - h0 * .25, .1 - h0 * .08); g.fillStyle = '#1d4f2660'; g.fill();
    const b = bild[dir === 'up' ? id + '-hinten' : id]; if (!b) return; const h = 1.16, w = h * b.width / b.height;
    g.save(); g.translate(x, y - h0); if (dir === 'right') g.scale(-1, 1); g.rotate(phase * .06); g.scale(1 - p * .03 - atem, 1 + p * .04 + atem);
    g.imageSmoothingQuality = 'high'; g.drawImage(b, -w / 2, .035 - h, w, h); g.restore();
  }
  // hoch: Hüpfer, atem: leichtes Atmen im Stehen
  globalThis.kleinerSpark = (g, id, x, y, dir, phase, hoch = 0, atem = 0) => {
    if (!LAUFWILD.includes(id) && WILDE.some(w => w.id === id)) return wilderSpark(g, id, x, y, dir, phase, hoch, atem);
    const st = artVon(id).stufe || 0; ell(g, x, y, .32 + st * .1 - hoch * .25, .1 + st * .03 - hoch * .08); g.fillStyle = '#1d4f2660'; g.fill();
    const b = bild[id]; if (!b) return;
    const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = Math.abs(phase) < .45 ? 0 : phase > 0 ? 1 : 2, B = b.width / 3, H = b.height / 3, px = PX * [1, 1.28, 1.3][st], h = H * px * (1 + atem), w = B * px;
    g.save(); g.translate(x, y - hoch - Math.abs(phase) * .03); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingQuality = 'high'; g.drawImage(b, sp * B, z * H, B, H, -w / 2, .035 - h, w, h); g.restore();
  };
}
