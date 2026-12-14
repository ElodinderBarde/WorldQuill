import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { NPC_SYMBOLS, symbolKey, symbolLabel, symbolOptions } from './npcSymbols.js';

const MEDIA = new URL('../ui/flag/media/', import.meta.url);
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

test('every old letter has exactly one key', () => {
    const legacy = NPC_SYMBOLS.map((symbol) => symbol.legacy).filter(Boolean);

    assert.equal(legacy.toSorted().join(''), LETTERS);
});

test('an old letter reads as its key, a key stays', () => {
    assert.equal(symbolKey('j'), 'katze');
    assert.equal(symbolKey('katze'), 'katze');
    assert.equal(symbolLabel('b'), 'Romantische Verbindung');
    assert.equal(symbolLabel('unbekannt'), null);
});

test('the keys are unique and every symbol has an image', () => {
    const keys = NPC_SYMBOLS.map((symbol) => symbol.key);

    assert.equal(new Set(keys).size, keys.length);
    const missing = keys.filter((key) => !existsSync(new URL(`${key}.svg`, MEDIA)) && !existsSync(new URL(`${key}.webp`, MEDIA)));
    assert.deepEqual(missing, []);
});

test('options carry the names, sorted, and keep an unknown key', () => {
    const options = symbolOptions(['spion', 'anker', 'neu']);

    assert.deepEqual(options.map((option) => option.label), ['Anker', 'neu', 'Spion']);
});
