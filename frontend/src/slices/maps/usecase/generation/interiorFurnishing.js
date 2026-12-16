// Furniture of the rooms of the interior generator. Stamps lie axis-parallel (0, 90, 180, 270 degrees); the picture
// top of a wall stamp points to the wall, the seat side of a chair to its table. Every placed stamp blocks its box,
// so nothing overlaps; doors keep a free zone on both sides. Meters; pure functions.

import { ELEMENT_TYPE } from '../mapDocument.js';
import { DOOR_WIDTH_M } from './interiorLayout.js';

// Inner edge of a room: half the wall width (0.5 m) and a small gap.
const ROOM_INSET_M = 0.3;
const DOOR_FREE_DEPTH_M = 1.2;
const DOOR_FREE_SIDE_M = 0.2;
const WINDOW_FREE_DEPTH_M = 0.4;
const ITEM_GAP_M = 0.2;
const SEAT_GAP_M = 0.02;
const SEAT_SPACING_M = 0.15;
const BEHIND_COUNTER_M = 1;
const WALL_STEP_M = 0.25;
const ON_TABLE_INSET_M = 0.15;
const ATTEMPTS = 40;
const MAX_COUNTERS = 2;
const MAX_ON_TABLE = 3;
const MAX_SEATS_PER_SIDE = 3;
const MAX_SEATS_PER_END = 2;
const MAX_TABLES = 6;
const AREA_PER_TABLE_M2 = 14;
const MAX_PEWS = 12;
const PEW_ROW_GAP_M = 0.6;
const PEW_AISLE_M = 1.2;
const ALTAR_SPACE_M = 3;

/** Picture top towards the wall: top 0, right 90, bottom 180, left 270 degrees (clockwise). */
const SIDE = Object.freeze({ TOP: 0, RIGHT: 90, BOTTOM: 180, LEFT: 270 });
const ALL_SIDES = [SIDE.TOP, SIDE.RIGHT, SIDE.BOTTOM, SIDE.LEFT];
// The front door is in the bottom wall: altar, stage and throne go to the opposite wall.
const HEAD_OF_ROOM = new Set(['altar', 'stage', 'throne']);
// One seat in front: a desk is no dining table.
const SINGLE_SEAT_TABLES = new Set(['desk', 'schooldesk', 'maptable']);
const NO_SEAT_TABLES = new Set(['butcherblock']);

const thingOf = (entry) => entry.replace(/-\d+$/, '');
const footprint = (size, rotation) => (rotation % 180 === 0 ? { w: size.w, h: size.h } : { w: size.h, h: size.w });
const boxAt = (x, y, size) => ({ x0: x - size.w / 2, y0: y - size.h / 2, x1: x + size.w / 2, y1: y + size.h / 2 });
const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const inside = (box, area) => box.x0 >= area.x0 - 1e-9 && box.y0 >= area.y0 - 1e-9 && box.x1 <= area.x1 + 1e-9 && box.y1 <= area.y1 + 1e-9;

/** State of the furnishing of one building: blocked boxes, the stamps and the furniture missing in the library. */
export function createFurnishing({ catalog, random, newId }) {
    return { catalog, random, newId, occupied: [], stamps: [], missing: new Set() };
}

/** Blocks a zone on both sides of every door, so no furniture stands in the way. */
export function keepDoorsFree(furnishing, doors) {
    const along = DOOR_WIDTH_M / 2 + DOOR_FREE_SIDE_M;
    doors.forEach(({ center: [x, y], vertical }) => {
        furnishing.occupied.push(vertical
            ? { x0: x - DOOR_FREE_DEPTH_M, y0: y - along, x1: x + DOOR_FREE_DEPTH_M, y1: y + along }
            : { x0: x - along, y0: y - DOOR_FREE_DEPTH_M, x1: x + along, y1: y + DOOR_FREE_DEPTH_M });
    });
}

/** Blocks a narrow zone at every window, so no wall furniture stands in front of it. */
export function keepWindowsFree(furnishing, windows) {
    windows.forEach(({ center: [x, y], vertical, width }) => {
        furnishing.occupied.push(vertical
            ? { x0: x - WINDOW_FREE_DEPTH_M, y0: y - width / 2, x1: x + WINDOW_FREE_DEPTH_M, y1: y + width / 2 }
            : { x0: x - width / 2, y0: y - WINDOW_FREE_DEPTH_M, x1: x + width / 2, y1: y + WINDOW_FREE_DEPTH_M });
    });
}

const isFree = (furnishing, box, area) => inside(box, area) && !furnishing.occupied.some((other) => overlaps(other, box));

/** Size and asset of a furniture entry, or null (then it counts as missing). */
function itemOf(furnishing, entry) {
    const item = furnishing.catalog.itemOf(entry, furnishing.random);
    if (!item) furnishing.missing.add(thingOf(entry));
    return item;
}

function addStamp(furnishing, item, x, y, rotation, blocking = true) {
    furnishing.stamps.push({
        id: furnishing.newId(), type: ELEMENT_TYPE.STAMP, assetId: item.asset.id, x, y, w: item.w, h: item.h, rotation, opacity: 1,
    });
    if (blocking) furnishing.occupied.push(boxAt(x, y, footprint(item, rotation)));
}

const sideLength = (side, area) => (side % 180 === 0 ? area.x1 - area.x0 : area.y1 - area.y0);

/** Center of a stamp at the wall: offset along the wall, distance from the wall (space behind a counter). */
function wallCenter(side, area, offset, item, distance) {
    const along = offset + item.w / 2;
    const across = distance + item.h / 2;
    if (side === SIDE.TOP) return [area.x0 + along, area.y0 + across];
    if (side === SIDE.BOTTOM) return [area.x0 + along, area.y1 - across];
    if (side === SIDE.RIGHT) return [area.x1 - across, area.y0 + along];
    return [area.x0 + across, area.y0 + along];
}

/** Offsets along a wall, from a random start, so equal rooms do not look the same. */
function wallOffsets(random, length, itemLength) {
    const count = Math.floor((length - itemLength) / WALL_STEP_M) + 1;
    if (count <= 0) return [];
    const start = random.int(0, count - 1);
    return Array.from({ length: count }, (_, index) => ((start + index) % count) * WALL_STEP_M);
}

/** Puts a stamp against a wall; distance > 0 keeps the space between wall and stamp free. True when placed. */
function placeAtWall(furnishing, area, item, sides, distance = 0) {
    const { random } = furnishing;
    for (const side of sides) {
        for (const offset of wallOffsets(random, sideLength(side, area), item.w)) {
            const [x, y] = wallCenter(side, area, offset, item, distance);
            const reserved = { w: item.w, h: item.h + distance };
            const [rx, ry] = wallCenter(side, area, offset, reserved, 0);
            const box = boxAt(rx, ry, footprint(reserved, side));
            if (isFree(furnishing, box, area)) {
                addStamp(furnishing, item, x, y, side, false);
                furnishing.occupied.push(box);
                return true;
            }
        }
    }
    return false;
}

const shuffled = (random, items) => {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; --index) {
        const other = random.int(0, index);
        [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
};

function placeWallItems(furnishing, area, entries) {
    const heads = entries.filter((entry) => HEAD_OF_ROOM.has(thingOf(entry)));
    const others = entries.filter((entry) => !HEAD_OF_ROOM.has(thingOf(entry)));
    [...heads, ...others].forEach((entry) => {
        const item = itemOf(furnishing, entry);
        if (!item) return;
        const sides = HEAD_OF_ROOM.has(thingOf(entry)) ? [SIDE.TOP] : shuffled(furnishing.random, ALL_SIDES);
        placeAtWall(furnishing, area, item, sides);
    });
}

function placeCounters(furnishing, area, entries) {
    shuffled(furnishing.random, entries).slice(0, MAX_COUNTERS).forEach((entry) => {
        const item = itemOf(furnishing, entry);
        if (item) placeAtWall(furnishing, area, item, shuffled(furnishing.random, ALL_SIDES), BEHIND_COUNTER_M);
    });
}

/** Seat places around a table footprint: [{ x, y, rotation }], the seat side towards the table. */
function seatPlaces(x, y, table, seat, tableThing) {
    if (NO_SEAT_TABLES.has(tableThing)) return [];
    const front = (offset) => ({ x: x + offset, y: y + table.h / 2 + seat.h / 2 + SEAT_GAP_M, rotation: SIDE.BOTTOM });
    if (SINGLE_SEAT_TABLES.has(tableThing)) return [front(0)];
    const spread = (length, size, max) => {
        const count = Math.min(max, Math.floor(length / (size + SEAT_SPACING_M)));
        return Array.from({ length: count }, (_, index) => -length / 2 + (length / count) * (index + 0.5));
    };
    const back = (offset) => ({ x: x + offset, y: y - table.h / 2 - seat.h / 2 - SEAT_GAP_M, rotation: SIDE.TOP });
    const left = (offset) => ({ x: x - table.w / 2 - seat.h / 2 - SEAT_GAP_M, y: y + offset, rotation: SIDE.LEFT });
    const right = (offset) => ({ x: x + table.w / 2 + seat.h / 2 + SEAT_GAP_M, y: y + offset, rotation: SIDE.RIGHT });
    const along = spread(table.w, seat.w, MAX_SEATS_PER_SIDE);
    const ends = spread(table.h, seat.w, MAX_SEATS_PER_END);
    return [...along.map(back), ...along.map(front), ...ends.map(left), ...ends.map(right)];
}

function placeOnTable(furnishing, x, y, table, entries) {
    const { random } = furnishing;
    const count = entries.length === 0 ? 0 : random.int(1, MAX_ON_TABLE);
    for (let index = 0; index < count; ++index) {
        const item = itemOf(furnishing, random.pick(entries));
        const room = { w: table.w - 2 * ON_TABLE_INSET_M - Math.max(item?.w ?? 0, item?.h ?? 0), h: table.h - 2 * ON_TABLE_INSET_M - Math.max(item?.w ?? 0, item?.h ?? 0) };
        if (item && room.w > 0 && room.h > 0) {
            addStamp(furnishing, item, x + random.range(-room.w / 2, room.w / 2), y + random.range(-room.h / 2, room.h / 2),
                random.pick([SIDE.TOP, SIDE.RIGHT, SIDE.BOTTOM, SIDE.LEFT]), false);
        }
    }
}

/** A table with its seats and things on it; the whole group must find a free place. */
function placeTableGroup(furnishing, area, room) {
    const { random } = furnishing;
    const tableEntry = random.pick(room.tables);
    const table = itemOf(furnishing, tableEntry);
    if (!table) return false;
    const seat = room.seats.length > 0 ? itemOf(furnishing, random.pick(room.seats)) : null;
    const rotation = table.w === table.h ? SIDE.TOP : random.pick([SIDE.TOP, SIDE.RIGHT]);
    const placed = footprint(table, rotation);
    const margin = (seat ? Math.max(seat.w, seat.h) : 0) + ITEM_GAP_M;
    const group = { w: placed.w + 2 * margin, h: placed.h + 2 * margin };
    for (let attempt = 0; attempt < ATTEMPTS; ++attempt) {
        const x = random.range(area.x0 + group.w / 2, area.x1 - group.w / 2);
        const y = random.range(area.y0 + group.h / 2, area.y1 - group.h / 2);
        const box = boxAt(x, y, group);
        if (group.w <= area.x1 - area.x0 && group.h <= area.y1 - area.y0 && isFree(furnishing, box, area)) {
            if (seat) seatPlaces(x, y, placed, seat, thingOf(tableEntry)).forEach((place) => addStamp(furnishing, seat, place.x, place.y, place.rotation, false));
            addStamp(furnishing, table, x, y, rotation, false);
            placeOnTable(furnishing, x, y, placed, room.onTable);
            furnishing.occupied.push(box);
            return true;
        }
    }
    return false;
}

function placeTables(furnishing, area, room) {
    if (room.tables.length === 0) return;
    const roomArea = (area.x1 - area.x0) * (area.y1 - area.y0);
    const wanted = Math.min(MAX_TABLES, Math.max(1, Math.round(roomArea / AREA_PER_TABLE_M2)));
    for (let index = 0; index < wanted; ++index) placeTableGroup(furnishing, area, room);
}

/** Rows of pews facing the head of the room (top wall), with an aisle in the middle. */
function placePews(furnishing, area, entry) {
    const pew = itemOf(furnishing, entry);
    if (!pew) return;
    const centerX = (area.x0 + area.x1) / 2;
    const columns = [centerX - PEW_AISLE_M / 2 - pew.w / 2, centerX + PEW_AISLE_M / 2 + pew.w / 2];
    let placed = 0;
    for (let y = area.y0 + ALTAR_SPACE_M + pew.h / 2; y + pew.h / 2 <= area.y1 && placed < MAX_PEWS; y += pew.h + PEW_ROW_GAP_M) {
        columns.forEach((x) => {
            if (placed < MAX_PEWS && isFree(furnishing, boxAt(x, y, pew), area)) {
                // Seat side up: the people look at the altar.
                addStamp(furnishing, pew, x, y, SIDE.BOTTOM);
                ++placed;
            }
        });
    }
}

function placeFreely(furnishing, area, entry) {
    const { random } = furnishing;
    const item = itemOf(furnishing, entry);
    if (!item) return;
    for (let attempt = 0; attempt < ATTEMPTS; ++attempt) {
        const rotation = random.pick([SIDE.TOP, SIDE.RIGHT, SIDE.BOTTOM, SIDE.LEFT]);
        const size = footprint(item, rotation);
        const grown = { w: size.w + 2 * ITEM_GAP_M, h: size.h + 2 * ITEM_GAP_M };
        const x = random.range(area.x0 + grown.w / 2, area.x1 - grown.w / 2);
        const y = random.range(area.y0 + grown.h / 2, area.y1 - grown.h / 2);
        if (isFree(furnishing, boxAt(x, y, grown), area)) {
            addStamp(furnishing, item, x, y, rotation, false);
            furnishing.occupied.push(boxAt(x, y, grown));
            return;
        }
    }
}

/** Small things into the corners first, then along the walls. */
function placeScatter(furnishing, area, entries) {
    const { random } = furnishing;
    entries.forEach((entry) => {
        const item = itemOf(furnishing, entry);
        if (!item) return;
        const corners = shuffled(random, [[area.x0, area.y0, 1, 1], [area.x1, area.y0, -1, 1], [area.x1, area.y1, -1, -1], [area.x0, area.y1, 1, -1]]);
        const corner = corners.map(([cx, cy, dx, dy]) => [cx + dx * item.w / 2, cy + dy * item.h / 2])
            .find(([x, y]) => isFree(furnishing, boxAt(x, y, item), area));
        if (corner) addStamp(furnishing, item, corner[0], corner[1], SIDE.TOP);
        else placeAtWall(furnishing, area, item, shuffled(random, ALL_SIDES));
    });
}

function placeRug(furnishing, area, entries) {
    if (entries.length === 0) return;
    const item = itemOf(furnishing, furnishing.random.pick(entries));
    if (!item) return;
    const width = area.x1 - area.x0;
    const height = area.y1 - area.y0;
    const rotation = (item.w >= item.h) === (width >= height) ? SIDE.TOP : SIDE.RIGHT;
    const size = footprint(item, rotation);
    if (size.w + 1 <= width && size.h + 1 <= height) {
        // Under the furniture: it blocks nothing.
        addStamp(furnishing, item, (area.x0 + area.x1) / 2, (area.y0 + area.y1) / 2, rotation, false);
    }
}

export const innerArea = (rect) => ({
    x0: rect.x + ROOM_INSET_M, y0: rect.y + ROOM_INSET_M, x1: rect.x + rect.w - ROOM_INSET_M, y1: rect.y + rect.h - ROOM_INSET_M,
});

/** Furniture of one room in drawing order: rug, wall, counters, tables, pews, free-standing, small things. */
export function furnishRoom(furnishing, cell) {
    const area = innerArea(cell.rect);
    const { room } = cell;
    placeRug(furnishing, area, room.rugs);
    placeWallItems(furnishing, area, room.wall);
    placeCounters(furnishing, area, room.counters);
    placeTables(furnishing, area, room);
    room.center.filter((entry) => thingOf(entry) === 'pew').forEach((entry) => placePews(furnishing, area, entry));
    room.center.filter((entry) => thingOf(entry) !== 'pew').forEach((entry) => placeFreely(furnishing, area, entry));
    placeScatter(furnishing, area, room.scatter);
}
