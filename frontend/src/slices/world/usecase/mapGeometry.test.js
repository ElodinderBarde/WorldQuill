import { test } from 'node:test';
import assert from 'node:assert/strict';

import { INITIAL_VIEW, focusView } from './mapGeometry.js';

// Image fills the box exactly: 1000 x 500 pixels.
const FITTED = { width: 1000, height: 500 };
const BOX = { width: 1000, height: 500 };
const MARGIN = 50;
const point = (x, y) => ({ minX: x, minY: y, maxX: x, maxY: y });

test('a visible element keeps the view', () => {
    assert.equal(focusView(INITIAL_VIEW, point(0.5, 0.5), FITTED, BOX, MARGIN), INITIAL_VIEW);
    const zoomed = { zoom: 2, offsetX: -500, offsetY: -250 };
    assert.equal(focusView(zoomed, point(0.5, 0.5), FITTED, BOX, MARGIN), zoomed);
});

test('a marker outside the zoomed view moves to the centre, the zoom stays', () => {
    const zoomed = { zoom: 2, offsetX: 0, offsetY: 0 }; // shows the top left quarter
    const view = focusView(zoomed, point(0.75, 0.75), FITTED, BOX, MARGIN);
    assert.equal(view.zoom, 2);
    // Share 0.75 lies at 1500 / 750 px of the scaled image; the centre of the box is 500 / 250.
    assert.equal(view.offsetX, -1000);
    assert.equal(view.offsetY, -500);
});

test('the centre is limited so that the image still covers the box', () => {
    const zoomed = { zoom: 2, offsetX: 0, offsetY: 0 };
    const view = focusView(zoomed, point(0.98, 0.98), FITTED, BOX, MARGIN);
    assert.deepEqual(view, { zoom: 2, offsetX: -1000, offsetY: -500 });
});

test('a zone larger than the zoomed view zooms out only as far as needed, never in', () => {
    const zoomed = { zoom: 4, offsetX: 0, offsetY: 0 };
    const zone = { minX: 0.2, minY: 0.2, maxX: 0.6, maxY: 0.4 }; // 400 x 100 px at zoom 1
    const view = focusView(zoomed, zone, FITTED, BOX, MARGIN);
    // Room: 900 px wide; 900 / 400 = 2.25.
    assert.ok(Math.abs(view.zoom - 2.25) < 1e-9);
    const small = { minX: 0.5, minY: 0.5, maxX: 0.51, maxY: 0.51 };
    assert.equal(focusView(INITIAL_VIEW, small, FITTED, BOX, MARGIN).zoom, 1);
});

test('without geometry or bounds the view stays', () => {
    assert.equal(focusView(INITIAL_VIEW, null, FITTED, BOX), INITIAL_VIEW);
    assert.equal(focusView(INITIAL_VIEW, point(0.5, 0.5), { width: 0, height: 0 }, BOX), INITIAL_VIEW);
});
