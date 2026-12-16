import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toFolderViewModel } from './worldTreeConverter.js';

test('own folders and notes sort numbers by value: "2." before "11."', () => {
    const root = {
        id: 1, name: null,
        children: [{ id: 3, name: '11. Abenteuer' }, { id: 2, name: '2. Kapitel' }, { id: 4, name: 'anhang' }],
        notes: [{ id: 9, title: 'Sitzung 10' }, { id: 8, title: 'Sitzung 9' }],
    };
    assert.deepEqual(toFolderViewModel(root).children.map((child) => child.name), ['2. Kapitel', '11. Abenteuer', 'anhang', 'Sitzung 9', 'Sitzung 10']);
});
