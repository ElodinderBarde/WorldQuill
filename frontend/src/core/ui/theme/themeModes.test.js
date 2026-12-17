import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEME_MODE, themeModeOf, themesByMode } from './themeModes.js';

test('light text is a dark theme, dark text a light theme', () => {
    assert.equal(themeModeOf({ 'text-color': '#f0f0f0' }), THEME_MODE.DARK);
    assert.equal(themeModeOf({ 'text-color': '#2b2116' }), THEME_MODE.LIGHT);
    assert.equal(themeModeOf({ 'text-color': '#000' }), THEME_MODE.LIGHT);
});

test('without readable text color the theme counts as the dark default', () => {
    assert.equal(themeModeOf({}), THEME_MODE.DARK);
    assert.equal(themeModeOf({ 'text-color': 'rgb(0, 0, 0)' }), THEME_MODE.DARK);
    assert.equal(themeModeOf(undefined), THEME_MODE.DARK);
});

test('the groups keep the order of the backend', () => {
    const themes = [
        { id: 'a', values: { 'text-color': '#ffffff' } },
        { id: 'b', values: { 'text-color': '#12303a' } },
        { id: 'c', values: {} },
    ];
    const groups = themesByMode(themes);
    assert.deepEqual(groups.dark.map((theme) => theme.id), ['a', 'c']);
    assert.deepEqual(groups.light.map((theme) => theme.id), ['b']);
});
