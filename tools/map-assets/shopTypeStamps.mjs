// Purpose buildings in the style "Standard": at least three clearly different stamps per shop type. Every stamp
// shows the trade from above with typical details (vats of a brewery, forge and anvil of a smithy, graves of a
// cemetery ...). Coordinates are meters (shopParts.mjs converts them), the same scale as the house series.
//
// Front rule: the street side is the BOTTOM edge of the picture (doors, stairs and signs there). The generator turns
// the bottom edge to the street and does not mirror purpose buildings.
//
// Key contract: hd-shop-<flag>-<n>, n = 1, 2, 3 ... The flag is key(name of the shop type) as ShopTypeMatch.java
// computes it (lower case, ä -> ae, ö -> oe, ü -> ue, ß -> ss, other signs -> "_", trimmed). A new shop type is one
// line in SHOP_TYPES: three variants, each a layout with a roof colour, or an own composition (s) => [width, height].

import { createHash } from 'node:crypto';

import { LEAF, Pen, seedOf, STONE, WOOD } from './handDrawnStamps.mjs';
import { CLOTH, GOLD, ICON, PALETTE_STRAW, Scene, STEEL } from './shopParts.mjs';
import { cells, PX, sizeRange } from './townHouseStamps.mjs';

const MAX_STAMPS = 250;
const MIN_VARIANTS = 3;
const SIZE_LIMITS = [3, 60];
const STALL_SIZE = [3, 6];
/** Meters below the front eave for stairs and sign. */
const FRONT = 1.5;
const SETTLEMENT = ['CITY', 'VILLAGE'];
const WITH_RUIN = ['CITY', 'VILLAGE', 'RUIN'];
const OUTDOOR = ['CITY', 'VILLAGE', 'BATTLEMAP'];

/** Key of a shop type name; the same rule as ShopTypeMatch.key in the backend. */
export function shopTypeKey(name) {
    return name.toLowerCase()
        .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
}

// Yard props of the trades: (s, x, y, w, h) fill the rectangle (meters) with typical things.

const at = (x, y, w, h) => (u, v) => [x + u * w, y + v * h];

const PROPS = {
    goods: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.crates([p(0.05, 0.05), p(0.3, 0.1), p(0.08, 0.35)]).barrels([p(0.75, 0.2), p(0.88, 0.45), p(0.7, 0.55)]).sacks([p(0.35, 0.75), p(0.5, 0.82), p(0.2, 0.85)]);
    },
    smith: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.forge(...p(0.05, 0.05), 2, 1.6).anvil(...p(0.55, 0.62)).grindstone(...p(0.85, 0.25)).trough(...p(0.05, 0.78), 1.8, 0.7);
        s.logs(...p(0.62, 0.02), Math.min(2, w * 0.35), 1);
    },
    weapons: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.forge(...p(0.05, 0.05), 2, 1.6).anvil(...p(0.6, 0.35)).weaponRack(...p(0.05, 0.8), Math.min(3, w * 0.55)).grindstone(...p(0.85, 0.75));
    },
    armourYard: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.forge(...p(0.05, 0.05), 2, 1.6).anvil(...p(0.7, 0.18)).armour(...p(0.2, 0.7)).armour(...p(0.5, 0.75)).armour(...p(0.8, 0.7));
    },
    armourDisplay: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        [[0.18, 0.2], [0.5, 0.2], [0.82, 0.2], [0.3, 0.55]].forEach(([u, v]) => s.armour(...p(u, v)));
        s.shields([p(0.65, 0.55), p(0.85, 0.55), p(0.15, 0.85), p(0.4, 0.88)]).weaponRack(...p(0.55, 0.88), Math.min(2.2, w * 0.4));
    },
    range: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'grass');
        s.target(...p(0.25, 0.12)).target(...p(0.7, 0.12));
        s.planks(...p(0.1, 0.62), Math.min(3.5, w * 0.6), 0.9, '#d8b47a').crates([p(0.75, 0.62)], 0.8);
    },
    pawn: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.chest(...p(0.05, 0.08)).chest(...p(0.45, 0.05)).statue(...p(0.8, 0.22), 1.1).crates([p(0.05, 0.55), p(0.3, 0.6)], 0.8)
            .barrels([p(0.6, 0.62)]).sacks([p(0.82, 0.75), p(0.45, 0.88)]);
    },
    cloth: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.rack(...p(0.05, 0.12), w * 0.85, CLOTH.slice(0, 4)).rack(...p(0.05, 0.5), w * 0.85, CLOTH.slice(2, 6));
        s.bolts(...p(0.08, 0.72), CLOTH.slice(0, Math.max(2, Math.floor(w / 0.6))));
    },
    fabric: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.loom(...p(0.05, 0.05), CLOTH[1]).loom(...p(0.52, 0.05), CLOTH[0]);
        s.tub(...p(0.18, 0.7), 0.6, '#3f6fa8').tub(...p(0.45, 0.72), 0.6, '#b0413e').tub(...p(0.72, 0.68), 0.6, '#d9b45f');
    },
    felt: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.bales([p(0.05, 0.05), p(0.05, 0.25)], '#e4e0d6').tub(...p(0.7, 0.18), 0.75, '#9cb5c8');
        s.rack(...p(0.05, 0.62), w * 0.9, ['#c4455a', '#e8e0cf', '#5f8f4e', '#8a5aa0', '#d9b45f'].slice(0, Math.max(2, Math.floor(w / 0.8))), 0.7);
    },
    herbs: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.bed(...p(0.02, 0.05), w * 0.45, h * 0.4, LEAF.light, '#b37fd6').bed(...p(0.52, 0.05), w * 0.45, h * 0.4, '#8fae5f', '#f0d060');
        s.hangRack(...p(0.08, 0.68), w * 0.8, 'herbs');
    },
    apothecary: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.glasshouse(...p(0.02, 0.04), w * 0.6, h * 0.45).bed(...p(0.68, 0.05), w * 0.3, h * 0.45, LEAF.light, '#e6a4c0');
        s.crates([p(0.1, 0.7), p(0.32, 0.72)], 0.8).hangRack(...p(0.55, 0.65), w * 0.4, 'herbs');
    },
    produce: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        [['#c4453a', 0.05, 0.08], ['#e8a33a', 0.3, 0.08], ['#6aa15f', 0.55, 0.08], ['#d9c25a', 0.05, 0.4], ['#8a5aa0', 0.3, 0.42]].forEach(([color, u, v]) => s.produce(...p(u, v), color));
        s.sacks([p(0.75, 0.5), p(0.85, 0.7)]).cart(...p(0.35, 0.82), 0, 'sacks');
    },
    bakery: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.logs(...p(0.45, 0.04), w * 0.5, 1.1).sacks([p(0.6, 0.45), p(0.75, 0.5), p(0.9, 0.42)]);
        s.planks(...p(0.04, 0.78), w * 0.5, 0.7, WOOD.mid).add(...[0.1, 0.22, 0.34, 0.46].map((u) => {
            const [bx, by] = s.p(p(u, 0.78));
            return `<ellipse cx="${(bx + 4).toFixed(1)}" cy="${(by + 5.5).toFixed(1)}" rx="5" ry="3.4" fill="#c98a45" stroke="#161311" stroke-width="1.2"/>`;
        }));
    },
    joinery: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.planks(...p(0.05, 0.05), w * 0.55, 1).sawhorse(...p(0.25, 0.48)).table(...p(0.78, 0.25), { r: 0.5, stools: 2 }).crates([p(0.7, 0.72)], 0.8).planks(...p(0.08, 0.78), w * 0.45, 0.6, WOOD.mid);
    },
    timber: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.logs(...p(0.04, 0.04), w * 0.6, 1.4).truss(...p(0.06, 0.42), Math.min(4, w * 0.7)).planks(...p(0.08, 0.82), w * 0.55, 0.6).sawhorse(...p(0.75, 0.82));
    },
    instruments: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.drum(...p(0.2, 0.2), 0.55).drum(...p(0.45, 0.15), 0.4).drum(...p(0.3, 0.45), 0.35).planks(...p(0.62, 0.05), w * 0.33, 1.1, '#d8b47a').bench(...p(0.1, 0.78), Math.min(2, w * 0.5));
    },
    chests: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        [[0.05, 0.08], [0.4, 0.05], [0.72, 0.1], [0.1, 0.45], [0.45, 0.42]].forEach(([u, v]) => s.chest(...p(u, v)));
        s.planks(...p(0.05, 0.8), w * 0.5, 0.6).sawhorse(...p(0.72, 0.72));
    },
    tattoo: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'paving');
        s.lanterns([p(0.1, 0.1), p(0.9, 0.1), p(0.1, 0.9), p(0.9, 0.9)], '#ff9a5a').bench(...p(0.25, 0.4), Math.min(2, w * 0.5)).table(...p(0.5, 0.72), { r: 0.45, stools: 2, cloth: '#2a2a33' });
    },
    coaches: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.coach(...p(0.32, 0.25), 0).horse(...p(0.3, 0.75), 0, '#6e4a32').trough(...p(0.65, 0.62), 1.6, 0.6).hay(...p(0.85, 0.85), 0.7);
    },
    coachDepot: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.coach(...p(0.3, 0.22), 0, '#3f4f6f').coach(...p(0.3, 0.62), 0, '#2f2f35').horse(...p(0.86, 0.4), 90, '#3b2a22');
    },
    barber: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.bench(...p(0.08, 0.15), Math.min(2, w * 0.5)).rack(...p(0.1, 0.55), w * 0.7, ['#f6f1e6', '#f6f1e6', '#e8e0cf']).tub(...p(0.8, 0.25), 0.5).barrels([p(0.85, 0.82)]);
    },
    shoes: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.bench(...p(0.05, 0.1), Math.min(2.4, w * 0.6)).boots(...p(0.2, 0.42)).boots(...p(0.45, 0.42), '#3b2a22').boots(...p(0.7, 0.4), '#8a5a3a');
        s.pelt(...p(0.25, 0.78), 0.8).crates([p(0.65, 0.68)], 0.8);
    },
    jewels: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'paving');
        s.well(...p(0.5, 0.4), Math.min(1.1, w * 0.18), { column: true }).bed(...p(0.04, 0.04), w * 0.25, h * 0.25, LEAF.light, '#e6a4c0').bed(...p(0.71, 0.04), w * 0.25, h * 0.25, LEAF.light, '#e6a4c0');
        s.lanterns([p(0.1, 0.88), p(0.9, 0.88)]);
    },
    gaming: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'paving');
        s.table(...p(0.25, 0.3), { cloth: '#3f7a4a', r: 0.6 }).table(...p(0.72, 0.3), { cloth: '#3f7a4a', r: 0.6 }).table(...p(0.48, 0.72), { cloth: '#7a2f35', r: 0.6 });
        s.lanterns([p(0.05, 0.05), p(0.95, 0.05), p(0.05, 0.95), p(0.95, 0.95)]);
    },
    pottery: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.kiln(...p(0.25, 0.28), Math.min(1.5, w * 0.25)).pots(...p(0.55, 0.05), w * 0.42, h * 0.45).pots(...p(0.05, 0.68), w * 0.55, h * 0.3).logs(...p(0.68, 0.7), Math.min(1.6, w * 0.3), 0.8);
    },
    perfume: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.bed(...p(0.03, 0.05), w * 0.44, h * 0.55, '#7d8f5a', '#9a7fd0').bed(...p(0.53, 0.05), w * 0.44, h * 0.55, LEAF.mid, '#e4607a');
        s.cauldron(...p(0.3, 0.82), 0.5, '#e6a4c0').crates([p(0.6, 0.72)], 0.8);
    },
    messenger: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.dovecote(...p(0.3, 0.3), Math.min(1.6, w * 0.26)).horse(...p(0.65, 0.78), 0, '#7a5a40').trough(...p(0.62, 0.15), 1.4, 0.6).sacks([p(0.1, 0.8), p(0.25, 0.85)], '#c9b48a');
    },
    brushes: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.bales([p(0.05, 0.05), p(0.05, 0.28), p(0.35, 0.05)]).hangRack(...p(0.1, 0.62), w * 0.8, 'herbs');
        s.planks(...p(0.6, 0.3), w * 0.35, 0.7).bales([p(0.6, 0.82)], '#3b3632', 0.9, 0.5);
    },
    ink: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.tub(...p(0.18, 0.22), 0.65, '#1f2a44').tub(...p(0.45, 0.22), 0.65, '#1f2a44').tub(...p(0.72, 0.22), 0.55, '#5a2238');
        s.rack(...p(0.05, 0.62), w * 0.9, ['#f8f3e6', '#f8f3e6', '#efe6c8', '#f8f3e6']).sacks([p(0.15, 0.9), p(0.85, 0.9)], '#9a7a55');
    },
    soap: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.cauldron(...p(0.25, 0.25), 0.8, '#e6dcb8').barrels([p(0.7, 0.15), p(0.86, 0.3)]);
        s.planks(...p(0.05, 0.62), w * 0.5, 0.9, '#f1e8c8').planks(...p(0.6, 0.65), w * 0.35, 0.7, '#d9e8c8').logs(...p(0.08, 0.88), w * 0.4, 0.5);
    },
    buttons: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.tray(...p(0.05, 0.08), ['#c98a45', '#f1ece0', '#3b3632']).tray(...p(0.42, 0.08), ['#d9b45f', '#a4abb3']).tray(...p(0.05, 0.42), ['#8a5a3a', '#e8e0cf']);
        s.crates([p(0.75, 0.1), p(0.5, 0.45)], 0.8).barrels([p(0.85, 0.75)]).table(...p(0.3, 0.8), { r: 0.5, stools: 2 });
    },
    pets: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.wing(...p(0.05, 0.05), 1.6, 1.3, 'brown', { ridge: 'y' }).wing(...p(0.42, 0.05), 1.6, 1.3, 'red', { ridge: 'y' });
        s.dog(...p(0.25, 0.5), 20).dog(...p(0.6, 0.55), -30, '#5d4636').cage(...p(0.85, 0.2), 0.45).cage(...p(0.85, 0.5), 0.4, '#6aa15f').sacks([p(0.15, 0.85), p(0.35, 0.88)], '#d8c08a');
    },
    animals: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h * 0.62, 'grass');
        s.fence([[x, y + h * 0.62], [x, y], [x + w, y], [x + w, y + h * 0.62], [x, y + h * 0.62]]);
        [[0.2, 0.2, 'sheep'], [0.4, 0.35, 'sheep'], [0.65, 0.2, 'goat'], [0.8, 0.42, 'pig'], [0.3, 0.5, 'pig']].forEach(([u, v, kind], i) => s.animal(...p(u, v), kind, i * 50));
        s.trough(...p(0.1, 0.75), 1.6, 0.6).hay(...p(0.75, 0.82), 0.7);
    },
    butcher: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.wing(...p(0.02, 0.02), Math.min(2.6, w * 0.45), 2.4, 'charcoal', { kind: 'hip' }).chimney(...p(0.02 + Math.min(2.6, w * 0.45) / w / 2, 0.02 + 1.2 / h));
        s.hangRack(...p(0.55, 0.15), w * 0.4, 'meat').logs(...p(0.55, 0.45), w * 0.4, 0.8);
        s.add(s.pen.shape(s.box(...p(0.15, 0.68), 0.9, 0.9), '#c49a6c', { width: 2, amount: 0.2 })).barrels([p(0.6, 0.82), p(0.8, 0.8)]);
    },
    game: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.pelt(...p(0.2, 0.22), 1, '#8a6a4a').pelt(...p(0.55, 0.22), 0.9, '#6e5a48').pelt(...p(0.85, 0.3), 0.7, '#5d4a3a').hangRack(...p(0.08, 0.68), w * 0.55, 'game').dog(...p(0.8, 0.82), 160, '#8a6a4a');
    },
    tannery: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.pit(...p(0.03, 0.04), 1.5, '#7a5a35').pit(...p(0.36, 0.04), 1.5, '#8f7a4a').pit(...p(0.69, 0.04), 1.5, '#5d4a30');
        s.pelt(...p(0.2, 0.7), 1).pelt(...p(0.55, 0.7), 1, '#b08a60').barrels([p(0.88, 0.75)]);
    },
    potions: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.cauldron(...p(0.25, 0.25), 0.7, '#7fd06a').cauldron(...p(0.7, 0.3), 0.55, '#b37fd6').crystal(...p(0.15, 0.75), 0.6, '#c9a6f0').crystal(...p(0.85, 0.75), 0.55);
        s.bed(...p(0.35, 0.62), w * 0.35, h * 0.3, LEAF.light, '#9fe3f0');
    },
    massage: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'grass');
        s.pool(...p(0.08, 0.08), Math.min(2.6, w * 0.45), Math.min(2.6, w * 0.45), { round: true }).tub(...p(0.78, 0.25), 0.6).bench(...p(0.55, 0.6), Math.min(1.8, w * 0.38));
        s.bed(...p(0.05, 0.78), w * 0.5, h * 0.18, LEAF.light, '#e6a4c0').lanterns([p(0.92, 0.9), p(0.5, 0.06)], '#ffb38a');
    },
    treasure: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'paving');
        s.chest(...p(0.05, 0.1), { gold: true }).chest(...p(0.4, 0.06), { gold: true }).statue(...p(0.82, 0.22), 1.2).crystal(...p(0.2, 0.62), 0.6).chest(...p(0.45, 0.6)).lanterns([p(0.85, 0.85)]);
    },
    wine: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.vines(...p(0.04, 0.04), w * 0.92, h * 0.5, '#7a3f86');
        s.barrels([p(0.1, 0.72), p(0.22, 0.72), p(0.34, 0.72), p(0.1, 0.88), p(0.22, 0.88)], 0.42).vat(...p(0.72, 0.78), 0.8);
    },
    blackmarket: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'earth');
        s.tarp(...p(0.05, 0.08), w * 0.45, h * 0.35).tarp(...p(0.55, 0.2), w * 0.4, h * 0.3, '#5a4a3a').crates([p(0.1, 0.65), p(0.25, 0.72)], 0.8).barrels([p(0.62, 0.75)]).lanterns([p(0.85, 0.85)], '#d07a3a');
    },
    beergarden: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'grass');
        const rows = Math.max(1, Math.floor((h - 0.4) / 2.6));
        for (let i = 0; i < rows; ++i) s.longTable(x + 0.3, y + 0.3 + i * 2.6, Math.max(1.8, w - 1.6));
        s.barrels([p(0.9, 0.15), p(0.9, 0.45)]).trees([[...p(0.9, 0.85), 0.9]]);
    },
    terrace: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'paving');
        s.table(...p(0.25, 0.25), { cloth: '#f1ead8' }).table(...p(0.72, 0.25), { cloth: '#f1ead8' }).table(...p(0.48, 0.72), { cloth: '#f1ead8' });
        s.trees([[...p(0.08, 0.85), 0.55], [...p(0.92, 0.85), 0.55]]);
    },
    lanternGarden: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'grass');
        s.pool(...p(0.15, 0.12), w * 0.5, h * 0.35).bench(...p(0.12, 0.65), Math.min(1.8, w * 0.4)).bed(...p(0.6, 0.6), w * 0.35, h * 0.3, LEAF.light, '#e4607a');
        s.lanterns([p(0.05, 0.05), p(0.85, 0.1), p(0.05, 0.92), p(0.92, 0.5)], '#ff6a6a');
    },
    cloister: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'grass');
        s.path([p(0.5, 0), p(0.5, 1)], 1.1, 'paving').path([p(0, 0.5), p(1, 0.5)], 1.1, 'paving');
        s.well(...p(0.5, 0.5), 1, { column: true }).bench(...p(0.1, 0.15), 1.6).bench(...p(0.65, 0.78), 1.6).trees([[...p(0.2, 0.8), 0.9], [...p(0.8, 0.2), 0.9]]);
    },
    infirmary: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'grass');
        s.bed(...p(0.05, 0.08), w * 0.4, h * 0.35, LEAF.light, '#f0d060').bed(...p(0.55, 0.08), w * 0.4, h * 0.35, '#8fae5f');
        s.well(...p(0.5, 0.7), 0.9).bench(...p(0.06, 0.75), 1.6).rack(...p(0.65, 0.62), w * 0.3, ['#f6f1e6', '#f6f1e6']);
    },
    schoolyard: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.yard(x, y, w, h, 'earth');
        s.trees([[...p(0.25, 0.3), Math.min(1.5, w * 0.2)]]).bench(...p(0.55, 0.2), Math.min(2, w * 0.35)).bench(...p(0.55, 0.6), Math.min(2, w * 0.35));
        s.well(...p(0.2, 0.8), 0.7);
    },
    canteen: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        const rows = Math.max(1, Math.floor((h - 1.6) / 2.4));
        for (let i = 0; i < rows; ++i) s.longTable(x + 0.3, y + 0.2 + i * 2.4, Math.max(2, w * 0.62));
        s.cauldron(...p(0.85, 0.3), 0.7, '#d9b45f').logs(...p(0.75, 0.75), Math.min(1.8, w * 0.22), 0.8);
    },
    brewyard: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.vat(...p(0.25, 0.28), Math.min(1.6, w * 0.2)).vat(...p(0.68, 0.28), Math.min(1.4, w * 0.18));
        s.barrels([p(0.15, 0.75), p(0.28, 0.8), p(0.2, 0.9)]).cart(...p(0.65, 0.8), 0, 'barrels');
    },
    crystals: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.runes(...p(0.5, 0.45), Math.min(w, h) * 0.38);
        s.crystal(...p(0.5, 0.45), 0.7).crystal(...p(0.12, 0.12), 0.5, '#c9a6f0').crystal(...p(0.88, 0.85), 0.5).lanterns([p(0.88, 0.1), p(0.1, 0.88)], '#9fe3f0');
    },
    shipping: (s, x, y, w, h) => {
        const p = at(x, y, w, h);
        s.crates([p(0.05, 0.1), p(0.25, 0.1), p(0.05, 0.35)]).barrels([p(0.6, 0.2), p(0.72, 0.3), p(0.84, 0.18)]).sacks([p(0.3, 0.75), p(0.5, 0.8)]);
    },
};

// Generic layouts: (s, o) -> [width, height] in meters; o: color, icon, props and sizes.

function frontDetails(s, x, w, y, o) {
    s.door(x + w * (o.doorAt ?? 0.3), y);
    if (o.icon) s.sign(x + w * (o.signAt ?? 0.7), y, ICON[o.icon]);
    o.facade?.(s, x, w, y);
}

function mainWing(s, x, y, w, d, o) {
    if (o.oven) s.oven(x + w + 0.2, y + d * 0.4, 1.5);
    s.wing(x, y, w, d, o.color, { kind: o.kind ?? 'gable' });
    if (o.turret) s.wing(x + w / 2 - 1, y + d / 2 - 1, 2, 2, 'charcoal', { kind: 'hip' });
    else s.chimney(x + w * 0.22, y + d * 0.3);
    if (o.chimneys) s.chimney(x + w * 0.78, y + d * 0.3);
}

const LAYOUT = {
    /** House with a yard on the right. */
    side: (s, o) => {
        const { w = 10, d = 7.5, yw = 6 } = o;
        s.yard(w - 0.3, 0.4, yw + 0.1, d - 0.4, o.ground ?? 'earth');
        o.props(s, w + 0.4, 0.8, yw - 1, d - 1.4);
        if (o.fence) s.fence([[w, 0.3], [w + yw - 0.2, 0.3], [w + yw - 0.2, d], [w + yw * 0.55, d]]);
        mainWing(s, 0, 0, w, d, o);
        frontDetails(s, 0, w, d, o);
        return [w + yw, d + FRONT];
    },
    /** L-shaped house: front wing and a back wing on the right, yard behind the front wing. */
    L: (s, o) => {
        const { w = 13, d = 7, bw = 5, back = 6.5 } = o;
        s.yard(0.3, 0.3, w - bw, back + 0.5, o.ground ?? 'earth');
        o.props(s, 0.6, 0.6, w - bw - 1, back - 0.6);
        if (o.fence) s.fence([[0.2, back], [0.2, 0.2], [w - bw, 0.2]]);
        s.wing(w - bw, 0, bw, back + d * 0.5, o.color, { ridge: 'y' });
        if (o.oven) s.oven(w - bw - 1.6, back - 0.4, 1.4);
        mainWing(s, 0, back, w, d, { ...o, oven: false });
        frontDetails(s, 0, w, back + d, o);
        return [w, back + d + FRONT];
    },
    /** Shop with a striped awning over a sales table and a small yard on the right. */
    awning: (s, o) => {
        const { w = 10, d = 8, yw = 4.5 } = o;
        s.yard(w - 0.3, 0.4, yw + 0.1, d - 0.4, o.ground ?? 'earth');
        o.props(s, w + 0.3, 0.7, yw - 0.8, d - 1.2);
        mainWing(s, 0, 0, w, d, { ...o, kind: o.kind ?? 'hip' });
        const aw = w * 0.62;
        s.awning(0.5, d, aw, 1.6, o.awningColor ?? '#b0413e');
        s.add(s.pen.shape(s.box(0.9, d + 1.75, aw - 0.8, 0.7), WOOD.light, { width: 2, amount: 0.2 }));
        (o.goods ?? CLOTH).forEach((color, i, all) => {
            const [X, Y] = s.p([1.3 + ((aw - 1.6) * i) / Math.max(1, all.length - 1), d + 2.1]);
            s.add(`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="4" fill="${color}" stroke="#161311" stroke-width="1.2"/>`);
        });
        if (o.icon) s.sign(w * 0.82, d, ICON[o.icon]);
        o.facade?.(s, 0, w, d);
        return [w + yw, d + 2.6];
    },
    /** House with an open lean-to workshop on the right. */
    shed: (s, o) => {
        const { w = 9, d = 7.5, sw = 6.5 } = o;
        s.yard(w - 0.3, 0.3, sw + 0.3, d - 0.3, o.ground ?? 'earth');
        s.shed(w - 0.3, 0, sw, d * 0.4, o.shedColor ?? o.color, 'left');
        o.props(s, w + 0.3, d * 0.4 + 0.3, sw - 0.8, d * 0.6 - 0.6);
        mainWing(s, 0, 0, w, d, o);
        frontDetails(s, 0, w, d, o);
        return [w + sw, d + FRONT];
    },
    /** Four wings around a court with a gate in the front wing. */
    court: (s, o) => {
        const { w = 16, h = 15, t = 4.5 } = o;
        s.yard(t - 0.3, t - 0.3, w - 2 * t + 0.6, h - 2 * t + 0.6, o.ground ?? 'cobble');
        o.props(s, t + 0.3, t + 0.3, w - 2 * t - 0.6, h - 2 * t - 0.6);
        s.wing(0, t * 0.5, t, h - t, o.color, { ridge: 'y' }).wing(w - t, t * 0.5, t, h - t, o.color, { ridge: 'y' });
        s.wing(0, 0, w, t, o.color, { kind: o.kind ?? 'hip' }).wing(0, h - t, w, t, o.color, { kind: o.kind ?? 'hip' });
        s.add(s.pen.shape(s.box(w / 2 - 1.4, h - t - 0.1, 2.8, t + 0.2), STONE.light, { width: 2.6, amount: 0.4 }));
        s.chimney(w * 0.2, t * 0.35);
        if (o.turret) s.wing(w / 2 - 1.2, t / 2 - 1.2, 2.4, 2.4, 'charcoal', { kind: 'hip' });
        if (o.icon) s.sign(w * 0.74, h, ICON[o.icon]);
        o.facade?.(s, 0, w, h);
        return [w, h + FRONT];
    },
    /** Narrow town house (ridge to the street) with a garden strip on the left. */
    town: (s, o) => {
        const { w = 7, d = 11, gw = 5 } = o;
        s.yard(0.3, 0.3, gw, d - 0.3, o.ground ?? 'grass');
        o.props(s, 0.6, 0.6, gw - 0.6, d - 1.2);
        if (o.fence) s.fence([[gw * 0.45, d], [0.2, d], [0.2, 0.2], [gw, 0.2]]);
        s.wing(gw, 0, w, d, o.color, { ridge: 'y', kind: o.kind ?? 'half' });
        s.chimney(gw + w * 0.5, d * 0.25);
        if (o.turret) s.wing(gw + w / 2 - 1, d * 0.55, 2, 2, 'charcoal', { kind: 'hip' });
        if (o.oven) s.oven(gw + w - 0.3, d * 0.4, 1.4);
        s.door(gw + w * 0.3, d);
        if (o.icon) s.sign(gw + w * 0.72, d, ICON[o.icon]);
        o.facade?.(s, gw, w, d);
        return [gw + w, d + FRONT];
    },
    /** House set back from the street with a fenced front yard and a gate. */
    front: (s, o) => {
        const { w = 11, d = 7, yd = 5.5 } = o;
        mainWing(s, 0, 0, w, d, o);
        s.door(w * 0.76, d);
        o.facade?.(s, 0, w, d);
        s.yard(0.2, d, w - 0.4, yd, o.ground ?? 'earth');
        s.path([[w * 0.76, d + 0.5], [w * 0.76, d + yd]], 1.2, 'paving');
        o.props(s, 0.6, d + 0.7, w * 0.58, yd - 1.2);
        s.fence([[w * 0.64, d + yd], [0.2, d + yd], [0.2, d]]).fence([[w * 0.88, d + yd], [w - 0.2, d + yd], [w - 0.2, d]]);
        if (o.icon) s.sign(w * 0.94 - 0.95, d + yd, ICON[o.icon]);
        return [w, d + yd + FRONT];
    },
};

// Own compositions of the large or special buildings: (s) -> [width, height].

const lanternsAlong = (glow) => (s, x, w, y) => {
    const count = Math.max(2, Math.round(w / 3));
    s.lanterns(Array.from({ length: count }, (_, i) => [x + 0.8 + ((w - 1.6) * i) / (count - 1), y + 0.4]), glow);
};
const barberPole = (s, x, w, y) => s.barberPole(x + w * 0.5, y);
const crossFlag = (s, x, w, y) => s.flagpole(x + w - 0.6, y + 0.9, '#4f9a5a');

const CHURCH = [
    (s) => {
        s.trees([[1.6, 7, 1.5], [12.4, 15, 1.6]]);
        s.apse(7, 4.5, 4, 'red').wing(3, 4.5, 8, 16, 'red', { ridge: 'y' }).wing(4, 19, 6, 6, 'charcoal', { kind: 'hip' });
        s.cross(7, 22, 1.8).steps(5.5, 25, 3, 1.4);
        return [14, 26.6];
    },
    (s) => {
        s.apse(10, 4, 4, 'slate').wing(6, 4, 8, 21, 'slate', { ridge: 'y' }).wing(0, 8, 20, 7, 'slate').wing(6.5, 8, 7, 7, 'charcoal', { kind: 'hip' });
        s.cross(10, 11.5, 1.8).cross(10, 23.4, 1.3).steps(8, 25, 4, 1.4);
        return [20, 26.6];
    },
    (s) => {
        s.yard(0, 0, 17, 16, 'grass');
        s.fence([[7.5, 16], [0.2, 16], [0.2, 0.2], [16.8, 0.2], [16.8, 16], [9.5, 16]]);
        s.path([[8.5, 12.5], [8.5, 16]], 1.4);
        s.graves(1.6, 2.5, 3, 4, { dx: 1.5, dy: 3 }).graves(12.6, 2.5, 3, 4, { dx: 1.4, dy: 3, kind: 'cross' });
        s.wing(5.5, 1.5, 6, 11, 'ochre', { ridge: 'y' }).cross(8.5, 11.4, 1.3).wing(7.5, 10.5, 2, 2, 'charcoal', { kind: 'hip' });
        s.trees([[2, 14.4, 1.3]]);
        return [17, 16.6];
    },
];

const TOWN_HALL = [
    (s) => {
        s.wing(0, 3, 22, 11, 'sage', { kind: 'hip' }).chimney(3.5, 6).chimney(18.5, 6);
        s.wing(8, 9, 6, 6, 'slate', { kind: 'hip' }).add(`<circle cx="${s.p([11, 12])[0]}" cy="${s.p([11, 12])[1]}" r="6" fill="${GOLD}" stroke="#161311" stroke-width="1.6"/>`);
        s.steps(9, 15, 4, 1.6).flagpole(5, 15.5, '#3f6fa8').flagpole(16, 15.5, '#3f6fa8');
        return [22, 17];
    },
    (s) => {
        s.yard(0, 10, 20, 7, 'cobble');
        s.wing(0, 0, 20, 9.5, 'red', { kind: 'hip' }).chimney(4, 3).wing(8.5, 1.5, 3, 3, 'charcoal', { kind: 'hip' });
        s.columns(0.5, 10.2, 19, 8, 0.38).well(10, 14, 1.4, { column: true }).bench(2, 15, 2).bench(16, 15, 2);
        return [20, 17];
    },
    (s) => {
        LAYOUT.court(s, { w: 24, h: 19, t: 5, color: 'slate', props: PROPS.cloister, kind: 'hip' });
        s.cone(3, 16.5, 3, 'charcoal', { merlons: true }).flagpole(20, 20.2, '#b0413e');
        return [24, 21];
    },
];

const BANK = [
    (s) => {
        s.wing(0, 0, 16, 12, 'stone', { kind: 'hip' }).chimney(3, 3).chimney(13, 3);
        s.steps(1.5, 12, 13, 2.4, 3).columns(1.6, 12.7, 12.8, 6).lanterns([[0.8, 13.5], [15.2, 13.5]]);
        return [16, 15];
    },
    (s) => {
        s.flat(0, 0, 16, 14).dome(8, 7, 4.6, 'copper');
        s.steps(3, 14, 10, 2, 3).columns(3.2, 14.6, 9.6, 5).fence([[0.2, 14.2], [0.2, 17], [2.5, 17]]).fence([[13.5, 17], [15.8, 17], [15.8, 14.2]]);
        return [16, 17.6];
    },
    (s) => {
        s.flat(11, 0, 7, 6, STONE.mid).wing(0, 3, 14, 10, 'charcoal', { kind: 'hip' }).chimney(3, 6);
        s.cone(1.8, 12, 2.2, 'slate', { merlons: true }).chest(15, 8, { gold: true }).chest(15.6, 9.6).chest(14.4, 11);
        s.door(7, 13).sign(10.5, 13, ICON.coin).lanterns([[5.2, 13.6]]);
        return [18, 14.5];
    },
];

const LIBRARY = [
    (s) => {
        s.wing(0, 3, 9.5, 10, 'slate', { kind: 'hip' }).wing(16.5, 3, 9.5, 10, 'slate', { kind: 'hip' }).dome(13, 8, 5.6, 'copper');
        s.steps(10, 13.6, 6, 1.6).trees([[2, 14.6, 1.2], [24, 14.6, 1.2]]).sign(5, 13, ICON.book);
        return [26, 16];
    },
    (s) => LAYOUT.court(s, { w: 22, h: 20, t: 5, color: 'red', props: PROPS.cloister, icon: 'book', turret: true }),
    (s) => {
        s.yard(17, 1, 5, 10, 'grass');
        s.trees([[19.5, 3, 1.4]]).bench(18, 7.5, 2.2);
        s.wing(7, 2.5, 11, 8.5, 'red').chimney(10, 4.5).cone(4.8, 6, 4.6, 'purple', { merlons: true });
        s.door(13, 11).sign(16, 11, ICON.owl);
        return [22, 12.5];
    },
];

const CEMETERY = [
    (s) => {
        s.yard(0, 0, 24, 18, 'grass');
        s.path([[12, 1], [12, 18]], 1.6);
        s.graves(1.8, 2.5, 5, 6, { dx: 1.75, dy: 2.5 }).graves(14.4, 2.5, 5, 6, { dx: 1.75, dy: 2.5 });
        s.fence([[11, 18], [0.2, 18], [0.2, 0.2], [23.8, 0.2], [23.8, 18], [13, 18]]);
        s.trees([[1.8, 1.8, 1.4], [22.2, 16.2, 1.4]]);
        return [24, 18.6];
    },
    (s) => {
        s.yard(0, 0, 26, 22, 'grass');
        s.path([[13, 7], [13, 22]], 1.6);
        s.graves(2, 9, 6, 5, { dx: 1.7, dy: 2.6, kind: 'slab' }).graves(15, 9, 6, 5, { dx: 1.7, dy: 2.6, kind: 'cross' });
        s.wing(9.5, 1, 7, 6.5, 'grey', { ridge: 'y' }).cross(13, 6.3, 1.3);
        s.flat(2, 1.5, 5, 5, STONE.mid).wing(3, 2.5, 3, 3, 'stone', { kind: 'hip' });
        s.wall([[11.8, 22], [0.4, 22], [0.4, 0.4], [25.6, 0.4], [25.6, 22], [14.2, 22]]);
        s.trees([[22, 4, 1.8]]);
        return [26, 22.6];
    },
    (s) => {
        s.yard(0.5, 0.5, 15, 13, 'grass');
        s.graves(2, 2.5, 3, 4, { dx: 1.5, dy: 2.6, kind: 'cross' }).graves(10.5, 2.5, 3, 4, { dx: 1.5, dy: 2.6, kind: 'mound' });
        s.trees([[8, 5, 2.4]]).bench(6.6, 10.2, 2.4);
        s.hedge([[6.6, 13.6], [0.6, 13.6], [0.6, 0.6], [15.4, 0.6], [15.4, 13.6], [9.6, 13.6]]);
        return [16, 14.6];
    },
];

const ARENA = [
    (s) => {
        s.tiers(21, 16, 21, 16, 6, { rows: 5 });
        s.add(s.pen.shape(s.box(18.5, 27, 5, 5.2), STONE.light, { width: 2.6, amount: 0.3 }) + s.pen.shape(s.box(19.6, 27.5, 2.8, 4.4), '#3b3632', { width: 1.6, amount: 0.2 }));
        s.flagpole(6, 4, '#b0413e').flagpole(34, 4, '#b0413e').flagpole(21, 0.6, '#d9b45f');
        return [42, 32.6];
    },
    (s) => {
        const ring = Array.from({ length: 8 }, (_, i) => [11 + 9.5 * Math.cos(((i + 0.5) * Math.PI) / 4), 10.5 + 9.5 * Math.sin(((i + 0.5) * Math.PI) / 4)]);
        s.area(ring, 'sand');
        s.planks(4, 0.4, 14, 1.4).planks(0.3, 6, 1.4, 9, WOOD.mid).planks(20.3, 6, 1.4, 9, WOOD.mid);
        s.fence([...ring.slice(2), ...ring.slice(0, 2)], { spacing: 0.9 });
        s.weaponRack(3.5, 17, 2.4).weaponRack(6.5, 4.5, 2.4).dummy(8, 9).dummy(14, 12).bench(16, 4, 2).shed(14, 17.5, 4.5, 3, 'brown', 'right');
        return [22, 21];
    },
    (s) => {
        s.tiers(15, 16, 15, 15, 5, { rows: 4, spokes: 20 });
        s.wing(10.5, 0, 9, 3.2, 'crimson').flagpole(3, 4, '#3f6fa8').flagpole(27, 4, '#3f6fa8').flagpole(3, 28, '#3f6fa8').flagpole(27, 28, '#3f6fa8');
        s.add(s.pen.shape(s.box(13, 28.2, 4, 3.6), STONE.light, { width: 2.6, amount: 0.3 }) + s.pen.shape(s.box(13.9, 28.6, 2.2, 2.8), '#3b3632', { width: 1.6, amount: 0.2 }));
        return [30, 32];
    },
];

const BATHHOUSE = [
    (s) => {
        s.yard(4.2, 4.2, 13.6, 9.6, 'paving');
        s.pool(6, 5.4, 10, 7.2).columns(5, 4.9, 12, 6, 0.35).columns(5, 13.2, 12, 6, 0.35);
        s.wing(0, 2.2, 4.5, 13.6, 'slate', { ridge: 'y' }).wing(17.5, 2.2, 4.5, 13.6, 'slate', { ridge: 'y' });
        s.wing(0, 0, 22, 4.5, 'slate', { kind: 'hip' }).wing(0, 13.5, 22, 4.5, 'slate', { kind: 'hip' }).chimney(4, 1.5).chimney(18, 1.5);
        s.add(s.pen.shape(s.box(9.6, 13.4, 2.8, 4.8), STONE.light, { width: 2.6, amount: 0.4 })).sign(15, 18, ICON.drop);
        return [22, 19.5];
    },
    (s) => {
        s.wing(0, 3, 6, 9, 'copper', { kind: 'hip' }).wing(14, 3, 6, 9, 'copper', { kind: 'hip' }).dome(10, 7.5, 5, 'copper', 16);
        s.yard(1, 13, 18, 6, 'paving');
        s.pool(7.5, 13.5, 5, 5, { round: true }).bench(2, 15, 2.2).bench(15.8, 15, 2.2).chimney(3, 5);
        return [20, 19.5];
    },
    (s) => {
        s.yard(10.7, 0.4, 6.5, 7.8, 'grass');
        s.tub(12.6, 2.4, 1.3).tub(15.4, 5, 1.1).logs(11.2, 5.8, 1.8, 1.1).rack(14.2, 0.9, 2.6, ['#f6f1e6', '#f6f1e6', '#f6f1e6']);
        s.wing(0, 0, 11, 8, 'brown').chimney(2.5, 2.5).chimney(8.5, 2.5).door(3.5, 8).sign(7.5, 8, ICON.drop);
        return [17.5, 9.5];
    },
];

const BARRACKS = [
    (s) => {
        s.yard(6, 6, 18, 16, 'earth');
        [[9, 9], [12, 9], [15, 9], [9, 12], [12, 12], [15, 12]].forEach(([x, y]) => s.dummy(x, y));
        s.weaponRack(17.5, 17.5, 3.5).weaponRack(7.5, 17.5, 3.5).target(19.5, 10, 1).target(19.5, 13.5, 1).flagpole(12, 20, '#b0413e');
        s.wing(0, 3, 6, 19, 'slate', { ridge: 'y' }).wing(24, 3, 6, 19, 'slate', { ridge: 'y' }).wing(0, 0, 30, 6, 'slate', { kind: 'hip' }).chimney(5, 2).chimney(25, 2);
        s.wall([[6, 23], [12.8, 23]], { thick: 1 }).wall([[17.2, 23], [24, 23]], { thick: 1 }).wing(0, 19.5, 6, 5, 'charcoal', { kind: 'hip' }).wing(24, 19.5, 6, 5, 'charcoal', { kind: 'hip' });
        return [30, 25];
    },
    (s) => {
        s.yard(0.3, 8.5, 25.4, 10, 'earth');
        s.fence([[11, 18.6], [0.3, 18.6], [0.3, 8.6]]).fence([[15, 18.6], [25.7, 18.6], [25.7, 8.6]]);
        [[3, 11], [6, 11], [9, 11]].forEach(([x, y]) => s.dummy(x, y));
        s.target(16, 11, 1).target(19.5, 11, 1).target(23, 11, 1).weaponRack(3, 15.5, 3.2).weaponRack(8, 15.5, 3.2).bales([[18, 15], [19.5, 15.4]], PALETTE_STRAW).dummy(4, 13.5).dummy(7, 13.5);
        s.wing(0, 0, 26, 8.5, 'charcoal', { kind: 'hip' }).chimney(5, 3).chimney(13, 3).chimney(21, 3);
        return [26, 19.2];
    },
    (s) => {
        s.yard(1, 1, 30, 26, 'earth');
        s.wing(4, 4, 10, 7, 'slate').chimney(7, 6).wing(18, 4, 10, 12, 'charcoal', { kind: 'hip' }).flagpole(10, 17, '#b0413e').dummy(5, 20).dummy(8, 20).dummy(11, 20).dummy(5, 23).dummy(8, 23).weaponRack(20, 21, 3.5).target(26, 21, 1);
        s.wall([[13.8, 27.4], [1, 27.4], [1, 1], [31, 1], [31, 27.4], [18.2, 27.4]], { thick: 1 });
        [[1.5, 1.5], [30.5, 1.5], [1.5, 26.9], [30.5, 26.9]].forEach(([x, y]) => s.cone(x, y, 2.3, 'charcoal', { merlons: true, finial: false }));
        return [32, 29];
    },
];

const THEATER = [
    (s) => {
        s.yard(0.5, 0.5, 25, 16, 'grass');
        const [cx, cy] = s.p([13, 4]);
        const arc = (r) => Array.from({ length: 21 }, (_, i) => [cx + r * PX * Math.cos((i / 20) * Math.PI), cy + r * PX * Math.sin((i / 20) * Math.PI)]);
        [12, 10.5, 9, 7.5, 6].forEach((r, i) => s.add(s.pen.line(arc(r), { width: 1.1 * PX + 4, amount: 0.4 }) + s.pen.line(arc(r), { width: 1.1 * PX, amount: 0.4, stroke: i % 2 ? STONE.top : STONE.light })));
        s.planks(7, 1.6, 12, 3.2, WOOD.light).wing(6, 0, 14, 2, 'crimson').flagpole(4, 1.5, '#d9b45f').flagpole(22, 1.5, '#d9b45f');
        return [26, 16.6];
    },
    (s) => {
        s.wing(2, 5, 18, 12, 'crimson', { kind: 'hip' }).wing(6.5, 0, 9, 7, 'charcoal', { kind: 'hip' });
        s.steps(5, 17, 12, 2, 3).columns(5.2, 17.6, 11.6, 6).flagpole(1, 15, '#d9b45f').flagpole(20.4, 15, '#d9b45f').sign(19, 17, ICON.mask);
        return [22, 20];
    },
    (s) => {
        const [cx, cy] = s.p([11, 11]);
        const ring = Array.from({ length: 17 }, (_, i) => [cx + 9 * PX * Math.cos((i / 16) * Math.PI * 2), cy + 9 * PX * Math.sin((i / 16) * Math.PI * 2)]);
        s.area(Array.from({ length: 16 }, (_, i) => [11 + 7 * Math.cos((i / 16) * Math.PI * 2), 11 + 7 * Math.sin((i / 16) * Math.PI * 2)]), 'earth');
        s.add(s.pen.line(ring, { width: 4 * PX + 5, amount: 0.4 }) + s.pen.line(ring, { width: 4 * PX, amount: 0.4, stroke: '#d8bd85' })
            + s.pen.line(ring, { width: 1.6, amount: 0.6, stroke: '#9a7a45' }));
        s.planks(7.5, 3.8, 7, 3.5).wing(7, 0.6, 8, 3.2, 'ochre').flagpole(11, 0.4, '#b0413e');
        s.add(s.pen.shape(s.box(9.6, 18.5, 2.8, 2.4), '#3b3632', { width: 2, amount: 0.2 })).sign(15, 20.5, ICON.mask);
        return [22, 22.6];
    },
];

const STABLE = [
    (s) => {
        s.yard(18.6, 0.4, 9, 9, 'grass');
        s.horse(21.5, 3, 20).horse(25, 6.5, -150, '#c9b08a').hay(25.5, 2.2, 0.9).trough(19.5, 7.3, 2, 0.6);
        s.fence([[18.6, 0.4], [27.6, 0.4], [27.6, 9.4], [18.6, 9.4]]);
        s.wing(0, 1, 18, 7, 'brown').door(4, 8).door(9, 8).door(14, 8).sign(16.2, 8, ICON.horseshoe);
        return [28, 10];
    },
    (s) => {
        s.yard(0.3, 6.3, 10, 10.4, 'earth');
        s.horse(4, 9, 0).horse(6, 12.8, 180, '#3b2a22').trough(1, 14.6, 2.4, 0.6).hay(8, 9, 0.9);
        s.wing(0, 0, 16, 6.5, 'umber').wing(10, 3, 6, 14, 'umber', { ridge: 'y' }).fence([[0.3, 6.5], [0.3, 16.8], [6.5, 16.8]]);
        s.sign(13, 17, ICON.horseshoe);
        return [16, 18.4];
    },
    (s) => {
        s.yard(0.3, 0.3, 19.4, 7.6, 'grass');
        s.fence([[0.3, 7.9], [0.3, 0.3], [19.7, 0.3], [19.7, 7.9]]);
        s.horse(4, 3, 10, '#8a5a3a').horse(9, 5, 170, '#ece4d8').horse(14, 2.8, -15, '#3b2a22').hay(17.6, 5.5, 1);
        s.wing(0, 8, 20, 7, 'slate', { kind: 'half' }).chimney(3, 10).door(6, 15).door(13, 15).cart(17.5, 16.6, 0, 'hay');
        return [22, 17.6];
    },
];

const BREWERY = [
    (s) => {
        s.cone(3.2, 2.8, 2.6, 'red').wing(0, 3, 16, 10, 'olive').chimney(12, 5);
        s.vat(19, 3.4, 2.2).vat(19.6, 8.6, 2).barrels([[17, 12.6], [18.2, 13.2], [19.4, 12.6], [20.6, 13.2]]);
        s.door(4.5, 13).sign(10, 13, ICON.barrel);
        return [22, 14.6];
    },
    (s) => LAYOUT.court(s, { w: 22, h: 20, t: 5, color: 'umber', props: PROPS.brewyard, icon: 'barrel', kind: 'half' }),
    (s) => {
        s.yard(11.6, 0.4, 8.4, 8, 'grass');
        s.vines(12.2, 0.8, 7.4, 5.2, '#9ac46a').barrels([[12.8, 7.3], [13.8, 7.6], [14.8, 7.3]]);
        s.wing(0, 0, 11, 8, 'ochre').chimney(2.5, 2.5).vat(9.5, 9.9, 1.1).door(3.5, 8).sign(6.6, 8, ICON.barrel);
        return [20, 11];
    },
];

const SHIPPING = [
    (s) => {
        s.water(0, 0, 24, 5).pier(14.6, 5, 2.4, 5).boat(7, 2.3, 9, 0);
        s.wing(0, 6, 12, 7, 'slate').chimney(3, 8).door(4, 13).sign(9, 13, ICON.anchor);
        PROPS.shipping(s, 13, 6.5, 10, 6);
        return [24, 14.6];
    },
    (s) => {
        s.water(0, 0, 22, 5).boat(5, 2.5, 8, 0);
        s.wing(0, 5.6, 15, 8, 'grey', { kind: 'half' }).chimney(12, 7.5).crane(18, 7.5, 3.4).crates([[16.4, 10.4], [17.4, 11.4], [19.6, 10.6]]);
        s.door(5, 13.6).sign(10, 13.6, ICON.anchor);
        return [22, 15.2];
    },
    (s) => {
        s.water(0, 0, 16, 5).pier(9.4, 5, 2, 4.4).boat(4, 2, 4.2, 10).boat(13.6, 2.4, 4, -12);
        s.wing(0, 5.6, 8, 6, 'red').chimney(2, 7.5).door(3, 11.6).sign(6, 11.6, ICON.anchor).barrels([[10, 7.5], [11, 8.2]]).crates([[12.2, 7.2]], 0.8);
        return [16, 13.2];
    },
];

const SHIPYARD = [
    (s) => {
        s.water(0, 0, 26, 4);
        s.add(s.pen.shape(s.box(8, 3.4, 10, 15), WOOD.mid, { width: 2.6, amount: 0.4 }) + s.pen.paint(s.box(8, 3.4, 10, 15), WOOD.dark, 40, { length: 12, angle: Math.PI / 2, spread: 0.1, opacity: 0.4 }));
        s.boat(13, 11, 12, -90, true).crane(21.5, 8, 3.5).planks(20, 13, 5, 2.4).logs(1, 5, 5, 2);
        s.wing(0, 12, 7, 6.5, 'brown').chimney(2, 14).door(3.5, 18.5).sign(5.5, 18.5, ICON.anchor);
        return [26, 20];
    },
    (s) => {
        s.water(0, 0, 24, 4).boat(9, 4.4, 7.6, -90, true);
        s.wing(2, 6, 14, 12, 'charcoal', { ridge: 'y' }).planks(17.5, 5, 5.5, 2.6).planks(17.5, 9, 5.5, 2.6, WOOD.mid).logs(17.5, 13, 5, 2);
        s.door(9, 18).sign(14, 18, ICON.anchor);
        return [24, 19.5];
    },
    (s) => {
        s.yard(9.6, 0.4, 9, 8, 'sand');
        s.boat(13.5, 2.4, 6, 0).boat(14, 6, 5, 0, true).planks(10, 7.2, 4, 0.8);
        s.wing(0, 0, 10, 7.5, 'brown').chimney(2.5, 2.5).door(3, 7.5).sign(7, 7.5, ICON.anchor);
        return [19, 9.2];
    },
];

const INFRASTRUCTURE = [
    (s) => {
        s.add(s.pen.shape(s.box(1, 1, 8, 8), STONE.mid, { amount: 0.6 })).tub(5, 5, 3.4);
        s.wing(10, 3, 6, 5.5, 'grey').chimney(12, 4.5).door(13, 8.5).sign(15, 8.5, ICON.hammer);
        s.add(s.pen.line([s.p([8, 7]), s.p([10.5, 9.5]), s.p([10.5, 11])], { width: 4, stroke: '#5b5957' })).trough(9.4, 11, 2.4, 0.7);
        return [16.5, 12];
    },
    (s) => {
        s.pool(0.5, 0.5, 10, 7).flat(0.5, 0.5, 5, 7, STONE.mid);
        s.wing(11.5, 1, 6, 6, 'slate', { kind: 'hip' }).chimney(13, 3).trough(1, 9, 3, 0.8).trough(6, 9, 3, 0.8).well(14.5, 9.5, 1);
        s.door(13.2, 7).sign(16.4, 7, ICON.hammer);
        return [18, 11];
    },
    (s) => {
        s.yard(15.6, 0.4, 5, 10, 'earth');
        s.wing(0, 0, 16, 9, 'grey', { kind: 'half' }).chimney(4, 3).crane(17.5, 3, 2.8).crates([[16.2, 6.5], [17.4, 7.4], [18.8, 6.6]]).cart(18, 9.6, 0, 'barrels');
        s.door(5, 9).door(10, 9).sign(13, 9, ICON.hammer);
        return [21, 11];
    },
];

const UNIVERSITY = [
    (s) => {
        LAYOUT.court(s, { w: 30, h: 26, t: 6, color: 'slate', props: PROPS.cloister, kind: 'hip' });
        s.cone(3.5, 22.5, 3.2, 'copper', { merlons: true }).wing(13.5, 0.4, 3, 3, 'charcoal', { kind: 'hip' });
        s.steps(13, 26, 4, 1.4).sign(21, 26, ICON.owl);
        return [30, 27.6];
    },
    (s) => {
        s.wing(0, 3, 28, 9.5, 'slate', { kind: 'hip' }).flat(9.5, 3, 9, 9.5).dome(14, 7.75, 4.3, 'copper');
        s.chimney(3, 6).chimney(25, 6).steps(11, 12.5, 6, 1.6).columns(11.2, 13.1, 5.6, 4).trees([[3.5, 14.5, 1.3], [24.5, 14.5, 1.3]]);
        return [28, 16];
    },
    (s) => {
        s.yard(10.4, 0.4, 13.2, 9.6, 'grass');
        s.flat(15, 1, 8, 8).dome(19, 5, 3.3, 'purple', 8).bench(11.5, 6.5, 2.2).trees([[12.6, 2.6, 1.4]]);
        s.wing(0, 0, 10.5, 18, 'red', { ridge: 'y' }).wing(0, 10, 24, 8, 'red', { kind: 'hip' }).chimney(5, 3).chimney(18, 13);
        s.steps(13, 18, 4, 1.4).sign(20, 18, ICON.book);
        return [24, 19.6];
    },
];

const TEACHING_WING = [
    (s) => {
        s.wing(0, 0, 24, 8, 'red', { kind: 'hip' }).chimney(4, 2.5).chimney(20, 2.5);
        s.columns(0.6, 8.6, 22.8, 10, 0.34).bed(1, 9.6, 6, 1.6, LEAF.light, '#f0d060').bed(17, 9.6, 6, 1.6, LEAF.light, '#f0d060').door(12, 8).sign(9, 8, ICON.book);
        return [24, 11.6];
    },
    (s) => {
        s.yard(0.4, 0.4, 13, 9.6, 'paving');
        s.bench(1.5, 3, 2.2).bench(1.5, 7, 2.2).trees([[9.5, 4.5, 1.6]]);
        s.wing(13, 0, 7, 17, 'sage', { ridge: 'y' }).wing(0, 10, 20, 7, 'sage', { kind: 'hip' }).wing(15.5, 3, 2, 2, 'charcoal', { kind: 'hip' }).chimney(4, 12.5);
        s.door(6, 17).sign(10, 17, ICON.bell);
        return [20, 18.6];
    },
    (s) => {
        s.yard(0.4, 6, 19.2, 4, 'grass');
        s.bed(1.5, 7, 5, 2, LEAF.light, '#e6a4c0').bed(13.5, 7, 5, 2, LEAF.light, '#e6a4c0');
        s.wing(0, 0, 20, 6, 'brown', { kind: 'hip' }).wing(0, 10, 20, 6, 'brown', { kind: 'hip' }).wing(8, 4.5, 4, 7, 'brown', { ridge: 'y' });
        s.chimney(3, 2).chimney(17, 12).door(5, 16).sign(15, 16, ICON.book);
        return [20, 17.6];
    },
];

const SCHOOL = [
    (s) => {
        s.wing(0, 0, 16, 8, 'red', { kind: 'half' }).wing(7, 2.8, 2.4, 2.4, 'charcoal', { kind: 'hip' }).chimney(3, 2.5);
        s.yard(0.3, 8, 15.4, 6, 'earth');
        s.trees([[3, 11, 1.5]]).bench(8, 10, 2.2).bench(8, 12.4, 2.2).fence([[5, 14], [0.3, 14], [0.3, 8]]).fence([[11, 14], [15.7, 14], [15.7, 8]]);
        s.door(13, 8).sign(13.2, 14, ICON.bell);
        return [16, 15.6];
    },
    (s) => LAYOUT.court(s, { w: 20, h: 18, t: 4.5, color: 'ochre', props: PROPS.schoolyard, icon: 'bell', turret: true, ground: 'earth' }),
    (s) => {
        s.yard(13.7, 0.4, 6.5, 8, 'grass');
        s.bed(14.2, 1, 5.4, 2.8, LEAF.light, '#f0d060').bed(14.2, 4.6, 5.4, 2.8, '#8fae5f');
        s.wing(0, 0, 14, 8.5, 'slate', { kind: 'hip' }).wing(6, 3.2, 2.2, 2.2, 'charcoal', { kind: 'hip' }).chimney(11, 2.5);
        s.door(4, 8.5).sign(10, 8.5, ICON.bell);
        return [20.5, 10];
    },
];

const CLAN_HOUSE = [
    (s) => {
        s.wing(0, 2, 24, 9, 'ochre', { kind: 'half' });
        [[0.3, 1.8], [23.7, 22.2]].forEach(([a, b]) => s.add(s.pen.line([s.p([a, 4.6]), s.p([b, 8.4])], { width: 3.4, stroke: WOOD.dark }) + s.pen.line([s.p([a, 8.4]), s.p([b, 4.6])], { width: 3.4, stroke: WOOD.dark })));
        s.firepit(12, 13.4, 1.2).flagpole(4, 12.5, '#b0413e').flagpole(19, 12.5, '#3f6fa8').door(8, 11).door(16, 11);
        return [24, 15];
    },
    (s) => {
        const ring = Array.from({ length: 14 }, (_, i) => [14 + 12.5 * Math.cos((i / 14) * Math.PI * 2), 12 + 10.5 * Math.sin((i / 14) * Math.PI * 2)]);
        s.area(ring, 'earth');
        s.wing(6, 2.5, 16, 7, 'brown', { kind: 'half' }).wing(3, 11, 6, 5, 'ochre').wing(19, 11, 6, 5, 'ochre').firepit(14, 14.5, 1.2).statue(14, 19, 1);
        const gate = ring.findIndex(([, y]) => y > 21);
        s.fence([...ring.slice(gate + 1), ...ring.slice(0, gate)], { spacing: 0.8 });
        return [28, 23];
    },
    (s) => {
        s.wing(0, 0, 8, 8, 'charcoal', { kind: 'hip' }).wing(8, 1, 14, 8, 'red').chimney(18, 3);
        s.shields([[10, 9.8], [12, 9.8], [17, 9.8], [19, 9.8]]).door(14.5, 9).flagpole(2, 9.6, '#b0413e').flagpole(6, 9.6, '#d9b45f');
        return [22, 11];
    },
];

const CANTEEN = [
    (s) => {
        s.wing(0, 0, 20, 9, 'umber', { kind: 'hip' }).wing(20, 1, 6, 7, 'grey').chimney(22, 3).chimney(24.5, 6).chimney(4, 3);
        s.yard(0.4, 9, 19, 5.2, 'paving');
        s.longTable(1.5, 9.8, 7).longTable(11, 9.8, 7).door(10, 9).sign(23, 8, ICON.bowl);
        return [26, 14.6];
    },
    (s) => LAYOUT.court(s, { w: 22, h: 20, t: 4.5, color: 'brown', props: PROPS.canteen, icon: 'bowl', chimneys: true }),
    (s) => LAYOUT.side(s, { w: 16, d: 9, yw: 9, color: 'red', kind: 'hip', props: PROPS.canteen, icon: 'bowl', ground: 'paving', chimneys: true }),
];

const INFIRMARY = [
    (s) => LAYOUT.court(s, { w: 22, h: 20, t: 5, color: 'stone', props: PROPS.infirmary, icon: 'cross', facade: crossFlag }),
    (s) => {
        s.wing(0, 0, 20, 7, 'grey', { kind: 'hip' }).chimney(4, 2.5).chimney(16, 2.5);
        s.yard(0.4, 7, 19.2, 7.6, 'earth');
        [[1.5, 8.5], [8, 8.5], [14.5, 8.5]].forEach(([x, y]) => s.wing(x, y, 4, 4, 'stone', { kind: 'hip' }));
        s.flagpole(18.5, 13.6, '#4f9a5a').door(10, 7).sign(4, 14.6, ICON.cross);
        return [20, 16.2];
    },
    (s) => LAYOUT.side(s, { w: 10, d: 8, yw: 7, color: 'sage', props: PROPS.infirmary, icon: 'cross', fence: true }),
];

const MAGIC = [
    (s) => {
        s.runes(19.5, 5.5, 3.2).crystal(19.5, 5.5, 0.8);
        s.wing(6.5, 2, 9.5, 7, 'purple').chimney(13, 3.5).cone(4.2, 5, 4, 'purple', { merlons: true });
        s.door(9, 9).sign(13.5, 9, ICON.star).lanterns([[17, 9.4]], '#9fe3f0');
        return [23, 10.5];
    },
    (s) => LAYOUT.side(s, { w: 10, d: 8, yw: 7.5, color: 'purple', kind: 'hip', props: PROPS.crystals, icon: 'star', ground: 'grass' }),
    (s) => {
        s.yard(0.4, 0.4, 16, 15, 'paving');
        s.flat(3, 3, 10, 10, '#b9b0cc').dome(8, 8, 4, 'purple', 10).cone(3, 3, 1.8, 'slate', { merlons: true }).cone(13, 3, 1.8, 'slate', { merlons: true });
        s.crystal(2.5, 13.5, 0.6, '#c9a6f0').crystal(13.5, 13.5, 0.6).steps(6.5, 13, 3, 1.2).sign(11.5, 13.8, ICON.star);
        return [16.5, 16];
    },
];

const STALLS = [
    (s) => {
        s.awning(0, 0, 4.2, 2.6, '#3f6fa8');
        s.add(s.pen.shape(s.box(0.2, 2.9, 3.8, 0.8), WOOD.light, { width: 2, amount: 0.2 }));
        s.produce(0.4, 3.9, '#c4453a').produce(1.6, 3.9, '#e8a33a').produce(2.8, 3.9, '#6aa15f');
        return [4.4, 5];
    },
    (s) => {
        s.wing(0.2, 0.2, 4, 4, 'stone', { kind: 'hip' });
        s.add(s.pen.shape(s.box(0.6, 4.4, 3.2, 0.7), WOOD.light, { width: 2, amount: 0.2 })).bolts(0.2, 5.3, CLOTH.slice(0, 5));
        return [4.6, 6.8];
    },
    (s) => {
        s.awning(0, 0, 3.4, 2, '#5f8f4e');
        s.add(s.pen.shape(s.box(0.2, 2.2, 3, 0.7), WOOD.light, { width: 2, amount: 0.2 })).sacks([[0.8, 3.4], [2.4, 3.5]]);
        s.cart(4.6, 1.6, 90, 'barrels');
        return [5.8, 4.4];
    },
];

// Shop types: flag = shopTypeKey(label). Variants: [layout, roof colour, options] or an own composition.

const SHOP_TYPES = [
    { label: 'Taverne', icon: 'mug', props: PROPS.beergarden, variants: [['side', 'brown', { w: 13, d: 9, yw: 8, chimneys: true }], ['L', 'red', { w: 15, back: 8, props: PROPS.beergarden }], ['court', 'umber', { w: 18, h: 17, props: PROPS.brewyard }]] },
    { label: 'Restaurant', icon: 'plate', props: PROPS.terrace, variants: [['side', 'umber', { w: 12, d: 9, yw: 7 }], ['front', 'slate', { w: 12, yd: 6, kind: 'hip' }], ['awning', 'red', { w: 11, awningColor: '#5f8f4e', goods: ['#f1ead8', '#f1ead8', '#f1ead8'] }]] },
    { label: 'Freudenhaus', icon: 'heart', props: PROPS.lanternGarden, facade: lanternsAlong('#ff5a5a'), variants: [['side', 'crimson', { w: 14, d: 10, yw: 7, kind: 'hip' }], ['court', 'pink', { w: 18, h: 18 }], ['town', 'crimson', { w: 9, d: 12, gw: 6 }]] },
    { label: 'Badehaus', variants: BATHHOUSE },
    { label: 'Bogner', icon: 'bow', props: PROPS.range, variants: [['side', 'brown', { yw: 7.5 }], ['L', 'olive', { back: 7 }], ['shed', 'ochre', { sw: 7.5 }]] },
    { label: 'Rüstungsschmied', icon: 'shield', props: PROPS.armourYard, variants: [['shed', 'charcoal', { w: 10, sw: 7.5 }], ['L', 'slate', { w: 14, back: 7 }], ['side', 'grey', { w: 11, yw: 7.5, kind: 'hip', chimneys: true }]] },
    { label: 'Waffenschmied', icon: 'sword', props: PROPS.weapons, variants: [['shed', 'slate', { w: 10, sw: 7 }], ['side', 'charcoal', { w: 10, yw: 7, kind: 'half', chimneys: true }], ['front', 'umber', { w: 12, yd: 6 }]] },
    { label: 'Bibliothek', variants: LIBRARY },
    { label: 'Pfandleihe', icon: 'balls', props: PROPS.pawn, variants: [['town', 'umber', { gw: 5.5 }], ['side', 'grey', { w: 9, yw: 6, fence: true }], ['L', 'brown', { w: 12, back: 6 }]] },
    { label: 'Rüstungshändler', icon: 'helmet', props: PROPS.armourDisplay, variants: [['front', 'slate', { w: 12, yd: 6.5, kind: 'hip' }], ['awning', 'charcoal', { w: 11, yw: 5.5, awningColor: '#5b5957', goods: [STEEL, STEEL, '#c3c9cf', STEEL] }], ['side', 'red', { w: 10, yw: 7 }]] },
    { label: 'Schneider', icon: 'scissors', props: PROPS.cloth, variants: [['awning', 'pink', { awningColor: '#8a5aa0' }], ['side', 'sage', { w: 9, yw: 6 }], ['town', 'slate', { gw: 5 }]] },
    { label: 'Gemischwarenladen', icon: 'sack', props: PROPS.goods, variants: [['awning', 'brown', { w: 11, awningColor: '#5f8f4e', goods: ['#e6d8b5', '#c4453a', '#d9b45f', '#8a5a3a'] }], ['L', 'red', { w: 14, back: 6 }], ['shed', 'umber', { w: 11, sw: 6 }]] },
    { label: 'Kräuterhaus', icon: 'leaf', props: PROPS.herbs, variants: [['side', 'sage', { w: 9, d: 7, yw: 7, ground: 'grass', fence: true }], ['town', 'ochre', { gw: 6, w: 6.5, d: 10 }], ['front', 'olive', { w: 10, yd: 6.5, ground: 'grass' }]] },
    { label: 'Lebensmittel', icon: 'apple', props: PROPS.produce, variants: [['awning', 'red', { w: 11, awningColor: '#e8a33a', goods: ['#c4453a', '#e8a33a', '#6aa15f', '#d9c25a', '#8a5aa0'] }], ['side', 'ochre', { w: 10, yw: 6.5 }], ['L', 'brown', { w: 13, back: 6.5 }]] },
    { label: 'Bäckerei', icon: 'pretzel', props: PROPS.bakery, variants: [['side', 'red', { w: 10, d: 8, yw: 6.5, oven: true }], ['awning', 'ochre', { w: 10, yw: 6, awningColor: '#a87a4a', goods: ['#c98a45', '#d9a35f', '#b0773f'], oven: true }], ['L', 'brown', { w: 13, back: 6.5, oven: true }]] },
    { label: 'Tischler', icon: 'saw', props: PROPS.joinery, variants: [['shed', 'brown', { w: 9, sw: 7 }], ['side', 'umber', { w: 10, yw: 7 }], ['L', 'olive', { w: 14, back: 6.5 }]] },
    { label: 'Magische Gegenstände', variants: MAGIC },
    { label: 'Kutscher', icon: 'wheel', props: PROPS.coaches, variants: [['side', 'brown', { w: 10, yw: 8 }], ['L', 'umber', { w: 15, back: 7.5 }], ['front', 'red', { w: 12, yd: 7 }]] },
    { label: 'Zimmermann', icon: 'axe', props: PROPS.timber, variants: [['shed', 'umber', { w: 9, sw: 8 }], ['side', 'brown', { w: 9, yw: 8, d: 7 }], ['L', 'ochre', { w: 15, back: 7 }]] },
    { label: 'Instrumente', icon: 'lute', props: PROPS.instruments, variants: [['side', 'umber', { w: 9, yw: 6 }], ['town', 'slate', { gw: 5 }], ['awning', 'red', { w: 10, awningColor: '#8a5aa0', goods: ['#c98a45', '#b0413e', '#c98a45'] }]] },
    { label: 'Truhe', icon: 'chest', props: PROPS.chests, variants: [['shed', 'brown', { w: 9, sw: 6.5 }], ['side', 'olive', { w: 9, yw: 6 }], ['front', 'umber', { w: 11, yd: 5.5 }]] },
    { label: 'Bank', variants: BANK },
    { label: 'Friedhof', mapTypes: WITH_RUIN, variants: CEMETERY },
    { label: 'Rathaus', variants: TOWN_HALL },
    { label: 'Stallung', variants: STABLE },
    { label: 'Kaserne', mapTypes: WITH_RUIN, variants: BARRACKS },
    { label: 'Lazarett', variants: INFIRMARY },
    { label: 'Kirche', mapTypes: WITH_RUIN, variants: CHURCH },
    { label: 'Tätowierer', icon: 'anchor', props: PROPS.tattoo, facade: lanternsAlong('#ff9a5a'), variants: [['town', 'charcoal', { gw: 5 }], ['side', 'crimson', { w: 9, yw: 5.5 }], ['front', 'umber', { w: 10, yd: 5 }]] },
    { label: 'Chauffeure', icon: 'coach', props: PROPS.coachDepot, variants: [['side', 'slate', { w: 12, d: 8, yw: 8 }], ['court', 'grey', { w: 18, h: 17 }], ['L', 'charcoal', { w: 16, back: 8, bw: 5.5 }]] },
    { label: 'Barbier', icon: 'comb', props: PROPS.barber, facade: barberPole, variants: [['side', 'red', { w: 8, d: 7, yw: 5 }], ['awning', 'pink', { w: 9, awningColor: '#c0392b', goods: ['#f6f1e6', '#f6f1e6', '#f6f1e6'] }], ['town', 'slate', { gw: 4.5 }]] },
    { label: 'Schuster', icon: 'boot', props: PROPS.shoes, variants: [['side', 'brown', { w: 9, yw: 5.5 }], ['awning', 'umber', { w: 9, awningColor: '#6e4a2e', goods: ['#6e4a2e', '#3b2a22', '#8a5a3a'] }], ['town', 'red', { gw: 5 }]] },
    { label: 'Juwelier', icon: 'gem', props: PROPS.jewels, variants: [['front', 'slate', { w: 11, yd: 6, kind: 'hip' }], ['town', 'charcoal', { gw: 6, turret: true }], ['side', 'gold', { w: 10, yw: 6.5, kind: 'hip' }]] },
    { label: 'Spielhalle', icon: 'dice', props: PROPS.gaming, facade: lanternsAlong('#ffd36b'), variants: [['side', 'crimson', { w: 14, d: 10, yw: 8, kind: 'hip', chimneys: true }], ['court', 'umber', { w: 18, h: 17 }], ['front', 'gold', { w: 14, d: 9, yd: 7, kind: 'hip' }]] },
    { label: 'Theater', variants: THEATER },
    { label: 'Töpferei', icon: 'pot', props: PROPS.pottery, variants: [['side', 'red', { w: 9, yw: 7 }], ['shed', 'ochre', { w: 9, sw: 7 }], ['L', 'umber', { w: 13, back: 6.5 }]] },
    { label: 'Parfümerie', icon: 'flask', props: PROPS.perfume, variants: [['front', 'pink', { w: 11, yd: 6, kind: 'hip', ground: 'grass' }], ['town', 'purple', { gw: 6 }], ['side', 'sage', { w: 9, yw: 6.5, ground: 'grass' }]] },
    { label: 'Botenhaus', icon: 'letter', props: PROPS.messenger, variants: [['side', 'red', { w: 11, yw: 7 }], ['L', 'slate', { w: 14, back: 7 }], ['front', 'brown', { w: 12, yd: 7 }]] },
    { label: 'Bürstenbinder', icon: 'broom', props: PROPS.brushes, variants: [['side', 'umber', { w: 9, yw: 6 }], ['shed', 'ochre', { w: 9, sw: 6 }], ['town', 'grey', { gw: 5 }]] },
    { label: 'Tinteei', icon: 'quill', props: PROPS.ink, variants: [['side', 'slate', { w: 9, yw: 6.5 }], ['L', 'charcoal', { w: 13, back: 6 }], ['shed', 'umber', { w: 9, sw: 7 }]] },
    { label: 'Seifensieder', icon: 'bubbles', props: PROPS.soap, variants: [['shed', 'grey', { w: 9, sw: 7 }], ['side', 'sage', { w: 9, yw: 6.5 }], ['L', 'olive', { w: 13, back: 6.5 }]] },
    { label: 'Knöpferei', icon: 'button', props: PROPS.buttons, variants: [['town', 'brown', { gw: 5.5 }], ['side', 'pink', { w: 9, yw: 6 }], ['front', 'slate', { w: 10, yd: 5.5 }]] },
    { label: 'Stofferei', icon: 'yarn', props: PROPS.fabric, variants: [['side', 'olive', { w: 10, yw: 7 }], ['L', 'sage', { w: 14, back: 6 }], ['awning', 'slate', { w: 11, awningColor: '#3f6fa8', goods: CLOTH }]] },
    { label: 'Filzerei', icon: 'yarn', props: PROPS.felt, variants: [['shed', 'sage', { w: 9, sw: 7 }], ['side', 'ochre', { w: 9, yw: 7 }], ['L', 'brown', { w: 13, back: 6.5 }]] },
    { label: 'Apotheke', icon: 'mortar', props: PROPS.apothecary, variants: [['side', 'sage', { w: 10, d: 8, yw: 7 }], ['town', 'slate', { gw: 6 }], ['front', 'red', { w: 11, yd: 6.5, kind: 'hip' }]] },
    { label: 'Haustierbedarf', icon: 'paw', props: PROPS.pets, variants: [['side', 'sage', { w: 9, yw: 7, fence: true }], ['front', 'ochre', { w: 11, yd: 6 }], ['L', 'red', { w: 13, back: 6 }]] },
    { label: 'Metzgerei', icon: 'cleaver', props: PROPS.butcher, variants: [['side', 'red', { w: 10, yw: 7 }], ['L', 'grey', { w: 14, back: 6.5 }], ['awning', 'brown', { w: 10, awningColor: '#b0413e', goods: ['#c8605a', '#d88078', '#c8605a', '#e8c0a0'] }]] },
    { label: 'Wilderei', icon: 'antler', props: PROPS.game, variants: [['side', 'umber', { w: 9, yw: 7 }], ['shed', 'brown', { w: 9, sw: 7 }], ['front', 'olive', { w: 11, yd: 6 }]] },
    { label: 'Mensa', variants: CANTEEN },
    { label: 'Universitätstrakt', mapTypes: ['CITY'], variants: UNIVERSITY },
    { label: 'Massagehaus', icon: 'lotus', props: PROPS.massage, variants: [['side', 'pink', { w: 10, yw: 7, kind: 'hip' }], ['court', 'sage', { w: 17, h: 16 }], ['front', 'umber', { w: 11, yd: 6.5, kind: 'hip' }]] },
    { label: 'Schulhaus', icon: 'bell', props: PROPS.schoolyard, variants: [['front', 'ochre', { w: 10, yd: 6, turret: true }], ['side', 'red', { w: 10, yw: 7, turret: true, fence: true }], ['town', 'slate', { gw: 6, turret: true }]] },
    { label: 'Werft', variants: SHIPYARD },
    { label: 'Brauerei', variants: BREWERY },
    { label: 'Trankbrauer', icon: 'flask', props: PROPS.potions, variants: [['side', 'purple', { w: 9, yw: 7 }], ['shed', 'sage', { w: 9, sw: 7 }], ['town', 'olive', { gw: 6 }]] },
    { label: 'Arena', mapTypes: WITH_RUIN, variants: ARENA },
    { label: 'Clanhaus', variants: CLAN_HOUSE },
    { label: 'Tierhandel', icon: 'sheep', props: PROPS.animals, variants: [['side', 'brown', { w: 9, yw: 9, d: 8 }], ['L', 'ochre', { w: 15, back: 8, bw: 5 }], ['front', 'umber', { w: 12, yd: 8 }]] },
    { label: 'Schatzladen', icon: 'crown', props: PROPS.treasure, variants: [['front', 'gold', { w: 11, yd: 6, kind: 'hip' }], ['town', 'purple', { gw: 6 }], ['side', 'charcoal', { w: 10, yw: 6.5, kind: 'hip' }]] },
    { label: 'Weinladen', icon: 'grape', props: PROPS.wine, variants: [['side', 'red', { w: 10, yw: 8 }], ['L', 'ochre', { w: 14, back: 7 }], ['front', 'pink', { w: 11, yd: 7 }]] },
    { label: 'Schmied', icon: 'horseshoe', props: PROPS.smith, variants: [['shed', 'slate', { w: 9, sw: 7.5 }], ['side', 'charcoal', { w: 10, yw: 7 }], ['L', 'grey', { w: 14, back: 7, chimneys: true }]] },
    { label: 'Infrastruktur', variants: INFRASTRUCTURE },
    { label: 'Schiffahrt ', variants: SHIPPING },
    { label: 'Schwarzmarkt', icon: 'eye', props: PROPS.blackmarket, variants: [['side', 'charcoal', { w: 9, yw: 7 }], ['L', 'umber', { w: 13, back: 7 }], ['shed', 'grey', { w: 8, sw: 7, shedColor: 'charcoal' }]] },
    { label: 'Lederer', icon: 'hide', props: PROPS.tannery, variants: [['side', 'brown', { w: 9, yw: 6.5 }], ['shed', 'umber', { w: 9, sw: 6.5 }], ['L', 'olive', { w: 14, back: 6.5 }]] },
    { label: 'Lehrtrakt', mapTypes: ['CITY'], variants: TEACHING_WING },
    { label: 'Schule', variants: SCHOOL },
    { label: 'Marktstand', mapTypes: OUTDOOR, size: STALL_SIZE, variants: STALLS },
];

// Build

function drawVariant(type, variant, key) {
    const scene = new Scene(new Pen(key, seedOf(key)));
    const [w, h] = typeof variant === 'function'
        ? variant(scene)
        : LAYOUT[variant[0]](scene, { icon: type.icon, props: type.props, facade: type.facade, color: variant[1], ...variant[2] });
    return scene.finish(w, h);
}

function buildStamps() {
    const hashes = new Set();
    const stamps = SHOP_TYPES.flatMap((type) => {
        const flag = shopTypeKey(type.label);
        if (type.variants.length < MIN_VARIANTS) throw new Error(`Zu wenige Varianten für ${flag}`);
        return type.variants.map((variant, i) => {
            const key = `hd-shop-${flag}-${i + 1}`;
            const { body, width, height } = drawVariant(type, variant, key);
            const hash = createHash('sha1').update(body.replaceAll(key, '')).digest('hex');
            if (hashes.has(hash)) throw new Error(`Doppelter Stempel: ${key}`);
            hashes.add(hash);
            const limits = type.size ?? SIZE_LIMITS;
            return {
                key, name: `${type.label.trim()} ${i + 1}`, section: 'BUILDING', mapTypes: type.mapTypes ?? SETTLEMENT,
                size: sizeRange(width, height, limits), cells: cells(width, height), flag, body,
            };
        });
    });
    if (stamps.length > MAX_STAMPS) throw new Error(`Zu viele Stempel: ${stamps.length} > ${MAX_STAMPS}`);
    return stamps;
}

export const shopTypeStamps = buildStamps();

/** Flags of all shop types with stamps (for tests and the generator documentation). */
export const SHOP_TYPE_FLAGS = SHOP_TYPES.map((type) => shopTypeKey(type.label));
