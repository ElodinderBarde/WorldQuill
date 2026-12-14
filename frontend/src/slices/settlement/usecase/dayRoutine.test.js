import { test } from 'node:test';
import assert from 'node:assert/strict';

import { givesLodging, MAX_GUEST_WEIGHT, routineRequest, toggledTimes } from './dayRoutine.js';

test('toggling keeps the order of the day', () => {
    assert.deepEqual(toggledTimes(['EVENING'], 'MORNING'), ['MORNING', 'EVENING']);
    assert.deepEqual(toggledTimes(['MORNING', 'EVENING'], 'MORNING'), ['EVENING']);
});

test('the weight of the request stays in its range', () => {
    const routine = { workTimes: ['NOON'], guestTimes: ['EVENING'], guestWeight: 99 };
    assert.equal(routineRequest(routine).guestWeight, MAX_GUEST_WEIGHT);
    assert.equal(routineRequest({ ...routine, guestWeight: -3 }).guestWeight, 0);
    assert.equal(routineRequest({ ...routine, guestWeight: 'x' }).guestWeight, 0);
    assert.deepEqual(routineRequest(routine).workTimes, ['NOON']);
});

test('guests at night mean lodging', () => {
    assert.equal(givesLodging({ guestTimes: ['EVENING', 'NIGHT'], guestWeight: 8 }), true);
    assert.equal(givesLodging({ guestTimes: ['NIGHT'], guestWeight: 0 }), false);
    assert.equal(givesLodging({ guestTimes: ['EVENING'], guestWeight: 8 }), false);
});
