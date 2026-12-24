// Alle Zeichnungen: eigene Monster und Kampfplätze als SVG.
const INK = '#1d2b3a';
const eye = (x, y, r = 8, c = INK) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${c}" stroke="none"/><circle cx="${x + r * .3}" cy="${y - r * .45}" r="${r * .35}" fill="#fff" stroke="none"/>`;
const smile = (x, y, w = 9) => `<path d="M${x - w} ${y}q${w / 2} ${w * .8} ${w} 0q${w / 2} ${w * .8} ${w} 0" fill="none"/>`;
const flame = (x, y, s, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C-20-6-17-28-5-38C-6-28 2-27 5-46C20-30 22-6 0 0Z" fill="#ff7a2f"/><path d="M0-3C-9-7-7-17 1-24C10-16 9-6 0-3Z" fill="#ffd34d" stroke="none"/></g>`;
const leaf = (x, y, s, a, c) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C-17-14-13-38 0-52C13-38 17-14 0 0Z" fill="${c}"/><path d="M0-4V-36" stroke-width="2.5"/></g>`;
const ring = (n, from, to, f) => Array.from({ length: n }, (_, i) => f(from + (to - from) * i / (n - 1), i)).join('');
const polar = (cx, cy, r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];

const DRAW = {
  // Kohleschwarzer Welpe mit glühenden Rissen
  emberpup: e => `
    <path d="M142 150q34-4 30-38q-16 4-20 16" fill="#4b3d47"/>${flame(166, 116, e ? 1.1 : .7, 14)}
    ${e ? ring(9, -112, 112, a => { const [x, y] = polar(100, 92, 46, a); return flame(x, y, .85, a); }) : ''}
    <ellipse cx="100" cy="146" rx="44" ry="36" fill="#4b3d47"/>
    <path d="M80 136l10 12-6 12 12 10M122 134l-8 12 8 12" fill="none" stroke="#ff8b3d" stroke-width="5"/>
    <rect x="66" y="162" width="24" height="24" rx="11" fill="#2f2730"/><rect x="110" y="162" width="24" height="24" rx="11" fill="#2f2730"/>
    ${e ? '<path d="M62 70L54 24L88 48ZM138 70L146 24L112 48Z" fill="#2f2730"/>' : ''}
    <ellipse cx="100" cy="88" rx="47" ry="41" fill="#5d4b56"/>
    ${e ? '' : '<path d="M60 62C32 56 28 92 42 112C58 108 62 88 66 74ZM140 62C168 56 172 92 158 112C142 108 138 88 134 74Z" fill="#2f2730"/>'}
    <path d="M100 48l-7 14 9 6-5 12" fill="none" stroke="#ff8b3d" stroke-width="5"/>
    <ellipse cx="100" cy="106" rx="23" ry="17" fill="#ffc48a"/><ellipse cx="100" cy="98" rx="8" ry="6" fill="${INK}"/>${smile(100, 108)}
    ${eye(78, 86)}${eye(122, 86)}`,
  // Aschrosa Luchs, Ohrpinsel brennen wie Dochte
  cinderlynx: e => `
    <path d="M140 164q30 2 26-26" fill="none" stroke-width="18"/><path d="M140 164q30 2 26-26" fill="none" stroke="#e58f83" stroke-width="9"/>
    <path d="M62 186C54 140 76 112 100 112S146 140 138 186Z" fill="#f2aa9c"/>
    <path d="M84 186c-2-30 4-44 16-44s18 14 16 44Z" fill="#fff0e2"/>
    ${flame(58, 34, e ? 1 : .55, -12)}${flame(142, 34, e ? 1 : .55, 12)}
    <path d="M58 82L56 30L92 56ZM142 82L144 30L108 56Z" fill="#c8606b"/>
    <path d="M100 48C130 48 146 64 146 84L${e ? '176 92L152 104L168 124L138 120' : '160 94L144 104L148 116'}C124 132 76 132 ${e ? '62 120L32 124L48 104L24 92' : '52 116L56 104L40 94'}L54 84C54 64 70 48 100 48Z" fill="#f2aa9c"/>
    <path d="M100 52v14M86 54l4 12M114 54l-4 12" stroke="#c8606b" stroke-width="6"/>
    ${e ? '<path d="M66 152l14 6M64 168l14 4M134 152l-14 6M136 168l-14 4" stroke="#c8606b" stroke-width="6"/>' : ''}
    <ellipse cx="100" cy="108" rx="20" ry="13" fill="#fff0e2"/><path d="M93 99h14l-7 8Z" fill="#c8606b"/>${smile(100, 109, 8)}
    <ellipse cx="77" cy="88" rx="11" ry="10" fill="#ffd34d"/><ellipse cx="123" cy="88" rx="11" ry="10" fill="#ffd34d"/>${eye(78, 88, 5)}${eye(122, 88, 5)}`,
  // Schlanker Otter mit Regenstreifen und Wellenschwanz
  splashotter: e => `
    <path d="M126 168C168 178 184 148 172 118C160 132 150 140 128 142Z" fill="#3fb6c9"/><path d="M166 130c-2 9-1 15 3 21M150 141c-1 9 0 15 4 22" fill="none" stroke="#d9f7f5" stroke-width="5"/>
    ${e ? '<path d="M68 122C40 112 26 128 16 150C36 146 46 152 66 150ZM132 122C152 100 172 96 188 104C176 114 170 128 138 150Z" fill="#7fe0df"/>' : ''}
    <path d="M66 184C56 130 72 84 100 84S144 130 134 184Z" fill="#2a86a3"/>
    <path d="M80 184c-4-40 4-66 20-66s24 26 20 66Z" fill="#d9f7f5"/>
    <path d="M72 132q-10 14 8 22M128 132q10 14-8 22" fill="none" stroke-width="7"/>
    <ellipse cx="80" cy="185" rx="17" ry="8" fill="#1d6680"/><ellipse cx="120" cy="185" rx="17" ry="8" fill="#1d6680"/>
    <circle cx="62" cy="52" r="11" fill="#2a86a3"/><circle cx="138" cy="52" r="11" fill="#2a86a3"/>
    <ellipse cx="100" cy="72" rx="45" ry="37" fill="#2a86a3"/>
    ${e ? '<path d="M100 40C76 38 76 10 104 4C98 14 110 18 122 12C126 28 120 40 100 40Z" fill="#7fe0df"/>' : '<path d="M100 42C84 40 86 24 100 12C114 24 116 40 100 42Z" fill="#7fe0df"/>'}
    <ellipse cx="100" cy="86" rx="27" ry="18" fill="#d9f7f5"/><ellipse cx="100" cy="77" rx="8" ry="6" fill="${INK}"/>${smile(100, 87)}
    <path d="M62 84l-18-3M62 91l-17 5M138 84l18-3M138 91l17 5" stroke-width="3"/>${eye(76, 68)}${eye(124, 68)}`,
  // Breite Kröte, trägt Blasen auf dem Rücken
  bubbletoad: e => `
    <g fill="#bff0f5" fill-opacity=".85">${e ? '<circle cx="100" cy="50" r="34"/><circle cx="58" cy="60" r="24"/><circle cx="142" cy="60" r="24"/><circle cx="30" cy="34" r="9"/><circle cx="168" cy="26" r="12"/>' : '<circle cx="100" cy="70" r="20"/><circle cx="66" cy="78" r="14"/><circle cx="136" cy="76" r="16"/><circle cx="152" cy="42" r="7"/>'}</g>
    ${e ? '<path d="M84 34q8-12 20-10M48 52q5-8 12-7" stroke="#fff" fill="none"/>' : '<path d="M90 62q5-8 13-6" stroke="#fff" fill="none"/>'}
    <ellipse cx="38" cy="166" rx="24" ry="20" fill="#5a57a8"/><ellipse cx="162" cy="166" rx="24" ry="20" fill="#5a57a8"/>
    <path d="M100 86C156 86 178 118 174 148C170 178 140 186 100 186S30 178 26 148C22 118 44 86 100 86Z" fill="#7673cc"/>
    <path d="M100 138c40 0 56 10 54 22c-4 20-30 26-54 26s-50-6-54-26c-2-12 14-22 54-22Z" fill="#f6e3b0"/>
    <circle cx="62" cy="96" r="21" fill="#7673cc"/><circle cx="138" cy="96" r="21" fill="#7673cc"/>
    <circle cx="62" cy="96" r="13" fill="${e ? '#ffd34d' : '#fff'}"/><circle cx="138" cy="96" r="13" fill="${e ? '#ffd34d' : '#fff'}"/>${eye(64, 97, 6)}${eye(136, 97, 6)}
    <path d="M52 134Q100 160 148 134" fill="none"/><g fill="#5a57a8" stroke="none"><circle cx="100" cy="104" r="6"/><circle cx="114" cy="116" r="4"/><circle cx="86" cy="116" r="4"/></g>
    <path d="M56 186q-4-14 10-16q14 2 10 16M124 186q-4-14 10-16q14 2 10 16" fill="#5a57a8"/>`,
  // Igel mit Laub statt Stacheln
  leafhog: e => `
    ${ring(e ? 11 : 9, -118, 118, (a, i) => { const [x, y] = polar(100, 122, 42, a); return leaf(x, y, e ? 1.25 : .95, a, i % 2 ? '#f0b429' : '#d9622b'); })}
    ${ring(8, -100, 100, (a, i) => { const [x, y] = polar(100, 122, 26, a); return leaf(x, y, e ? 1 : .8, a, i % 2 ? '#7fae3a' : '#f0b429'); })}
    ${e ? '<g fill="#d8344f"><circle cx="58" cy="74" r="9"/><circle cx="142" cy="74" r="9"/><circle cx="100" cy="54" r="9"/></g>' : ''}
    <ellipse cx="100" cy="138" rx="50" ry="44" fill="#a8714a"/><circle cx="62" cy="106" r="11" fill="#a8714a"/><circle cx="138" cy="106" r="11" fill="#a8714a"/>
    <path d="M100 116c26 0 40 14 40 32s-16 32-40 32s-40-14-40-32s14-32 40-32Z" fill="#f7dcb4"/>
    <ellipse cx="100" cy="142" rx="10" ry="8" fill="${INK}"/>${smile(100, 153)}${eye(76, 134)}${eye(124, 134)}
    <ellipse cx="76" cy="184" rx="15" ry="7" fill="#7d4f31"/><ellipse cx="124" cy="184" rx="15" ry="7" fill="#7d4f31"/>`,
  // Mooswidder mit Farnhörnern
  mosshorn: e => `
    <rect x="56" y="150" width="22" height="36" rx="8" fill="#6a5444"/><rect x="122" y="150" width="22" height="36" rx="8" fill="#6a5444"/>
    <path d="M44 150c-18-10-12-34 4-36c0-20 26-28 38-16c12-10 32-8 38 4c20-6 38 10 30 28c14 12 4 34-14 34c-8 14-28 14-38 6c-12 10-32 6-38-4c-10 2-20-6-20-16Z" fill="#5f9a3c"/>
    <path d="M62 140q8 8 16 0M122 146q8 8 16 0M94 156q8 8 16 0" fill="none" stroke="#a6cf5a" stroke-width="5"/>
    <g fill="none" stroke-linecap="round">${['', 'translate(200 0) scale(-1 1)'].map(t => `<g transform="${t}"><path d="${e ? 'M80 62C60 14 8 22 12 62C16 94 54 90 48 64C44 50 30 54 32 64' : 'M78 70C62 36 28 44 32 72C36 92 60 88 54 70'}" stroke-width="${e ? 21 : 18}"/><path d="${e ? 'M80 62C60 14 8 22 12 62C16 94 54 90 48 64C44 50 30 54 32 64' : 'M78 70C62 36 28 44 32 72C36 92 60 88 54 70'}" stroke="#b7d957" stroke-width="${e ? 12 : 9}"/></g>`).join('')}</g>
    ${e ? '<g fill="#ff9fb2"><circle cx="34" cy="26" r="9"/><circle cx="166" cy="26" r="9"/><circle cx="100" cy="42" r="10"/></g><g fill="#ffd34d" stroke="none"><circle cx="34" cy="26" r="3.5"/><circle cx="166" cy="26" r="3.5"/><circle cx="100" cy="42" r="4"/></g>' : ''}
    <path d="M100 58C126 58 134 76 130 98C126 126 116 138 100 138S74 126 70 98C66 76 74 58 100 58Z" fill="#d9c3a0"/>
    <path d="M72 72C76 50 124 50 128 72C118 80 110 70 100 78C90 70 82 80 72 72Z" fill="#5f9a3c"/>
    <ellipse cx="100" cy="122" rx="17" ry="12" fill="#f3e6cd"/><path d="M93 117h14l-7 7Z" fill="${INK}"/>${smile(100, 125, 7)}${eye(83, 97, 7)}${eye(117, 97, 7)}`,
};
const monsterSvg = (id, evolved, cls = '') => `<svg class="mon ${cls}" viewBox="-6 -14 212 210" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${DRAW[id](evolved)}</g></svg>`;

const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const SCENES = {
  meadow: { sky: '#8bd8ea', sun: '#fff3b8', far: '#5fbf8d', near: '#3f9f5b', ground: '#7cc653', extra: many(26, i => `<g transform="translate(${(i * 137) % 800} ${330 + (i * 53) % 160})"><circle r="6" fill="${['#ff6f59', '#fff', '#ffd34d'][i % 3]}"/><circle r="2.5" fill="#a34a1f"/></g>`) },
  river: { sky: '#ffd9a0', sun: '#ff8f5a', far: '#4aa3a0', near: '#2f7f86', ground: '#e9c983', extra: `<path d="M0 318C200 290 420 345 800 300V372C520 408 260 350 0 388Z" fill="#48b9d6"/><path d="M90 340h90M330 350h120M600 335h100" stroke="#d6f7fb" stroke-width="6" stroke-linecap="round"/>${many(9, i => `<path d="M${30 + i * 13} 325V${250 - i % 3 * 16}" stroke="#1f5f55" stroke-width="6"/><ellipse cx="${30 + i * 13}" cy="${250 - i % 3 * 16}" rx="6" ry="17" fill="#7a4a2b"/>`)}` },
  volcano: { sky: '#f7a072', sun: '#ffe08a', far: '#8a3f45', near: '#63303d', ground: '#a7565a', extra: `<path d="M360 300L470 92H560L690 300Z" fill="#4a2834"/><path d="M470 92H560L548 128L530 112L520 170L502 120L482 130Z" fill="#ff6b2f"/><g fill="#ffe2cf" opacity=".85"><circle cx="520" cy="62" r="26"/><circle cx="556" cy="38" r="34"/><circle cx="606" cy="26" r="24"/></g><path d="M0 420l120-20 60 26 130-14M480 460l140-26 180 22" stroke="#ff8b3d" stroke-width="7" fill="none"/>` },
  forest: { sky: '#bfe0d2', sun: '#f4fbe9', far: '#7fb3a2', near: '#4d8a78', ground: '#3f7560', extra: `${many(9, i => `<path d="M${i * 100 - 10} 330L${i * 100 + 6} 0H${i * 100 + 30}L${i * 100 + 48} 330Z" fill="${i % 2 ? '#2f5f55' : '#3c7566'}"/>`)}<path d="M0 270C160 240 300 300 460 262S700 250 800 280V330H0Z" fill="#e6f5ea" opacity=".55"/>${many(7, i => `<g transform="translate(${60 + i * 118} ${350 + i % 3 * 48})"><rect x="-5" width="10" height="16" fill="#f6ecd6"/><path d="M-17 3Q0-26 17 3Z" fill="#e0503f"/></g>`)}` },
  arena: { sky: '#20386b', sun: '#fff6cf', far: '#2f5596', near: '#3f6fb5', ground: '#e8b64c', extra: `${many(40, i => `<circle cx="${(i * 197) % 800}" cy="${(i * 71) % 210}" r="${1.5 + i % 3}" fill="#fff6cf"/>`)}<path d="M0 300V228Q400 160 800 228V300Z" fill="#182a52"/>${many(56, i => `<circle cx="${10 + i * 14.4}" cy="${272 - 44 * Math.sin(i / 55 * Math.PI) + i % 2 * 16}" r="8" fill="${['#ff6f59', '#ffd34d', '#7fe0df', '#f7dcb4'][i % 4]}"/>`)}<ellipse cx="400" cy="420" rx="370" ry="86" fill="none" stroke="#fff6cf" stroke-width="8"/>` },
};
function sceneSvg(id) {
  const s = SCENES[id];
  return `<svg class="scene" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="800" height="500" fill="${s.sky}"/><circle cx="250" cy="96" r="46" fill="${s.sun}"/><path d="M0 260C120 180 220 200 330 240S580 150 800 230V500H0Z" fill="${s.far}"/><path d="M0 300C150 240 320 300 460 270S700 250 800 290V500H0Z" fill="${s.near}"/><path d="M0 312Q400 280 800 312V500H0Z" fill="${s.ground}"/>${s.extra}</svg>`;
}
