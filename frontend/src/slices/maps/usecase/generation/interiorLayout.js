// Floor plan of the interior generator: the building rectangle is cut again and again (binary space partition).
// Every cut becomes an inner wall with one door, so every room is reachable. The main room touches the front wall
// (bottom edge of the map), which gets the entrance. Meters; pure functions.

export const SNAP_M = 0.5;
export const MIN_ROOM_M = 2.5;
export const DOOR_WIDTH_M = 1;
// Space between a door and a wall that meets the same wall line.
const DOOR_CLEARANCE_M = 0.4;
const CUT_JITTER = 0.08;

const snap = (value) => Math.round(value / SNAP_M) * SNAP_M;
const totalWeight = (rooms) => rooms.reduce((sum, room) => sum + room.weight, 0);

/** Two groups of about equal weight; the main room (index 0 of the program) stays in the first group. */
function divide(rooms) {
    const [first, ...rest] = rooms;
    const groupA = [first];
    const groupB = [];
    [...rest].sort((a, b) => b.weight - a.weight)
        .forEach((room) => (totalWeight(groupA) <= totalWeight(groupB) ? groupA : groupB).push(room));
    if (groupB.length === 0) groupB.push(groupA.pop());
    return [groupA, groupB];
}

/** Length of the first part along the cut axis, or null when the side is too short for two rooms. */
function cutLength(length, share, random) {
    if (length < 2 * MIN_ROOM_M) return null;
    const wanted = snap(length * (share + random.range(-CUT_JITTER, CUT_JITTER)));
    return Math.min(length - MIN_ROOM_M, Math.max(MIN_ROOM_M, wanted));
}

/** Cuts the rectangle: { first, second, cut } or null. vertical: the cut line is vertical (x = const). */
function cutRect(rect, share, vertical, frontFirst, random) {
    const length = vertical ? rect.w : rect.h;
    const firstLength = cutLength(length, share, random);
    if (firstLength === null) return null;
    if (!vertical) {
        // Horizontal cut: the first group takes the front part (bottom), so the main room keeps the front wall.
        const y = rect.y + rect.h - firstLength;
        return {
            first: { ...rect, y, h: firstLength },
            second: { ...rect, h: rect.h - firstLength },
            cut: { x1: rect.x, y1: y, x2: rect.x + rect.w, y2: y },
        };
    }
    const x = frontFirst ? rect.x + firstLength : rect.x + rect.w - firstLength;
    const left = { ...rect, w: x - rect.x };
    const right = { ...rect, x, w: rect.x + rect.w - x };
    return { first: frontFirst ? left : right, second: frontFirst ? right : left, cut: { x1: x, y1: rect.y, x2: x, y2: rect.y + rect.h } };
}

function partitionInto(rect, rooms, random, plan) {
    if (rooms.length === 1) {
        plan.cells.push({ room: rooms[0], rect });
        return;
    }
    const [groupA, groupB] = divide(rooms);
    const share = totalWeight(groupA) / totalWeight(rooms);
    const vertical = rect.w >= rect.h;
    const leftFirst = random.chance(0.5);
    const cut = cutRect(rect, share, vertical, leftFirst, random) ?? cutRect(rect, share, !vertical, leftFirst, random);
    if (!cut) {
        // Too small for more rooms: the first room of the group takes the whole rectangle, the rest is dropped.
        plan.cells.push({ room: rooms[0], rect });
        plan.dropped.push(...rooms.slice(1));
        return;
    }
    plan.cuts.push(cut.cut);
    partitionInto(cut.first, groupA, random, plan);
    partitionInto(cut.second, groupB, random, plan);
}

/** Rooms in the building: { cells: [{ room, rect }], cuts: [{ x1, y1, x2, y2 }], dropped: [room] }. */
export function partitionBuilding(building, rooms, random) {
    const plan = { cells: [], cuts: [], dropped: [] };
    partitionInto(building, rooms, random, plan);
    return plan;
}

const isVertical = (segment) => segment.x1 === segment.x2;
const startOf = (segment) => (isVertical(segment) ? segment.y1 : segment.x1);
const endOf = (segment) => (isVertical(segment) ? segment.y2 : segment.x2);

/** Positions along the segment where another wall meets it (T junctions), sorted. */
function junctionsOn(segment, others) {
    const vertical = isVertical(segment);
    const line = vertical ? segment.x1 : segment.y1;
    const points = others.flatMap((other) => [[other.x1, other.y1], [other.x2, other.y2]])
        .filter(([x, y]) => (vertical ? x === line : y === line))
        .map(([x, y]) => (vertical ? y : x))
        .filter((position) => position > startOf(segment) && position < endOf(segment));
    return [...new Set(points)].sort((a, b) => a - b);
}

/** Door center on the segment between junctions, or null when no stretch is long enough. */
function doorPosition(segment, others, random) {
    const stops = [startOf(segment), ...junctionsOn(segment, others), endOf(segment)];
    const need = DOOR_WIDTH_M + 2 * DOOR_CLEARANCE_M;
    const stretches = stops.slice(1).map((end, index) => [stops[index], end]).filter(([from, to]) => to - from >= need);
    if (stretches.length === 0) return null;
    const [from, to] = random.pick(stretches);
    const half = DOOR_WIDTH_M / 2 + DOOR_CLEARANCE_M;
    return Math.min(to - half, Math.max(from + half, snap(random.range(from + half, to - half))));
}

const pointAt = (segment, position) => (isVertical(segment) ? [segment.x1, position] : [position, segment.y1]);

/** A door on the segment: { segment, center: [x, y], vertical }. */
function door(segment, position) {
    return { segment, center: pointAt(segment, position), position, vertical: isVertical(segment) };
}

/** Front door in the bottom wall inside the stretch of the main room. */
function frontDoor(building, mainRect, random) {
    const bottom = { x1: building.x, y1: building.y + building.h, x2: building.x + building.w, y2: building.y + building.h };
    const half = DOOR_WIDTH_M / 2 + DOOR_CLEARANCE_M;
    const from = mainRect.x + half;
    const to = mainRect.x + mainRect.w - half;
    const position = to > from ? snap(random.range(from, to)) : mainRect.x + mainRect.w / 2;
    return door(bottom, Math.min(to, Math.max(from, position)));
}

/** Outer walls (top, right, bottom, left) of the building. */
export function outerWalls(building) {
    const { x, y, w, h } = building;
    return [
        { x1: x, y1: y, x2: x + w, y2: y },
        { x1: x + w, y1: y, x2: x + w, y2: y + h },
        { x1: x, y1: y + h, x2: x + w, y2: y + h },
        { x1: x, y1: y, x2: x, y2: y + h },
    ];
}

/** Doors of the plan: the entrance first, then one per cut. Cuts without a free stretch stay closed. */
export function planDoors(building, plan, random) {
    // The main room is always the first cell: it stays first in every division (divide) and the first group goes first.
    const doors = [frontDoor(building, plan.cells[0].rect, random)];
    plan.cuts.forEach((cut) => {
        const position = doorPosition(cut, plan.cuts.filter((other) => other !== cut), random);
        if (position !== null) doors.push(door(cut, position));
    });
    return doors;
}

/** Wall pieces of a segment without the door gaps: [{ x1, y1, x2, y2 }]. */
export function wallPieces(segment, doors) {
    const gaps = doors.filter((entry) => entry.segment === segment)
        .map((entry) => [entry.position - DOOR_WIDTH_M / 2, entry.position + DOOR_WIDTH_M / 2])
        .sort((a, b) => a[0] - b[0]);
    const pieces = [];
    let from = startOf(segment);
    gaps.forEach(([gapStart, gapEnd]) => {
        if (gapStart > from) pieces.push([from, gapStart]);
        from = gapEnd;
    });
    if (endOf(segment) > from) pieces.push([from, endOf(segment)]);
    return pieces.map(([a, b]) => {
        const [x1, y1] = pointAt(segment, a);
        const [x2, y2] = pointAt(segment, b);
        return { x1, y1, x2, y2 };
    });
}

/** The two ends of a door gap: [x1, y1, x2, y2]. */
export function doorLine(entry) {
    const [x1, y1] = pointAt(entry.segment, entry.position - DOOR_WIDTH_M / 2);
    const [x2, y2] = pointAt(entry.segment, entry.position + DOOR_WIDTH_M / 2);
    return [x1, y1, x2, y2];
}
