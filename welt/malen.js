// Baut die Landschaft aus Pixelbildern: pixel/gruen.webp und pixel/schnee.webp (Lage der Teile in teile.js).
// Ein Bildpunkt ist 1/16 Feld. Die Welt wird klein gemalt und dann in ganzen Punkten vergrößert.
const FELD = 16;
// Wie viele CSS-Punkte ein Bildpunkt groß ist, damit er auf dem Bildschirm immer aus ganzen Punkten besteht
const pixelMass = (wunsch, mindest = 0) => { const d = devicePixelRatio || 1; return Math.max(1, Math.round(wunsch * d), Math.ceil(mindest * d - 1e-6)) / d; };
const INK = '#3a3030';
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const blatt = (w, h, s, f) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const g = c.getContext('2d'); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; f(g); return { c, w, h }; };
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); };
const malt = (g, f, s = INK, w = .035) => { if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
const lade = n => new Promise((ja, nein) => { const b = new Image(); b.onload = () => ja(b); b.onerror = nein; b.src = `pixel/${n}.webp`; });
// Im Kampf sind die Punkte so groß, dass quer etwa 260 bis 480 davon auf den Bildschirm passen
const kampfMass = () => pixelMass(innerWidth < 600 ? 1.5 : innerWidth < 1100 ? 2 : 3);
// Tageszeit nach der Uhr des Geräts: abends wird alles violett, nachts blau, und die Fenster leuchten
const TAGESZEIT = () => globalThis.ZEIT_FEST || (h => h >= 21 || h < 6 ? 'nacht' : h >= 17 || h < 8 ? 'abend' : 'tag')(new Date().getHours());
const TOENUNG = { tag: null, abend: '#a196da', nacht: '#8a92d8' };
let tageszeit = TAGESZEIT();
// Bild in der Farbe der Tageszeit, wird je Bild und Zeit nur einmal gerechnet
const getoentBild = new WeakMap();
const TON_FIGUR = { tag: null, abend: '#cfc8f0', nacht: '#bcc0ee' }; // Figuren bleiben auch nachts gut zu erkennen
function getoent(b, figur) {
  const ton = (figur ? TON_FIGUR : TOENUNG)[tageszeit]; if (!ton) return b;
  let k = getoentBild.get(b); if (!k) getoentBild.set(b, k = {}); if (k[tageszeit]) return k[tageszeit];
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = b.width; c.height = b.height;
  g.drawImage(b, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = ton; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(b, 0, 0); return k[tageszeit] = c;
}
// Alles, was ein Gebiet zum Malen braucht: Bilder, Ausschnitte und Farben
const STIL = {
  gruen: { teile: PIXELTEILE.gruen, schatten: '#1f5a5470', blatt: ['#93bd4c', '#53663c'],
    wiese: ['#73dead', '#6bd6a5', '#84e8ba'], halm: '#4fb48e', grasRand: ['#7ad69c', '#2a7c52'], weg: ['#efd694', '#e6c08e', '#f7e2a8', '#d9b478'], rand: ['#d6bd8c', '#ab9a7a', '#5fae8e', '#63c79f'], nass: ['#63a8f0', '#7cbcf8', '#a8d8ff'], ufer: ['#4a86d4', '#a08a68'], erde: ['#c89a64', '#a87848', '#8a5c38', '#e0b47c'] },
  schnee: { teile: PIXELTEILE.schnee, schatten: '#34588a50', blatt: ['#ffffff', '#7fa6cf'],
    wiese: ['#e8f1fb', '#dde9f7', '#ffffff'], halm: '#b9cfea', grasRand: ['#ffffff', '#7fa8c2'], weg: ['#cbd8ec', '#b9c8e2', '#dde7f6', '#a9bbd8'], rand: ['#b6c6e0', '#9fb4d6', '#bccfe8', '#d2e0f2'], nass: ['#a6def0', '#bfeaf7', '#e6fbff'], ufer: ['#6fb8d6', '#9fb4d6'], erde: ['#b8a090', '#94806f', '#78665a', '#d0bcae'] },
  glut: { teile: PIXELTEILE.gruen, schatten: '#5a281e70', blatt: ['#e08a3c', '#8a4424'],
    wiese: ['#ce8e62', '#c28258', '#dca074'], halm: '#a86440', grasRand: ['#e0a060', '#7c3c1e'], weg: ['#f0ce96', '#e4bc84', '#f8dca8', '#d0a068'], rand: ['#d8b080', '#8c5a3c', '#a86a44', '#b87a50'], nass: ['#f4742c', '#ff9a3c', '#ffd060'], ufer: ['#b8341c', '#5a3028'], erde: ['#c89a64', '#a87848', '#8a5c38', '#e0b47c'] },
  sand: { teile: PIXELTEILE.gruen, schatten: '#6a451c60', blatt: ['#e8cc88', '#a8803c'],
    wiese: ['#ecce8e', '#e2c07e', '#f6deaa'], halm: '#b89850', grasRand: ['#e8d088', '#8a6a30'], weg: ['#d0a46c', '#c4965e', '#dcb680', '#b4844e'], rand: ['#c09058', '#a87844', '#dcb878', '#e4c484'], nass: ['#63a8f0', '#7cbcf8', '#a8d8ff'], ufer: ['#4a86d4', '#a08a68'], erde: ['#d0a060', '#b08040', '#906030', '#e8c080'] },
};
const bilderBereit = Promise.all(['gruen', 'boden', 'schnee', 'schneeboden', 'flaeche', 'flaeche-schnee', 'sparkball'].map(lade)).then(([t, b, s, sb, fl, fs]) => { const punkte = f => { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 288; c.height = 240; q.drawImage(f, 0, 0); return q.getImageData(0, 0, 288, 240).data; }; STIL.gruen.flaeche = punkte(fl); STIL.schnee.flaeche = punkte(fs); Object.assign(STIL.gruen, { bild: t, boden: b }); Object.assign(STIL.schnee, { bild: s, boden: sb }); baueGlutBilder(t, s, STIL.gruen.flaeche); });
// Das heiße Land um Glutstein: dieselben Bilder, nur umgefärbt. Grünes wird rotbraun, Wasser wird Lava, aus der Eishöhle wird die Alte Mine.
function baueGlutBilder(t, s, fl) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), [hx, hy, hw, hh] = PIXELTEILE.schnee.hoehle; c.width = t.width; c.height = t.height + hh; g.drawImage(t, 0, 0); g.drawImage(s, hx, hy, hw, hh, 0, t.height, hw, hh);
  const farbe = (x, y, w, h, f) => { const b = g.getImageData(x, y, w, h), d = b.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const n = f(d[i], d[i + 1], d[i + 2]); if (n) [d[i], d[i + 1], d[i + 2]] = n; } g.putImageData(b, x, y); };
  for (const [n, [x, y, w, h]] of Object.entries(PIXELTEILE.gruen)) if (/^(baum|tanne2?|jung|busch|gras|grasvorn|halm)$/.test(n)) farbe(x, y, w, h, (r, a, b) => a > r && a >= b * .8 ? [Math.min(255, a * 1.12 + 18), a * .6 + 8, a * .22 + 22] : null);
  farbe(0, t.height, hw, hh, (r, a, b) => { const l = r * .3 + a * .59 + b * .11, v = Math.max(r, a, b); return v - Math.min(r, a, b) > 70 ? [l * .3 + 8, l * .2 + 6, l * .2 + 12] : [l * .74 + 14, l * .5 + 12, l * .38 + 14]; });
  const neu = new Uint8ClampedArray(fl), alt = [[115, 222, 173], [239, 214, 148], [99, 172, 236]], ziel = [[206, 142, 98], [240, 206, 150], [244, 116, 44]];
  for (let i = 0; i < neu.length; i += 4) { const k = Math.min(2, (i / 4 % 288) / 96 | 0); for (let j = 0; j < 3; j++) neu[i + j] = fl[i + j] * ziel[k][j] / alt[k][j]; }
  // Kristall: aus dem Bild der Kristallhöhle ausgeschnitten
  { const k = STIL.gruen.kristall = document.createElement('canvas'), q = k.getContext('2d'); k.width = 23; k.height = 32; q.drawImage(s, hx + 70, hy + 39, 23, 32, 0, 0, 23, 32); const b = q.getImageData(0, 0, 23, 32), d = b.data, ist = Array.from({ length: 23 * 32 }, (_, i) => d[i * 4 + 3] && d[i * 4 + 2] > d[i * 4] + 50 && d[i * 4 + 1] > 90 && !(i % 23 < 7 && i < 19 * 23) && !(i % 23 > 17 && i < 8 * 23));
    for (let i = 0; i < ist.length; i++) { const x = i % 23, y = i / 23 | 0; let nah = false; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) nah ||= x + u >= 0 && x + u < 23 && ist[(y + v) * 23 + x + u]; if (!nah) d[i * 4 + 3] = 0; } q.putImageData(b, 0, 0); }
  // Hecke: das hohe Gras in Dunkelgrün
  { const [x, y, w, h] = PIXELTEILE.gruen.gras, q = STIL.gruen.hecke = document.createElement('canvas'); q.width = w; q.height = h; const u = q.getContext('2d'); u.drawImage(t, x, y, w, h, 0, 0, w, h); const b = u.getImageData(0, 0, w, h), d = b.data; for (let i = 0; i < d.length; i += 4) { const l = d[i + 1]; [d[i], d[i + 1], d[i + 2]] = [l * .34, l * .62 + 6, l * .22 + 8]; } u.putImageData(b, 0, 0); }
  // Goldenes Korn: das hohe Gras in Gelb
  { const [x, y, w, h] = PIXELTEILE.gruen.gras, q = STIL.gruen.korn = document.createElement('canvas'); q.width = w; q.height = h; const u = q.getContext('2d'); u.drawImage(t, x, y, w, h, 0, 0, w, h); const b = u.getImageData(0, 0, w, h), d = b.data; for (let i = 0; i < d.length; i += 4) { const l = d[i + 1]; [d[i], d[i + 1], d[i + 2]] = [Math.min(255, l * .95 + 62), Math.min(240, l * .86 + 26), l * .3 + 14]; } u.putImageData(b, 0, 0); }
  // Die Wüste: Felsen aus Sandstein, trockenes Gras, Sand statt Wiese. Bäume und Häuser bleiben, wie sie sind
  { const w = STIL.sand.bild = document.createElement('canvas'), q = w.getContext('2d'); w.width = c.width; w.height = c.height; q.drawImage(t, 0, 0); q.drawImage(s, hx, hy, hw, hh, 0, t.height, hw, hh);
    const um = (x, y, a, b, f) => { const i = q.getImageData(x, y, a, b), d = i.data; for (let j = 0; j < d.length; j += 4) if (d[j + 3]) [d[j], d[j + 1], d[j + 2]] = f(d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11, d[j], d[j + 1], d[j + 2]); q.putImageData(i, x, y); }, stein = l => [Math.min(250, l * 1.45 + 30), Math.min(226, l * 1.2 + 16), Math.min(180, l * .82 + 10)];
    for (const n of ['felsH', 'felsV', 'fels', 'stein']) um(...PIXELTEILE.gruen[n], stein); for (const n of ['busch', 'gras', 'grasvorn', 'halm']) um(...PIXELTEILE.gruen[n], (l, r, a) => [Math.min(240, a * .9 + 34), Math.min(220, a * .76 + 18), a * .32 + 18]);
    um(0, t.height, hw, hh, (l, r, a, b) => Math.max(r, a, b) - Math.min(r, a, b) > 70 ? [l * .5 + 10, l * .3 + 8, l * .1 + 8] : [l + 24, l * .8 + 14, l * .5 + 12]);
    const f = new Uint8ClampedArray(fl), an = [[236, 206, 142], [208, 164, 108]]; for (let i = 0; i < f.length; i += 4) { const k = (i / 4 % 288) / 96 | 0; if (k < 2) for (let j = 0; j < 3; j++) f[i + j] = fl[i + j] * an[k][j] / alt[k][j]; }
    Object.assign(STIL.sand, { boden: STIL.gruen.boden, flaeche: f, teile: { ...PIXELTEILE.gruen, mine: [0, t.height, hw, hh] } }); }
  Object.assign(STIL.glut, { bild: c, boden: STIL.gruen.boden, flaeche: neu, teile: { ...PIXELTEILE.gruen, mine: [0, t.height, hw, hh] } });
}
// Ein Teil in Originalgröße. licht: abends mit leuchtenden Fenstern
function maleTeil(st, n, spiegel) {
  if (n === 'kristall') { const c = getoent(STIL.gruen.kristall); return { c, w: c.width / FELD, h: c.height / FELD }; }
  if (!st.teile[n]) st = STIL.gruen; const [x, y, a, b] = st.teile[n], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = a; c.height = b;
  if (spiegel) { g.translate(a, 0); g.scale(-1, 1); } g.drawImage(getoent(st.bild), x, y, a, b, 0, 0, a, b);
  const l = tageszeit !== 'tag' && st.teile[n + '~']; if (l) g.drawImage(st.bild, l[0], l[1], a, b, 0, 0, a, b);
  return { c, w: a / FELD, h: b / FELD };
}
// Kleine Bilder aus Zeichen, jedes Zeichen ist ein Punkt
const ausZeichen = (zeilen, farben) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = zeilen[0].length; c.height = zeilen.length; zeilen.forEach((z, y) => [...z].forEach((q, x) => { if (farben[q]) { g.fillStyle = farben[q]; g.fillRect(x, y, 1, 1); } })); return c; };
const PF = { a: '#33283a', w: '#ffffff', g: '#f2c14e', o: '#d99a2a', r: '#f0283e', h: '#ffa0a8', d: '#7d1630', s: '#c9c9d8' };
const ZEICHEN = {
  ausruf: ausZeichen(['.aaaaaaaa.', 'agggggggga', 'agggaaggga', 'agggaaggga', 'agggaaggga', 'agggaaggga', 'agggggggga', 'agggaaggga', 'agggaagooa', 'aooooooooa', '.aaaggaaa.', '...agga...', '....aa....'], PF),
  punkte: ausZeichen(['.aaaaaaaaaaaaa.', 'awwwwwwwwwwwwwa', 'awwwwwwwwwwwwwa', 'awwaawwaawwaawa', 'awwaawwaawwaawa', 'awwwwwwwwwwwwwa', 'asssssssssssssa', '.aaaawwaaaaaaa.', '....awwa.......', '.....aa........'], PF),
  plus: ausZeichen(['..ddd..', '..dhd..', 'dddhddd', 'dhhhhgd', 'dddgddd', '..dgd..', '..ddd..'], { d: '#1f7a48', h: '#a8ffb0', g: '#58dc70' }),
  stern: ausZeichen(['...a...', '..aga..', 'aagggaa', '.agwga.', 'aagggaa', '..aga..', '...a...'], PF),
};
// Bewegtes (Kamera, Held, Sparks) rückt in Leinwandpunkten weiter, feiner als ein Weltpunkt: Sonst ruckelt das Laufen
let RASTER = FELD * 3; const raster = v => Math.round(v * RASTER) / RASTER;
const maleZeichen = (g, n, x, y) => { const c = ZEICHEN[n]; g.drawImage(c, Math.round(x * FELD - c.width / 2) / FELD, Math.round(y * FELD - c.height) / FELD, c.width / FELD, c.height / FELD); };
// Schatten aus ganzen Punkten: Mitte und Radien in Feldern
function schattenPunkte(g, x, y, a, b, farbe = '#12302e50') { const P = 1 / FELD, n = Math.max(1, Math.round(b * FELD)), X = Math.round(x * FELD), Y = Math.round(y * FELD); g.fillStyle = farbe; for (let j = -n; j < n; j++) { const w = Math.round(a * FELD * Math.sqrt(1 - ((j + .5) / n) ** 2)); g.fillRect((X - w) * P, (Y + j) * P, 2 * w * P, P); } }
const zufallBei = (x, y) => { const s = Math.sin(x * 91.7 + y * 47.3) * 9871.3; return s - Math.floor(s); };
const rgbVon = f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
// Bäume stehen ordentlich in Reihen: Wo zwei Baumfelder nebeneinander liegen, steht ein großer Baum. Lücken füllen junge Bäume.
function baeumeVon(von, bis) {
  const KW = KARTE[von].length;
  const T = (x, y) => y >= von && y < bis && (x < 0 || x >= KW || KARTE[y][x] === 'T'), L = [], da = new Set(), paar = (x, y) => T(x, y) && T(x + 1, y), reihe = y => (y - von) % 2 === 1;
  for (let y = von; y < bis; y++) for (let x = -1; x < KW; x += 2) if (paar(x, y) && (reihe(y) || !paar(x, y + 1))) { L.push({ x: x + 1, y }); for (const a of [x, x + 1]) for (const b of [y, y - 1]) da.add(a + ',' + b); }
  for (let y = von; y < bis; y++) for (let x = 0; x < KW; x++) if (T(x, y) && !da.has(x + ',' + y) && !(!reihe(y) && T(x, y + 1) && !da.has(x + ',' + (y + 1)))) { const frei = ![-1, 1].some(a => T(x + a, y)) && ![-1, 1].some(b => T(x, y + b)); L.push({ x: x + .5, y, klein: !frei }); }
  return L;
}
function maleBoden({ id, stil, von, bis, innen }) {
  const KW = KARTE[von].length;
  const st = STIL[stil], KH = bis - von, B = KW * FELD, H = KH * FELD, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = B; c.height = H;
  const karte = (x, y) => KARTE[Math.max(von, Math.min(bis - 1, y))][Math.max(0, Math.min(KW - 1, x))], z = rnd(5), N = Float32Array.from({ length: 4096 }, z), n = (x, y) => N[((y & 63) << 6) | (x & 63)], FL = st.flaeche;
  // Weiches Rauschen für wellige Wegränder
  const welle = (x, y) => { const a = x / 11, b = y / 11, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; return (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v - .5; };
  // Wie nah ein Punkt an einer Art von Feld liegt: 0 bis 1, dazwischen weich. So werden alle Ränder rund und unregelmäßig.
  const maske = ist => { const m = new Uint8Array((KW + 2) * (KH + 2)); for (let y = -1; y <= KH; y++) for (let x = -1; x <= KW; x++) m[(y + 1) * (KW + 2) + x + 1] = ist(karte(x, y + von), x, y + von) ? 1 : 0; return m; };
  const imSand = (x, y) => [[-1, 0], [1, 0], [0, 1]].every(([i, j]) => { let n = 1; while ('SDH'.includes(karte(x + i * n, y + j * n)) && n < 6) n++; return karte(x + i * n, y + j * n) === '#'; });
  const weg = maske((k, x, y) => '#BGAWNOX'.includes(k) || ('SDH'.includes(k) && imSand(x, y)) || dingBei(x, y)?.teil === 'brunnen'), nass = maske((k, x, y) => k === '~' || k === 'B' || k === 'i' || (k === 'S' && [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([i, j]) => karte(x + i, y + j) === 'i').length > 2)), hoch = maske(k => k === 'w');
  // In der Wüste: grüne Oasen und Treibsand, der dunkler ist
  const sand = stil === 'sand', gruenda = sand && maske((k, x, y) => (HOEHLEN[id].oase || []).some(([a, b, u, v]) => ((x + .5 - a) / u) ** 2 + ((y - von + .5 - b) / v) ** 2 < 1)), treib = sand && maske((k, x, y) => 'qU'.includes(k) || (k === 'S' && karte(x - 1, y) === 'q' && karte(x + 1, y) === 'q')), GF = STIL.gruen.flaeche, GW = STIL.gruen.wiese.map(rgbVon), TS = [[218, 176, 112], [204, 158, 94], [190, 142, 80]];
  const bild = g.createImageData(B, H), D = bild.data, farben = Object.fromEntries(['wiese', 'weg', 'rand', 'nass', 'ufer'].map(k => [k, st[k].map(rgbVon)])), W = KW + 2, halb = FELD / 2;
  for (let y = 0, o = 0; y < H; y++) {
    const yy = y + halb, r0 = (yy / FELD | 0) * W, fy = (yy % FELD + .5) / FELD;
    for (let x = 0; x < B; x++, o += 4) {
      const xx = x + halb, i = r0 + (xx / FELD | 0), fx = (xx % FELD + .5) / FELD, a = m => { const p = m[i], q = m[i + 1], r = m[i + W], s = m[i + W + 1]; return p + q + r + s === 0 ? 0 : (p + (q - p) * fx) * (1 - fy) + (r + (s - r) * fx) * fy; };
      // Der Rand hat kleine Bögen wie Grasbüschel
      const r = (n(x / 3 | 0, (y / 3 | 0) + 9) - .5) * .13, w = a(nass) + r * .4, p0 = a(weg), p = p0 > 0 && FL ? p0 + r * .7 + welle(x, y) * .62 : p0 + r; let f;
      if (w > .5) f = w < .6 ? farben.ufer[0] : (y % 8 === (x >> 4 & 1) * 4 && n(x >> 3, y) > .72) ? farben.nass[1] : farben.nass[0];
      else if (w > .38) f = farben.ufer[1];
      else if (p > .5) f = p < .57 ? farben.rand[1] : p < .64 ? farben.rand[0] : n(x >> 1, y + 31) > .975 ? farben.weg[1] : n(x, y + 17) > .985 ? farben.weg[2] : farben.weg[0];
      else if (p > .32) f = p > .42 ? farben.rand[2] : farben.rand[3];
      else f = y % 4 === 0 && n(x >> 2, y) > .8 ? farben.wiese[1] : n(x, y) > .985 ? farben.wiese[2] : farben.wiese[0];
      if (FL && (f === farben.wiese[0] || f === farben.wiese[1] || f === farben.wiese[2] || f === farben.weg[0] || f === farben.weg[1] || f === farben.weg[2] || f === farben.nass[0] || f === farben.nass[1])) { const t = ((y % 240) * 288 + x % 96 + (farben.weg.includes(f) ? 96 : farben.nass.includes(f) ? 192 : 0)) * 4; f = [FL[t], FL[t + 1], FL[t + 2]]; }
      if (sand && w <= .38 && p <= .5) { const v = welle(x, y), t = a(treib) + r + v * .3, q = a(gruenda) + r + v * .6;
        if (t > .5) f = t < .56 ? TS[2] : (y + Math.round(v * 14) + (x >> 3 & 1) * 3) % 9 === 0 ? TS[1] : TS[0];
        else if (q > .5) { const i = ((y % 240) * 288 + x % 96) * 4; f = q < .55 ? [150, 190, 110] : GF ? [GF[i], GF[i + 1], GF[i + 2]] : GW[0]; }
        else if (p < .32) { const s = (y + Math.round(Math.sin(x / 13 + (y >> 4)) * 3 + v * 9)) & 31; if (s === 0 && n(x >> 4, y >> 5) > .45) f = [214, 176, 112]; else if (s === 1 && n(x >> 4, y >> 5) > .45) f = [250, 230, 180]; } }
      D[o] = f[0]; D[o + 1] = f[1]; D[o + 2] = f[2]; D[o + 3] = 255;
    }
  }
  g.putImageData(bild, 0, 0);
  const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, feld = (x, y) => karte(x, y + von), jedes = fn => { for (let y = 0; y < KH; y++) for (let x = 0; x < KW; x++) fn(x, y, feld(x, y)); };
  const teil = (n, x, y, sp) => { const [a, b, w, h] = (st.teile[n] || STIL.gruen.teile[n]); g.save(); g.translate(Math.round(x), Math.round(y - h)); if (sp) g.scale(-1, 1); g.drawImage(st.teile[n] ? st.bild : STIL.gruen.bild, a, b, w, h, -(w >> 1), 0, w, h); g.restore(); };
  const pilze = [], scheibe = (x, y, a, b, f) => { for (let j = -Math.round(b); j < Math.round(b); j++) { const w = Math.round(a * Math.sqrt(Math.max(0, 1 - ((j + .5) / b) ** 2))); r(x - w, y + j, w * 2, 1, f); } };
  jedes((x, y, k) => {
    const a = x * FELD, b = y * FELD, q = zufallBei(x + 2, y + von);
    // hohes Gras, kleine Grasbüschel, Fußspuren
    if (k === 'P' || k === 'Q') { g.fillStyle = '#ffffff50'; for (let j = -7; j < 7; j++) { const w = Math.round(13 * Math.sqrt(1 - (j / 7.5) ** 2)); g.fillRect(a + 8 - w, b + 9 + j, w * 2, 1); } for (let i = 0; i < 8; i++) { const v = i / 8 * 6.283; pilze.push([a + 8 + Math.cos(v) * 25, b + 16 + Math.sin(v) * 17]); } }
    if ('wkhy'.includes(k)) { const hoch = 'hy'.includes(k) ? 'hy' : k;
      if (k === 'k') g.drawImage(STIL.gruen.korn, a, b); else if (k !== 'w') g.drawImage(STIL.gruen.hecke, a, b); else teil('gras', a + 8, b + 16); const R = k === 'k' ? ['#fff0a8', '#a8742c'] : k === 'w' ? st.grasRand : ['#7cc05c', '#123c24']; // ausgefranster Rand mit dunkler Kante
      for (let i = 0; i < 16; i++) { const e = n(a + i >> 1, b) > .5 ? 1 : 0; if (!hoch.includes(feld(x, y - 1))) { r(a + i, b, 1, 1 + e, st.wiese[0]); r(a + i, b + 1 + e, 1, 1, R[0]); } if (!hoch.includes(feld(x, y + 1))) r(a + i, b + 15 - e, 1, 1 + e, R[1]); if (!hoch.includes(feld(x - 1, y))) { r(a, b + i, e, 1, st.wiese[0]); r(a + e, b + i, 1, 1, R[1]); } if (!hoch.includes(feld(x + 1, y))) { r(a + 16 - e, b + i, e, 1, st.wiese[0]); r(a + 15 - e, b + i, 1, 1, R[1]); } }
    }
    if (k === 'y') { teil('weiss', a + 5, b + 11); teil('weiss', a + 11, b + 15); }
    if (k === '.' && q > .82 && !FL) for (const [u, v] of [[2, 5], [7, 8], [10, 4]]) { r(a + u, b + v, 1, 2, st.halm); r(a + u + 1, b + v + 1, 1, 2, st.halm); r(a + u + 3, b + v, 1, 2, st.halm); }
    if (k === '#' && q > .86 && !FL) for (const [u, v] of [[3, 5], [8, 8]]) { r(a + u, b + v, 4, 3, st.weg[3]); r(a + u + 1, b + v, 2, 1, st.weg[2]); r(a + u + 1, b + v + 1, 2, 1, st.weg[1]); }
    // Loch im Treibsand und leuchtende Platten im Tempel
    if (k === 'U') for (const [u, f] of [[13, '#a87c44'], [10, '#7c5628'], [7, '#4a3018'], [4, '#241408']]) scheibe(a + 8, b + 9, u, u * .62, f);
    if (sand && /[0-9]/.test(k)) for (const [u, f] of [[11, '#5c4020'], [10, '#e0bc78'], [8, '#7c5a30'], [7, '#58c8e8'], [4, '#c8f8ff']]) scheibe(a + 8, b + 9, u, u * .7, f);
    if (k === 'b') teil(['rot', 'gelb', 'weiss'][y % 3], a + 8, b + 15); // Beete: je Reihe eine Farbe
    if (k === '*' && FL) { if (q > .7 && stil !== 'schnee' && !sand) teil(q > .92 ? 'rot' : q > .81 ? 'gelb' : 'weiss', a + 8, b + 15); else teil('halm', a + 8, b + 12); }
    else if (k === '*') { const sp = (x + y) % 2; teil(zufallBei(x >> 1, (y + von) >> 1) > .5 ? 'weiss' : 'gelb', a + 5, b + 11, sp); teil(zufallBei(x >> 1, (y + von) >> 1) > .5 ? 'weiss' : 'gelb', a + 12, b + 15, sp); }
  });
  for (const [x, y] of pilze.sort((p, q) => p[1] - q[1])) teil('pilze', x, y);
  if (stil === 'gruen') jedes((x, y, k) => { if (k === '~' && feld(x + 1, y) === '~' && feld(x, y - 1) === '~' && y > 0 && x > 0 && x < KW - 1 && !['bucht', 'meer'].includes(id) && zufallBei(x + 3, y + von) > .8) teil('rose', (x + .6) * FELD, (y + .8) * FELD, x % 2); });
  // Kanten: Erdwand mit Grasrand, von der man nach unten springt
  jedes((x, y, k) => {
    if (k !== 'K' || feld(x - 1, y) === 'K') return; let e = x; while (feld(e + 1, y) === 'K') e++; const a = x * FELD, w = (e - x + 1) * FELD, b = y * FELD, [m, d, t, h] = st.erde;
    if (FL) { const [q, p, fw] = st.teile.felsH; r(a, b + 15, w, 3, st.schatten); for (let i = 0; i < w; i += fw) g.drawImage(st.bild, q, p, Math.min(fw, w - i), 16, a + i, b - 1, Math.min(fw, w - i), 16); r(a, b + 14, w, 1, '#3a2a30'); return; }
    r(a + 1, b + 14, w - 2, 2, st.schatten); r(a, b + 4, w, 10, t); r(a + 1, b + 4, w - 2, 9, m); r(a + 1, b + 10, w - 2, 3, d); for (let i = 3; i < w - 3; i += 6) { r(a + i, b + 5, 1, 7, d); r(a + i + 1, b + 5, 1, 4, h); }
    r(a, b + 1, w, 3, st.wiese[0]); r(a, b + 1, w, 1, st.wiese[2]); for (let i = 0; i < w; i += 4) { r(a + i, b + 4, 3, 1, st.wiese[0]); r(a + i, b + 5, 3, 1, st.rand[2]); r(a + i + 3, b + 4, 1, 1, st.rand[2]); }
  });
  // Fels in den Höhlen: oben dunkel, vorn eine Wand, davor ein Schatten
  if (innen) {
    const [q, p, fw, fh] = st.teile.felsH, [dunkel, fleck, kante] = stil === 'schnee' ? ['#24344e', '#2e4262', '#8fb4dc'] : sand ? ['#4e3820', '#5c4428', '#d8ac68'] : ['#3a2018', '#4a2a1e', '#b87a50'], M = (x, y) => feld(x, y) === 'M';
    jedes((x, y, k) => { if (k !== 'M') return; const a = x * FELD, b = y * FELD; r(a, b, 16, 16, dunkel); for (let i = 0; i < 5; i++) if (n(a + i * 7, b + 3) > .6) r(a + (n(a, b + i) * 13 | 0), b + (n(b, a + i) * 14 | 0), 3, 1, fleck); });
    jedes((x, y, k) => { if (k !== 'M') return; const a = x * FELD, b = y * FELD; if (!M(x, y - 1)) r(a, b, 16, 2, kante); if (!M(x - 1, y)) r(a, b, 2, 16, kante); if (!M(x + 1, y)) r(a + 14, b, 2, 16, kante); });
    jedes((x, y, k) => { if (k !== 'M' || M(x, y + 1)) return; const a = x * FELD, b = (y + 1) * FELD, s = a % (fw - 16), h = M(x, y - 1) ? fh : 16; g.drawImage(st.bild, q + s, p + fh - h, 16, h, a, b - h, 16, h); r(a, b, 16, 3, st.schatten); });
  }
  // Felskanten und Grate
  if (FL) for (const [art, a, b0, c0] of FELSEN[id] || []) {
    const [q, p, w, h] = st.teile[art === 'h' ? 'felsH' : 'felsV'];
    if (art === 'v') { const X = a * FELD - 1, Y = b0 * FELD, E = (c0 + 1) * FELD; r(X + w, Y, 4, E - Y, st.schatten); for (let y = Y; y < E; y += h) g.drawImage(st.bild, q, p, w, Math.min(h, E - y), X, y, w, Math.min(h, E - y)); if (c0 < KH - 2) { teil('fels', X + 17, E + 9); } }
    else { const X = a * FELD, E = (b0 + 1) * FELD, Y = (c0 + 1) * FELD - h; r(X, Y + h, E - X, 3, st.schatten); for (let x = X; x < E; x += w) g.drawImage(st.bild, q, p, Math.min(w, E - x), h, x, Y, Math.min(w, E - x), h); r(X - (a > 3 ? 1 : 0), Y + 4, 1, h - 5, '#2e2028'); r(E, Y + 4, 1, h - 5, '#2e2028'); }
  }
  // Brücken aus Brettern
  for (const [x0, y0, b, h] of (OSTEN[id]?.planken || []).filter(p => p[2] > p[3])) { // quer
    const a = x0 * FELD, o = y0 * FELD, w = b * FELD, t = h * FELD; r(a + 2, o + 3, w, t + 3, '#1c4a8060');
    for (let x = 0; x < w; x += 4) { r(a + x, o, 4, t, (x / 4) % 2 ? '#a87a52' : '#b4865c'); r(a + x + 3, o, 1, t, '#6e4a30'); }
    for (const y of [o - 2, o + t - 1]) { r(a, y, w, 3, '#4e3424'); r(a, y, w, 2, '#8a6040'); for (let x = a; x < a + w; x += 32) { r(x - 1, y - 4, 5, 8, '#38261c'); r(x, y - 3, 3, 6, '#8a6040'); r(x, y - 3, 3, 2, '#c49a70'); } r(a + w - 4, y - 4, 5, 8, '#38261c'); r(a + w - 3, y - 3, 3, 6, '#8a6040'); r(a + w - 3, y - 3, 3, 2, '#c49a70'); }
  }
  for (const [x0, y0, b, h] of ({ gruen: [[12, 8.8, 2, 2.4]], weite: [[6, 34.8, 2, 2.4], [46, 30.8, 2, 4.4], [46, 38.8, 2, 4.4]], see: [[5, 11.8, 2, 5.2]], bucht: [[14, 27.8, 2, 9.4]], meer: [[14, 3.8, 2, 4.4], [7, 11.8, 2, 4.4], [21, 25.8, 2, 3.4], [14, 33.8, 2, 3.4]] }[id] || []).concat((OSTEN[id]?.planken || []).filter(p => p[2] <= p[3]).map(([x, y, w, h]) => [x, y - .2, w, h + .4]))) {
    const a = x0 * FELD, o = Math.round(y0 * FELD), w = b * FELD, t = Math.round(h * FELD); r(a - 1, o + 3, w + 4, t, '#1c4a8060');
    for (let y = 0; y < t; y += 4) { r(a, o + y, w, 4, (y / 4) % 2 ? '#a87a52' : '#b4865c'); r(a, o + y + 3, w, 1, '#6e4a30'); }
    for (const x of [a - 2, a + w - 1]) { r(x, o - 3, 3, t + 2, '#4e3424'); r(x, o - 3, 2, t + 1, '#8a6040'); for (const y of [o - 4, o + (t >> 1) - 3, o + t - 5]) { r(x - 1, y - 3, 5, 8, '#38261c'); r(x, y - 2, 3, 6, '#8a6040'); r(x, y - 2, 3, 2, '#c49a70'); } }
  }
  // Schatten
  g.save(); g.scale(FELD, FELD); const s = (x, y, a, b) => schattenPunkte(g, x, y, a, b, st.schatten);
  for (const b of baeumeVon(von, bis)) s(b.x + .12, b.y - von + .9, b.klein ? .5 : .9, b.klein ? .16 : .26); jedes((x, y, k) => { if (k === 'S') s(x + .56, y + .86, .6, .16); });
  for (const d of DINGE) if (d.y >= von && d.y < bis && !['boot', 'schilf'].includes(d.teil)) s(d.x + d.w / 2 + .05, d.y + d.h - von - .14, d.b * .5, d.teil === 'brunnen' ? .4 : .16);
  g.fillStyle = st.schatten; for (const h of HAEUSER) if (gebietVon(h.y).id === id && !['hoehle', 'mine', 'tempel'].includes(h.id)) { const b = h.breit ? 2.5 : h.w; const x = tuer(h).x + .5 - b / 2, y = h.y + h.h - von; g.beginPath(); g.moveTo(x + b - .2, y); g.lineTo(x + b + .55, y); g.lineTo(x + b + .55, y - 2.4); g.lineTo(x + b - .2, y - 2.8); g.fill(); } g.restore();
  const schein = (x, y, a, f) => { const p = FELD; for (let j = -a * p * .6 | 0; j < a * p * .6; j += 2) for (let i = -a * p | 0; i < a * p; i += 2) { const d = Math.hypot(i / (a * p), j / (a * p * .6)), v = (1 - d) * 1.15 + ((i >> 1) + (j >> 1) & 1 ? .07 : -.07); if (v <= .1) continue; g.globalAlpha = Math.min(4, Math.ceil(v * 4)) / 4 * (tageszeit === 'nacht' ? .5 : .32); g.fillStyle = f; g.fillRect((x * p | 0) + i, (y * p | 0) + j, 2, 2); } g.globalAlpha = 1; };
  if (innen) { g.globalCompositeOperation = 'multiply'; g.fillStyle = stil === 'schnee' ? '#94aee0' : sand ? '#c8b4a4' : '#d0b0a4'; g.fillRect(0, 0, B, H); g.globalCompositeOperation = 'lighter'; for (const d of DINGE) if (d.y >= von && d.y < bis && d.teil === 'kristall') schein(d.x + d.w / 2, d.y - von + .7, 2.2, '#3f9cff'); else if (sand && d.y >= von && d.y < bis && d.teil === 'laterne2') schein(d.x + .5, d.y - von + .85, 2.6, '#ffb040'); if (sand) jedes((x, y, k) => { if (/[0-9]/.test(k)) schein(x + .5, y + .5, 1.6, '#40b0ff'); }); if (stil === 'glut') jedes((x, y, k) => { if (k === '~') schein(x + .5, y + .5, 1.6, '#ff7a24'); }); g.globalCompositeOperation = 'source-over'; }
  // Abends: alles einfärben, dann Lichtkegel vor Türen und unter Laternen. In den Höhlen leuchten die Kristalle
  if (tageszeit !== 'tag') {
    g.globalCompositeOperation = 'multiply'; g.fillStyle = TOENUNG[tageszeit]; g.fillRect(0, 0, B, H); g.globalCompositeOperation = 'lighter';
    for (const h of HAEUSER) if (gebietVon(h.y).id === id) schein(tuer(h).x + .5, h.y + h.h - von + .25, 1.5, h.heil ? '#ff8f70' : h.laden ? '#7fa8ff' : h.id === 'hoehle' ? '#5fb8ff' : '#ffab58');
    if (stil === 'glut') jedes((x, y, k) => { if (k === '~') schein(x + .5, y + .5, 1.5, '#ff7a24'); }); // Lava leuchtet nachts
    for (const d of [...DINGE, ...SCHILDER]) if (d.y >= von && d.y < bis && /^laterne/.test(d.teil)) schein(d.x + .5, d.y - von + .85, 1.9, '#ffb560');
  }
  return { c, w: KW, h: KH };
}
// Häuser: Die Tür steht genau auf dem Türfeld
const maleHaus = (st, h) => { const n = h.heil ? st === STIL.schnee ? 'heilSchnee' : 'heil' : h.laden ? 'ball' : h.teil || h.id, b = maleTeil(st, n === 'zuhause' && st === STIL.schnee ? 'huette' : n); return { ...b, rand: 0, haus: b.h, x: Math.round((tuer(h).x + .5 - b.w / 2) * FELD) / FELD, y: h.y + h.h - b.h + 1 / FELD }; };

