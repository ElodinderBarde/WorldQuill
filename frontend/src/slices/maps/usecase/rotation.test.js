import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENT_TYPE } from './mapDocument.js';
import { handleAngle, quarterTurn, rotateElement, rotateSelection, selectionBounds, selectionCenter } from './rotation.js';

const close = (actual, expected) => actual.forEach((value, index) => assert.ok(Math.abs(value - expected[index]) < 1e-9, `${actual} vs ${expected}`));

test('an area turns about the middle of its box, merged parts too', () => {
    const area = { id: 'a', type: ELEMENT_TYPE.AREA, points: [0, 0, 4, 0, 4, 2, 0, 2], parts: [[10, 0, 12, 0, 12, 2]] };
    assert.deepEqual(selectionCenter([area]), { x: 6, y: 1 });
    const [turned] = rotateSelection([area], 180);
    close(turned.points, [12, 2, 8, 2, 8, 0, 12, 0]);
    close(turned.parts[0], [2, 2, 0, 2, 0, 0]);
});

test('a quarter turn is clockwise on the screen', () => {
    const path = { id: 'p', type: ELEMENT_TYPE.PATH, points: [0, 0, 2, 0] };
    close(rotateElement(path, 90, { x: 0, y: 0 }).points, [0, 0, 0, 2]);
});

test('stamps move about the centre and turn by the angle; notes only move', () => {
    const stamp = { id: 's', type: ELEMENT_TYPE.STAMP, x: 2, y: 0, w: 1, h: 1, rotation: 350 };
    const note = { id: 'n', type: ELEMENT_TYPE.NOTE, x: -2, y: 0, text: 'x' };
    const [turnedStamp, turnedNote] = [stamp, note].map((element) => rotateElement(element, 90, { x: 0, y: 0 }));
    close([turnedStamp.x, turnedStamp.y, turnedStamp.rotation], [0, 2, 80]);
    close([turnedNote.x, turnedNote.y], [0, -2]);
    assert.equal(turnedNote.rotation, undefined);
});

test('bounds count the turning circle of a stamp; nothing selected gives null', () => {
    const stamp = { id: 's', type: ELEMENT_TYPE.STAMP, x: 0, y: 0, w: 6, h: 8, rotation: 0 };
    assert.deepEqual(selectionBounds([stamp]), { x0: -5, y0: -5, x1: 5, y1: 5 });
    assert.equal(selectionBounds([]), null);
    assert.deepEqual(rotateSelection([], 45), []);
});

test('the handle angle follows the pointer and snaps in steps of 15 degrees', () => {
    const center = { x: 0, y: 0 };
    assert.ok(Math.abs(handleAngle(center, { x: 0, y: -1 }, { x: 1, y: 0 }, false) - 90) < 1e-9);
    assert.equal(handleAngle(center, { x: 0, y: -1 }, { x: Math.sin(0.4), y: -Math.cos(0.4) }, true), 30);
});

test('key R turns stamps alone in place, a selection with drawn elements about its middle', () => {
    const stamps = [{ id: 'a', type: ELEMENT_TYPE.STAMP, x: 0, y: 0, w: 1, h: 1, rotation: 0 }, { id: 'b', type: ELEMENT_TYPE.STAMP, x: 9, y: 0, w: 1, h: 1, rotation: 300 }];
    assert.deepEqual(quarterTurn(stamps).map((stamp) => [stamp.x, stamp.y, stamp.rotation]), [[0, 0, 90], [9, 0, 30]]);
    const path = { id: 'p', type: ELEMENT_TYPE.PATH, points: [0, 0, 4, 0] };
    close(quarterTurn([path])[0].points, [2, -2, 2, 2]);
});
