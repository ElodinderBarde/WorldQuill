import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    ALL_CATEGORIES, ASSET_CATEGORIES, categoryGroupsOf, groupFilter, matchesCategory, NO_CATEGORY, subcategoryPath,
} from './assetCategories.js';

const MANIFEST = new URL('../../../../../backend/src/main/resources/map-assets/manifest.json', import.meta.url);

test('subcategory keys are unique over all sections and fit the rule of the server', () => {
    const keys = Object.values(ASSET_CATEGORIES).flatMap((groups) => groups.flatMap((entry) => entry.subcategories.map((sub) => sub.key)));
    assert.equal(new Set(keys).size, keys.length);
    keys.forEach((key) => assert.match(key, /^[a-z0-9_]{1,40}$/));
    assert.deepEqual(categoryGroupsOf('BRUSH'), []);
});

test('every shipped asset of a section with subcategories has one of its own section', () => {
    const entries = JSON.parse(readFileSync(MANIFEST, 'utf-8'));
    entries.filter((entry) => categoryGroupsOf(entry.data.section).length > 0).forEach((entry) => {
        assert.ok(matchesCategory({ section: entry.data.section, subcategory: entry.data.subcategory }, NO_CATEGORY) === false,
            `${entry.key}: subcategory ${entry.data.subcategory}`);
    });
});

test('the filter takes all, none, a group or one subcategory', () => {
    const chair = { section: 'INTERIOR', subcategory: 'stuehle' };
    const loose = { section: 'INTERIOR', subcategory: null };
    const wrongSection = { section: 'DECO', subcategory: 'stuehle' };
    assert.ok(matchesCategory(chair, ALL_CATEGORIES));
    assert.ok(matchesCategory(chair, groupFilter('moebel')));
    assert.ok(!matchesCategory(chair, groupFilter('dekoration')));
    assert.ok(matchesCategory(chair, 'stuehle'));
    assert.ok(!matchesCategory(chair, 'tische'));
    assert.ok(matchesCategory(loose, NO_CATEGORY));
    assert.ok(matchesCategory(wrongSection, NO_CATEGORY));
    assert.equal(subcategoryPath('kerzen'), 'Dekoration › Kerzen und Leuchten');
    assert.equal(subcategoryPath('unbekannt'), null);
});
