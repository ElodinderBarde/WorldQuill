import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    DASHBOARD_COLUMNS, DASHBOARD_FIGURE, DASHBOARD_LAYOUT, DASHBOARD_SCOPE, FIGURES, scopeWorldId, withAdjusted,
} from './dashboardFigures.js';

test('the default layout has one tile per figure inside the grid', () => {
    assert.equal(DASHBOARD_LAYOUT.length, Object.keys(DASHBOARD_FIGURE).length);
    assert.equal(new Set(FIGURES.map((entry) => entry.figure)).size, FIGURES.length);
    DASHBOARD_LAYOUT.forEach((tile) => assert.ok(tile.x + tile.w <= DASHBOARD_COLUMNS && tile.label));
});

test('the scope "all worlds" asks without world', () => {
    assert.equal(scopeWorldId(DASHBOARD_SCOPE.WORLD, 3), 3);
    assert.equal(scopeWorldId(DASHBOARD_SCOPE.ALL, 3), null);
    assert.equal(scopeWorldId(DASHBOARD_SCOPE.WORLD, undefined), null);
});

test('an adjusted figure replaces the value of the world, or adds delta to the total of all worlds', () => {
    const sessions = { figure: DASHBOARD_FIGURE.SESSIONS, storedValue: 5, total: 5, perWorld: true };
    const saved = { figure: DASHBOARD_FIGURE.SESSIONS, storedValue: 2, total: 2, perWorld: true };
    assert.equal(withAdjusted([sessions], saved, 1, DASHBOARD_SCOPE.WORLD)[0].total, 2);
    assert.equal(withAdjusted([sessions], saved, 1, DASHBOARD_SCOPE.ALL)[0].total, 6);
    const notes = { figure: DASHBOARD_FIGURE.NOTES, storedValue: 0, total: 9, perWorld: false };
    const savedNotes = { ...notes, storedValue: 1, total: 10 };
    assert.equal(withAdjusted([notes], savedNotes, 1, DASHBOARD_SCOPE.ALL)[0].total, 10);
});
