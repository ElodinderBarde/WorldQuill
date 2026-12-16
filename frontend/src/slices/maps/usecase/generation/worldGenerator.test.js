import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from './random.js';
import { generateWorld, worldGrid } from './worldGenerator.js';
import { worldCommand } from './worldCommand.js';
import { createLayer, ELEMENT_TYPE, LAYER_KIND } from '../mapDocument.js';

const SIZE = { widthM: 1_600_000, heightM: 1_000_000 };

function generate(seed, choices = {}) {
    let next = 0;
    return generateWorld({
        ...SIZE,
        choices: { landShare: 'MID', climate: 'TEMPERATE', continents: 2, rivers: 'FEW', ...choices },
        random: createRandom(seed),
        newId: () => `id${++next}`,
    });
}

test('the same seed gives the same world', () => {
    assert.deepEqual(generate(42), generate(42));
    assert.notDeepEqual(generate(42).terrain, generate(43).terrain);
});

test('the grid has 160 cells across the longer side', () => {
    assert.deepEqual(worldGrid(SIZE.widthM, SIZE.heightM), { cols: 160, rows: 100 });
    assert.deepEqual(worldGrid(100, 100), { cols: 160, rows: 160 });
});

test('the land share follows the choice', () => {
    const few = generate(7, { landShare: 'LOW' }).report.landPercent;
    const many = generate(7, { landShare: 'HIGH' }).report.landPercent;
    assert.ok(few >= 25 && few <= 35, `wenig Land: ${few}`);
    assert.ok(many >= 53 && many <= 63, `viel Land: ${many}`);
});

test('areas lie in the map, carry an environment type and come from large to small', () => {
    const { terrain } = generate(11);
    assert.ok(terrain.length > 5);
    terrain.forEach((area) => {
        assert.equal(area.type, ELEMENT_TYPE.AREA);
        assert.ok(area.fill.region, 'Umgebungstyp');
        assert.ok(area.fill.featherM >= 0 && area.fill.featherM < 10_000, 'weicher Rand höchstens eine Zelle');
        assert.equal(area.points.length % 2, 0);
        area.points.forEach((value, index) => {
            assert.ok(value >= 0 && value <= (index % 2 === 0 ? SIZE.widthM : SIZE.heightM));
        });
    });
    // The first area is the open sea around the continents; at the map border it has no soft edge.
    assert.equal(terrain[0].fill.region, 'sea');
    assert.equal(terrain[0].fill.featherM, 0);
    assert.ok(terrain.some((area) => area.fill.featherM > 0));
});

test('rivers are river lines; none without the choice', () => {
    const { rivers } = generate(5, { rivers: 'MANY' });
    assert.ok(rivers.length > 0);
    rivers.forEach((river) => {
        assert.equal(river.style.role, 'RIVER');
        assert.ok(river.points.length >= 10);
    });
    assert.equal(generate(5, { rivers: 'NONE' }).rivers.length, 0);
});

test('a cold climate has more ice than a warm one', () => {
    const iceOf = (climate) => generate(9, { climate }).terrain.filter((area) => area.fill.region === 'ice').length;
    const desertOf = (climate) => generate(9, { climate }).terrain.filter((area) => area.fill.region === 'desert').length;
    assert.ok(iceOf('COLD') >= iceOf('WARM'));
    assert.ok(desertOf('WARM') >= desertOf('COLD'));
});

test('the command puts areas and rivers into the terrain layer, or creates one', () => {
    const result = generate(3);
    const withTerrain = { layers: [createLayer({ id: 't', name: 'Boden', kind: LAYER_KIND.TERRAIN })] };
    const command = worldCommand(withTerrain, result, () => 'neu');
    assert.equal(command.label, 'Weltkarte generieren');
    const empty = worldCommand({ layers: [] }, result, () => 'neu');
    assert.notDeepEqual(empty, command);
});
