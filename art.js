// Alle Zeichnungen: eigene Monster und Kampfplätze als SVG.
// Farbverläufe: einmal pro Seite eingefügt, von allen Zeichnungen gemeinsam genutzt.
const GRADS = {
  ember: ['#ffb765', '#f2703a', '#b2363c'], coal: ['#6d5566', '#46344a', '#2a1f33'], cream: ['#fffaf0', '#ffeacb', '#f0c7a0'],
  rose: ['#ffd0d2', '#f0879a', '#a8446f'], wine: ['#c8527c', '#8d2f62', '#561b48'],
  sea: ['#7fe3ef', '#2b93c4', '#234f97'], foam: ['#ffffff', '#c9f6fb', '#7fcbe6'], deep: ['#3f86c9', '#26509b', '#1b2f6b'],
  violet: ['#b9a8ff', '#7763d6', '#43348f'], sand: ['#fff6d2', '#f8dd9c', '#dba866'],
  nut: ['#d99a63', '#a5653d', '#673823'], oat: ['#fff3da', '#f6d9ab', '#d8a470'], autumn: ['#ffd95e', '#f28a2e', '#c23b2c'], leafy: ['#cdf07a', '#6fb63e', '#2f7440'],
  moss: ['#b2e06a', '#5fa544', '#2a6540'], horn: ['#f4f7a6', '#b3cf4b', '#5f8a35'], stone: ['#f1e2c6', '#cdb08a', '#8d6c52'], bark: ['#94735b', '#654a3d', '#3f2d2b'],
  petal: ['#fff0f4', '#ff9fbd', '#d94f82'],
  iBlue: ['#152457', '#2b8bd6', '#97f3ff'], iGold: ['#6b2408', '#f09a1c', '#fff08a'], iRed: ['#4d0d25', '#e23d52', '#ffb59a'], iGreen: ['#0d3b33', '#23a06b', '#c8ff9d'], iPink: ['#4a1050', '#c044b4', '#ffc4f2'],
};
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(GRADS).map(([id, c]) => `<linearGradient id="g-${id}" x1="${id[0] === 'i' ? 0 : .2}" y1="0" x2="${id[0] === 'i' ? 0 : .75}" y2="1">${c.map((x, i) => `<stop offset="${i * .5}" stop-color="${x}"/>`).join('')}</linearGradient>`).join('')}
<radialGradient id="g-flame" cx=".5" cy=".8" r=".8"><stop offset="0" stop-color="#fffcd8"/><stop offset=".4" stop-color="#ffcf3f"/><stop offset="1" stop-color="#ff5327"/></radialGradient>
<radialGradient id="g-bubble" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#b6f1ff" stop-opacity=".55"/><stop offset="1" stop-color="#6aa8ff" stop-opacity=".85"/></radialGradient></defs></svg>`;
if (typeof document !== 'undefined') document.body.insertAdjacentHTML('afterbegin', DEFS);

const g = id => `fill="url(#g-${id})"`;
const both = s => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const at = (x, y, s, a, body) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`;
const fire = (x, y, s, a = 0) => at(x, y, s, a, `<path d="M0 0C-24-4-28-26-15-46C-13-36-7-33-4-37C-8-52 0-66 12-74C9-60 17-54 20-42C24-46 24-52 23-56C34-36 28-6 0 0Z" ${g('flame')}/>`);
const leaf = (x, y, s, a, c) => at(x, y, s, a, `<path d="M0 0C-20-14-17-42 0-62C17-42 20-14 0 0Z" ${g(c)}/><path d="M0-6V-44M0-18l-7-8M0-18l7-8M0-30l-5-7M0-30l5-7" fill="none" stroke-width="1.8" opacity=".55"/>`);
const bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" ${g('bubble')}/><path d="M${x - r * .6} ${y - r * .2}Q${x - r * .5} ${y - r * .65} ${x - r * .05} ${y - r * .68}" fill="none" stroke="#fff" stroke-width="${Math.max(2, r * .16)}"/>`;
const flower = (x, y, s) => at(x, y, s, 0, [0, 72, 144, 216, 288].map(a => `<path d="M0 0C-9-6-8-17 0-19C8-17 9-6 0 0Z" ${g('petal')} transform="rotate(${a})"/>`).join('') + '<circle r="4.5" fill="#ffd34d"/>');
const fan = (n, from, to, f) => Array.from({ length: n }, (_, i) => f(from + (to - from) * i / (n - 1), i)).join('');
const polar = (cx, cy, r, a) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
const shine = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>`;
const shade = d => `<path d="${d}" fill="#2a1040" opacity=".2" stroke="none"/>`;
// Augenpaar. fierce: schmaler, schräges Lid, Schlitzpupille
const eyes = (dx, y, iris, fierce, line, s = 1) => [-1, 1].map(k => at(100 + k * dx, y, s, 0, `<g stroke="none">${fierce
  ? `<g transform="scale(${-k} 1)"><path d="M-18-11Q2-12 17 3Q12 15-2 15Q-15 12-18-11Z" fill="#fff"/><path d="M-9-11.5Q4-10 11-2Q11 14 1 15Q-9 13-9-11.5Z" ${g(iris)}/></g><ellipse cx="0" cy="3" rx="2.6" ry="8" fill="#0d1026"/><circle cx="-4" cy="-3" r="3.4" fill="#fff"/><circle cx="4" cy="9" r="1.8" fill="#fff"/><path transform="scale(${-k} 1)" d="M-22-15Q2-17 20 3Q4-6-21-8Z" fill="${line}"/>`
  : `<ellipse rx="15" ry="18" fill="#fff"/><ellipse cx="${-k}" cy="1" rx="12.5" ry="16" ${g(iris)}/><ellipse cx="${-k}" rx="5.5" ry="8.5" fill="#0d1026"/><circle cx="-5" cy="-7" r="5.2" fill="#fff"/><circle cx="5" cy="9" r="2.8" fill="#fff"/><path d="M-17-5Q-13-20 1-21Q14-19 17-5Q8-15 0-15.5Q-9-15-17-5Z" fill="${line}"/>`}</g>`)).join('');
const blush = (dx, y) => `<g fill="#ff6f7d" opacity=".45" stroke="none"><ellipse cx="${100 - dx}" cy="${y}" rx="8" ry="4.5"/><ellipse cx="${100 + dx}" cy="${y}" rx="8" ry="4.5"/></g>`;
const mouth = (y, fierce) => fierce
  ? `<path d="M84 ${y}Q92 ${y + 6} 100 ${y + 1}Q108 ${y + 6} 116 ${y}Q112 ${y + 13} 100 ${y + 14}Q88 ${y + 13} 84 ${y}Z" fill="#7a1b33"/><path d="M88 ${y + 2.5}l3 7 4-6M112 ${y + 2.5}l-3 7-4-6" fill="#fff" stroke-width="1.8"/>`
  : `<path d="M91 ${y}Q95.500 ${y + 6} 100 ${y}Q104.500 ${y + 6} 109 ${y}" fill="none"/>`;
const claws = (x, y) => `<path d="M${x - 14} ${y}l4-9 5 9 5-10 5 10 5-9 4 9Z" fill="#fff" stroke-width="2"/>`;
// Kopf der Entwicklung: kleiner, sitzt höher auf einem kräftigen Körper
const lift = (s, y, head) => `<g transform="translate(100 ${y}) scale(${s}) translate(-100 -84)">${head}</g>`;

const DRAW = {
  // Glutwelpe: Feuerfell, kohleschwarze Pfoten mit glühenden Rissen
  emberpup: e => {
    const L = '#4a1428';
    const head = both(e
      ? `<path d="M60 70C38 48 34 14 44-14C66-4 84 22 88 44Z" ${g('coal')}/><path d="M64 56C54 40 50 20 51 4C64 14 74 28 77 42Z" ${g('ember')} stroke="none"/>`
      : `<path d="M62 60C34 44 16 58 12 88C10 106 22 118 34 112C48 104 52 88 62 82Z" ${g('coal')}/><path d="M30 66q-8 12-4 26l8-6 2 12" fill="none" stroke="#ff9a3d" stroke-width="4"/>`)
      + `<path d="M100 34C134 34 152 58 150 82L${e ? '176 90L156 100L166 116L142 110' : '160 96L146 98'}C136 118 118 126 100 126S64 118 ${e ? '58 110L34 116L44 100L24 90' : '54 98L40 96'}L50 82C48 58 66 34 100 34Z" ${g('ember')}/>
      <path d="M57 101C68 118 84 126 100 126S132 118 143 101C126 104 114 92 100 78C86 92 74 104 57 101Z" ${g('cream')} stroke="none"/>${shine('M66 54Q74 44 86 42')}
      ${e ? fire(100, 46, .8) + fire(82, 48, .5, -24) + fire(118, 48, .5, 24) : fire(100, 44, .55)}
      ${eyes(25, 83, 'iBlue', e, L)}<path d="M93 99Q100 95 107 99Q105 106 100 107Q95 106 93 99Z" fill="${L}"/>${mouth(110, e)}${e ? '' : blush(42, 103)}`;
    if (e === 2) return [L, `${fan(13, -118, 118, (a, i) => { const [x, y] = polar(100, 92, 48, a); return fire(x, y, i % 2 ? 1.05 : 1.3, a); })}${both(fire(146, 176, 1.15, 52) + fire(146, 158, 1, 30))}
        ${both(`<path d="M52 128L26 142L20 188H64L78 156Z" ${g('coal')}/>`)}<path d="M54 92L46 132L68 170L100 182L132 170L154 132L146 92Z" ${g('coal')}/>
        <path d="M100 118L88 134L98 146L86 160L100 176L112 160L104 146L114 134Z" ${g('flame')}/><path d="M66 126l14 12-8 16M134 126l-14 12 8 16" fill="none" stroke="#ff9a3d" stroke-width="4"/>
        ${both(`<path d="M76 92L58 60L48 78L26 56L24 84L0 82L12 108L-2 126L30 138L70 128Z" ${g('coal')}/><path d="M60 82l-8 16 10 8-8 16M30 92l4 14-10 8" fill="none" stroke="#ff9a3d" stroke-width="4"/><path d="M66 128L40 134L38 188H88L90 150Z" ${g('ember')}/><path d="M39 152L50 164L62 150L74 164L88 152L88 189H37Z" ${g('coal')}/><path d="M58 170l6 7-5 6" fill="none" stroke="#ff9a3d" stroke-width="4"/>${at(63, 190, 1.35, 0, claws(0, 0))}`)}
        ${lift(.8, 68, `${both(`<path d="M72 50C48 38 42 4 60-24C62-4 76 6 92 40Z" ${g('coal')}/><path d="M57 14l12-4M62 30l14-6" fill="none" stroke="#ff9a3d" stroke-width="3.5"/>`)}${head}<path d="M100 50L88 60L94 76L100 82L106 76L112 60Z" ${g('coal')}/>`)}`];
    return [L, e
      ? `${fire(150, 168, 1.7, 34)}${fire(138, 172, 1.1, 62)}${both(`<path d="M50 128C28 140 26 166 32 186H62L76 150Z" ${g('ember')}/>`)}
        <path d="M58 96C48 134 70 172 100 176C130 172 152 134 142 96Z" ${g('ember')}/>${both(`<path d="M60 104C42 122 46 152 44 186H84C80 160 92 140 88 116Z" ${g('ember')}/><path d="M46 154C44 168 44 178 42 187H84C81 176 82 166 84 154L74 162 66 152 56 162Z" ${g('coal')}/><path d="M60 168l5 6-4 6" fill="none" stroke="#ff9a3d" stroke-width="3.5"/>${claws(63, 188)}`)}
        ${fan(9, -128, 128, a => { const [x, y] = polar(100, 70, 34, a); return fire(x, y, .85, a); })}<path d="M66 102C64 120 76 122 78 136C88 134 92 146 100 158C108 146 112 134 122 136C124 122 136 120 134 102Z" ${g('cream')}/>${shade('M70 100Q100 128 130 100L132 108Q100 138 68 108Z')}${lift(.74, 66, head)}`
      : `${fire(140, 168, 1.15, 42)}<path d="M72 114C64 146 78 176 100 180C122 176 136 146 128 114Z" ${g('ember')}/><path d="M80 118C82 138 92 140 100 156C108 140 118 138 120 118Z" ${g('cream')}/>
        ${both(`<path d="M76 130C62 144 56 164 54 184C62 191 78 191 84 184L90 152Z" ${g('ember')}/><path d="M57 164C55 172 54 178 53 184C62 192 78 192 85 184L87 166 77 172 68 163Z" ${g('coal')}/><path d="M69 174l4 5-4 5" fill="none" stroke="#ff9a3d" stroke-width="3"/>`)}${shade('M76 122Q100 140 124 122L126 130Q100 148 74 130Z')}${head}`];
  },
  // Luchs in Rosé, Ohrpinsel brennen wie Kerzendochte
  cinderlynx: e => {
    const L = '#481238';
    const head = both(`${fire(e ? 46 : 52, e ? 4 : 18, e ? .75 : .45, -10)}<path d="M56 78C44 54 42 32 ${e ? '46 0' : '51 14'}C72 24 86 38 92 50Z" ${g('rose')}/><path d="M62 62C55 48 53 36 55 26C67 32 74 42 78 50Z" ${g('wine')} stroke="none"/>`)
      + `<path d="M100 38C134 38 150 58 150 80L${e ? '186 86L160 98L178 116L150 112L156 134L132 122' : '170 90L152 98L160 114L140 110'}C126 126 112 128 100 128S74 126 ${e ? '68 122L44 134L50 112L22 116L40 98L14 86' : '60 110L40 114L48 98L30 90'}L50 80C50 58 66 38 100 38Z" ${g('rose')}/>
      <path d="M72 108C82 100 92 102 100 96C108 102 118 100 128 108C120 124 110 128 100 128S80 124 72 108Z" ${g('cream')} stroke="none"/>
      <path d="M100 42l6 20-6 8-6-8ZM84 44l6 16-5 5-7-15ZM116 44l-6 16 5 5 7-15Z" ${g('wine')} stroke="none"/>${shine('M60 66Q64 54 74 49')}
      ${eyes(26, 85, 'iGold', e, L)}<path d="M94 100h12l-6 7Z" fill="${L}"/>${mouth(110, e)}${e ? '' : blush(42, 104)}`;
    const tail = `<path d="M128 172C160 178 176 158 168 136C164 126 152 128 153 138C156 150 144 156 126 152Z" ${g('rose')}/>`;
    if (e === 2) return [L, `<circle cx="100" cy="66" r="78" fill="none" stroke="#ffd65c" stroke-width="7"/><circle cx="100" cy="66" r="66" fill="none" stroke="#ff9fb0" stroke-width="2.5" stroke-dasharray="4 10"/>${fan(9, -100, 100, a => { const [x, y] = polar(100, 66, 78, a); return fire(x, y, .55, a); })}
        ${both(`<path d="M64 176C20 186-6 158 4 124" fill="none" stroke-width="21"/><path d="M64 176C20 186-6 158 4 124" fill="none" stroke="#e87592" stroke-width="15"/>${fire(4, 132, 1.05, -8)}<path d="M66 182C40 190 22 180 24 160" fill="none" stroke-width="19"/><path d="M66 182C40 190 22 180 24 160" fill="none" stroke="#8d2f62" stroke-width="13"/>${fire(24, 166, .8, 6)}`)}
        <path d="M66 92C54 126 60 160 70 184H130C140 160 146 126 134 92Z" ${g('rose')}/>${both(`<path d="M72 118C58 142 64 166 54 189H94L98 140Z" ${g('rose')}/><path d="M59 166L68 172L78 164L94 172V189H54Z" ${g('wine')}/><path d="M68 136l16 6M66 150l14 5" stroke="#8d2f62" stroke-width="6" fill="none"/>${claws(74, 190)}`)}
        <path d="M46 90C28 104 40 112 30 126C48 122 54 128 58 142C70 136 78 146 82 160C92 154 96 160 100 172C104 160 108 154 118 160C122 146 130 136 142 142C146 128 152 122 170 126C160 112 172 104 154 90Z" ${g('cream')}/>${shade('M62 98Q100 128 138 98L140 108Q100 140 60 108Z')}
        <path d="M100 122L114 138L100 160L86 138Z" ${g('flame')}/>${lift(.78, 66, head + `<path d="M100 28L112 46L100 68L88 46Z" ${g('flame')}/>`)}`];
    return [L, e
      ? `${tail}${fire(162, 134, .8, 16)}${both(`<path d="M76 140C48 134 34 160 40 187H84Z" ${g('rose')}/><path d="M50 150l14 8M44 164l15 5" stroke="#8d2f62" stroke-width="6" fill="none"/>`)}
        <path d="M70 90C56 124 66 160 70 186H130C134 160 144 124 130 90Z" ${g('rose')}/>${both(`<path d="M72 128C66 150 70 170 62 188H98V140Z" ${g('rose')}/>${claws(80, 189)}`)}
        <path d="M58 92C50 114 66 116 66 130C78 126 82 140 100 154C118 140 122 126 134 130C134 116 150 114 142 92Z" ${g('cream')}/>${shade('M68 98Q100 122 132 98L134 106Q100 134 66 106Z')}${lift(.76, 64, head)}`
      : `${tail}<path d="M78 112C54 134 54 168 62 187H138C146 168 146 134 122 112Z" ${g('rose')}/><path d="M80 118C78 138 90 142 100 154C110 142 122 138 120 118Z" ${g('cream')}/>${both(`<path d="M80 146C74 162 76 176 70 187C78 192 92 192 98 187V152Z" ${g('rose')}/>`)}${shade('M72 120Q100 142 128 120L130 128Q100 150 70 128Z')}${head}`];
  },
  // Regenotter: Tropfenschopf, Wellenschwanz
  splashotter: e => {
    const L = '#142a5c';
    const head = both(`<circle cx="56" cy="54" r="13" ${g('sea')}/><circle cx="57" cy="55" r="6" ${g('deep')} stroke="none"/>${e ? `<path d="M56 88C32 84 20 70 8 72C14 84 12 92 4 100C22 104 38 108 60 102Z" ${g('foam')}/>` : ''}`)
      + (e ? `<path d="M74 48C62 18 84-8 118-10C108 0 114 8 128 6C122 14 128 22 138 22C130 30 132 40 126 50Z" ${g('foam')}/><path d="M88 42C82 22 94 8 106 4M104 40C100 26 108 18 118 16" fill="none" stroke="#5fb8dd" stroke-width="3"/>` : '')
      + `<path d="M100 38C134 38 152 60 150 84C148 112 126 126 100 126S52 112 50 84C48 60 66 38 100 38Z" ${g('sea')}/>
      <path d="M100 94C112 86 134 92 136 104C130 120 114 126 100 126S70 120 64 104C66 92 88 86 100 94Z" ${g('foam')} stroke="none"/>
      ${e ? '' : `<path d="M100 48C78 46 82 20 104 2C122 22 124 46 100 48Z" ${g('foam')}/>`}${shine('M62 66Q68 52 80 48')}
      ${eyes(26, 80, 'iPink', e, L)}<path d="M91 95Q100 90 109 95Q107 104 100 105Q93 104 91 95Z" fill="${L}"/>${mouth(109, e)}
      <path d="M62 106l-20-2M63 112l-18 5M138 106l20-2M137 112l18 5" stroke-width="2.2" fill="none"/>${e ? '' : blush(43, 98)}`;
    const bolt = (x, y, s, a) => at(x, y, s, a, '<path d="M4-22L-10 4H0L-5 22L11-6H1Z" fill="#ffe14f" stroke-width="2.5"/>');
    if (e === 2) return [L, `${both(`<path d="M76 172C30 190-14 164-14 112C-14 72 4 40 32 24C24 40 28 50 40 52C50 54 56 46 54 38C68 58 58 78 40 78C24 80 18 98 30 116C42 132 62 134 80 128Z" ${g('sea')}/><path d="M32 24C6 26-16 44-24 76C-16 72-10 74-8 82C0 62 14 58 28 58C46 60 60 52 54 38C56 46 50 54 40 52C28 50 24 40 32 24Z" ${g('foam')}/><path d="M-2 112C0 142 28 164 66 160M12 104C16 132 38 148 68 144" fill="none" stroke="#dffaff" stroke-width="4"/>`)}
        ${both(`<ellipse cx="66" cy="184" rx="27" ry="9" ${g('deep')}/>`)}<path d="M66 88C42 122 46 160 60 184H140C154 160 158 122 134 88Z" ${g('deep')}/><path d="M80 98L74 128L82 156L90 184H110L118 156L126 128L120 98Z" ${g('foam')}/><path d="M76 130L100 142L124 130M80 150L100 161L120 150M87 170L100 177L113 170" stroke="#5fb8dd" stroke-width="4" fill="none"/>
        ${both(`<path d="M72 96C40 96 26 122 30 150C40 160 56 154 58 144C58 134 68 126 84 122Z" ${g('deep')}/><path d="M78 94L58 74L50 88L28 82L32 104L14 112L38 126L74 116Z" ${g('foam')}/>${bolt(45, 134, .62, 12)}${at(43, 160, .85, 0, claws(0, 0))}`)}${shade('M72 98Q100 118 128 98L130 108Q100 130 70 108Z')}${lift(.8, 60, head + bolt(100, 56, .7, 0))}`];
    return [L, e
      ? `<path d="M120 178C166 186 194 158 188 116C196 112 200 102 198 92C188 104 176 100 170 90C168 106 158 112 150 110C158 134 142 146 116 146Z" ${g('sea')}/><path d="M188 116C184 142 170 158 148 164M168 108C168 128 160 142 146 150" stroke="#dffaff" stroke-width="4" fill="none"/>
        ${both(`<ellipse cx="70" cy="184" rx="24" ry="9" ${g('deep')}/>`)}<path d="M72 88C48 122 54 160 64 184H136C146 160 152 122 128 88Z" ${g('sea')}/><path d="M84 96C70 128 74 160 82 184H118C126 160 130 128 116 96Z" ${g('foam')}/><path d="M80 130q20 8 40 0M79 146q21 8 42 0M81 162q19 8 38 0" stroke="#7fcbe6" stroke-width="3" fill="none"/>
        ${both(`<path d="M50 118C26 108 14 122 2 118C6 134 18 134 16 148C32 144 44 146 56 138Z" ${g('foam')}/><path d="M74 98C46 104 38 128 42 152C50 160 62 156 64 146C64 134 72 126 84 122Z" ${g('sea')}/>`)}${shade('M76 98Q100 116 124 98L126 106Q100 126 74 106Z')}${lift(.76, 62, head)}`
      : `<path d="M120 178C158 184 176 160 168 132C156 142 146 146 124 148Z" ${g('sea')}/><path d="M164 144c-6 16-16 24-32 28" stroke="#dffaff" stroke-width="4" fill="none"/>
        ${both(`<ellipse cx="78" cy="185" rx="18" ry="8" ${g('deep')}/>`)}<path d="M76 112C60 136 62 168 72 186H128C138 168 140 136 124 112Z" ${g('sea')}/><path d="M86 118C76 140 78 166 84 186H116C122 166 124 140 114 118Z" ${g('foam')}/>
        ${both(`<path d="M74 126C58 134 56 150 64 160C74 162 80 152 82 142Z" ${g('sea')}/>`)}${shade('M78 120Q100 138 122 120L124 128Q100 146 76 128Z')}${head}`];
  },
  // Blasenkröte
  bubbletoad: e => {
    const L = '#251a5e';
    const y = e ? 10 : 0;
    const coral = `<path d="M44 66C30 52 8 50-6 32C2 28 10 30 16 34C10 20 12 6 20-6C28 4 30 18 30 30C34 20 42 12 52 8C54 24 50 38 60 60Z" ${g('petal')}/>`;
    const plate = `<path d="M36 126L8 108L16 130L-8 134L10 150L-4 168L26 166L46 152Z" ${g('deep')}/><path d="M18 132l16 6M14 150l20-2" fill="none" stroke="#7ff5ff" stroke-width="4"/>`;
    return [L, `${e === 2 ? `${bubble(100, 14, 40)}${bubble(-14, 60, 11)}${bubble(214, 54, 13)}${bubble(188, 78, 8)}${both(`<path d="M44 118C10 100-10 104-30 80C-34 108-20 120-32 142C-12 142 0 160 30 160Z" ${g('deep')}/><path d="M34 128L-22 96M30 142L-22 136" fill="none" stroke="#7ff5ff" stroke-width="3"/>`)}` : e ? bubble(100, 24, 32) + bubble(48, 40, 22) + bubble(152, 40, 22) + bubble(18, 18, 9) + bubble(184, 14, 11) + bubble(76, 0, 8) : bubble(100, 58, 21) + bubble(68, 70, 14) + bubble(134, 68, 16) + bubble(156, 38, 7)}
      ${both(`${e === 1 ? `<path d="M40 112C16 98 4 104-4 92C-6 112 2 118-2 132C12 134 20 146 40 146Z" ${g('deep')}/>` : ''}<path d="M58 128C24 122 12 148 18 172C22 186 46 190 66 184Z" ${g('violet')}/><path d="M14 188C10 176 22 172 26 178C28 168 40 168 42 177C48 170 60 176 56 188Z" ${g('deep')}/>`)}
      <path d="M100 ${84 - y}C146 ${84 - y} 172 112 170 144C168 176 140 188 100 188S32 176 30 144C28 112 54 ${84 - y} 100 ${84 - y}Z" ${g('violet')}/>
      <path d="M36 142C60 158 140 158 164 142C166 176 138 188 100 188S34 176 36 142Z" ${g('sand')} stroke="none"/><path d="M58 172q42 12 84 0" stroke="#d79f5c" stroke-width="3" fill="none"/>
      ${both(`<circle cx="60" cy="${96 - y}" r="27" ${g('violet')}/>`)}<path d="M80 ${88 - y}Q100 ${82 - y} 120 ${88 - y}Q124 ${104 - y} 116 114H84Q76 ${104 - y} 80 ${88 - y}Z" fill="#8a76e0" stroke="none"/>
      ${e ? `<path d="M100 ${88 - y}l9 13-9 14-9-14Z" ${g('foam')}/>` : `<g ${g('deep')} stroke="none"><circle cx="100" cy="98" r="5"/><circle cx="90" cy="108" r="3.500"/><circle cx="111" cy="107" r="3.500"/></g>`}
      ${eyes(40, 95 - y, 'iGold', e, L, 1.15)}${shine(`M34 126Q36 116 44 110`)}
      ${e ? `<path d="M46 134Q100 158 154 134Q146 166 100 166Q54 166 46 134Z" fill="#6d1b4a"/><path d="M72 160Q100 146 128 160Q116 166 100 166Q84 166 72 160Z" fill="#ff7f9e" stroke="none"/><path d="M58 141l5 12 7-9M142 141l-5 12-7-9" fill="#fff" stroke-width="2"/>` : `<path d="M48 134Q74 152 100 142Q126 152 152 134" fill="none"/>${blush(56, 130)}`}
      <path d="M90 120h1M109 120h1" stroke-width="4"/>${both(`<path d="M58 190C54 178 64 172 70 178C74 170 84 172 84 180C92 178 96 184 92 190Z" ${g('deep')}/>`)}${e === 2 ? both(coral + plate + `<path d="M50 150C36 164 38 178 22 184M58 158C52 172 56 182 46 192" fill="none" stroke-width="9"/><path d="M50 150C36 164 38 178 22 184M58 158C52 172 56 182 46 192" fill="none" stroke="#ff9fbd" stroke-width="4.500"/>`) + `<path d="M100 78C96 50 118 36 134 48" fill="none" stroke-width="6"/><circle cx="136" cy="54" r="19" fill="#fff6a0" opacity=".45" stroke="none"/><circle cx="136" cy="54" r="10" fill="#fff27a"/><path d="M86 176q14 7 28 0M78 168q22 9 44 0" fill="none" stroke="#7ff5ff" stroke-width="3.5"/>` : ''}`];
  },
  // Laubigel: Herbstblätter statt Stacheln
  leafhog: e => {
    const L = '#43200f';
    const face = `<path d="M100 88C132 84 152 104 152 130C152 160 128 172 100 172S48 160 48 130C48 104 68 84 100 88Z" ${g('nut')}/>${both(`<path d="M66 100C46 98 42 80 52 72C66 72 76 82 78 94Z" ${g('nut')}/><path d="M66 94C56 92 54 84 57 79C65 80 70 86 71 92Z" ${g('bark')} stroke="none"/>`)}
      <path d="M100 118C108 100 144 100 144 130C142 158 122 168 100 168S58 158 56 130C56 100 92 100 100 118Z" ${g('oat')} stroke="none"/><path d="M84 90L92 104L100 92L108 104L116 90" ${g('autumn')}/>
      ${eyes(24, 128, 'iGreen', e, L)}<path d="M92 142Q100 136 108 142Q106 151 100 152Q94 151 92 142Z" fill="${L}"/>${mouth(155, e)}${e ? '' : blush(38, 148)}`;
    const paw = both(`<path d="M62 190C58 176 78 170 90 180V190Z" ${g('bark')}/>`);
    if (e === 2) return [L, `${fan(15, -128, 128, (a, i) => { const [x, y] = polar(100, 104, 50, a); return leaf(x, y, i % 2 ? 1.2 : 1.42, a, i % 2 ? 'autumn' : 'leafy'); })}${fan(12, -120, 120, (a, i) => { const [x, y] = polar(100, 102, 34, a); return leaf(x, y, 1.05, a, i % 2 ? 'leafy' : 'autumn'); })}
        <path d="M58 104C38 134 48 176 62 188H138C152 176 162 134 142 104Z" ${g('nut')}/><path d="M74 124C66 150 74 178 82 188H118C126 178 134 150 126 124Z" ${g('oat')}/><path d="M78 142q22 10 44 0M78 158q22 10 44 0M82 173q18 8 36 0" fill="none" stroke="#c98f56" stroke-width="3.5"/>
        ${both(`<path d="M46 182C44 170 74 164 92 180V190H46Z" ${g('bark')}/>${claws(62, 191)}<path d="M66 114C28 116 12 142 14 168C26 182 48 178 52 164C54 150 68 144 80 138Z" ${g('bark')}/><path d="M24 140q10 4 16 12M20 156q9 1 14 7" fill="none" stroke-width="2.5"/>${at(31, 184, 1.25, 0, claws(0, 0))}
        <path d="M80 104L66 78L56 92L40 70L36 96L14 90L22 114L8 128L42 134L78 124Z" ${g('bark')}/><path d="M58 104L44 112M66 116L46 122" fill="none" stroke-width="2.500"/>${leaf(44, 100, .45, -50, 'leafy')}`)}
        <g transform="translate(100 88) scale(.8) translate(-100 -130)">${both(`<path d="M70 88C40 70 34 44 40 18C48 28 50 40 56 46C54 30 58 16 68 4C70 24 72 34 74 48C80 60 86 70 92 84Z" ${g('bark')}/><circle cx="46" cy="46" r="8" fill="#e2304f"/><circle cx="68" cy="32" r="8" fill="#e2304f"/>${leaf(56, 58, .5, -44, 'leafy')}`)}${face}${leaf(100, 96, .75, 0, 'autumn')}</g>`];
    return [L, e
      ? `${fan(13, -124, 124, (a, i) => { const [x, y] = polar(100, 112, 40, a); return leaf(x, y, 1.12, a, i % 2 ? 'autumn' : 'leafy'); })}${fan(10, -112, 112, (a, i) => { const [x, y] = polar(100, 108, 24, a); return leaf(x, y, .95, a, i % 2 ? 'leafy' : 'autumn'); })}
        <path d="M62 120C46 144 54 178 66 188H134C146 178 154 144 138 120Z" ${g('nut')}/><path d="M78 140C72 160 78 180 84 188H116C122 180 128 160 122 140Z" ${g('oat')}/>
        ${both(`<path d="M64 128C38 134 30 152 34 170C44 178 58 172 58 160C60 150 70 148 78 142Z" ${g('nut')}/>${at(45, 172, .8, 0, claws(0, 6))}<ellipse cx="72" cy="186" rx="20" ry="8" ${g('bark')}/>`)}
        <g fill="#e2304f"><circle cx="46" cy="66" r="7"/><circle cx="154" cy="66" r="7"/><circle cx="58" cy="58" r="6"/><circle cx="142" cy="58" r="6"/></g><g transform="translate(100 96) scale(.8) translate(-100 -130)">${face}</g>`
      : `${fan(10, -116, 116, (a, i) => { const [x, y] = polar(100, 126, 40, a); return leaf(x, y, .92, a, i % 2 ? 'autumn' : 'leafy'); })}${fan(9, -100, 100, (a, i) => { const [x, y] = polar(100, 122, 26, a); return leaf(x, y, .78, a, i % 2 ? 'leafy' : 'autumn'); })}${paw}<g transform="translate(0 8)">${face}</g>`];
  },
  // Mooswidder mit Farnhörnern
  mosshorn: e => {
    const L = '#23301f';
    const horn = e ? 'M70 60C54 14-4 10 0 56C2 92 50 90 46 58C42 40 22 44 26 60' : 'M66 72C54 42 18 46 22 76C26 98 54 94 48 74C44 64 34 68 36 76';
    const head = `${both(`<path d="M58 92C40 88 26 96 18 110C36 118 52 112 62 104Z" ${g('stone')}/>`)}<path d="M100 44C132 44 146 64 142 88C138 114 122 130 100 130S62 114 58 88C54 64 68 44 100 44Z" ${g('stone')}/>
      ${both(`<path d="${horn}" fill="none" stroke-width="${e ? 25 : 20}"/><path d="${horn}" fill="none" stroke="#a9cc48" stroke-width="${e ? 19 : 14}"/><path d="${horn}" fill="none" stroke="#e9f79a" stroke-width="4" stroke-dasharray="3 9"/>`)}
      <path d="M56 74C48 52 66 30 82 38C90 24 110 24 118 38C134 30 152 52 144 74C134 80 126 72 120 66C114 78 104 76 100 68C96 76 86 78 80 66C74 72 66 80 56 74Z" ${g('moss')}/>${shine('M66 52Q72 44 80 46')}
      <ellipse cx="100" cy="116" rx="24" ry="14" ${g('cream')} stroke="none"/>${eyes(23, 90, 'iRed', e, L, .95)}<path d="M92 108Q100 104 108 108L100 115Z" fill="${L}"/>${mouth(118, e)}${e ? '' : blush(36, 109)}`;
    if (e === 2) return [L, `<path d="M88 100C86 60 80 40 66 22H134C120 40 114 60 112 100Z" ${g('bark')}/><path d="M30 34C10 30 8 2 30-4C34-26 64-34 78-22C92-40 124-36 130-22C150-32 172-18 168-2C190 4 188 32 168 34C158 48 132 48 122 38C110 48 88 48 78 38C66 48 40 48 30 34Z" ${g('leafy')}/><path d="M40 10q8 8 16 0M80-6q9 8 18 0M124 2q8 8 16 0" fill="none" stroke="#e4ff9c" stroke-width="4"/>${flower(24, 12, .8)}${flower(60, -14, .85)}${flower(110, -20, .8)}${flower(156, -10, .85)}${flower(176, 20, .8)}
        ${both(`<path d="M44 148L36 190H80L82 150Z" ${g('bark')}/><path d="M35 178L33 191H81L80 178Z" fill="#241a1c"/>`)}
        <path d="M24 158C-4 152-6 118 18 112C12 84 42 66 64 78C76 64 124 64 136 78C158 66 188 84 182 112C206 118 204 152 176 158C172 178 146 182 134 172C122 184 78 184 66 172C54 182 28 178 24 158Z" ${g('moss')}/>
        ${both(`<path d="M12 128L20 96L46 84L66 100L62 128L36 142Z" ${g('stone')}/><path d="M38 98L28 112L38 126L50 112ZM38 106v12" fill="none" stroke="#7dffb0" stroke-width="4"/><path d="M30 156q10 9 20 0M58 164q9 8 18 0" stroke="#d9f58f" stroke-width="4" fill="none"/>`)}
        ${lift(.86, 84, `<path d="M70 112C66 140 80 146 82 166C90 162 94 176 100 190C106 176 110 162 118 166C120 146 134 140 130 112Z" ${g('cream')}/><path d="M88 142q2 14 8 24M112 142q-2 14-8 24" fill="none" stroke="#c99f7e" stroke-width="2.500"/>${head}${both(`<path d="M8 44C-6 34-8 18-2 6C8 12 16 22 18 34Z" ${g('cream')}/><path d="M-1 78C-16 76-24 66-26 54C-12 54-2 58 4 66Z" ${g('cream')}/>${leaf(8, 90, .5, 200, 'leafy')}${leaf(30, 100, .5, 180, 'leafy')}`)}${flower(100, 30, 1)}`)}`];
    return [L, e
      ? `${both(`<path d="M52 144L46 188H78L82 150Z" ${g('bark')}/><path d="M45 178L43 189H79L78 178Z" fill="#241a1c"/>`)}
        <path d="M34 152C12 146 14 116 34 114C30 92 56 78 72 88C82 76 118 76 128 88C144 78 170 92 166 114C186 116 188 146 166 152C164 170 142 174 132 166C122 178 78 178 68 166C58 174 36 170 34 152Z" ${g('moss')}/>
        <path d="M42 136q10 10 20 0M138 136q10 10 20 0M56 154q9 8 18 0M126 154q9 8 18 0M90 160q10 8 20 0" stroke="#d9f58f" stroke-width="4" fill="none"/>${both(`${leaf(30, 122, .5, -60, 'leafy')}${leaf(40, 106, .55, -38, 'leafy')}${flower(36, 126, .8)}`)}
        <path d="M66 112C62 128 74 130 76 142C86 140 90 152 100 164C110 152 114 140 124 142C126 130 138 128 134 112Z" ${g('cream')}/>${shade('M70 112Q100 142 130 112L132 120Q100 152 68 120Z')}${lift(.86, 74, head)}${both(flower(28, 34, .85))}${flower(100, 30, .9)}`
      : `${both(`<path d="M66 156L62 188H86V158Z" ${g('bark')}/><path d="M61 180L60 189H87L86 180Z" fill="#241a1c"/>`)}
        <path d="M46 158C30 150 34 128 48 128C48 110 70 104 80 112H120C130 104 152 110 152 128C166 128 170 150 154 158C150 174 132 176 124 168C114 178 86 178 76 168C68 176 50 174 46 158Z" ${g('moss')}/><path d="M56 148q8 8 16 0M128 148q8 8 16 0M92 160q8 7 16 0" stroke="#d9f58f" stroke-width="4" fill="none"/>${shade('M70 124Q100 146 130 124L132 132Q100 154 68 132Z')}${head}`];
  },
};
// form: 0, 1 oder 2. Frühe Formen stehen kleiner im Bild, damit man das Wachsen bei der Entwicklung sieht.
function monsterSvg(id, form, cls = '') {
  const [line, body] = DRAW[id](form), k = [.8, .88, 1][form];
  return `<svg class="mon ${cls}" viewBox="-10 -26 220 220" aria-hidden="true"><g transform="translate(100 190) scale(${k}) translate(-100 -190)" stroke="${line}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
}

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
