import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    MAX_POSITION_NAME_LENGTH, ownPositions, positionLabel, positionNameProblem, withPosition, withoutPosition,
} from './shopPositions.js';

const position = (id, name, global) => ({ id, position: name, global });

const POSITIONS = [
    position(10, 'Wirt', true),
    position(11, 'Wächter', true),
    position(20, 'Fischer', false),
];

test('own positions are marked, global and customer roles are not', () => {
    assert.equal(positionLabel(position(20, 'Fischer', false)), 'Fischer (eigene)');
    assert.equal(positionLabel(position(10, 'Wirt ', true)), 'Wirt');
    assert.equal(positionLabel({ id: 1, position: 'Stammgast' }), 'Stammgast');
});

test('own positions only, sorted by name', () => {
    const list = [...POSITIONS, position(21, 'Ankerwirt', false)];
    assert.deepEqual(ownPositions(list).map((entry) => entry.id), [21, 20]);
    assert.deepEqual(ownPositions(undefined), []);
});

test('a new or renamed position replaces its old entry and keeps the order', () => {
    const added = withPosition(POSITIONS, position(21, 'Ankerwirt', false));
    assert.deepEqual(added.map((entry) => entry.id), [21, 20, 11, 10]);
    const renamed = withPosition(added, position(21, 'Zöllner', false));
    assert.deepEqual(renamed.map((entry) => entry.position), ['Fischer', 'Wächter', 'Wirt', 'Zöllner']);
    assert.deepEqual(withoutPosition(renamed, 21).map((entry) => entry.id), [20, 11, 10]);
});

test('the name must be filled, short enough and new among all visible positions', () => {
    assert.equal(positionNameProblem('  ', POSITIONS), 'Der Name fehlt.');
    assert.match(positionNameProblem('x'.repeat(MAX_POSITION_NAME_LENGTH + 1), POSITIONS), /länger als 50/);
    assert.equal(positionNameProblem('wachter', POSITIONS), 'Die Position „Wächter“ gibt es schon.');
    assert.equal(positionNameProblem('FISCHER', POSITIONS), 'Die Position „Fischer“ gibt es schon.');
    assert.equal(positionNameProblem('Fährmann', POSITIONS), null);
    assert.equal(positionNameProblem('fischer', POSITIONS, 20), null, 'the own name may change its case');
});
