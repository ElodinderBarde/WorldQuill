// Generates the shipped system SVG assets of the Map Maker (top-down view) and manifest.json.
// Run from anywhere: node tools/map-assets/gen-system-assets.mjs [output folder]
// Without an output folder it writes into backend/src/main/resources/map-assets of RealmQuill.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { flagStamps } from './flagStamps.mjs';
import { handDrawnStamps } from './handDrawnStamps.mjs';
import { townHouseStamps } from './townHouseStamps.mjs';
import { shopTypeStamps } from './shopTypeStamps.mjs';
import { landscapeStamps } from './landscapeStamps.mjs';
import { interiorStamps } from './interiorStamps.mjs';

// The first generation of stamps (flat shapes). The new default look "Standard" comes from handDrawnStamps.mjs.
const SIMPLE_STYLE = 'Simpel';
const DEFAULT_STYLE = 'Standard';

const DEFAULT_OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'backend', 'src', 'main', 'resources', 'map-assets');
const out = process.argv[2] ?? DEFAULT_OUT;
mkdirSync(out, { recursive: true });

// One subfolder per section (building, interior, ...): the manifest names the path, the key stays the same.
const assetFile = (key, section) => `${section.toLowerCase()}/${key}.svg`;
const writeAsset = (key, section, body) => {
  mkdirSync(join(out, section.toLowerCase()), { recursive: true });
  writeFileSync(join(out, assetFile(key, section)), body);
};

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;
const line = 'stroke="#2b2118" stroke-width="2" stroke-linejoin="round"';

// Gable roof from above: two halves with a ridge.
const roof = (w, h, a, b) => `
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="2" fill="${a}" ${line}/>
  <rect x="2" y="2" width="${w - 4}" height="${(h - 4) / 2}" fill="${b}" opacity="0.55"/>
  <line x1="2" y1="${h / 2}" x2="${w - 2}" y2="${h / 2}" ${line}/>
  ${Array.from({ length: Math.floor((w - 8) / 8) }, (_, i) => `<line x1="${8 + i * 8}" y1="4" x2="${8 + i * 8}" y2="${h - 4}" stroke="#000" stroke-opacity="0.12"/>`).join('')}`;

const tree = (fill, dark) => `
  <circle cx="50" cy="50" r="44" fill="${dark}"/>
  <circle cx="44" cy="44" r="34" fill="${fill}"/>
  <circle cx="62" cy="38" r="20" fill="${fill}"/><circle cx="36" cy="64" r="22" fill="${fill}"/>
  <circle cx="40" cy="36" r="10" fill="#fff" opacity="0.15"/>`;

const assets = [
  // key, file body, data
  ['house-small', svg(60, 40, roof(60, 40, '#a0522d', '#7b3f22')), 'Kleines Wohnhaus', 'BUILDING', ['CITY', 'VILLAGE', 'RUIN'], 5, 9, 4, 3],
  ['house-large', svg(80, 50, roof(80, 50, '#8b4a2b', '#6a361f')), 'Grosses Wohnhaus', 'BUILDING', ['CITY', 'VILLAGE', 'RUIN'], 8, 14, 6, 4],
  ['house-slate', svg(60, 40, roof(60, 40, '#5f6b78', '#46505b')), 'Haus mit Schieferdach', 'BUILDING', ['CITY', 'VILLAGE', 'RUIN'], 5, 10, 4, 3],
  ['tavern', svg(90, 60, roof(90, 60, '#9a3b2b', '#73291e') + '<circle cx="75" cy="15" r="6" fill="#d4a017" stroke="#2b2118" stroke-width="2"/>'), 'Taverne', 'BUILDING', ['CITY', 'VILLAGE'], 10, 25, 7, 5],
  ['smithy', svg(60, 50, roof(60, 50, '#6b4f3a', '#513b2b') + '<rect x="40" y="6" width="12" height="12" fill="#3a3a3a" stroke="#2b2118" stroke-width="2"/><circle cx="46" cy="12" r="3" fill="#ff7a1a"/>'), 'Schmiede', 'BUILDING', ['CITY', 'VILLAGE'], 6, 14, 4, 4],
  ['barn', svg(90, 50, roof(90, 50, '#b5651d', '#8e4f17')), 'Scheune', 'BUILDING', ['VILLAGE'], 10, 22, 6, 4],
  ['townhall', svg(100, 70, roof(100, 70, '#7a2e2e', '#5c2222') + '<rect x="40" y="25" width="20" height="20" fill="#c9b27c" stroke="#2b2118" stroke-width="2"/><circle cx="50" cy="35" r="6" fill="#f2e3b3" stroke="#2b2118"/>'), 'Rathaus', 'BUILDING', ['CITY', 'VILLAGE'], 15, 40, 10, 7],
  ['temple', svg(80, 100, `<rect x="4" y="4" width="72" height="92" rx="3" fill="#d9d2c3" ${line}/><circle cx="40" cy="40" r="22" fill="#b8a98a" ${line}/><circle cx="40" cy="40" r="8" fill="#f0d878" ${line}/>${[16, 64].map((x) => [70, 84].map((y) => `<circle cx="${x}" cy="${y}" r="5" fill="#efe9dc" ${line}/>`).join('')).join('')}`), 'Tempel', 'BUILDING', ['CITY', 'VILLAGE', 'RUIN'], 12, 40, 8, 10],
  ['tower', svg(60, 60, `<circle cx="30" cy="30" r="27" fill="#8d8a84" ${line}/><circle cx="30" cy="30" r="19" fill="#6f6b65" ${line}/>${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<rect x="${30 + 23 * Math.cos(a) - 3}" y="${30 + 23 * Math.sin(a) - 3}" width="6" height="6" fill="#a7a39c"/>`; }).join('')}`), 'Turm', 'BUILDING', ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'], 5, 15, 4, 4],
  ['market-stall', svg(40, 30, `<rect x="2" y="2" width="36" height="26" fill="#e8d6a8" ${line}/>${[0, 1, 2, 3].map((i) => `<rect x="${2 + i * 9}" y="2" width="4.5" height="26" fill="#c0392b"/>`).join('')}`), 'Marktstand', 'BUILDING', ['CITY', 'VILLAGE', 'BATTLEMAP'], 2, 5, 2, 2],
  ['tent', svg(50, 50, `<polygon points="25,2 48,25 25,48 2,25" fill="#c8b48a" ${line}/><line x1="25" y1="2" x2="25" y2="48" ${line}/><line x1="2" y1="25" x2="48" y2="25" stroke="#2b2118" stroke-opacity="0.4"/>`), 'Zelt', 'BUILDING', ['VILLAGE', 'BATTLEMAP', 'RUIN'], 2, 6, 2, 2],
  ['well', svg(40, 40, `<circle cx="20" cy="20" r="17" fill="#9b958c" ${line}/><circle cx="20" cy="20" r="10" fill="#1f4f78" ${line}/><line x1="4" y1="20" x2="36" y2="20" stroke="#5b3a1e" stroke-width="3"/>`), 'Brunnen', 'STRUCTURE', ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'], 1.5, 4, 1, 1],
  ['fountain', svg(60, 60, `<circle cx="30" cy="30" r="27" fill="#b9b3a8" ${line}/><circle cx="30" cy="30" r="21" fill="#3d7fb5" ${line}/><circle cx="30" cy="30" r="7" fill="#d8d2c6" ${line}/><circle cx="30" cy="30" r="14" fill="none" stroke="#cfe8f5" stroke-dasharray="3 4"/>`), 'Springbrunnen', 'STRUCTURE', ['CITY', 'RUIN'], 3, 10, 2, 2],
  ['statue', svg(40, 40, `<rect x="4" y="4" width="32" height="32" fill="#c4beb2" ${line}/><circle cx="20" cy="20" r="9" fill="#8f8a80" ${line}/>`), 'Statue', 'STRUCTURE', ['CITY', 'RUIN', 'BATTLEMAP'], 1.5, 6, 1, 1],
  ['bridge', svg(100, 30, `<rect x="2" y="5" width="96" height="20" fill="#8b6a43" ${line}/>${Array.from({ length: 12 }, (_, i) => `<line x1="${8 + i * 8}" y1="5" x2="${8 + i * 8}" y2="25" stroke="#2b2118" stroke-opacity="0.5"/>`).join('')}<rect x="2" y="2" width="96" height="4" fill="#5b3f22"/><rect x="2" y="24" width="96" height="4" fill="#5b3f22"/>`), 'Holzbrücke', 'STRUCTURE', [], 4, 30, 6, 2],
  ['gate', svg(80, 40, `<rect x="2" y="2" width="22" height="36" fill="#8d8a84" ${line}/><rect x="56" y="2" width="22" height="36" fill="#8d8a84" ${line}/><rect x="24" y="12" width="32" height="16" fill="#6b4a2e" ${line}/>`), 'Stadttor', 'STRUCTURE', ['CITY', 'RUIN'], 6, 20, 5, 3],
  ['door', svg(30, 10, `<rect x="1" y="2" width="28" height="6" fill="#7a5230" ${line}/><path d="M1 8 A28 28 0 0 1 29 8" fill="none" stroke="#2b2118" stroke-dasharray="2 2"/>`), 'Tür', 'STRUCTURE', ['INTERIOR', 'BATTLEMAP', 'CAVE'], 0.8, 2.5, 1, 1],
  ['tree-deciduous', svg(100, 100, tree('#4f8a3b', '#2f5f25')), 'Laubbaum', 'DECO', [], 3, 15, 2, 2],
  ['tree-conifer', svg(100, 100, `<polygon points="50,2 61,34 96,38 68,58 78,96 50,74 22,96 32,58 4,38 39,34" fill="#2f5d3a" stroke="#1d3b24" stroke-width="3"/><circle cx="50" cy="50" r="18" fill="#3c7449"/><circle cx="50" cy="50" r="4" fill="#5b3a1e"/>`), 'Nadelbaum', 'DECO', [], 3, 12, 2, 2],
  ['bush', svg(60, 50, `<ellipse cx="30" cy="25" rx="27" ry="22" fill="#3f7a35"/><circle cx="20" cy="20" r="12" fill="#5c9c4c"/><circle cx="38" cy="28" r="12" fill="#5c9c4c"/>`), 'Busch', 'DECO', [], 0.8, 4, 1, 1],
  ['rock', svg(50, 40, `<polygon points="6,28 10,10 26,4 44,12 46,30 30,38 12,36" fill="#8a8680" ${line}/><polygon points="10,10 26,4 30,18 14,22" fill="#a8a49d"/>`), 'Felsen', 'DECO', [], 0.5, 6, 1, 1],
  ['flowers', svg(40, 40, [[10, 12, '#e84a5f'], [26, 10, '#f6d743'], [18, 24, '#a05cd6'], [30, 28, '#e84a5f'], [8, 30, '#f6d743']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/><circle cx="${x}" cy="${y}" r="1.8" fill="#fff6c8"/>`).join('')), 'Blumen', 'DECO', ['CITY', 'VILLAGE', 'BATTLEMAP', 'RUIN'], 0.5, 3, 1, 1],
  ['barrel', svg(30, 30, `<circle cx="15" cy="15" r="13" fill="#8b5a2b" ${line}/><circle cx="15" cy="15" r="9" fill="none" stroke="#3a2a1a" stroke-width="2"/><circle cx="15" cy="15" r="2" fill="#3a2a1a"/>`), 'Fass', 'DECO', ['CITY', 'VILLAGE', 'INTERIOR', 'BATTLEMAP', 'RUIN', 'CAVE'], 0.5, 1.2, 1, 1],
  ['crate', svg(30, 30, `<rect x="2" y="2" width="26" height="26" fill="#b48a52" ${line}/><line x1="2" y1="2" x2="28" y2="28" ${line}/><line x1="28" y1="2" x2="2" y2="28" ${line}/>`), 'Kiste', 'DECO', ['CITY', 'VILLAGE', 'INTERIOR', 'BATTLEMAP', 'RUIN', 'CAVE'], 0.5, 1.5, 1, 1],
  ['cart', svg(60, 36, `<rect x="10" y="4" width="40" height="28" fill="#9b6b3a" ${line}/><rect x="4" y="0" width="8" height="10" fill="#3a2a1a"/><rect x="4" y="26" width="8" height="10" fill="#3a2a1a"/><line x1="50" y1="12" x2="60" y2="12" ${line}/><line x1="50" y1="24" x2="60" y2="24" ${line}/>`), 'Karren', 'DECO', ['CITY', 'VILLAGE', 'BATTLEMAP'], 2, 4, 2, 1],
  ['boat', svg(80, 30, `<path d="M4 15 Q20 2 60 4 L76 15 L60 26 Q20 28 4 15 Z" fill="#8b5a2b" ${line}/><line x1="30" y1="6" x2="30" y2="24" stroke="#3a2a1a" stroke-width="2"/><line x1="46" y1="5" x2="46" y2="25" stroke="#3a2a1a" stroke-width="2"/>`), 'Ruderboot', 'DECO', ['CITY', 'VILLAGE', 'BATTLEMAP'], 3, 8, 2, 1],
  ['table', svg(40, 24, `<rect x="2" y="2" width="36" height="20" rx="2" fill="#a0703f" ${line}/><line x1="4" y1="12" x2="36" y2="12" stroke="#000" stroke-opacity="0.15"/>`), 'Tisch', 'INTERIOR', ['INTERIOR', 'BATTLEMAP'], 0.8, 3, 2, 1],
  ['chair', svg(20, 20, `<rect x="3" y="5" width="14" height="13" fill="#8b5a2b" ${line}/><rect x="3" y="2" width="14" height="4" fill="#5b3a1e"/>`), 'Stuhl', 'INTERIOR', ['INTERIOR', 'BATTLEMAP'], 0.4, 0.8, 1, 1],
  ['bed', svg(30, 50, `<rect x="2" y="2" width="26" height="46" fill="#7a5230" ${line}/><rect x="5" y="5" width="20" height="10" rx="3" fill="#f2ede0"/><rect x="5" y="17" width="20" height="28" fill="#5b7fb5"/>`), 'Bett', 'INTERIOR', ['INTERIOR'], 1, 2.5, 1, 2],
  ['chest', svg(30, 20, `<rect x="2" y="2" width="26" height="16" rx="2" fill="#8b5a2b" ${line}/><rect x="2" y="8" width="26" height="3" fill="#d4a017"/><rect x="13" y="7" width="4" height="5" fill="#d4a017"/>`), 'Truhe', 'INTERIOR', ['INTERIOR', 'BATTLEMAP', 'CAVE', 'RUIN'], 0.5, 1.5, 1, 1],
  ['bookshelf', svg(50, 14, `<rect x="1" y="1" width="48" height="12" fill="#6b4a2e" ${line}/>${['#a33', '#36a', '#3a6', '#a83', '#639', '#a33', '#36a', '#3a6'].map((c, i) => `<rect x="${3 + i * 5.6}" y="3" width="4.5" height="8" fill="${c}"/>`).join('')}`), 'Bücherregal', 'INTERIOR', ['INTERIOR'], 1, 3, 2, 1],
  ['hearth', svg(40, 24, `<rect x="2" y="2" width="36" height="20" fill="#8d8a84" ${line}/><rect x="10" y="6" width="20" height="12" fill="#2b2118"/><circle cx="20" cy="12" r="4" fill="#ff7a1a"/><circle cx="20" cy="12" r="2" fill="#ffd36b"/>`), 'Feuerstelle', 'INTERIOR', ['INTERIOR', 'CAVE'], 1, 3, 2, 1],
  ['rug', svg(60, 40, `<rect x="2" y="2" width="56" height="36" rx="2" fill="#8e2f3a" ${line}/><rect x="8" y="8" width="44" height="24" fill="none" stroke="#e0b44c" stroke-width="2"/><polygon points="30,12 40,20 30,28 20,20" fill="#e0b44c"/>`), 'Teppich', 'INTERIOR', ['INTERIOR'], 1, 5, 2, 2],
  ['campfire', svg(40, 40, `${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<circle cx="${20 + 15 * Math.cos(a)}" cy="${20 + 15 * Math.sin(a)}" r="4" fill="#8a8680" stroke="#2b2118"/>`; }).join('')}<circle cx="20" cy="20" r="8" fill="#ff7a1a"/><circle cx="20" cy="20" r="4" fill="#ffd36b"/>`), 'Lagerfeuer', 'DECO', ['VILLAGE', 'BATTLEMAP', 'CAVE', 'RUIN'], 1, 3, 1, 1],
  ['mountain', svg(100, 80, `<polygon points="4,76 40,8 62,44 74,28 96,76" fill="#8a7f72" ${line}/><polygon points="40,8 50,26 44,30 36,22 30,30" fill="#f4f4f4"/><polygon points="40,8 62,44 96,76 60,76" fill="#000" opacity="0.15"/>`), 'Berg', 'TERRAIN', ['CITY', 'VILLAGE', 'RUIN'], 50, 3000, 20, 16],
  ['hill', svg(100, 50, `<path d="M4 46 Q50 -10 96 46 Z" fill="#7f9c5a" ${line}/><path d="M50 10 Q80 20 96 46 L60 46 Z" fill="#000" opacity="0.12"/>`), 'Hügel', 'TERRAIN', ['CITY', 'VILLAGE', 'RUIN', 'BATTLEMAP'], 10, 500, 10, 5],
  ['reeds', svg(40, 40, Array.from({ length: 9 }, (_, i) => `<line x1="${6 + i * 3.6}" y1="38" x2="${4 + i * 4}" y2="${6 + (i % 3) * 6}" stroke="#6b8f3a" stroke-width="2"/><ellipse cx="${4 + i * 4}" cy="${6 + (i % 3) * 6}" rx="1.6" ry="4" fill="#6b4a2e"/>`).join('')), 'Schilf', 'TERRAIN', [], 0.5, 6, 1, 1],
  ['cave-entrance', svg(60, 50, `<path d="M6 46 Q4 6 30 4 Q56 6 54 46 Z" fill="#6f6a64" ${line}/><path d="M16 46 Q16 18 30 16 Q44 18 44 46 Z" fill="#141210"/>`), 'Höhleneingang', 'TERRAIN', ['VILLAGE', 'BATTLEMAP', 'CAVE', 'RUIN'], 2, 20, 2, 2],
  ['rubble', svg(60, 40, [[10, 30, 7], [24, 22, 9], [40, 28, 6], [48, 14, 5], [16, 12, 5], [32, 8, 4]].map(([x, y, r]) => `<polygon points="${x - r},${y} ${x - r / 2},${y - r} ${x + r},${y - r / 2} ${x + r / 2},${y + r}" fill="#8f8a80" stroke="#2b2118"/>`).join('')), 'Trümmer', 'DECO', ['RUIN', 'BATTLEMAP', 'CAVE'], 1, 8, 1, 1],
  ['stalagmite', svg(40, 40, `<circle cx="20" cy="20" r="17" fill="#6f665c" ${line}/><circle cx="18" cy="18" r="10" fill="#8a8074"/><circle cx="16" cy="16" r="4" fill="#a59a8c"/>`), 'Stalagmit', 'DECO', ['CAVE'], 0.5, 4, 1, 1],
  // Brush tips: white on transparent; the editor colours them.
  ['brush-soft', svg(64, 64, `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g)"/>`), 'Weich rund', 'BRUSH', [], 0.1, 50, 1, 1, 0.15],
  ['brush-hard', svg(64, 64, `<circle cx="32" cy="32" r="31" fill="#fff"/>`), 'Hart rund', 'BRUSH', [], 0.1, 50, 1, 1, 0.1],
  ['brush-splatter', svg(64, 64, [[32, 32, 10], [14, 18, 5], [48, 14, 4], [52, 44, 6], [18, 50, 4], [40, 54, 3], [8, 34, 3], [58, 28, 2], [26, 8, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')), 'Spritzer', 'BRUSH', [], 0.1, 50, 1, 1, 0.6],
  ['brush-grass', svg(64, 64, Array.from({ length: 11 }, (_, i) => `<path d="M${10 + i * 4} 62 Q${8 + i * 4.5} 30 ${4 + i * 5.5} ${6 + (i % 4) * 7}" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')), 'Grasbüschel', 'BRUSH', [], 0.1, 20, 1, 1, 0.5],
  ['brush-stones', svg(64, 64, [[16, 16, 7], [40, 12, 5], [52, 36, 8], [24, 44, 9], [44, 56, 4], [8, 52, 4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.75}" fill="#fff" fill-opacity="0.9"/>`).join('')), 'Steinchen', 'BRUSH', [], 0.1, 20, 1, 1, 0.7],
];

// Building flags of the simple purpose buildings: without a flag, publishing creates no marker and no shop for them.
const SIMPLE_FLAGS = { tavern: 'taverne', smithy: 'schmiede', townhall: 'rathaus', temple: 'kirche', 'market-stall': 'marktstand' };

const manifest = assets.map(([key, body, name, section, mapTypes, sizeMin, sizeMax, cellsW, cellsH, spacing]) => {
  writeAsset(key, section, body);
  return {
    key,
    file: assetFile(key, section),
    data: {
      name, section, style: SIMPLE_STYLE, mapTypes, biomes: [],
      sizeMinMeters: sizeMin, sizeMaxMeters: sizeMax,
      footprintCellsWide: cellsW, footprintCellsHigh: cellsH,
      brushSpacing: spacing ?? null,
      buildingFlag: SIMPLE_FLAGS[key] ?? null,
    },
  };
});

const addStamps = (stamps, style) => stamps.forEach(({ key, body, name, section, mapTypes, size, cells, flag }) => {
  writeAsset(key, section, body);
  manifest.push({
    key,
    file: assetFile(key, section),
    data: {
      name, section, style, mapTypes, biomes: [],
      sizeMinMeters: size[0], sizeMaxMeters: size[1],
      footprintCellsWide: cells[0], footprintCellsHigh: cells[1],
      brushSpacing: null,
      buildingFlag: flag,
    },
  });
});
addStamps(flagStamps, SIMPLE_STYLE);
addStamps(handDrawnStamps, DEFAULT_STYLE);
// Appended last: the order of the older entries stays the same.
addStamps(townHouseStamps, DEFAULT_STYLE);
addStamps(shopTypeStamps, DEFAULT_STYLE);
addStamps(landscapeStamps, DEFAULT_STYLE);
addStamps(interiorStamps, DEFAULT_STYLE);
writeFileSync(join(out, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${manifest.length} assets`);
