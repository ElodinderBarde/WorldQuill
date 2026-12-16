import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENT_TYPE, PATH_ROLE } from '../mapDocument.js';
import { createRandom } from './random.js';
import { buildingRect, createInteriorCatalog, generateInterior } from './interiorGenerator.js';
import { outerWalls, partitionBuilding, planDoors, wallPieces } from './interiorLayout.js';
import { DWELLING, roomProgram } from './interiorRooms.js';

const THINGS = ['chair', 'stool', 'bench', 'tableround', 'tablesquare', 'counter', 'barrel', 'crate', 'sack', 'shelf', 'bed', 'wardrobe',
    'chest', 'hearth', 'stove', 'oven', 'sink', 'rug', 'mug', 'plate', 'candle', 'desk', 'books', 'woodpile', 'fireplace', 'jug'];
const WIDE = new Set(['tableround', 'counter', 'bed', 'shelf', 'bench']);

const assets = THINGS.map((thing, index) => ({
    id: index + 1,
    key: `system-in-${thing}-1`,
    section: 'INTERIOR',
    sizeMinMeters: WIDE.has(thing) ? 1.6 : 0.4,
    sizeMaxMeters: WIDE.has(thing) ? 2.4 : 0.6,
    footprintCellsWide: WIDE.has(thing) ? 2 : 1,
    footprintCellsHigh: 1,
}));

const counter = () => {
    let next = 0;
    return () => `e${++next}`;
};

const generate = (seed, buildingType = 'taverne', roomCount = null, library = assets) => generateInterior({
    widthM: 20,
    heightM: 16,
    choices: { buildingType, roomCount },
    catalog: createInteriorCatalog(library, () => null),
    random: createRandom(seed),
    newId: counter(),
});

test('the same seed gives the same interior; rooms, floors and names fit together', () => {
    const first = generate(7);
    assert.deepEqual(generate(7), first);
    assert.equal(first.report.rooms[0], 'Schankraum');
    assert.equal(first.terrain.length, first.report.rooms.length);
    assert.deepEqual(first.notes.map((note) => note.text), first.report.rooms);
    assert.ok(first.report.furniture > 10);
});

test('walls and doors are lines with their role; the entrance lies in the front wall', () => {
    const { objects } = generate(11);
    const lines = objects.filter((element) => element.type === ELEMENT_TYPE.PATH);
    assert.ok(lines.some((line) => line.style.role === PATH_ROLE.WALL));
    const doors = lines.filter((line) => line.style.role === PATH_ROLE.DOOR);
    const building = buildingRect(20, 16);
    assert.ok(doors.some((line) => line.points[1] === building.y + building.h && line.points[3] === building.y + building.h));
});

test('every room is reachable through the doors', () => {
    for (let seed = 1; seed <= 30; ++seed) {
        const random = createRandom(seed);
        const building = buildingRect(24, 18);
        const plan = partitionBuilding(building, roomProgram('taverne', 6), random);
        const doors = planDoors(building, plan, random).slice(1);
        const onEdge = ([x, y], { x: rx, y: ry, w, h }) => ((x === rx || x === rx + w) && y > ry && y < ry + h)
            || ((y === ry || y === ry + h) && x > rx && x < rx + w);
        const group = plan.cells.map((_, index) => index);
        const root = (index) => (group[index] === index ? index : root(group[index]));
        doors.forEach((door) => {
            const touching = plan.cells.map((cell, index) => (onEdge(door.center, cell.rect) ? index : -1)).filter((index) => index >= 0);
            assert.equal(touching.length, 2, `seed ${seed}: a door joins two rooms`);
            group[root(touching[0])] = root(touching[1]);
        });
        assert.equal(new Set(plan.cells.map((_, index) => root(index))).size, 1, `seed ${seed}: one connected plan`);
        const pieces = [...outerWalls(building), ...plan.cuts].flatMap((segment) => wallPieces(segment, doors));
        assert.ok(pieces.every(({ x1, y1, x2, y2 }) => x1 <= x2 && y1 <= y2));
    }
});

test('all furniture stays inside the building', () => {
    const building = buildingRect(20, 16);
    for (let seed = 1; seed <= 10; ++seed) {
        generate(seed, DWELLING).objects.filter((element) => element.type === ELEMENT_TYPE.STAMP).forEach((stamp) => {
            const half = Math.max(stamp.w, stamp.h) / 2;
            assert.ok(stamp.x - half >= building.x - 0.5 && stamp.x + half <= building.x + building.w + 0.5);
            assert.ok(stamp.y - half >= building.y - 0.5 && stamp.y + half <= building.y + building.h + 0.5);
            assert.equal(stamp.rotation % 90, 0);
        });
    }
});

test('without interior stamps only the plan; missing furniture is named; a tiny map is refused', () => {
    const bare = generate(3, 'taverne', null, []);
    assert.equal(bare.report.furniture, 0);
    assert.equal(bare.report.noStamps, true);
    assert.ok(bare.objects.length > 0);
    assert.ok(generate(3, 'schmied').report.missing.includes('anvil'));
    assert.throws(() => buildingRect(5, 20), /zu klein/);
});

const linesOf = (result, role) => result.objects.filter((element) => element.type === ELEMENT_TYPE.PATH && element.style.role === role);
const covers = (wall, [x, y]) => (wall.points[0] === wall.points[2]
    ? x === wall.points[0] && y > wall.points[1] && y < wall.points[3]
    : y === wall.points[1] && x > wall.points[0] && x < wall.points[2]);
const middle = ({ points: [x1, y1, x2, y2] }) => [(x1 + x2) / 2, (y1 + y2) / 2];

test('no wall runs through a door or a window; the entrance is open', () => {
    for (let seed = 1; seed <= 20; ++seed) {
        const result = generate(seed, DWELLING);
        const walls = linesOf(result, PATH_ROLE.WALL);
        [...linesOf(result, PATH_ROLE.DOOR), ...linesOf(result, PATH_ROLE.WINDOW)].forEach((opening) => {
            assert.ok(!walls.some((wall) => covers(wall, middle(opening))), `seed ${seed}: opening without a wall over it`);
        });
    }
});

test('windows lie in the outer walls and keep away from doors and from each other', () => {
    const building = buildingRect(20, 16);
    const onOuterWall = ([x, y]) => x === building.x || x === building.x + building.w || y === building.y || y === building.y + building.h;
    let total = 0;
    for (let seed = 1; seed <= 20; ++seed) {
        const result = generate(seed);
        const windows = linesOf(result, PATH_ROLE.WINDOW);
        const openings = [...linesOf(result, PATH_ROLE.DOOR), ...windows].map(middle);
        total += windows.length;
        assert.equal(result.report.windows, windows.length);
        windows.map(middle).forEach((center) => {
            assert.ok(onOuterWall(center), `seed ${seed}: window in an outer wall`);
            const near = openings.filter(([x, y]) => Math.hypot(x - center[0], y - center[1]) < 1.5);
            assert.equal(near.length, 1, `seed ${seed}: no other opening closer than 1.5 m`);
        });
    }
    assert.ok(total > 20, 'most buildings get windows');
});
