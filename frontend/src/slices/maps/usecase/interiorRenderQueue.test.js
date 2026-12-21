import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createRenderQueue } from './interiorRenderQueue.js';

test('maps are rendered one after the other, each once', () => {
    const queue = createRenderQueue();
    queue.enqueue([1, 2, 2, 3]);
    queue.enqueue([1]);
    assert.equal(queue.start(), 1);
    assert.equal(queue.start(), null, 'one map at a time');
    queue.enqueue([1]);
    assert.deepEqual(queue.state(), { current: 1, waiting: [2, 3] });
    queue.finish(1);
    assert.equal(queue.start(), 2);
});

test('an opened shop moves its interior to the front; the current map finishes first', () => {
    const queue = createRenderQueue();
    queue.enqueue([1, 2, 3]);
    queue.start();
    queue.prioritize(3);
    queue.prioritize(9);
    assert.deepEqual(queue.state(), { current: 1, waiting: [9, 3, 2] });
    queue.prioritize(1);
    assert.deepEqual(queue.state().waiting, [9, 3, 2], 'the current map is not queued again');
    assert.ok(queue.has(1) && queue.has(9) && !queue.has(5));
});

test('listeners learn which map is finished', () => {
    const queue = createRenderQueue();
    const finished = [];
    const stop = queue.subscribe(({ finishedId }) => finishedId !== null && finished.push(finishedId));
    queue.enqueue([4]);
    queue.start();
    queue.finish(7);
    queue.finish(4);
    stop();
    queue.enqueue([5]);
    queue.start();
    queue.finish(5);
    assert.deepEqual(finished, [4]);
});

test('a finished map is not prioritized again (no endless loop without pictures); a new enqueue allows it', () => {
    const queue = createRenderQueue();
    queue.prioritize(7);
    assert.equal(queue.start(), 7);
    queue.finish(7);
    assert.ok(queue.wasTried(7));
    queue.prioritize(7);
    assert.deepEqual(queue.state(), { current: null, waiting: [] });
    queue.enqueue([7]);
    assert.ok(!queue.wasTried(7));
    assert.deepEqual(queue.state().waiting, [7]);
});
