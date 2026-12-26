// Der Spark, der hinter einem herläuft, klein für die Welt. Bilder: Spalten vorne, hinten, Seite (Blick nach links); Zeilen stehen, linker, rechter Schritt.
{
  const PX = 1 / FELD, bild = {}, FLIEGT = ['embermoth', 'blazemoth', 'phoenimoth', 'galewisp', 'gustgeist', 'cyclowisp', 'fluttershell', 'oceandancer', 'rimewing', 'blizzowl'], SPRINGT = ['bubbletoad', 'toadmiral']; 
  // Größe je Spark: [Höhe in Feldern, Faktor für sein Laufbild, den braucht werkzeug/pixelbau.py]. Der Held ist etwa 1,75 Felder groß, letzte Entwicklungen überragen ihn.
  const GROESSE = { tidrake: [1.28, 1.033], surgedrake: [1.72, 1.588], tsunadrake: [2.3, 1.753], lunignis: [1.6, 1.297], runignis: [2.05, 1.475], oraclyre: [2.45, 1.851], chompetal: [1.3, 1.019], snapthorn: [1.75, 1.44], rexbloom: [2.32, 1.706], leafhog: [1.2, 0.982], bramblehog: [1.68, 1.587], mosskit: [1.22, 1.062], mosslynx: [1.82, 1.559], bubbletoad: [1.14, 1.041], toadmiral: [1.74, 1.571], coalchick: [1.12, 1.028], cinderhawk: [1.62, 1.479], magmaroc: [2.46, 1.928], mudpup: [1.2, 1.055], quakehound: [1.82, 1.592], grubble: [1, 1.013], shellbit: [1.42, 1.466], stagknight: [2.22, 1.8], pebbladillo: [1.08, 1.069], bouldillo: [1.74, 1.571], fizzferret: [1.18, 1.078], stormferret: [1.7, 1.579], swirlsnail: [1.2, 1.078], embermoth: [1.24, 1.068], galewisp: [1.2, 1.045], fluttershell: [1.72, 1.571], oceandancer: [2.28, 1.787], blazemoth: [1.72, 1.579], phoenimoth: [2.3, 1.803], gustgeist: [1.7, 1.552], cyclowisp: [2.3, 1.803], bristleclaw: [2.26, 1.789], bloomlynx: [2.4, 1.881], toadnami: [2.3, 1.812], canyonhound: [2.4, 1.881], crystadillo: [2.3, 1.795], thunderstoat: [2.24, 1.756], nacrab: [1.16, 0.909], shellguard: [1.7, 1.333], pearlossus: [2.3, 1.803], newtide: [1.1, 0.862], sailnewt: [1.66, 1.301], tidesaur: [2.34, 1.834], frostbun: [1.22, 0.956], rimehare: [1.8, 1.411], crystalope: [2.46, 1.929], shagling: [1.18, 0.925], icehorn: [1.74, 1.364], glaciox: [2.36, 1.850], flakeowl: [1.16, 0.909], rimewing: [1.86, 1.458], blizzowl: [2.6, 2.038] };
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Jedes Laufbild wird erst geladen, wenn der Spark zum ersten Mal zu sehen ist
  const hole = id => { if (!(id in bild)) { bild[id] = null; const b = new Image(); b.onload = () => { bild[id] = b; }; b.src = `pixel/${id}-lauf.webp`; } return bild[id]; };
  globalThis.groesseVon = id => GROESSE[id][0];
  // Wie weit ein Spark seitlich hinter dem Helden bleibt, damit er ihn nicht berührt
  globalThis.abstandZu = id => { if (id === 'tidrake') return .3; if (id === 'chompetal') return .1; const b = hole(id); return Math.max(.34, b ? (b.width / 3 - 2) * PX / 2 - .48 : 0); };
  // Große Sparks gehen vor und hinter dem Helden etwas weiter weg, damit er sichtbar bleibt
  globalThis.abstandHoch = id => .28 + Math.max(0, GROESSE[id][0] - 1.4) * .45;
  // hoch: Hüpfer. Im Stehen bleibt das Bild ganz ruhig: Strecken würde die Punkte verzerren.
  globalThis.kleinerSpark = (g, id, x, y, dir, phase, hoch = 0) => {
    const br = .19 + GROESSE[id][0] * .14, p = Math.abs(phase), fliegt = FLIEGT.includes(id), t = ruhig ? 0 : performance.now();
    if (fliegt) hoch += .22 + Math.sin(t / 420) * .05; else if (SPRINGT.includes(id)) hoch += p * .24;
    schattenPunkte(g, x, y, br - hoch * .25, br * .31 - hoch * .08);
    const b = hole(id); if (!b) return;
    const sp = dir === 'down' ? 0 : dir === 'up' ? 1 : 2, z = fliegt ? Math.floor(t / (p ? 130 : 230)) % 2 : p < .45 ? 0 : phase > 0 ? 1 : 2, B = b.width / 3, H = b.height / 3, h = H * PX, w = B * PX;
    g.save(); g.translate(Math.round(x * FELD) / FELD, Math.round((y - hoch - (p > .45 && !fliegt ? .06 : 0)) * FELD) / FELD); if (dir === 'right') g.scale(-1, 1);
    g.imageSmoothingEnabled = false; g.drawImage(getoent(b, true), sp * B, z * H, B, H, -(B >> 1) * PX, PX - h, w, h); g.restore();
  };
}
