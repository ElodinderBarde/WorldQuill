import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NODE_TYPE, WORLD_SECTION_TITLE, rootSectionTitle, toFolderViewModel } from './worldTreeConverter.js';

test('own folders and notes sort numbers by value: "2." before "11."', () => {
    const root = {
        id: 1, name: null,
        children: [{ id: 3, name: '11. Abenteuer' }, { id: 2, name: '2. Kapitel' }, { id: 4, name: 'anhang' }],
        notes: [{ id: 9, title: 'Sitzung 10' }, { id: 8, title: 'Sitzung 9' }],
    };
    assert.deepEqual(toFolderViewModel(root).children.map((child) => child.name), ['2. Kapitel', '11. Abenteuer', 'anhang', 'Sitzung 9', 'Sitzung 10']);
});

test('rootSectionTitle: heading above the campaign and above the first own folder only', () => {
    const nodes = [{ type: NODE_TYPE.CAMPAIGN }, { type: NODE_TYPE.FOLDER }, { type: NODE_TYPE.FOLDER }];
    assert.deepEqual(nodes.map((_, index) => rootSectionTitle(nodes, index)),
        [WORLD_SECTION_TITLE.WORLD, WORLD_SECTION_TITLE.OWN_NOTES, null]);
});

test('rootSectionTitle: without a campaign the own notes still get their heading', () => {
    assert.equal(rootSectionTitle([{ type: NODE_TYPE.FOLDER }], 0), WORLD_SECTION_TITLE.OWN_NOTES);
});
