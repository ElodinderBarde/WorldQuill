import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVttScene, pathSegments, stampCenterLine, WALL_KIND } from './vttScene.js';
import { toFoundryScene } from './foundryScene.js';
import { toUniversalVtt } from './universalVtt.js';
import { lightOfStamp } from './lightSources.js';

const layer = (elements, extra = {}) => ({ id: 'l', name: 'L', kind: 'OBJECTS', level: 0, visibility: 'VISIBLE', elements, ...extra });
const line = (role, points, closed = false) => ({ id: role, type: 'PATH', points, closed, style: { role } });
const DOCUMENT = {
    size: { widthM: 20, heightM: 10 },
    layers: [
        layer([
            line('WALL', [0, 0, 10, 0, 10, 5]),
            line('DOOR', [10, 5, 10, 6]),
            line('WINDOW', [0, 0, 0, 2]),
            line('ROAD', [0, 9, 20, 9]),
            { id: 't', type: 'STAMP', assetId: 7, x: 5, y: 5, w: 1, h: 1, rotation: 0 },
            { id: 'g', type: 'STAMP', assetId: 8, x: 15, y: 2, w: 4, h: 2, rotation: 90 },
        ]),
        layer([line('WALL', [0, 0, 1, 1])], { visibility: 'HIDDEN' }),
        layer([line('WALL', [0, 0, 1, 1])], { level: 1 }),
        { id: 'grid', name: 'Raster', kind: 'GRID', level: 0, visibility: 'VISIBLE', elements: [], grid: { shape: 'SQUARE', cellM: 1.5 } },
    ],
};
const KEYS = new Map([[7, 'in-torch-1'], [8, 'ls-wall-town-gate']]);
const scene = () => buildVttScene({ document: DOCUMENT, name: 'Test', picture: { width: 2000, height: 1000 }, assetKeyById: KEYS });

test('a path gives one segment per pair of points, a closed path one more', () => {
    assert.deepEqual(pathSegments([0, 0, 1, 0, 1, 1], false), [[0, 0, 1, 0], [1, 0, 1, 1]]);
    assert.equal(pathSegments([0, 0, 1, 0, 1, 1], true).length, 3);
});

test('a rotated stamp has its center line along the longer side', () => {
    const [x1, y1, x2, y2] = stampCenterLine({ x: 0, y: 0, w: 4, h: 2, rotation: 90 });
    assert.ok(Math.abs(x1) < 1e-9 && Math.abs(x2) < 1e-9);
    assert.equal(Math.round(Math.abs(y2 - y1)), 4);
});

test('walls, doors, windows, gates and lights of the visible layers of level 0 count, in pixels', () => {
    const result = scene();
    assert.equal(result.pixelsPerMeter, 100);
    assert.equal(result.grid.sizePx, 150);
    assert.deepEqual(result.walls.map((wall) => wall.kind),
        [WALL_KIND.WALL, WALL_KIND.WALL, WALL_KIND.DOOR, WALL_KIND.WINDOW, WALL_KIND.DOOR]);
    assert.deepEqual(result.walls[0].c, [0, 0, 1000, 0]);
    assert.equal(result.lights.length, 1);
    assert.deepEqual([result.lights[0].x, result.lights[0].y], [500, 500]);
});

test('Foundry: walls with their senses, a door, lights in meters, fog of war on', () => {
    const foundry = toFoundryScene(scene(), { backgroundPath: 'realmquill/test.webp', realmQuillMapId: 3 });
    assert.equal(foundry.grid.size, 150);
    assert.equal(foundry.grid.units, 'm');
    assert.equal(foundry.tokenVision, true);
    assert.equal(foundry.fog.exploration, true);
    assert.equal(foundry.walls[2].door, 1);
    assert.equal(foundry.walls[3].sight, 0);
    assert.equal(foundry.walls[3].move, 20);
    assert.equal(foundry.lights[0].config.dim, lightOfStamp('in-torch-1').dimM);
    assert.equal(foundry.flags.realmquill.mapId, 3);
});

test('Universal VTT: positions in cells, doors and windows as portals', () => {
    const vtt = toUniversalVtt(scene(), 'AAAA');
    assert.equal(vtt.resolution.pixels_per_grid, 150);
    assert.equal(vtt.line_of_sight.length, 2);
    assert.equal(vtt.portals.length, 3);
    assert.equal(vtt.portals.filter((portal) => portal.closed).length, 2);
    assert.equal(vtt.line_of_sight[0][1].x, 1000 / 150);
    assert.equal(vtt.image, 'AAAA');
});
