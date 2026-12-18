import { test } from 'node:test';
import assert from 'node:assert/strict';

import { clampSidePanelWidth, draggedSidePanelWidth, keyedSidePanelWidth, SIDE_PANEL_WIDTH } from './sidePanelWidth.js';

test('the side panel width stays between 260 and 560 pixels, 340 by default', () => {
    assert.equal(clampSidePanelWidth(undefined), 340);
    assert.equal(clampSidePanelWidth('400'), SIDE_PANEL_WIDTH.DEFAULT);
    assert.equal(clampSidePanelWidth(Number.NaN), SIDE_PANEL_WIDTH.DEFAULT);
    assert.equal(clampSidePanelWidth(100), 260);
    assert.equal(clampSidePanelWidth(900), 560);
    assert.equal(clampSidePanelWidth(401.6), 402);
});

test('dragging adds the way of the pointer; arrow keys change the width in steps', () => {
    assert.equal(draggedSidePanelWidth(340, 340, 420), 420);
    assert.equal(draggedSidePanelWidth(340, 340, 0), 260);
    assert.equal(keyedSidePanelWidth(340, 'ArrowRight'), 360);
    assert.equal(keyedSidePanelWidth(270, 'ArrowLeft'), 260);
    assert.equal(keyedSidePanelWidth(500, 'Home'), 340);
    assert.equal(keyedSidePanelWidth(340, 'Enter'), null);
});
