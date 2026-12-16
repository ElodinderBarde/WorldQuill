import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    defaultSymbolName, isOwnFlag, ownSymbolFlags, ownSymbolLabel, ownSymbolOf, registerOwnSymbols,
} from './ownMapSymbols.js';

test('own flags carry the prefix; the registry gives name and image', () => {
    registerOwnSymbols([
        { flag: 'eigen:b2', name: 'turm', src: 'blob:2' },
        { flag: 'eigen:a1', name: 'Drachenhort', src: null },
    ]);
    assert.equal(isOwnFlag('eigen:a1'), true);
    assert.equal(isOwnFlag('taverne'), false);
    assert.equal(ownSymbolOf('eigen:b2').src, 'blob:2');
    assert.equal(ownSymbolOf('taverne'), null);
    assert.deepEqual(ownSymbolFlags().map((flag) => flag.label), ['Drachenhort', 'turm']);
    assert.equal(ownSymbolLabel('eigen:weg'), 'Eigenes Symbol (gelöscht)');
});

test('the name of a symbol comes from the file name', () => {
    assert.equal(defaultSymbolName('drachen_hort.svg', 60), 'drachen hort');
    assert.equal(defaultSymbolName('.png', 60), 'Symbol');
    assert.equal(defaultSymbolName('abcdef.png', 3), 'abc');
});
