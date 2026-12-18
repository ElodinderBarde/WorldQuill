import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    HIGHLIGHT_KIND, highlightBounds, highlightedItem, isHighlighted, markerBounds, pointsBounds, toggleHighlight, withHighlighted,
} from './mapHighlight.js';

const TAVERN = { id: 7, x: 0.2, y: 0.6, label: 'Taverne' };
const SMITH = { id: 8, x: 0.5, y: 0.5, label: 'Schmied' };
const HARBOUR = { id: 3, name: 'Hafenviertel', points: [{ x: 0.1, y: 0.7 }, { x: 0.4, y: 0.9 }, { x: 0.3, y: 0.6 }] };

test('a click on an entry highlights it, a second click on the same entry ends the highlight', () => {
    const first = toggleHighlight(null, HIGHLIGHT_KIND.MARKER, 7);
    assert.deepEqual(first, { kind: 'marker', id: 7 });
    assert.equal(toggleHighlight(first, HIGHLIGHT_KIND.MARKER, 7), null);
});

test('another entry replaces the highlight, also a zone with the same id as a marker', () => {
    const marker = { kind: HIGHLIGHT_KIND.MARKER, id: 3 };
    assert.deepEqual(toggleHighlight(marker, HIGHLIGHT_KIND.MARKER, 8), { kind: 'marker', id: 8 });
    assert.deepEqual(toggleHighlight(marker, HIGHLIGHT_KIND.ZONE, 3), { kind: 'zone', id: 3 });
    assert.equal(isHighlighted(marker, HIGHLIGHT_KIND.ZONE, 3), false);
    assert.equal(isHighlighted(marker, HIGHLIGHT_KIND.MARKER, 3), true);
    assert.equal(isHighlighted(null, HIGHLIGHT_KIND.MARKER, 3), false);
});

test('the bounds of a zone enclose all corners, a marker is a point', () => {
    assert.deepEqual(pointsBounds(HARBOUR.points), { minX: 0.1, minY: 0.6, maxX: 0.4, maxY: 0.9 });
    assert.equal(pointsBounds([]), null);
    assert.deepEqual(markerBounds(TAVERN), { minX: 0.2, minY: 0.6, maxX: 0.2, maxY: 0.6 });
});

test('the highlighted element is looked up by kind; a deleted element has no bounds', () => {
    const markers = [TAVERN, SMITH];
    const zones = [HARBOUR];
    assert.equal(highlightedItem({ kind: HIGHLIGHT_KIND.ZONE, id: 3 }, markers, zones), HARBOUR);
    assert.deepEqual(highlightBounds({ kind: HIGHLIGHT_KIND.MARKER, id: 8 }, markers, zones),
        { minX: 0.5, minY: 0.5, maxX: 0.5, maxY: 0.5 });
    assert.equal(highlightBounds({ kind: HIGHLIGHT_KIND.MARKER, id: 99 }, markers, zones), null);
    assert.equal(highlightBounds(null, markers, zones), null);
});

test('a highlighted element hidden by a layer or filter is added to the shown items and marked as revealed', () => {
    assert.deepEqual(withHighlighted([SMITH], TAVERN), { items: [SMITH, TAVERN], revealed: true });
    const shown = [SMITH, TAVERN];
    assert.deepEqual(withHighlighted(shown, TAVERN), { items: shown, revealed: false });
    assert.deepEqual(withHighlighted(shown, null), { items: shown, revealed: false });
});
