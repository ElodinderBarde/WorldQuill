import { test } from 'node:test';
import assert from 'node:assert/strict';

import { interiorStamps } from '../../../../../tools/map-assets/interiorStamps.mjs';
import { ALL_SHOP_TYPES, fitsShopType, INTERIOR_SHOP_TYPES, orderByShopType, shopTypeKey, shopTypeLabel } from './interiorSets.js';

const EXPECTED_KEYS = [
    'taverne', 'restaurant', 'schmied', 'waffenschmied', 'ruestungsschmied', 'bibliothek', 'kraeuterhaus', 'apotheke', 'trankbrauer', 'bank',
    'kirche', 'badehaus', 'massagehaus', 'barbier', 'lazarett', 'schneider', 'stofferei', 'juwelier', 'spielhalle', 'theater', 'kaserne',
    'baeckerei', 'metzgerei', 'brauerei', 'weinladen', 'magische_gegenstaende', 'gemischwarenladen', 'schule', 'universitaetstrakt', 'mensa',
    'rathaus', 'freudenhaus', 'stallung', 'tischler', 'zimmermann', 'toepferei', 'parfuemerie', 'schuster', 'lederer', 'schwarzmarkt',
    'pfandleihe', 'schatzladen',
];

const asset = (key, extra = {}) => ({ id: key, key: `system-${key}`, name: key, buildingFlag: null, ...extra });

test('the shop type key follows the backend rule', () => {
    assert.equal(shopTypeKey('Magische Gegenstände'), 'magische_gegenstaende');
    assert.equal(shopTypeKey('Rüstungsschmied'), 'ruestungsschmied');
    assert.equal(shopTypeKey('Große Straße'), 'grosse_strasse');
    assert.equal(shopTypeKey('  Töpferei / Laden '), 'toepferei_laden');
    assert.equal(shopTypeKey(null), '');
});

test('every expected shop type has a set, sorted by label', () => {
    assert.deepEqual(INTERIOR_SHOP_TYPES.map((shopType) => shopType.key).sort(), [...EXPECTED_KEYS].sort());
    const labels = INTERIOR_SHOP_TYPES.map((shopType) => shopType.label);
    assert.deepEqual(labels, [...labels].sort((a, b) => a.localeCompare(b, 'de')));
    assert.equal(shopTypeLabel('kraeuterhaus'), 'Kräuterhaus');
    assert.equal(shopTypeLabel('unbekannt'), 'unbekannt');
});

test('every entry of every set names at least one interior stamp', () => {
    const keys = interiorStamps.map((stamp) => stamp.key);
    for (const shopType of INTERIOR_SHOP_TYPES) {
        for (const entry of shopType.entries) {
            assert.ok(keys.some((key) => key === `in-${entry}` || key.startsWith(`in-${entry}-`)), `${shopType.key}: ${entry}`);
        }
        assert.ok(keys.some((key) => fitsShopType(asset(key), shopType.key)), shopType.key);
    }
});

test('a thing entry matches every number, a stamp entry only its stamp', () => {
    assert.ok(fitsShopType(asset('in-shelf-1'), 'gemischwarenladen'));
    assert.ok(fitsShopType(asset('in-shelf-10'), 'gemischwarenladen'));
    assert.ok(fitsShopType(asset('in-shelf-3'), 'bibliothek'));
    assert.ok(!fitsShopType(asset('in-shelf-1'), 'bibliothek'));
    // "shelf-1" must not match "shelf-10".
    assert.ok(fitsShopType(asset('in-shelf-1'), 'taverne'));
    assert.ok(!fitsShopType(asset('in-shelf-10'), 'taverne'));
});

test('a stamp with the shop type as building flag fits, unknown types fit nothing', () => {
    assert.ok(fitsShopType(asset('house-7', { buildingFlag: 'taverne' }), 'taverne'));
    assert.ok(!fitsShopType(asset('house-7', { buildingFlag: 'bank' }), 'taverne'));
    assert.ok(!fitsShopType(asset('in-chair-1'), ALL_SHOP_TYPES));
    assert.ok(!fitsShopType({ id: 1, name: 'Eigenes Asset' }, 'taverne'));
});

test('the order puts fitting assets first and keeps every asset in library order', () => {
    const assets = [asset('in-anvil-1'), asset('in-counter-1'), asset('in-bed-1'), asset('in-mug-1'), { id: 'own', name: 'Eigenes' }];
    const { matching, rest } = orderByShopType(assets, 'taverne');
    assert.deepEqual(matching.map((item) => item.id), ['in-counter-1', 'in-mug-1']);
    assert.deepEqual(rest.map((item) => item.id), ['in-anvil-1', 'in-bed-1', 'own']);
});

test('without a shop type every asset stays in the rest', () => {
    const assets = [asset('in-anvil-1'), asset('in-counter-1')];
    assert.deepEqual(orderByShopType(assets, ALL_SHOP_TYPES), { matching: [], rest: assets });
});
