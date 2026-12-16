import { test } from 'node:test';
import assert from 'node:assert/strict';

import { emptyPresetFields, randomPresetEntries } from './emptyFieldFill.js';

const PRESET_FIELDS = {
    vorname: { columns: ['firstname', 'race', 'gender'], filterKeys: ['firstname', 'race', 'gender'] },
    personality: { columns: ['personality'], filterKeys: ['description'] },
    likes: { columns: ['likes'], filterKeys: ['description'] },
};

test('only fields without text count as empty', () => {
    assert.deepEqual(emptyPresetFields({ vorname: 'Ada', personality: '  ', likes: undefined }, PRESET_FIELDS), ['personality', 'likes']);
});

test('random values fit race and gender; fields without entries stay empty', () => {
    const entries = {
        vorname: [
            { id: 1, firstname: 'Brom', race: { id: 2 }, gender: { gendername: 'Male' } },
            { id: 2, firstname: 'Lia', race: { id: 1 }, gender: { gendername: 'Female' } },
        ],
        personality: [{ id: 5, description: 'mutig' }],
    };
    const chosen = randomPresetEntries(['vorname', 'personality', 'likes'], entries, { raceId: '1', genderId: '2' },
        PRESET_FIELDS, () => 0);

    assert.equal(chosen.vorname.id, 2);
    assert.equal(chosen.personality.id, 5);
    assert.equal('likes' in chosen, false);
});
