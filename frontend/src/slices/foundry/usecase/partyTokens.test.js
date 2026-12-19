import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TOKEN_IMAGE, activePartyTokens } from './partyTokens.js';

const CHARACTERS = [
    { id: 1, name: 'Aria', avatarUrl: 'https://x/a.png', partyId: 5 },
    { id: 2, name: '', playerName: 'Ben', avatarUrl: null, partyId: 5 },
    { id: 3, name: 'Cid', partyId: 6 },
];

test('only the members of the active party get a token, with a default picture', () => {
    const tokens = activePartyTokens([{ id: 5, active: true }, { id: 6, active: false }], CHARACTERS);
    assert.deepEqual(tokens, [
        { id: 1, name: 'Aria', img: 'https://x/a.png' },
        { id: 2, name: 'Ben', img: DEFAULT_TOKEN_IMAGE },
    ]);
});

test('without an active party there are no tokens', () => {
    assert.deepEqual(activePartyTokens([{ id: 5, active: false }], CHARACTERS), []);
    assert.deepEqual(activePartyTokens(null, CHARACTERS), []);
});
