import { test } from 'node:test';
import assert from 'node:assert/strict';

import { BUILDING_FLAGS } from '../buildingFlags.js';
import { createAssetCatalog, PURPOSE_ALIASES, PURPOSE_ORDER, purposeGroup } from './assetRoles.js';
import { createRandom } from './random.js';

const asset = (id, key, buildingFlag, extra = {}) => ({
    id, key: `system-${key}`, name: key, section: 'BUILDING', style: 'Standard', mapTypes: [], own: false, buildingFlag,
    sizeMinMeters: 8, sizeMaxMeters: 14, footprintCellsWide: 6, footprintCellsHigh: 4, ...extra,
});

test('an older flag and its shop type flags form one purpose', () => {
    assert.deepEqual([...purposeGroup('kraeuterhaus')].sort(), ['kraeuter', 'kraeuterhaus']);
    assert.deepEqual([...purposeGroup('kraeuter')].sort(), ['kraeuter', 'kraeuterhaus']);
    assert.deepEqual([...purposeGroup('schmiede')].sort(), ['schmied', 'schmiede', 'waffenschmied']);
    // Two shop types behind one older flag stay two purposes.
    assert.deepEqual([...purposeGroup('schmied')].sort(), ['schmied', 'schmiede']);
    assert.deepEqual([...purposeGroup('kirche')], ['kirche']);
});

test('the catalog finds stamps through the aliases in both directions', () => {
    const library = [asset(1, 'hd-herb-house', 'kraeuter'), asset(2, 'hd-shop-bibliothek-1', 'bibliothek')];
    const catalog = createAssetCatalog(library, 'Standard', 'CITY');
    const random = createRandom(3);
    assert.equal(catalog.purpose('kraeuterhaus', random).id, 1);
    assert.equal(catalog.purpose('buecherei', random).id, 2);
    assert.ok(!catalog.hasPurpose('lazarett'));
});

test('a purpose prefers the stamps of the wished style', () => {
    const library = [asset(1, 'flag-badehaus-1', 'badehaus', { style: 'Simpel' }), asset(2, 'hd-shop-badehaus-1', 'badehaus')];
    const random = createRandom(5);
    assert.equal(createAssetCatalog(library, 'Standard', 'CITY').purpose('badehaus', random).id, 2);
    assert.equal(createAssetCatalog(library, 'Simpel', 'CITY').purpose('badehaus', random).id, 1);
});

test('the purpose lists have no doubles and every flag has a label', () => {
    const labels = new Set(BUILDING_FLAGS.map((flag) => flag.key));
    Object.values(PURPOSE_ORDER).forEach((order) => {
        assert.equal(new Set(order).size, order.length);
        order.forEach((flag) => assert.ok(labels.has(flag), flag));
    });
    Object.entries(PURPOSE_ALIASES).forEach(([older, newer]) => [older, ...newer].forEach((flag) => assert.ok(labels.has(flag), flag)));
});

test('every purpose of a city and a village has Standard stamps of its own', async () => {
    const { shopTypeStamps } = await import('../../../../../../tools/map-assets/shopTypeStamps.mjs');
    const flags = new Set(shopTypeStamps.map((stamp) => stamp.flag));
    [...PURPOSE_ORDER.CITY, ...PURPOSE_ORDER.VILLAGE].forEach((flag) => {
        assert.ok(flags.has(flag), flag);
        const variants = shopTypeStamps.filter((stamp) => stamp.flag === flag);
        assert.ok(variants.length >= 3, `${flag}: ${variants.length}`);
    });
    PURPOSE_ORDER.VILLAGE.forEach((flag) => assert.ok(shopTypeStamps.some((stamp) => stamp.flag === flag && stamp.mapTypes.includes('VILLAGE')), flag));
});
