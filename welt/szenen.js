// Kampfplätze passend zum Ort: 'dorf', 'wiese', 'wald', 'bach' oder 'tor', dazu Tag, Abend oder Nacht. Hinten ist die Gegend in ihren echten Farben zu Streifen verwischt, und jeder Spark steht auf einem Stück von dem Boden, auf dem man in der Welt gerade ist.
const ortFuer = (x, y) => {
  const { id, von } = gebietVon(y);
  if (gebietVon(y).stil === 'sand') return 'wueste';
  if (['weite', 'see', 'bluete'].includes(id) && y < von + 22) return 'dorf';
  if (von >= HAIN && inselOrt(y).stadt) return 'dorf';
  if (['glut', 'mine', 'stollen'].includes(id)) return 'glut'; if (id === 'kristall') return 'tor';
  if (y < 9 || (id === 'schnee' && y >= NORD && y < NORD + 8)) return 'tor'; // im Schnee steht dort die Kristallhöhle
  if ([-3, -2, -1, 1, 2, 3].some(i => KARTE[y + i]?.[x] === '~')) return 'bach';
  if (id === 'schnee' ? y >= NORD + 23 && y < NORD + 32 : id === 'gruen' && y >= 17) return 'dorf';
  let b = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (KARTE[y + j]?.[x + i] === 'T') b++;
  return b >= 3 ? 'wald' : 'wiese';
};
// Boden unter den Füßen: Weg, Brücke oder sonst Wiese
const bodenFuer = (x, y) => gebietVon(y).stil === 'sand' ? 'sand' : gebietVon(y).stil === 'schnee' ? 'schnee' : gebietVon(y).stil === 'glut' && KARTE[y]?.[x] !== '#' ? 'glut' : { '#': 'sand', B: 'holz' }[KARTE[y]?.[x]] || 'gras';
const zeitFuer = () => TAGESZEIT(); // im Kampf ist es so spät wie in der Welt
{
  // Streifen von oben nach unten, die vierte Farbe beginnt am Horizont
  const FARBEN = {
    wiese: ['#5cbcec', '#8cdcf0', '#d8f8e0', '#a4ecb4', '#7cdca4', '#5cc890'],
    dorf: ['#6cbcf0', '#a8dcf4', '#f4f4dc', '#ecdcac', '#a8dca0', '#74d0a0'],
    wald: ['#2c7c64', '#3c9470', '#74c48c', '#64bc84', '#449c70', '#307c60'],
    bach: ['#74c4f4', '#a8e0f8', '#e8f8f4', '#5ca8f0', '#4c94e8', '#6cd0a8'],
    tor: ['#78b8e4', '#b0d8ec', '#f0ecd8', '#d0c4a8', '#98c89c', '#6cc498'],
    schnee: ['#80b0e8', '#b0d0f4', '#f4faff', '#dce8f8', '#c4d8f0', '#a8c4e8'],
  };
  FARBEN.wueste = ['#7cc4ec', '#bce0e8', '#fcf0c8', '#f0d498', '#e4bc78', '#cc9c5c'];
  FARBEN.glut = ['#f0945c', '#f8c488', '#fce8b8', '#e8b080', '#d09064', '#b87048'];
  // hell, mitte, dunkel, Fläche in der Mitte, Rand oben und unten, Umriss
  const BODEN = {
    gras: ['#a4f0b8', '#64d094', '#3ca078', '#50b888', '#b4a88c', '#80745c', '#1c5048'], wald: ['#84d484', '#4caa6c', '#2c7c58', '#3c9464', '#a08c6c', '#6c5c48', '#143c38'],
    sand: ['#fcecb8', '#ecd494', '#c8a468', '#e4c888', '#b89464', '#846444', '#5c4434'], holz: ['#e4b478', '#c89058', '#a06c40', '#b87c4c', '#885834', '#643c28', '#402820'],
    glut: ['#f8b878', '#e08a50', '#a85430', '#c87040', '#9c6040', '#6c3c28', '#48201c'],
    schnee: ['#ffffff', '#e4f0fc', '#b0c8e8', '#d4e4f8', '#9cb4d8', '#7088b4', '#405484'],
  };
  // Abends und nachts färbt sich der Ort um: erst mal TON, dann ein Stück in Richtung HIMMEL
  const HIMMEL = { abend: ['#c85c64', '#f0905c', '#fcd894', '#f0ac68', '#cc8450', '#a86848'], nacht: ['#1c3c84', '#1c5088', '#3c4490', '#185464', '#544c68', '#204c60'] }, TON = { abend: '#ffc49c', nacht: '#6c8cc4' };
  const mische = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = a => `rgb(${a.map(Math.round)})`, toene = (a, zeit) => TON[zeit] ? a.map((v, i) => v * rgbVon(TON[zeit])[i] / 255) : a;
  // o: w, h Bildgröße; wild, ich: Fußpunkte mit Breite br; m, mi Größe von Gegner und eigenem Spark; saat: gleiches Bild beim Drehen des Handys
  globalThis.maleSzene = (art, zeit, hinten, vorne, o) => {
    const d = 1 / kampfMass(), W = Math.ceil(o.w * d), H = Math.ceil(o.h * d), z = rnd(o.saat), schnee = o.gebiet === 'schnee', st = STIL[o.gebiet], g = hinten.getContext('2d');
    vorne.width = W; vorne.height = H; hinten.width = W; hinten.height = H;
    const wildY = o.wild.y * d, horizont = Math.round(wildY - o.m * d * .3), ende = o.hf * d;
    const f = FARBEN[schnee ? 'schnee' : art].map((c, i) => { const q = toene(rgbVon(c), zeit); return HIMMEL[zeit] ? mische(q, rgbVon(HIMMEL[zeit][i]), zeit === 'abend' ? .8 : .55) : q; });
    // Erst die Gegend malen: Himmel, dahinter Bäume, Häuser oder Berge, unten der Boden
    const S = Math.max(8, Math.round(W / 26)), L = document.createElement('canvas'), q = L.getContext('2d'), K = document.createElement('canvas'), kq = K.getContext('2d'); L.width = W; L.height = H; K.width = S; K.height = H;
    const lauf = (von, bis, a) => { const v = q.createLinearGradient(0, von, 0, bis); a.forEach((c, i) => v.addColorStop(i / (a.length - 1), css(c))); q.fillStyle = v; q.fillRect(0, von, W, bis - von); };
    lauf(0, horizont, f.slice(0, 3)); lauf(horizont, Math.max(H, ende), f.slice(3));
    const e = Math.max(.6, o.m * d / 90), teil = (n, x, b) => { const s = st.teile[n] ? st : STIL.gruen, [i, j, a, c] = s.teile[n], krone = n === 'baum' || n === 'tanne' ? .78 : 1, h = b * c / a * krone; q.drawImage(s.bild, i, j, a, c * krone, x - b / 2, horizont - h, b, h); }; // Bäume ohne Stamm, sonst werden die Streifen braun
    q.globalAlpha = zeit === 'nacht' ? .3 : .75;
    if (art === 'wald') for (let x = 0; x < W + 40; x += 22 * e) teil(z() > .5 ? 'tanne' : 'baum', x, (50 + z() * 26) * e); else if (art === 'dorf') { let i = z() * 3 | 0; for (let x = 10; x < W + 60; x += 92 * e) teil(['zuhause', 'heilhaus', 'labor'][i++ % 3], x, 84 * e); } else if (art !== 'tor') for (let x = z() * 40; x < W + 30; x += (34 + z() * 50) * e) teil(art === 'wueste' ? 'fels' : 'baum', x, (26 + z() * 14) * e);
    if (art === 'tor' || schnee) { q.fillStyle = css(mische(f[0], f[3], .45)); for (let x = 0; x < W + 60; x += 58 * e) { const h = (36 + z() * 30) * e; q.beginPath(); q.moveTo(x - h, horizont); q.lineTo(x, horizont - h); q.lineTo(x + h, horizont); q.fill(); } }
    // Ein Hauch der Bodenfarbe darüber, damit die Streifen klar bleiben
    if (art !== 'dorf' && art !== 'tor' && art !== 'glut' && art !== 'wueste' && !schnee) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .45; q.fillStyle = css(toene(rgbVon(art === 'wald' ? '#2c8c5c' : '#4cbc7c'), zeit)); q.fillRect(0, horizont - 24 * e, W, 24 * e); q.globalCompositeOperation = 'source-over'; }
    q.globalAlpha = 1;
    // Dann alles waagerecht verwischen, jede Zeile ein wenig anders verschoben und heller oder dunkler
    kq.imageSmoothingQuality = 'high'; kq.drawImage(L, 0, 0, S, H); g.imageSmoothingEnabled = true;
    for (let y = 0; y < H;) { const h = 1 + (z() * 3 | 0), v = z() * W * .5; g.drawImage(K, 0, y, S, 1, -v, y, W * 1.5, h); y += h; }
    g.imageSmoothingEnabled = false; const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    for (let i = 0; i < H * .8; i++) { const b = W * (.12 + z() * .55), y = z() * H; g.globalAlpha = .05 + z() * .08; r(z() * (W + b) - b, y, b, 1 + z() * 2.4, z() > .5 ? '#ffffff' : '#103050'); } g.globalAlpha = 1;
    if (zeit === 'nacht') for (let i = 0; i < 30; i++) { const x = z() * W, y = z() * horizont * .7; r(x, y, 1, 1, '#dce4ff'); }
    // Der Boden unter jedem Spark
    const art2 = o.boden === 'gras' && art === 'wald' ? 'wald' : o.boden, gras = ['gras', 'wald', 'glut'].includes(art2), [hell, mitte, tief, flach, oben, unten, linie] = BODEN[art2].map(c => css(toene(rgbVon(c), zeit)));
    const platte = (X, Y, a, b) => {
      const R = 16, c = document.createElement('canvas'), k = c.getContext('2d'), w = Math.ceil(a) * 2 + R * 2, h = Math.ceil(b) * 2 + R * 2; c.width = w; c.height = h; const mx = w >> 1, my = h >> 1;
      const p = (x, y, n, m, q) => { k.fillStyle = q; k.fillRect(Math.round(x), Math.round(y), n, m); };
      const oval = (dy, s, q, zacken = 0) => { for (let j = -Math.floor(b * s); j <= b * s; j++) { const v = Math.round(a * s * Math.sqrt(1 - (j / (b * s + .5)) ** 2) + (z() - .5) * zacken); if (v > 0) p(mx - v, my + j + dy, v * 2, 1, q); } };
      // Halm: unten breit, oben spitz, zur Seite geneigt
      const halm = (x, y, n, neig, q) => { for (let i = 0; i <= n; i++) p(x + neig * (i / n) ** 1.5, y - i, i < n * .35 ? 3 : i < n * .75 ? 2 : 1, 1, q); };
      const bueschel = (x, y, n, q, dunkel) => { halm(x - 3, y + 1, n * .7, -n * .5, dunkel); halm(x + 3, y + 1, n * .7, n * .5, dunkel); halm(x - 2, y, n * .7, -n * .4, q); halm(x + 2, y, n * .7, n * .4, q); halm(x, y, n, 0, q); };
      oval(Math.max(3, Math.round(b * .15)), 1, unten); oval(Math.max(1, Math.round(b * .06)), 1, oben); oval(0, .97, gras ? tief : mitte);
      const punkte = []; for (let i = 0; i < a * b * (gras ? .05 : .02); i++) { const v = z() * 6.283, s = Math.sqrt(.3 + z() * .6); punkte.push([mx + Math.cos(v) * a * s, my + Math.sin(v) * b * s, s]); }
      punkte.sort((u, v) => u[1] - v[1]);
      if (gras) {
        const rand = von => { for (let v = 0; v < 3.1416; v += 5.5 / a * (.7 + z() * .6)) { const x = mx + Math.cos(v) * a * .95, y = my + Math.sin(v) * b * .95 * von, n = 4 + z() * (z() > .7 ? 9 : 4); bueschel(x, y, n, z() > .45 ? mitte : flach, tief); } };
        rand(-1); for (const [x, y, s] of punkte) if (y > my - b * .8) bueschel(x, y, 3.5 + z() * 3.5, s > .8 && z() > .45 ? hell : z() > .4 ? mitte : flach, tief);
        oval(0, .56, flach, 5); for (let i = 0; i < a * .35; i++) { const v = z() * 6.283, s = Math.sqrt(z()) * .5; p(mx + Math.cos(v) * a * s, my + Math.sin(v) * b * s, 2 + z() * 3 | 0, 1, z() > .5 ? mitte : tief); }
        rand(.93);
      } else {
        oval(0, .86, flach, 4); oval(-1, .6, mitte, 5);
        if (art2 === 'holz') for (let i = -6; i <= 6; i++) p(mx + i * a / 6, my - b * .97 * Math.sqrt(1 - Math.min(1, (i / 6.2) ** 2)), 1, b * 1.94 * Math.sqrt(1 - Math.min(1, (i / 6.2) ** 2)) | 0, tief);
        else for (const [x, y] of punkte) { const n = 3 + z() * 4 | 0; p(x, y, n, 2, tief); p(x, y - 1, n - 1, 2, hell); }
        for (let v = 0; v < 6.283 && art2 !== 'holz'; v += 7 / a) { const x = mx + Math.cos(v) * a * .93, y = my + Math.sin(v) * b * .93, n = 3 + z() * 5 | 0; p(x - n, y - 1, n * 2, 2, mitte); p(x - n + 1, y - 2, n * 2 - 2, 1, hell); }
      }
      // Dunkler Umriss um alles
      const D = k.getImageData(0, 0, w, h), A = D.data, voll = new Uint8Array(w * h); for (let i = 0; i < voll.length; i++) voll[i] = A[i * 4 + 3] > 0; const l = linie.match(/\d+/g).map(Number);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!voll[i] && (voll[i - 1] || voll[i + 1] || voll[i - w] || voll[i + w])) A.set([...l, 255], i * 4); } k.putImageData(D, 0, 0);
      g.drawImage(c, Math.round(X) - mx, Math.round(Y) - my);
    };
    const schatten = (X, Y, a) => { g.globalAlpha = .34; for (let j = -Math.round(a * .2); j <= a * .2; j++) { const v = a * Math.sqrt(1 - (j / (a * .2 + .5)) ** 2); r(X - v, Y + j, 2 * v, 1, '#182c40'); } g.globalAlpha = 1; };
    for (const [p, m, k] of [[o.wild, o.m, .92], [o.ich, o.mi, .98]]) { const br = Math.max(p.br || m, m * .72) * d, a = Math.round(br * k + 6), Y = Math.round(p.y * d - br * .05); platte(p.x * d, Y, a, a * .235); if (!p.weg) schatten(Math.round(p.x * d), Y, (p.br || m) * d * .4); }
    if (schnee) { const v = vorne.getContext('2d'); v.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { const n = z() > .6 ? 2 : 1; v.fillRect(z() * W | 0, z() * ende | 0, n, n); } }
  };
}
