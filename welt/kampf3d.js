// 3D-Kampfplatz. Er liegt unter der Leinwand #kfx: Die gemalten Attacken aus effekte.js laufen unverändert darüber.
// #kich und #kwild bleiben unsichtbar an ihrem Platz und werden bei jedem Bild dorthin gesetzt, wo der Spark in 3D steht.
// Umgekehrt macht der 3D-Spark jede Bewegung mit, die kampf.js und effekte.js an diesen beiden Bildern abspielen.
// Kann das Gerät kein WebGL oder ist es zu langsam, meldet sich die Bühne ab (aktiv() ist false) und kampf.js malt wie früher in 2D.
globalThis.Buehne3D = (() => {
  const T = globalThis.THREE, $ = s => document.querySelector(s), feld = $('#kampf'), arena = $('#arena'), TAU = Math.PI * 2;
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, klemm = (a, b, x) => Math.max(a, Math.min(b, x)), weich = x => { x = klemm(0, 1, x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  let R = null, S, K, tot = !T, laeuft = false;
  const HELL = { tag: { himmel: ['#3d9fe8', '#8fd3f6', '#dff5fd'], oben: '#eaf7ff', unten: '#7fae55', um: 1.55, sonne: '#fff0cf', kraft: 2.3, eigen: .34 }, abend: { himmel: ['#5a4a9a', '#e8697a', '#ffcf8f'], oben: '#ffe4d6', unten: '#a88a5a', um: 1.3, sonne: '#ffb27c', kraft: 2.05, eigen: .24 }, nacht: { himmel: ['#0d1440', '#22357a', '#46689f'], oben: '#8fa8f0', unten: '#2e4a62', um: 1.05, sonne: '#a9c4ff', kraft: 1.1, eigen: .13 } };
  const LICHT = { feuer: '#ffb347', wasser: '#7fd4ff', pflanze: '#c8ff9a', erde: '#e8c08a', stein: '#d8dce0', insekt: '#e4f07a', blitz: '#fff07a', wind: '#d0fff8', eis: '#dff6ff' };
  // Angriffe, für die es ein ausgeschnittenes Video des Sparks gibt: Raster aus Feldern, Tempo in Bildern je Sekunde, danach schneller
  const VIDEO = { 'lavimp:Glutball': { bild: 'video-lavimp', sp: 7, ze: 4, bilder: 25, ab: 20, fps: 12, fps2: 22, gross: 960 / 570, fuss: .13 } };

  const farbTex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const leinwand = (w, h, male) => { const c = document.createElement('canvas'); c.width = w; c.height = h; male(c.getContext('2d')); return c; };
  // Aus einem gemalten Bild wird ein Körper: Je weiter innen ein Punkt liegt, desto weiter wölbt er sich vor
  function form(img, [sx, sy, sw, sh], hoehe, n, tief, rund) {
    const k = 200 / Math.max(sw, sh), P = 2, w = Math.round(sw * k), h = Math.round(sh * k), W = w + 2 * P, H = h + 2 * P, px = leinwand(W, H, g => g.drawImage(img, sx, sy, sw, sh, P, P, w, h)).getContext('2d').getImageData(0, 0, W, H).data;
    const nx = W >= H ? n : Math.max(6, Math.round(n * W / H)), ny = W >= H ? Math.max(6, Math.round(n * H / W)) : n, D = new Float32Array(W * H), s2 = Math.SQRT2; for (let i = 0; i < W * H; i++) D[i] = px[i * 4 + 3] > 110 ? 1e6 : 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + s2, D[i - W + 1] + s2); }
    for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + s2, D[i + W - 1] + s2); }
    const rad = rund * Math.max(W, H), e = hoehe / h, Z = new Float32Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const t = Math.min(1, D[Math.min(H - 1, Math.round(j / ny * (H - 1))) * W + Math.min(W - 1, Math.round(i / nx * (W - 1)))] / rad); Z[j * (nx + 1) + i] = Math.sqrt(1 - (1 - t) * (1 - t)) * rad * e * tief; }
    for (let r = 0; r < 3; r++) { const A = Z.slice(); for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const q = j * (nx + 1) + i; if (A[q] > 0) Z[q] = (A[q] * 4 + A[q - 1] + A[q + 1] + A[q - nx - 1] + A[q + nx + 1]) / 8; } }
    return { breite: w * e, geo(vz) { const G = new T.PlaneGeometry(W * e, H * e, nx, ny), p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Z[i] * vz); if (vz < 0) { const x = G.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; } G.computeVertexNormals(); G.translate(0, H * e / 2 - P * e, 0); return G; },
      // Bild mit demselben schmalen Rand wie die Form
      tex() { const r = Math.min(1, 640 / Math.max(sw, sh)), a = Math.round(sw * r), b = Math.round(sh * r), q = P / k * r; return farbTex(leinwand(Math.round(a + 2 * q), Math.round(b + 2 * q), g => { g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, sw, sh, q, q, a, b); })); } };
  }
  const stoff = (map, eigen, mehr) => new T.MeshStandardMaterial({ map, alphaTest: .45, roughness: .78, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: eigen, shadowSide: T.DoubleSide, ...mehr });
  const weg = o => o.traverse(k => { k.geometry?.dispose(); for (const m of [].concat(k.material || [])) { m.map?.dispose(); m.dispose(); } if (k.isInstancedMesh) k.dispose(); });

  // --- Sparks ---
  const bild = src => new Promise(ja => { const b = new Image(); b.onload = () => ja(b); b.onerror = () => ja(null); b.src = src; });
  const fertig = new Map(), wer = { ich: null, wild: null };
  async function lade(id) {
    if (tot || !starte()) return; if (fertig.has(id)) { const s = fertig.get(id); fertig.delete(id); fertig.set(id, s); return s; }
    const [v, h] = await Promise.all([bild(`bilder/${id}.webp`), bild(`bilder/${id}-hinten.webp`)]); if (!v || !h || tot) return; if (fertig.has(id)) return fertig.get(id);
    // Große Entwicklungen sind auch hier größer. Breite Sparks werden nicht so hoch, damit sie nicht das ganze Bild füllen.
    const b = 1.3 + groesseVon(id) * 1.1, o = new T.Group(), seiten = [v, h].map(i => {
      const f = i.naturalWidth / i.naturalHeight, br = Math.min(b * Math.max(1, Math.min(f * .8, 1.6)), b * f), F = form(i, [0, 0, i.naturalWidth, i.naturalHeight], br / f, 72, .95, .17), map = F.tex(), aussen = stoff(map, .34, { alphaToCoverage: true }), innen = stoff(map, .16, { color: '#b9aaa4', side: T.DoubleSide }), g = new T.Group();
      for (const s of [1, -1]) { const m = new T.Mesh(F.geo(s), aussen); m.castShadow = s > 0; g.add(m); } for (let s = -3; s <= 3; s++) g.add(new T.Mesh(F.geo(s / 4), innen));
      o.add(g); return { g, aussen, innen, h: br / f, br };
    });
    const s = { id, o, seiten, tief: 0, mass: 1 }; fertig.set(id, s); for (const [k, alt] of fertig) if (fertig.size > 6 && alt !== wer.ich && alt !== wer.wild && alt !== s) { weg(alt.o); fertig.delete(k); } return s;
  }

  // --- Kampfplatz ---
  let ort = null, O, W, stand = [], wasser = null, flocken = null, wolken = [], sandO, sandW, sonne, um, lichtO, lichtW, blob, film;
  const punkt = farbe => leinwand(64, 64, g => { const v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, '#ffffff'); v.addColorStop(.25, farbe); v.addColorStop(1, farbe.slice(0, 7) + '00'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); });
  function starte() {
    if (tot) return false; if (R) return true;
    try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { tot = true; return false; }
    R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.domElement.id = 'kdrei'; $('#kbild').after(R.domElement); R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); aus(); });
    K = new T.PerspectiveCamera(42, 1, .3, 160); return true;
  }
  // p: { gebiet, art, zeit, saat, el, elw } wie in szenen.js
  function baue(p) {
    if (ort) { for (const s of [wer.ich, wer.wild]) if (s) S.remove(s.o); weg(S); } wer.ich = wer.wild = null; ort = p; S = new T.Scene(); stand = []; wolken = []; wasser = flocken = null; film = null;
    const st = STIL[p.gebiet], schnee = p.gebiet === 'schnee', L = HELL[p.zeit], z = rnd(p.saat), wald = p.art === 'wald', nacht = p.zeit === 'nacht', zufall = a => a[Math.floor(z() * a.length)];
    const dunst = wald && !nacht ? (schnee ? '#c4d9ee' : p.zeit === 'tag' ? '#a8d8b0' : '#d99a78') : L.himmel[2]; S.fog = new T.Fog(dunst, wald ? 16 : 24, wald ? 46 : 68);
    um = new T.HemisphereLight(L.oben, schnee ? '#b4c8e4' : L.unten, L.um * (schnee ? .92 : 1)); sonne = new T.DirectionalLight(L.sonne, L.kraft * (schnee ? .85 : 1)); sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024); Object.assign(sonne.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 50 }); sonne.shadow.bias = -.001; sonne.shadow.normalBias = .06; S.add(um, sonne, sonne.target);
    // Himmel mit Wolken, Sonne, Mond oder Sternen
    S.add(new T.Mesh(new T.SphereGeometry(95, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: farbTex(leinwand(16, 256, g => { const v = g.createLinearGradient(0, 0, 0, 256); L.himmel.forEach((c, i) => v.addColorStop([0, .36, .5][i], c)); v.addColorStop(1, L.himmel[2]); g.fillStyle = v; g.fillRect(0, 0, 16, 256); })) })));
    if (nacht) { const n = 260, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = z() * TAU, h = .12 + z() * .8; q.set([Math.cos(a) * 85 * Math.sqrt(1 - h * h), h * 85, Math.sin(a) * 85 * Math.sqrt(1 - h * h)], i * 3); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(q, 3)); S.add(new T.Points(G, new T.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, fog: false }))); }
    const bildchen = (c, x, y, w, s, op = 1) => { const k = new T.Sprite(new T.SpriteMaterial({ map: farbTex(c), fog: false, opacity: op, depthWrite: false })); k.position.set(x, y, w); k.scale.setScalar(s); S.add(k); return k; };
    if (p.zeit !== 'tag') for (const s of [-1, 1]) bildchen(leinwand(128, 128, g => { const v = g.createRadialGradient(64, 64, 14, 64, 64, 64); v.addColorStop(0, nacht ? '#dfe9ffb0' : '#fff3b8ee'); v.addColorStop(1, '#ffffff00'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); g.fillStyle = nacht ? '#fbf6dc' : '#fff6cf'; g.beginPath(); g.arc(64, 64, 17, 0, 7); g.fill(); }), s * 14, nacht ? 26 : 15, s * -62, 26);
    else { const c = leinwand(128, 128, g => { g.fillStyle = '#fff'; for (const [x, y, r] of [[38, 74, 22], [62, 60, 29], [90, 74, 23], [64, 80, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }); for (const [x, y, w, s] of [[-26, 17, -45, 11], [4, 21, -52, 14], [27, 15, -46, 10], [-48, 15, -16, 12], [46, 18, -8, 13], [-20, 17, 48, 12], [14, 20, 52, 13]]) wolken.push(bildchen(c, x, y, w, s, .93)); }
    // Boden: vorn flach, hinten Hügel. Kacheln wie in der Welt: Wiese, Weg, Wasser
    const kachel = (i, x, y) => { const b = st.boden.width / 3, h = st.boden.height, t = farbTex(leinwand(336, 360, g => g.drawImage(st.boden, i * b, 0, b, h, 0, 0, 336, 360))); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
    const hoch = (x, y) => weich((Math.hypot(x, y * .9) - 14) / 21) * (3.2 + Math.sin(x * .21) * 1.6 + Math.cos(y * .17 + x * .1) * 1.5) * (p.art === 'bach' && y < 0 ? weich((-y - 19) / 9) : 1);
    const G = new T.PlaneGeometry(130, 130, 56, 56); G.rotateX(-Math.PI / 2); { const q = G.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, hoch(q.getX(i), q.getZ(i))); G.computeVertexNormals(); }
    const matt = (map, mehr) => new T.MeshLambertMaterial({ map, ...mehr }), flach = (geo, mat, y) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; S.add(m); return m; };
    const boden = new T.Mesh(G, matt(kachel(0, 24, 22))); boden.receiveShadow = true; S.add(boden);
    const ei = (r, s) => { const f = new T.Shape(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = r * (1 + Math.sin(a * 5) * .03 + Math.cos(a * 3) * .04) * s; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 1.25, Math.sin(a) * q); } return new T.ShapeGeometry(f); }, sandBild = kachel(1, .22, .22);
    const sand = () => { const g = new T.Group(); for (const [s, y, m] of [[1.06, .02, matt(null, { color: st.saum })], [1, .035, matt(sandBild)]]) { const f = new T.Mesh(ei(2, s), m); f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; g.add(f); } S.add(g); return g; }; sandO = sand(); sandW = sand();
    // Gemalte Teile stehen als Körper herum und drehen sich weich zur Kamera. Gleiche Teile werden zusammen gezeichnet.
    const teile = {}, setz = (n, x, y, h, sp) => { (teile[n] ||= []).push([x, hoch(x, y) - .05, y, h, sp ? -1 : 1]); };
    const f = (g, w) => schnee ? w : g, baeume = ['baum', 'tanne', 'apfel', 'baum', 'tanne'], weit = [[wald ? 11.8 : 14.2, wald ? 34 : 24, wald ? 150 : 110]];
    const frei = (x, y) => (p.art === 'dorf' && y < -9 && y > -20 && Math.abs(x) < 19) || (p.art === 'tor' && y < -8 && y > -19 && Math.abs(x) < 6.5) || (p.art === 'bach' && y < -8.5 && y > -18.5);
    for (const [a, b, n] of weit) for (let i = 0; i < n; i++) { const w = (i + z() * .8) / n * TAU * 5, r = a + Math.pow(i / n, .8) * (b - a) + z() * 1.6, x = Math.cos(w) * r * 1.05, y = Math.sin(w) * r; if (!frei(x, y)) setz(zufall(baeume), x, y, (wald ? 4.8 : 4) + z() * 1.7, z() > .5); }
    if (p.art === 'dorf') { const H = ['zuhause', 'heilhaus', f('labor', 'zuhause')]; [-13.5, -6.6, 6.6, 13.5].forEach((x, i) => setz(H[(i + 2) % 3], x, -15 - (i % 2), 5)); for (const x of [-10, 10, -17, 17]) setz('baum', x, -14 + z(), 4); for (let x = 2.6; x < 17; x += 2.25) { setz('zaun', x, -10.8, 1.2); setz('zaun', -x, -10.8, 1.2); } setz('schild', 2.2, -9.6, 1.5); }
    if (p.art === 'tor') { setz(f('tor', 'hoehle'), 0, -14.5, f(4.8, 6.4)); for (const x of [-1, 1]) { setz('stein', x * 5.6, -13, 1.9, x > 0); setz('tanne', x * 7.8, -14.5, 5.4); } }
    if (p.art === 'dorf' || p.art === 'tor') { const b = kachel(1, .3, 4.4), w = flach(new T.PlaneGeometry(2.5, 36), matt(null, { color: st.saum }), .012); w.scale.x = 1.12; w.position.z = -4; const v = flach(new T.PlaneGeometry(2.5, 36), matt(b), .018); v.position.z = -4; }
    if (p.art === 'bach') {
      const u = flach(new T.PlaneGeometry(130, 9.8), matt(kachel(1, 40, 3)), .012); u.position.z = -13.5; const n = flach(new T.PlaneGeometry(130, 8.6), matt(kachel(2, 36, 2.6), { emissive: '#ffffff', emissiveIntensity: .12 }), .03); n.material.emissiveMap = n.material.map; n.position.z = -13.5; wasser = n.material.map;
      for (let x = -24; x < 24; x += 1.8 + z() * 2.6) setz(z() > .75 ? 'busch' : 'stein', x, -8.7 + z() * .5, .6 + z() * .7, z() > .5); if (!schnee) for (const x of [-9, -3.5, 2, 6.5, 12]) setz('rose', x + z(), -11 - z() * 4, .75);
    }
    // Kleines Zeug: nie auf den Plätzen der Sparks oder dazwischen, nie direkt vor der Kamera
    const klein = f(['gras', 'gras', 'weiss', 'gras', 'gelb', 'gras'], ['gras', 'gras', 'weiss', 'gras', 'stein', 'gras']); for (let i = 0; i < 84; i++) { const w = z() * TAU, r = 5.8 + z() * 8, x = Math.cos(w) * r, y = Math.sin(w) * r; if ((p.art !== 'wald' && y < -8) || (Math.abs(x) < 3.4 && Math.abs(y) > 6.2) || (y < -8 && frei(x, y))) continue; setz(klein[i % 6], x, y, .55 + z() * .3, z() > .5); }
    for (const [n, x, y, h] of [['busch', -9.4, -6, 1.8], ['busch', 9.8, -6.4, 1.7], ['stein', -8.4, 1, 1.3], ['stein', 8.6, 2.4, 1.5], ['busch', 10.2, 6, 1.8], ['stein', 6.4, -7.6, .9], ['busch', -9.8, 7.4, 1.7]]) setz(n, x, y, h);
    if (schnee) { setz('schneemann', -10.8, -3, 2.3); if (p.art === 'dorf') for (const x of [-1, 1]) setz('laterne', x * 1.9, -10.2, 2.4); }
    for (const [n, q] of Object.entries(teile)) { const r = st.teile[n]; if (!r) continue; const haus = ['zuhause', 'heilhaus', 'labor', 'tor', 'hoehle'].includes(n), F = form(st.bild, r, 1, haus ? 30 : 14, haus ? .8 : .85, haus ? .3 : .17), m = new T.InstancedMesh(F.geo(1), stoff(F.tex(), L.eigen + (schnee ? .06 : 0)), q.length); m.castShadow = true; m.frustumCulled = false; S.add(m); stand.push({ m, q }); }
    // Leuchten nachts, Glühwürmchen, Lichtstaub oder Schnee
    lichtO = new T.PointLight(LICHT[p.el] || '#fff', nacht ? 13 : 0, 11, 1.5); lichtW = new T.PointLight(LICHT[p.elw] || '#fff', nacht ? 13 : 0, 11, 1.5); S.add(lichtO, lichtW);
    if (schnee || wald || nacht) { const n = schnee ? 260 : 70, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set([(z() - .5) * 26, z() * (schnee ? 11 : 5) + .3, (z() - .5) * 26], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(q, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: farbTex(punkt(schnee ? '#ffffffd0' : nacht ? '#f0ff8ad0' : '#fff0a0b0')), size: schnee ? .17 : .3, transparent: true, depthWrite: false, blending: schnee ? T.NormalBlending : T.AdditiveBlending, fog: false })); m.frustumCulled = false; S.add(m); flocken = { q, a: g.attributes.position, schnee, start: q.slice() }; }
    blob = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ color: '#3d3418', transparent: true, opacity: .32, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.visible = false; S.add(blob);
    arena.classList.add('drei');
  }

  // --- Kamera ---
  const Y = T && new T.Vector3(0, 1, 0), v3 = (...a) => new T.Vector3(...a);
  let gr = { w: 1, h: 1, hf: 1 }, cam = null, von = null, seit = 0, dauer = 0, sicht = 'basis', allein = null, drehK = 0;
  // Blicke: Grundansicht über die Schulter, dieselbe hinter dem Gegner, nah von vorne
  function blick(n, k) {
    const A = gr.w / gr.hf, q = klemm(0, 1, (A - .6) / .9), flach = klemm(0, 1, (A - 1.8) / 1.2), basis = { p: v3(mix(.1, .4, q), mix(4.7, 4.2, q), mix(11.7, 10.6, q)), z: v3(mix(.05, .2, q), mix(mix(.9, .75, q), 1.15, flach), -.7), f: mix(mix(45, 42, q), 35, flach) };
    if (n === 'basis') return basis;
    if (n === 'umkehr') { for (const a of ['p', 'z']) basis[a].applyAxisAngle(Y, Math.PI); return basis; }
    if (n === 'weit') { basis.p = v3(-12, 8.4, 9.5); basis.z = v3(0, 1, 0); return basis; }
    const s = wer[k], P = k === 'ich' ? O : W, G = k === 'ich' ? W : O, h = s.seiten[0].h * s.mass, br = s.seiten[0].br * s.mass, d = Math.max(h * 2.15 + 1.4, br / Math.min(1.15, A) * 1.75 + 1.4), r = G.clone().sub(P).setY(0).normalize().applyAxisAngle(Y, k === 'ich' ? .3 : -.3);
    return { p: P.clone().addScaledVector(r, d).setY(h * .75 + .5), z: P.clone().setY(h * .56), f: 42 };
  }
  function kamera(n, k, ms = 0) {
    if (!aktiv() || (ruhig && n !== 'basis')) return; if (!ms) globalThis.fxLeer?.(); const neu = blick(n, k); von = ms && cam ? cam : null; seit = performance.now(); dauer = ms; if (!ms) cam = neu; ziel = neu; sicht = n; allein = n === 'nah' ? k : null; film = null;
    const w = Math.atan2(neu.p.x - neu.z.x, neu.p.z - neu.z.z); sonne.position.set(-9, ort.zeit === 'abend' ? 9 : 15, 9).applyAxisAngle(Y, n === 'nah' || n === 'umkehr' ? w : 0); if (!ms) zeichne(performance.now(), 0);
  }
  let ziel = null;
  function stelleKamera(t) {
    let c = ziel; if (von) { const u = weich((t - seit) / dauer); c = { p: von.p.clone().lerp(ziel.p, u), z: von.z.clone().lerp(ziel.z, u), f: mix(von.f, ziel.f, u) }; if (u >= 1) von = null; } cam = c;
    const p = c.p.clone(); if (sicht === 'nah') p.lerp(c.z, .16 * weich((t - seit) / 1500)); if (feld.classList.contains('dran') && !ruhig) drehK += (Math.sin(t / 3800) * .05 - drehK) * .03; else drehK = von ? drehK * .9 : 0; if (drehK) p.sub(c.z).applyAxisAngle(Y, drehK).add(c.z);
    K.position.copy(p); K.fov = c.f; K.setViewOffset(gr.w, gr.hf, 0, 0, gr.w, gr.h); K.aspect = gr.w / gr.hf; K.updateProjectionMatrix(); K.lookAt(c.z); K.updateMatrixWorld();
  }

  // --- Jedes Bild ---
  const bildAuf = p => { const q = p.clone().project(K); return { x: (q.x + 1) / 2 * gr.w, y: (1 - q.y) / 2 * gr.h, t: p.clone().applyMatrix4(K.matrixWorldInverse).z * -1 }; };
  const proPx = t => 2 * Math.tan(K.fov * Math.PI / 360) * t / gr.hf; // so groß ist ein Bildpunkt in dieser Entfernung
  function bewege(k, e, t) {
    const s = wer[k]; if (!s) return; const P = k === 'ich' ? O : W, G = k === 'ich' ? W : O, cs = getComputedStyle(e), m = cs.transform === 'none' ? [1, 0, 0, 1, 0, 0] : cs.transform.slice(7, -1).split(',').map(Number), hell = +(/brightness\(([\d.]+)\)/.exec(cs.filter)?.[1] || 1), op = +cs.opacity;
    const kx = K.position.x - P.x, kz = K.position.z - P.z, vorne = kx * (G.x - P.x) + kz * (G.z - P.z) > 0, seite = s.seiten[vorne ? 0 : 1], a = bildAuf(P), b = bildAuf(G), px = proPx(a.t);
    s.seiten.forEach(q => { q.g.visible = q === seite; });
    // Unsichtbaren Platzhalter dorthin setzen, wo der Spark in Ruhe steht. Dort lesen die Effekte Ort und Größe ab.
    const br = Math.round(seite.br * s.mass / px), ho = Math.round(seite.h * s.mass / px), stil = `${br}|${ho}|${Math.round(a.x)}|${Math.round(a.y)}`; if (s.stil !== stil) { s.stil = stil; e.style.width = br + 'px'; e.style.height = ho + 'px'; e.style.left = Math.round(a.x - br / 2) + 'px'; e.style.top = Math.round(a.y - ho) + 'px'; }
    // Verschiebung auf dem Bildschirm in den Raum übersetzen: Richtung Gegner läuft er über den Boden, der Rest geht nach oben
    const w = Math.atan2(m[1], m[0]), sx = Math.hypot(m[0], m[1]) || .001, sy = (m[0] * m[3] - m[1] * m[2]) / sx, dx = b.x - a.x, q = Math.abs(dx) > 30 && !allein ? klemm(-.3, .95, m[4] / dx) : 0, r = q > 0 ? q * a.t / Math.max(.1, b.t - q * (b.t - a.t)) : q, o = s.o;
    o.position.lerpVectors(P, G, r); const rest = (m[5] - q * (b.y - a.y)); o.position.y = Math.max(0, -rest * proPx(mix(a.t, b.t, r))); if (!q) o.position.addScaledVector(v3(1, 0, 0).applyQuaternion(K.quaternion), m[4] * px);
    s.tief += ((e.classList.contains('unter') ? seite.h * s.mass * .52 : 0) - s.tief) * .14; o.position.y -= s.tief;
    const luft = ruhig ? 0 : Math.sin(t / (k === 'ich' ? 350 : 410) + (k === 'ich' ? 0 : 2)) * .017; o.scale.set(sx * (1 - luft), Math.max(.02, sy * (1 + luft)), sx).multiplyScalar(s.mass);
    o.rotation.set(0, richtung(kx, kz, ruhig ? 0 : Math.sin(t / 830 + (k === 'ich' ? 0 : 1)) * .05), 0); o.rotateX(-Math.atan2(K.position.y - ziel.z.y, Math.hypot(K.position.x - ziel.z.x, K.position.z - ziel.z.z)) * .6); o.rotateZ(-w); // etwas nach hinten geneigt, sonst sieht man von oben auf die Ränder
    o.visible = op > .02 && (!allein || allein === k) && !(film && film.k === k); const glanz = .34 + klemm(0, 1.5, (hell - 1) * .3) + (ort.zeit === 'nacht' ? -.04 : 0); for (const f of [seite.aussen, seite.innen]) { f.transparent = op < .99; f.opacity = op; f.alphaTest = .45 * op; } seite.aussen.emissiveIntensity = glanz;
  }
  const richtung = (x, z, w) => { const g = Math.atan2(x, z), k = Math.atan2(K.position.x - ziel.z.x, K.position.z - ziel.z.z); let d = g - k; d = Math.atan2(Math.sin(d), Math.cos(d)); return k + d * .9 + w; }; // schaut fast genau zur Kamera
  const M = T && new T.Matrix4(), Q = T && new T.Quaternion(); let letzteK = '';
  function zeichne(t, dt) {
    stelleKamera(t); bewege('ich', $('#kich'), t); bewege('wild', $('#kwild'), t);
    const jetzt = [K.position.x, K.position.z].map(x => x.toFixed(2)).join(); if (jetzt !== letzteK) { letzteK = jetzt; const blickK = Math.atan2(K.position.x - ziel.z.x, K.position.z - ziel.z.z); for (const { m, q } of stand) { q.forEach(([x, y, z, h, sp], i) => { let d = Math.atan2(K.position.x - x, K.position.z - z) - blickK; d = Math.atan2(Math.sin(d), Math.cos(d)); M.compose(v3(x, y, z), Q.setFromAxisAngle(Y, blickK + d * .8), v3(h * sp, h, h)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; } }
    if (wasser && !ruhig) wasser.offset.x = t / 26000; for (const w of wolken) if (!ruhig) w.position.x += dt * .00016;
    if (flocken && !ruhig) { const { q, a, start, schnee } = flocken; for (let i = 0; i < q.length; i += 3) if (schnee) { q[i + 1] -= dt * (.0011 + (i % 7) * .0001); q[i] = start[i] + Math.sin(t / 1400 + i) * .5; if (q[i + 1] < 0) q[i + 1] += 11; } else { q[i] = start[i] + Math.sin(t / 1900 + i) * .8; q[i + 1] = start[i + 1] + Math.sin(t / 1300 + i * 2) * .4; } a.needsUpdate = true; }
    if (film) spieleFilm(t); else blob.visible = false; R.render(S, K);
  }
  function lauf(t) {
    if (!laeuft) return; if (feld.hidden || tot) { laeuft = false; return; } const dt = Math.min(100, t - vorher); vorher = t; zeichne(t, dt); if (!document.hidden) messe(dt); requestAnimationFrame(lauf);
  }
  // Ruckelt es, wird erst feiner Schnickschnack weggelassen, zuletzt kommt der alte 2D-Kampf
  let vorher = 0, stufe = 0, n = 0, summe = 0; const PUNKTE = [1.75, 1.25, 1, .75];
  function messe(dt) { if (dt >= 100) dt = 100; summe += dt; if (++n < 45) return; const d = summe / n; n = summe = 0; if (globalThis.DREI_FEST || d < 38) return; if (stufe < 3) { stufe++; if (stufe === 2) R.shadowMap.autoUpdate = sonne.castShadow = false; groesse(); } else if (d > 75) aus(); }
  const groesse = () => { R.setPixelRatio(Math.min(PUNKTE[stufe], devicePixelRatio || 1)); R.setSize(gr.w, gr.h, false); };
  function aus() { if (tot) return; tot = true; laeuft = false; R?.domElement.remove(); arena.classList.remove('drei'); if (!feld.hidden) globalThis.kampfNeuAufstellen?.(); }
  const aktiv = () => !tot && !!R && !!ort;

  // --- Video eines Sparks ---
  const filme = {}, filmFuer = (id, a) => VIDEO[`${id}:${a}`];
  const ladeFilm = id => { for (const [k, v] of Object.entries(VIDEO)) if (k.startsWith(id + ':') && !filme[v.bild]) filme[v.bild] = bild(`bilder/${v.bild}.webp`).then(b => { v.da = b; }); };
  function spieleFilm(t) {
    const { v, m, k, ab } = film, s = (t - ab) / 1000, i = s < v.ab / v.fps ? Math.floor(s * v.fps) : Math.min(v.bilder - 1, v.ab + Math.floor((s - v.ab / v.fps) * v.fps2)), P = k === 'ich' ? O : W, h = wer[k].seiten[0].h * wer[k].mass * v.gross; m.material.map.offset.set((i % v.sp) / v.sp, 1 - (Math.floor(i / v.sp) + 1) / v.ze); m.position.set(P.x, h / 2 - h * v.fuss, P.z); m.rotation.y = Math.atan2(K.position.x - P.x, K.position.z - P.z); blob.visible = true; blob.position.set(P.x, .06, P.z); blob.scale.set(h * .25, h * .13, 1);
  }
  let flaeche = null;
  // Spielt das Video ab, falls es eins gibt. Ergebnis: ob es lief
  async function zeigeFilm(k, a) {
    const v = aktiv() && !ruhig && wer[k] && filmFuer(wer[k].id, a); if (!v?.da) return false;
    kamera('nah', k); if (flaeche) { S.remove(flaeche); weg(flaeche); } const map = farbTex(v.da), h = wer[k].seiten[0].h * wer[k].mass * v.gross; map.repeat.set(1 / v.sp, 1 / v.ze); flaeche = new T.Mesh(new T.PlaneGeometry(h, h), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false, fog: false })); flaeche.renderOrder = 5; S.add(flaeche); film = { v, m: flaeche, k, ab: performance.now() };
    await new Promise(ja => setTimeout(ja, (v.ab / v.fps + (v.bilder - v.ab) / v.fps2) * 1000)); if (flaeche) { S.remove(flaeche); weg(flaeche); flaeche = null; } film = null; return true;
  }

  return {
    aktiv, baue: p => { if (starte()) baue(p); }, kamera, zeigeFilm, sicht: () => sicht,
    async lade(id) { ladeFilm(id); try { return await lade(id); } catch (e) { console.warn('3D-Spark', id, e); aus(); } },
    // Wer steht wo? Gibt false zurück, wenn 3D nicht geht
    async stelle(ich, wild) {
      if (!aktiv()) return false; for (const [k, id] of [['ich', ich], ['wild', wild]]) { if (wer[k]?.id === id && wer[k].o.parent) continue; let s = await this.lade(id); if (!s || !aktiv()) { aus(); return false; } const andere = wer[k === 'ich' ? 'wild' : 'ich']; if (s === andere) s = zwilling(s); if (wer[k]) S.remove(wer[k].o); wer[k] = s; s.tief = 0; s.stil = ''; S.add(s.o); } return true;
    },
    // Größe übernehmen, Plätze und Kamera setzen, loslaufen
    aufstellen(w, h, hf) {
      gr = { w, h, hf }; const A = w / hf, q = klemm(0, 1, (A - .6) / .9), flach = klemm(0, 1, (A - 1.8) / 1.2); O = v3(-mix(1.45, 2.8, q) - flach * .9, 0, mix(mix(2.9, 3.1, q), 1.9, flach)); W = v3(mix(1.45, 2.8, q) + flach * .3, 0, -mix(mix(3.3, 3.1, q), 1.6, flach));
      // Breite Sparks rücken so weit herein, dass nichts abgeschnitten ist
      ziel = cam = blick('basis'); von = null; stelleKamera(0); for (const [k, P, s] of [['ich', O, -1], ['wild', W, 1]]) if (wer[k]) { const a = bildAuf(P), px = proPx(a.t), br = Math.max(...wer[k].seiten.map(x => x.br)) / px, mass = wer[k].mass = Math.min(1, w * (s < 0 ? .66 : .5) / br), halb = br * mass / 2, raus = s < 0 ? halb + 5 - a.x : a.x + halb + 5 - w; if (raus > 0) P.x -= s * raus * px; }
      sandO.position.set(O.x, 0, O.z); sandW.position.set(W.x, 0, W.z); lichtO.position.set(O.x, 3.4, O.z + 1); lichtW.position.set(W.x, 3.4, W.z + 1); groesse(); letzteK = ''; for (const k of ['ich', 'wild']) if (wer[k]) wer[k].stil = '';
      kamera('basis'); if (!laeuft) { laeuft = true; vorher = performance.now(); n = summe = 0; requestAnimationFrame(lauf); }
    },
  };
  // Kämpfen zwei gleiche Sparks, braucht der zweite einen eigenen Körper mit denselben Formen
  function zwilling(s) { const o = new T.Group(), seiten = s.seiten.map(q => { const aussen = q.aussen.clone(), innen = q.innen.clone(), g = new T.Group(); q.g.children.forEach((m, i) => { const c = new T.Mesh(m.geometry, i < 2 ? aussen : innen); c.castShadow = m.castShadow; g.add(c); }); o.add(g); return { ...q, g, aussen, innen }; }); return { id: s.id, o, seiten, tief: 0, mass: 1 }; }
})();
