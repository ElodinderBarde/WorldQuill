import { test } from 'node:test';
import assert from 'node:assert/strict';

import { isKnownPattern } from './backgroundPatterns.js';
import { ROAD_TEXTURES, roadEdgeWidth, roadTexture, settlementRoadTexture, withRoadTexture } from './roadTextures.js';
import { createPath, DEFAULT_TOOL_SETTINGS } from '../editorTools.js';

test('five road surfaces, each with a known pattern', () => {
    assert.equal(ROAD_TEXTURES.length, 5);
    ROAD_TEXTURES.forEach((texture) => assert.ok(isKnownPattern(texture.style.pattern), texture.id));
    assert.deepEqual(ROAD_TEXTURES.map((texture) => texture.label), ['Erde', 'Kies', 'Kopfsteinpflaster', 'Steinplatten', 'Holzbohlen']);
    assert.equal(roadTexture('NOPE'), null);
    assert.equal(roadTexture(undefined), null);
});

test('settlements: paved city, gravel and dirt in a village, unknown types like a village', () => {
    assert.equal(settlementRoadTexture('CITY', 'MAIN'), 'FLAGSTONES');
    assert.equal(settlementRoadTexture('CITY', 'STREET'), 'COBBLESTONE');
    assert.equal(settlementRoadTexture('VILLAGE', 'LANE'), 'DIRT');
    assert.equal(settlementRoadTexture('BATTLEMAP', 'MAIN'), settlementRoadTexture('VILLAGE', 'MAIN'));
    ['CITY', 'VILLAGE', 'RUIN'].forEach((type) => ['MAIN', 'STREET', 'LANE'].forEach((level) => {
        assert.ok(roadTexture(settlementRoadTexture(type, level)), `${type} ${level}`);
    }));
});

test('the edge stays thin on wide roads', () => {
    assert.ok(roadEdgeWidth(3) < 3 * 0.1);
    assert.ok(roadEdgeWidth(100) <= 0.25);
});

test('only new roads get the surface of the tool; old paths keep no field', () => {
    const road = createPath('r', [0, 0, 1, 1], { ...DEFAULT_TOOL_SETTINGS, pathRole: 'ROAD', pathTexture: 'GRAVEL' });
    assert.equal(road.style.texture, 'GRAVEL');
    const wall = createPath('w', [0, 0, 1, 1], { ...DEFAULT_TOOL_SETTINGS, pathRole: 'WALL', pathTexture: 'GRAVEL' });
    assert.ok(!('texture' in wall.style));
    const plain = createPath('p', [0, 0, 1, 1], { ...DEFAULT_TOOL_SETTINGS, pathRole: 'ROAD' });
    assert.ok(!('texture' in plain.style));
});

test('setting and removing the surface of a road style', () => {
    const style = { color: '#a89276', widthM: 3, dash: false, role: 'ROAD' };
    assert.deepEqual(withRoadTexture(style, 'PLANKS'), { ...style, texture: 'PLANKS' });
    assert.deepEqual(withRoadTexture({ ...style, texture: 'PLANKS' }, null), style);
    assert.deepEqual(withRoadTexture(style, 'NOPE'), style);
});
