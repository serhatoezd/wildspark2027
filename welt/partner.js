// Der Spark, der hinter einem herläuft, klein für die Welt. Bilder: Spalten vorne, hinten, Seite (Blick nach links); Zeilen stehen, linker, rechter Schritt.
{
  const PX = 1.42 / 236, bild = {}, FLIEGT = ['embermoth', 'galewisp'], SPRINGT = ['bubbletoad', 'toadmiral']; // PX: Feldgröße eines Bildpunkts
  // Größe je Spark: [Höhe in Feldern, Faktor für sein Laufbild]. Der Held ist etwa 1,75 Felder groß, letzte Entwicklungen überragen ihn.
  const GROESSE = { tidrake: [1.02, 0.823], surgedrake: [1.5, 1.385], tsunadrake: [2.15, 1.639], lavimp: [1.02, 0.803], cragoblin: [1.5, 1.305], volcogre: [2.15, 1.61], chompetal: [1.05, 0.823], snapthorn: [1.55, 1.275], rexbloom: [2.2, 1.618], leafhog: [0.98, 0.802], bramblehog: [1.6, 1.511], mosskit: [0.98, 0.853], mosslynx: [1.75, 1.499], bubbletoad: [0.92, 0.84], toadmiral: [1.65, 1.49], coalchick: [0.88, 0.808], cinderhawk: [1.45, 1.324], magmaroc: [2.15, 1.685], mudpup: [0.95, 0.835], quakehound: [1.75, 1.531], grubble: [0.78, 0.79], shellbit: [1.2, 1.239], stagknight: [2.1, 1.703], pebbladillo: [0.85, 0.841], bouldillo: [1.65, 1.49], fizzferret: [0.95, 0.868], stormferret: [1.6, 1.486], swirlsnail: [1.05, 0.943], embermoth: [1.1, 0.947], galewisp: [1.05, 0.914] };
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Jedes Laufbild wird erst geladen, wenn der Spark zum ersten Mal zu sehen ist
  const hole = id => { if (!(id in bild)) { bild[id] = null; const b = new Image(); b.onload = () => { bild[id] = b; }; b.src = `bilder/${id}-lauf.webp`; } return bild[id]; };
  globalThis.groesseVon = id => GROESSE[id][0];
  const punkt = id => PX * GROESSE[id][1];
  // Wie weit ein Spark seitlich hinter dem Helden bleibt, damit er ihn nicht berührt
  globalThis.abstandZu = id => { if (STARTER.some(s => s.id === id)) return .1; const b = hole(id); return Math.max(.34, b ? (b.width / 3 - 8) * punkt(id) / 2 - .48 : 0); };
  // Große Sparks gehen vor und hinter dem Helden etwas weiter weg, damit er sichtbar bleibt
  globalThis.abstandHoch = id => .28 + Math.max(0, GROESSE[id][0] - 1.4) * .45;
  // hoch: Hüpfer, atem: leichtes Atmen im Stehen
  globalThis.kleinerSpark = (g, id, x, y, dir, phase, hoch = 0, atem = 0) => {
    const br = .19 + GROESSE[id][0] * .14, p = Math.abs(phase), fliegt = FLIEGT.includes(id), t = ruhig ? 0 : performance.now();
    if (fliegt) hoch += .22 + Math.sin(t / 420) * .05; else if (SPRINGT.includes(id)) hoch += p * .24;
    ell(g, x, y, br - hoch * .25, br * .31 - hoch * .08); g.fillStyle = '#1d4f2660'; g.fill();
    const b = hole(id); if (!b) return;
    const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = fliegt ? Math.floor(t / (p ? 130 : 230)) % 2 : p < .45 ? 0 : phase > 0 ? 1 : 2, B = b.width / 3, H = b.height / 3, px = punkt(id), h = H * px * (1 + (fliegt ? 0 : atem)), w = B * px;
    g.save(); g.translate(x, y - hoch - p * .03); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingQuality = 'high'; g.drawImage(b, sp * B, z * H, B, H, -w / 2, .035 - h, w, h); g.restore();
  };
}
