// Top-down stamps for the building flags of RealmQuill (world/adapter/mapMarkerView.js), 1-2 per flag.
// Every stamp carries the flag key (buildingFlag), so the generation can find a building for a shop type.
// Style: same outline and roof drawing as gen-system-assets.mjs, plus a round sign with a pictogram.

const INK = '#2b2118';
const PAPER = '#f2e3b3';
const line = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`;
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;

const ROOF = {
  red: ['#9a3b2b', '#73291e'], brown: ['#8b4a2b', '#6a361f'], slate: ['#5f6b78', '#46505b'],
  thatch: ['#c9a55a', '#a3833e'], copper: ['#5d8a7a', '#456a5d'], blue: ['#3f5f8a', '#2e4668'],
  purple: ['#6b4f8a', '#4f3a68'], ochre: ['#b5651d', '#8e4f17'], stone: ['#9a958c', '#7a766e'],
};

// Pictograms in a 20 x 20 box.
const ICON = {
  mug: `<rect x="4" y="5" width="9" height="11" rx="1"/><path d="M13 7.5h2.2a1.8 1.8 0 0 1 1.8 1.8v1.9a1.8 1.8 0 0 1-1.8 1.8H13" fill="none" stroke-width="1.6"/><rect x="5.5" y="3.5" width="6" height="2.5" rx="1.2" fill="#fff"/>`,
  coin: `<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="4" fill="none" stroke="${PAPER}" stroke-width="1.2"/><rect x="9.2" y="7" width="1.6" height="6" fill="${PAPER}" stroke="none"/>`,
  bow: `<path d="M6 3Q17 10 6 17" fill="none" stroke-width="1.8"/><line x1="6" y1="3" x2="6" y2="17" stroke-width="0.8"/><line x1="3" y1="10" x2="16" y2="10" stroke-width="1.4"/><path d="M18 10l-3.5-2.2v4.4z"/>`,
  book: `<path d="M2 5Q6 3 10 5Q14 3 18 5V16Q14 14 10 16Q6 14 2 16Z" fill="${PAPER}" stroke-width="1.3"/><line x1="10" y1="5" x2="10" y2="16" stroke-width="1.1"/>`,
  sack: `<path d="M7 4h6l-1.2 2.4Q17 10 15 16.5H5Q3 10 8.2 6.4Z"/><line x1="7.4" y1="6.6" x2="12.6" y2="6.6" stroke="${PAPER}" stroke-width="1"/>`,
  heart: `<path d="M10 17L3.2 10.2A4 4 0 0 1 10 5.2A4 4 0 0 1 16.8 10.2Z"/>`,
  swords: `<line x1="4" y1="4" x2="16" y2="16" stroke-width="1.8"/><line x1="16" y1="4" x2="4" y2="16" stroke-width="1.8"/><line x1="12" y1="15" x2="15" y2="12" stroke-width="2"/><line x1="5" y1="12" x2="8" y2="15" stroke-width="2"/>`,
  cross: `<rect x="8.5" y="2.5" width="3" height="15"/><rect x="4.5" y="6.5" width="11" height="3"/>`,
  leaf: `<path d="M4 16Q4 4 16 4Q16 16 4 16Z"/><line x1="4" y1="16" x2="12.5" y2="7.5" stroke="${PAPER}" stroke-width="1.1"/>`,
  healer: `<path d="M8 3h4v5h5v4h-5v5H8v-5H3V8h5z"/>`,
  crate: `<rect x="4" y="4" width="12" height="12" fill="none" stroke-width="1.8"/><line x1="4" y1="4" x2="16" y2="16" stroke-width="1.3"/><line x1="16" y1="4" x2="4" y2="16" stroke-width="1.3"/>`,
  star: `<polygon points="10,2 12.4,7.6 18.4,7.8 13.7,11.6 15.3,17.4 10,14.1 4.7,17.4 6.3,11.6 1.6,7.8 7.6,7.6"/>`,
  note: `<circle cx="7" cy="15" r="2.6"/><rect x="8.6" y="3.5" width="1.5" height="11.5"/><path d="M10 3.5q5.5 1 5.5 5.5q-2-3-5.5-2.2z"/>`,
  shield: `<path d="M10 2.5L16.5 5V10Q16.5 15.2 10 17.5Q3.5 15.2 3.5 10V5Z"/><line x1="10" y1="5" x2="10" y2="15" stroke="${PAPER}" stroke-width="1.2"/>`,
  anvil: `<path d="M2.5 6H15Q17.5 6 17.5 8.5H13L12 11H14V14.5H6V11H8L7 9Q2.5 9 2.5 6Z"/>`,
  scissors: `<circle cx="5.5" cy="14.5" r="2.4" fill="none" stroke-width="1.5"/><circle cx="14.5" cy="14.5" r="2.4" fill="none" stroke-width="1.5"/><line x1="7" y1="12.6" x2="14" y2="3" stroke-width="1.6"/><line x1="13" y1="12.6" x2="6" y2="3" stroke-width="1.6"/>`,
  dice: `<rect x="3" y="3" width="14" height="14" rx="2.5"/><circle cx="6.8" cy="6.8" r="1.4" fill="${PAPER}" stroke="none"/><circle cx="10" cy="10" r="1.4" fill="${PAPER}" stroke="none"/><circle cx="13.2" cy="13.2" r="1.4" fill="${PAPER}" stroke="none"/>`,
  horseshoe: `<path d="M5 3.5V10A5 5 0 0 0 15 10V3.5" fill="none" stroke-width="3.2"/>`,
  mask: `<path d="M3.5 4.5Q10 2.5 16.5 4.5Q17 14 10 17Q3 14 3.5 4.5Z"/><ellipse cx="7.3" cy="8.5" rx="1.6" ry="1.1" fill="${PAPER}" stroke="none"/><ellipse cx="12.7" cy="8.5" rx="1.6" ry="1.1" fill="${PAPER}" stroke="none"/><path d="M6.5 12Q10 15 13.5 12" fill="none" stroke="${PAPER}" stroke-width="1.2"/>`,
  cutlery: `<line x1="6.5" y1="3" x2="6.5" y2="17" stroke-width="1.6"/><path d="M4.5 3V7.5Q6.5 9.5 8.5 7.5V3" fill="none" stroke-width="1.1"/><path d="M13.5 17V3Q16.5 5 16 10H13.5" stroke-width="1.2"/>`,
  banner: `<rect x="5" y="2" width="1.5" height="16"/><path d="M6.5 3H16.5L13.5 7L16.5 11H6.5Z"/>`,
  anchor: `<circle cx="10" cy="4.4" r="1.9" fill="none" stroke-width="1.3"/><line x1="10" y1="6.2" x2="10" y2="17" stroke-width="1.7"/><path d="M3.8 11.5Q10 20.5 16.2 11.5" fill="none" stroke-width="1.7"/><line x1="6.5" y1="8.6" x2="13.5" y2="8.6" stroke-width="1.5"/>`,
  waves: [6, 10, 14].map((y) => `<path d="M3 ${y}q2.33-2 4.67 0t4.67 0t4.66 0" fill="none" stroke-width="1.6"/>`).join(''),
  grave: `<path d="M6 17V8A4 4 0 0 1 14 8V17Z"/><rect x="9.2" y="7" width="1.6" height="6" fill="${PAPER}" stroke="none"/><rect x="7.5" y="8.6" width="5" height="1.5" fill="${PAPER}" stroke="none"/>`,
  tower: `<path d="M4 17V7H6V4H8V7H12V4H14V7H16V17Z"/><rect x="8.5" y="11.5" width="3" height="5.5" fill="${PAPER}" stroke="none"/>`,
  column: `<rect x="3" y="3" width="14" height="2.5"/><rect x="3" y="14.5" width="14" height="2.5"/><rect x="5" y="5.5" width="2.2" height="9"/><rect x="8.9" y="5.5" width="2.2" height="9"/><rect x="12.8" y="5.5" width="2.2" height="9"/>`,
  quest: `<rect x="8.4" y="3" width="3.2" height="9.5" rx="1"/><circle cx="10" cy="15.5" r="1.9"/>`,
  eye: `<path d="M2 10Q10 2.5 18 10Q10 17.5 2 10Z" fill="none" stroke-width="1.6"/><circle cx="10" cy="10" r="3"/>`,
  chest: `<rect x="3" y="6" width="14" height="10" rx="1.5"/><rect x="3" y="9.5" width="14" height="1.6" fill="${PAPER}" stroke="none"/><rect x="9" y="9" width="2" height="3" fill="${PAPER}" stroke="none"/>`,
  danger: `<path d="M10 2.5L18 17H2Z"/><rect x="9.1" y="7" width="1.8" height="5.5" fill="${PAPER}" stroke="none"/><circle cx="10" cy="14.6" r="1.1" fill="${PAPER}" stroke="none"/>`,
  shop: `<path d="M3 8L4.5 4H15.5L17 8Z"/><rect x="4.5" y="8" width="11" height="8.5" fill="none" stroke-width="1.5"/><rect x="8.5" y="11" width="3" height="5.5"/>`,
};

/** Round sign with a pictogram; radius r in stamp units. */
const sign = (cx, cy, r, icon) => `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>
  <g transform="translate(${cx - r * 0.72} ${cy - r * 0.72}) scale(${(r * 1.44) / 20})" fill="${INK}" stroke="${INK}">${icon}</g>`;

const tiles = (x1, y1, x2, y2) => Array.from({ length: Math.max(0, Math.floor((x2 - x1 - 4) / 8)) },
  (_, i) => `<line x1="${x1 + 6 + i * 8}" y1="${y1 + 2}" x2="${x1 + 6 + i * 8}" y2="${y2 - 2}" stroke="#000" stroke-opacity="0.12"/>`).join('');

/** Gable roof over the rectangle x, y, w, h (ridge along the long side). */
function gable(x, y, w, h, [a, b]) {
  const horizontal = w >= h;
  const ridge = horizontal
    ? `<rect x="${x}" y="${y}" width="${w}" height="${h / 2}" fill="${b}" opacity="0.55"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" ${line}/>`
    : `<rect x="${x}" y="${y}" width="${w / 2}" height="${h}" fill="${b}" opacity="0.55"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" ${line}/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${a}" ${line}/>${ridge}${horizontal ? tiles(x, y, x + w, y + h) : ''}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="none" ${line}/>`;
}

/** Hip roof: four faces, ridge in the middle (w >= h). */
function hip(x, y, w, h, [a, b]) {
  const half = h / 2;
  const r1 = x + half;
  const r2 = x + w - half;
  const my = y + half;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}" ${line}/>
    <polygon points="${x},${y} ${x + w},${y} ${r2},${my} ${r1},${my}" fill="${b}" opacity="0.7"/>
    <polygon points="${x + w},${y} ${x + w},${y + h} ${r2},${my}" fill="#000" opacity="0.12"/>
    <polyline points="${x},${y} ${r1},${my} ${x},${y + h}" fill="none" ${line}/><polyline points="${x + w},${y} ${r2},${my} ${x + w},${y + h}" fill="none" ${line}/>
    <line x1="${r1}" y1="${my}" x2="${r2}" y2="${my}" ${line}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${line}/>`;
}

/** Building around an inner court (ring of four gable wings). */
function courtyard(w, h, depth, colors, ground = '#b8a983') {
  return `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="${colors[0]}" ${line}/>
    ${gable(2, 2, w - 4, depth, colors)}${gable(2, h - 2 - depth, w - 4, depth, colors)}
    ${gable(2, 2 + depth, depth, h - 4 - 2 * depth, colors)}${gable(w - 2 - depth, 2 + depth, depth, h - 4 - 2 * depth, colors)}
    <rect x="${2 + depth}" y="${2 + depth}" width="${w - 4 - 2 * depth}" height="${h - 4 - 2 * depth}" fill="${ground}" ${line}/>`;
}

/** L-shaped house: long wing plus a wing at the right end. */
const lHouse = (w, h, colors) => `${gable(2, 2, w - 4, h * 0.45, colors)}${gable(w - 2 - h * 0.42, 2 + h * 0.45 - 2, h * 0.42, h * 0.55, colors)}`;

const fence = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#5b3a1e" stroke-width="1.6" stroke-dasharray="4 2"/>`;
const crate = (x, y, s = 7) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#b48a52" stroke="${INK}" stroke-width="1.2"/><line x1="${x}" y1="${y}" x2="${x + s}" y2="${y + s}" stroke="${INK}" stroke-width="0.8"/>`;
const tree = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f5f25"/><circle cx="${x - r * 0.2}" cy="${y - r * 0.2}" r="${r * 0.75}" fill="#4f8a3b"/>`;
const graves = (x0, y0, cols, rows, dx, dy) => Array.from({ length: cols * rows }, (_, i) => {
  const x = x0 + (i % cols) * dx;
  const y = y0 + Math.floor(i / cols) * dy;
  return `<rect x="${x}" y="${y}" width="5" height="8" rx="2.5" fill="#a8a49d" stroke="${INK}" stroke-width="1"/>`;
}).join('');
const water = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3d7fb5" ${line}/><path d="M${x + 4} ${y + h / 2}q4-3 8 0t8 0t8 0" fill="none" stroke="#cfe8f5" stroke-width="1.2"/>`;

const SETTLEMENT = ['CITY', 'VILLAGE'];
const CITY_ONLY = ['CITY'];
const WITH_RUIN = ['CITY', 'VILLAGE', 'RUIN'];

/** A shop building in two shapes: gable roof with sign at the gable, hip roof with sign in the middle. */
function shopPair(flag, label, icon, colorsA, colorsB, sizes = [8, 22], cells = [6, 4], mapTypes = SETTLEMENT) {
  return [
    { key: `flag-${flag}-1`, flag, name: `${label}`, mapTypes, size: sizes, cells,
      body: svg(80, 54, gable(2, 2, 76, 50, colorsA) + sign(64, 16, 11, icon)) },
    { key: `flag-${flag}-2`, flag, name: `${label} (Walmdach)`, mapTypes, size: sizes, cells,
      body: svg(80, 54, hip(2, 2, 76, 50, colorsB) + sign(40, 27, 12, icon)) },
  ];
}

export const flagStamps = [
  ...shopPair('taverne', 'Taverne', ICON.mug, ROOF.red, ROOF.thatch, [10, 25], [7, 5]),
  ...shopPair('bank', 'Bank', ICON.coin, ROOF.slate, ROOF.copper, [10, 30], [7, 5], CITY_ONLY),
  ...shopPair('bogner', 'Bogner', ICON.bow, ROOF.brown, ROOF.thatch),
  ...shopPair('buecherei', 'Bücherei', ICON.book, ROOF.blue, ROOF.slate),
  ...shopPair('einkauf_diverses', 'Einkauf (Diverses)', ICON.sack, ROOF.ochre, ROOF.brown),
  ...shopPair('freudenhaus', 'Freudenhaus', ICON.heart, ROOF.purple, ROOF.red, [10, 25], [7, 5]),
  ...shopPair('kraeuter', 'Kräuter', ICON.leaf, ROOF.thatch, ROOF.copper),
  ...shopPair('magische_gegenstaende', 'Magische Gegenstände', ICON.star, ROOF.purple, ROOF.blue),
  ...shopPair('musikgeschaeft', 'Musikgeschäft', ICON.note, ROOF.ochre, ROOF.purple),
  ...shopPair('rathaus', 'Rathaus', ICON.column, ROOF.red, ROOF.copper, [15, 40], [10, 7]),
  ...shopPair('ruestungen', 'Rüstungen', ICON.shield, ROOF.slate, ROOF.brown),
  ...shopPair('schmiede', 'Schmiede', ICON.anvil, ROOF.stone, ROOF.brown, [6, 16], [4, 4]),
  ...shopPair('schneider', 'Schneider', ICON.scissors, ROOF.blue, ROOF.red),
  ...shopPair('spielhaus', 'Spielhaus', ICON.dice, ROOF.red, ROOF.purple),
  ...shopPair('restaurant', 'Restaurant', ICON.cutlery, ROOF.ochre, ROOF.red),
  ...shopPair('clanhaus', 'Clanhaus', ICON.banner, ROOF.slate, ROOF.red, [12, 35], [8, 6]),
  { key: 'flag-lagerhaus-1', flag: 'lagerhaus', name: 'Lagerhaus', mapTypes: SETTLEMENT, size: [12, 40], cells: [8, 4],
    body: svg(100, 50, gable(2, 2, 96, 36, ROOF.brown) + crate(6, 40) + crate(15, 41) + crate(80, 40) + sign(84, 19, 10, ICON.crate)) },
  { key: 'flag-lagerhaus-2', flag: 'lagerhaus', name: 'Lagerhaus mit Hof', mapTypes: SETTLEMENT, size: [16, 45], cells: [8, 6],
    body: svg(100, 70, gable(2, 2, 96, 30, ROOF.slate) + `<rect x="2" y="32" width="96" height="36" fill="#b8a983" ${line}/>` + crate(10, 42) + crate(20, 46) + crate(12, 54) + crate(70, 50) + crate(80, 44) + sign(50, 17, 10, ICON.crate)) },
  { key: 'flag-stallung-1', flag: 'stallung', name: 'Stallung', mapTypes: SETTLEMENT, size: [10, 30], cells: [7, 5],
    body: svg(100, 64, gable(2, 2, 96, 30, ROOF.thatch) + `<rect x="2" y="32" width="96" height="30" fill="#9c8a5a"/>` + fence(2, 32, 96, 30) + sign(84, 17, 10, ICON.horseshoe)) },
  { key: 'flag-stallung-2', flag: 'stallung', name: 'Stallung (Winkel)', mapTypes: SETTLEMENT, size: [10, 30], cells: [6, 6],
    body: svg(80, 80, lHouse(80, 80, ROOF.ochre) + sign(20, 18, 10, ICON.horseshoe)) },
  { key: 'flag-kaserne-1', flag: 'kaserne', name: 'Kaserne', mapTypes: WITH_RUIN, size: [20, 60], cells: [10, 8],
    body: svg(100, 80, courtyard(100, 80, 18, ROOF.slate) + sign(50, 40, 11, ICON.swords)) },
  { key: 'flag-kaserne-2', flag: 'kaserne', name: 'Wachhaus', mapTypes: WITH_RUIN, size: [8, 20], cells: [5, 4],
    body: svg(70, 54, hip(2, 2, 66, 50, ROOF.stone) + sign(35, 27, 11, ICON.swords)) },
  { key: 'flag-krankenhaus-1', flag: 'krankenhaus', name: 'Krankenhaus', mapTypes: SETTLEMENT, size: [20, 50], cells: [10, 8],
    body: svg(100, 80, courtyard(100, 80, 18, ROOF.copper, '#7f9c5a') + tree(40, 40, 6) + sign(60, 40, 10, ICON.healer)) },
  { key: 'flag-krankenhaus-2', flag: 'krankenhaus', name: 'Heilerhaus', mapTypes: SETTLEMENT, size: [8, 20], cells: [6, 4],
    body: svg(80, 54, gable(2, 2, 76, 50, ROOF.copper) + sign(64, 16, 11, ICON.healer)) },
  { key: 'flag-badehaus-1', flag: 'badehaus', name: 'Badehaus', mapTypes: SETTLEMENT, size: [14, 40], cells: [8, 6],
    body: svg(100, 80, courtyard(100, 80, 18, ROOF.red, '#d9d2c3') + water(30, 30, 40, 20) + sign(86, 66, 9, ICON.waves)) },
  { key: 'flag-badehaus-2', flag: 'badehaus', name: 'Badehaus (klein)', mapTypes: SETTLEMENT, size: [8, 20], cells: [6, 4],
    body: svg(80, 54, hip(2, 2, 76, 50, ROOF.blue) + sign(40, 27, 12, ICON.waves)) },
  { key: 'flag-kirche-1', flag: 'kirche', name: 'Kirche', mapTypes: WITH_RUIN, size: [15, 50], cells: [6, 10],
    body: svg(80, 110, gable(22, 24, 36, 70, ROOF.slate) + gable(4, 38, 72, 26, ROOF.slate) + `<path d="M22 24A18 18 0 0 1 58 24Z" fill="${ROOF.slate[0]}" ${line}/>` + `<rect x="28" y="86" width="24" height="22" fill="#8d8a84" ${line}/>` + sign(40, 97, 9, ICON.cross)) },
  { key: 'flag-kirche-2', flag: 'kirche', name: 'Kapelle', mapTypes: WITH_RUIN, size: [8, 20], cells: [4, 6],
    body: svg(50, 80, gable(6, 14, 38, 64, ROOF.red) + `<path d="M6 14A19 12 0 0 1 44 14Z" fill="${ROOF.red[0]}" ${line}/>` + sign(25, 60, 9, ICON.cross)) },
  { key: 'flag-friedhof-1', flag: 'friedhof', name: 'Friedhof', mapTypes: WITH_RUIN, size: [15, 60], cells: [8, 6],
    body: svg(100, 80, `<rect x="2" y="2" width="96" height="76" fill="#6f8f4a"/>` + fence(2, 2, 96, 76) + `<rect x="46" y="2" width="8" height="76" fill="#b8a983"/>` + graves(10, 10, 5, 3, 7, 22) + graves(60, 10, 5, 3, 7, 22) + tree(90, 70, 7)) },
  { key: 'flag-friedhof-2', flag: 'friedhof', name: 'Friedhof mit Kapelle', mapTypes: WITH_RUIN, size: [20, 70], cells: [8, 8],
    body: svg(100, 100, `<rect x="2" y="2" width="96" height="96" fill="#6f8f4a"/>` + fence(2, 2, 96, 96) + gable(36, 8, 28, 36, ROOF.slate) + sign(50, 34, 7, ICON.cross) + graves(10, 54, 6, 2, 14, 20) + tree(14, 16, 8)) },
  { key: 'flag-theater-1', flag: 'theater', name: 'Theater (offen)', mapTypes: CITY_ONLY, size: [20, 60], cells: [8, 6],
    body: svg(100, 70, `<path d="M4 66A46 46 0 0 1 96 66Z" fill="#c4beb2" ${line}/><path d="M18 66A32 32 0 0 1 82 66Z" fill="none" ${line}/><path d="M30 66A20 20 0 0 1 70 66Z" fill="#b8a983" ${line}/><rect x="22" y="58" width="56" height="10" fill="#7a5230" ${line}/>` + sign(50, 22, 9, ICON.mask)) },
  { key: 'flag-theater-2', flag: 'theater', name: 'Theaterhaus', mapTypes: CITY_ONLY, size: [14, 40], cells: [8, 6],
    body: svg(80, 54, hip(2, 2, 76, 50, ROOF.purple) + sign(40, 27, 12, ICON.mask)) },
  { key: 'flag-arena-1', flag: 'arena', name: 'Arena', mapTypes: WITH_RUIN, size: [40, 200], cells: [12, 9],
    body: svg(120, 90, `<ellipse cx="60" cy="45" rx="57" ry="42" fill="#b9b3a8" ${line}/><ellipse cx="60" cy="45" rx="47" ry="33" fill="#cfc8bb" ${line}/><ellipse cx="60" cy="45" rx="38" ry="25" fill="none" stroke="${INK}" stroke-opacity="0.4"/><ellipse cx="60" cy="45" rx="30" ry="18" fill="#e3cf9a" ${line}/>${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return `<line x1="${60 + 47 * Math.cos(a)}" y1="${45 + 33 * Math.sin(a)}" x2="${60 + 57 * Math.cos(a)}" y2="${45 + 42 * Math.sin(a)}" stroke="${INK}" stroke-opacity="0.5"/>`; }).join('')}`) },
  { key: 'flag-arena-2', flag: 'arena', name: 'Kampfplatz', mapTypes: ['CITY', 'VILLAGE', 'BATTLEMAP'], size: [10, 40], cells: [6, 6],
    body: svg(80, 80, `<rect x="4" y="4" width="72" height="72" fill="#e3cf9a"/>` + fence(4, 4, 72, 72) + `<rect x="2" y="2" width="14" height="14" fill="#8b5a2b" ${line}/><rect x="64" y="64" width="14" height="14" fill="#8b5a2b" ${line}/>` + sign(40, 40, 9, ICON.swords)) },
  { key: 'flag-hafen-1', flag: 'hafen', name: 'Hafensteg', mapTypes: ['CITY', 'VILLAGE', 'BATTLEMAP'], size: [10, 60], cells: [3, 10],
    body: svg(40, 120, `<rect x="12" y="2" width="16" height="116" fill="#8b6a43" ${line}/>${Array.from({ length: 14 }, (_, i) => `<line x1="12" y1="${10 + i * 8}" x2="28" y2="${10 + i * 8}" stroke="${INK}" stroke-opacity="0.5"/>`).join('')}${[20, 60, 100].map((y) => `<circle cx="9" cy="${y}" r="3" fill="#5b3f22"/><circle cx="31" cy="${y}" r="3" fill="#5b3f22"/>`).join('')}` + sign(20, 14, 8, ICON.anchor)) },
  { key: 'flag-hafen-2', flag: 'hafen', name: 'Hafenkontor mit Mole', mapTypes: ['CITY', 'VILLAGE'], size: [20, 80], cells: [10, 8],
    body: svg(100, 80, gable(2, 2, 60, 34, ROOF.blue) + `<rect x="62" y="10" width="36" height="14" fill="#8b6a43" ${line}/><rect x="84" y="24" width="14" height="54" fill="#8b6a43" ${line}/>` + crate(6, 42) + crate(16, 44) + sign(46, 19, 9, ICON.anchor)) },
  { key: 'flag-burg-1', flag: 'burg', name: 'Burg', mapTypes: ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'], size: [30, 150], cells: [10, 10],
    body: svg(100, 100, `<rect x="10" y="10" width="80" height="80" fill="#b8a983" stroke="${INK}" stroke-width="8" stroke-opacity="0.85"/><rect x="10" y="10" width="80" height="80" fill="none" stroke="#8d8a84" stroke-width="6"/>${[[10, 10], [90, 10], [10, 90], [90, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#8d8a84" ${line}/>`).join('')}<rect x="40" y="84" width="20" height="12" fill="#6b4a2e" ${line}/>` + hip(32, 28, 36, 30, ROOF.slate) + sign(50, 43, 8, ICON.tower)) },
  { key: 'flag-burg-2', flag: 'burg', name: 'Bergfried', mapTypes: ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'], size: [8, 25], cells: [4, 4],
    body: svg(60, 60, `<circle cx="30" cy="30" r="27" fill="#8d8a84" ${line}/><circle cx="30" cy="30" r="20" fill="#6f6b65" ${line}/>${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return `<rect x="${30 + 23.5 * Math.cos(a) - 3}" y="${30 + 23.5 * Math.sin(a) - 3}" width="6" height="6" fill="#a7a39c"/>`; }).join('')}` + sign(30, 30, 9, ICON.banner)) },
  { key: 'flag-ruine-1', flag: 'ruine', name: 'Hausruine', mapTypes: ['RUIN', 'VILLAGE', 'BATTLEMAP', 'CAVE'], size: [6, 20], cells: [5, 4],
    body: svg(80, 60, `<rect x="4" y="4" width="72" height="52" fill="#9c8f75" opacity="0.6"/><path d="M4 30V4H40M52 4H76V22M76 36V56H30M18 56H4V42" fill="none" stroke="#8d8a84" stroke-width="7" stroke-linecap="square"/><path d="M4 30V4H40M52 4H76V22M76 36V56H30M18 56H4V42" fill="none" ${line}/>${[[46, 10, 4], [78, 30, 3], [24, 52, 4], [34, 30, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8a49d" stroke="${INK}"/>`).join('')}`) },
  { key: 'flag-ruine-2', flag: 'ruine', name: 'Turmruine', mapTypes: ['RUIN', 'VILLAGE', 'BATTLEMAP', 'CAVE'], size: [5, 15], cells: [3, 3],
    body: svg(60, 60, `<path d="M30 3A27 27 0 0 1 57 30A27 27 0 0 1 40 55" fill="none" stroke="#8d8a84" stroke-width="8"/><path d="M22 56A27 27 0 0 1 4 34" fill="none" stroke="#8d8a84" stroke-width="8"/><circle cx="30" cy="30" r="19" fill="#9c8f75" opacity="0.6"/>${[[31, 56, 4], [8, 22, 4], [16, 10, 3], [34, 30, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8a49d" stroke="${INK}"/>`).join('')}`) },
  { key: 'flag-einkauf_diverses-markt', flag: 'einkauf_diverses', name: 'Marktplatz mit Ständen', mapTypes: SETTLEMENT, size: [15, 60], cells: [8, 6],
    body: svg(100, 80, `<rect x="2" y="2" width="96" height="76" fill="#b8a983" ${line}/>${[[10, 10], [40, 10], [70, 10], [10, 50], [40, 50], [70, 50]].map(([x, y]) => `<rect x="${x}" y="${y}" width="20" height="16" fill="#e8d6a8" ${line}/>${[0, 1].map((i) => `<rect x="${x + i * 10}" y="${y}" width="5" height="16" fill="#c0392b"/>`).join('')}`).join('')}` + sign(50, 40, 8, ICON.shop)) },
].map((stamp) => ({ section: 'BUILDING', ...stamp }));
