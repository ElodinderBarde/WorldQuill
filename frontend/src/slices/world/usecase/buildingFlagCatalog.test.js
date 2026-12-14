import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import {
    GENERIC_SHOP_FILE, MAP_BUILDINGS, SHOP_BUILDINGS, SHOP_TYPE_BUILDINGS, SPECIAL_SYMBOLS,
} from './buildingFlagCatalog.js';
import { NPC_SYMBOLS } from '../../npc/usecase/npcSymbols.js';

const PUBLIC = new URL('../../../../public/Flags/', import.meta.url);
const exists = (folder, file) => existsSync(new URL(`${folder}/${file}`, PUBLIC));

test('a marker flag means one thing: building, special and NPC keys do not overlap', () => {
    const keys = [...SHOP_BUILDINGS, ...MAP_BUILDINGS, ...SHOP_TYPE_BUILDINGS, ...SPECIAL_SYMBOLS, ...NPC_SYMBOLS]
        .map((flag) => flag.key);

    assert.deepEqual(keys.filter((key, index) => keys.indexOf(key) !== index), []);
});

test('every image of the catalog exists', () => {
    const missing = [
        ...SHOP_BUILDINGS.filter((flag) => !exists('Shops', flag.file)),
        ...[...MAP_BUILDINGS, ...SPECIAL_SYMBOLS].filter((flag) => !exists('Map', flag.file)),
    ].map((flag) => flag.key);

    assert.deepEqual(missing, []);
    assert.ok(exists('Map', GENERIC_SHOP_FILE));
});

test('a shop type without own image borrows the image of a building with image', () => {
    const withImage = new Set([...SHOP_BUILDINGS, ...MAP_BUILDINGS].map((flag) => flag.key));

    assert.deepEqual(SHOP_TYPE_BUILDINGS.filter((flag) => flag.like && !withImage.has(flag.like)), []);
});
