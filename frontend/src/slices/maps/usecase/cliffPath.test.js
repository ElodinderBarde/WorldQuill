import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CLIFF_TILE_KEYS, cliffPieces, cliffTileAssets, createCliffPath, isCliffPath, reversedPoints } from './cliffPath.js';
import { ELEMENT_TYPE } from './mapDocument.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('a straight line is cut at every repetition of the picture', () => {
    const pieces = cliffPieces([0, 0, 25, 0], false, 4, 10);
    assert.deepEqual(pieces.map((piece) => piece.length), [10, 10, 5]);
    assert.deepEqual(pieces.map((piece) => piece.x), [0, 10, 20]);
    assert.ok(pieces.every((piece) => piece.tileStart === 0 && piece.before === 0 && piece.after === 0));
    near(pieces[2].tileShare, 0.5);
});

test('the picture continues over a bend, and the pieces grow there by the gap at the outer edge', () => {
    const pieces = cliffPieces([0, 0, 6, 0, 6, 6], false, 4, 10);
    assert.deepEqual(pieces.map((piece) => piece.length), [6, 4, 2]);
    near(pieces[1].tileStart, 0.6);
    near(pieces[2].tileStart, 0);
    near(pieces[1].angle, Math.PI / 2);
    // 90 degrees: half the width times tan(45 degrees).
    near(pieces[0].after, 2);
    near(pieces[1].before, 2);
    assert.equal(pieces[0].before, 0);
    assert.equal(pieces[1].after, 0);
    assert.equal(pieces[2].after, 0);
});

test('a closed line also bends where it meets its start', () => {
    const pieces = cliffPieces([0, 0, 10, 0, 10, 10, 0, 10], true, 2, 40);
    assert.equal(pieces.length, 4);
    near(pieces[0].before, 1);
    near(pieces[3].after, 1);
});

test('a cliff path is a path with the cliff stamp; without stamp or with a dot there is none', () => {
    const drawn = [0, 0, 1, 0.01, 2, 0, 3, 0.01, 4, 0, 4, 3];
    const cliff = createCliffPath('c1', drawn, { assetId: 9, widthM: 4 });
    assert.equal(cliff.type, ELEMENT_TYPE.PATH);
    assert.deepEqual(cliff.style.cliff, { assetId: 9, widthM: 4 });
    assert.ok(cliff.points.length < drawn.length, 'nearly straight points are dropped');
    assert.ok(isCliffPath(cliff));
    assert.equal(createCliffPath('c2', drawn, { assetId: null, widthM: 4 }), null);
    assert.equal(createCliffPath('c3', [1, 1, 1, 1], { assetId: 9, widthM: 4 }), null);
});

test('reversing swaps the high side; the library order puts the long straight cliff first', () => {
    assert.deepEqual(reversedPoints([0, 0, 1, 2, 3, 4]), [3, 4, 1, 2, 0, 0]);
    const assets = CLIFF_TILE_KEYS.slice().reverse().map((key, index) => ({ id: index, key }));
    assert.deepEqual(cliffTileAssets([...assets, { id: 99, key: 'system-tree' }]).map((asset) => asset.key), CLIFF_TILE_KEYS);
});
