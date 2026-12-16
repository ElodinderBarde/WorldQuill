import { test } from 'node:test';
import assert from 'node:assert/strict';

import { guideTreeOf, openPathsFor } from './guideTree.js';

const PAGES = [
    { id: 1, folderPath: '', title: 'Übersicht' },
    { id: 2, folderPath: '01. Seiten/1. Spiel/10. Chat', title: 'Überblick Chat' },
    { id: 3, folderPath: '01. Seiten/1. Spiel/2. Players', title: 'Überblick Players' },
    { id: 4, folderPath: '00. FAQ', title: 'Übersicht' },
];

test('the folders follow the paths, in natural order (2 before 10)', () => {
    const tree = guideTreeOf(PAGES);
    assert.deepEqual(tree.pages.map((page) => page.id), [1]);
    assert.deepEqual(tree.folders.map((folder) => folder.name), ['00. FAQ', '01. Seiten']);
    const play = tree.folders[1].folders[0];
    assert.equal(play.path, '01. Seiten/1. Spiel');
    assert.deepEqual(play.folders.map((folder) => folder.name), ['2. Players', '10. Chat']);
});

test('the tree opens the folders of a page', () => {
    assert.deepEqual(openPathsFor(PAGES[2]), ['01. Seiten', '01. Seiten/1. Spiel', '01. Seiten/1. Spiel/2. Players']);
    assert.deepEqual(openPathsFor(PAGES[0]), []);
});
