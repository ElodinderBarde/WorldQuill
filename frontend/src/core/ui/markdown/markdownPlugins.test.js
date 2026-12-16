import { test } from 'node:test';
import assert from 'node:assert/strict';

import { splitUnderlines } from './remarkUnderline.js';
import { headingSections } from './rehypeHeadingSections.js';
import { toggleTaskAt } from './markdownTasks.js';

test('++text++ becomes an underline node, other text stays', () => {
    const nodes = splitUnderlines('Ein ++wichtiges++ Wort und 1+1');

    assert.deepEqual(nodes.map((node) => node.type), ['text', 'underline', 'text']);
    assert.equal(nodes[1].children[0].value, 'wichtiges');
    assert.equal(splitUnderlines('a ++ b'), null);
    assert.equal(splitUnderlines('C++ und C++'), null);
});

const element = (tagName, text = '') => ({ type: 'element', tagName, properties: {}, children: [{ type: 'text', value: text }] });

test('a heading folds the text up to the next heading of the same level, sub-headings nest', () => {
    const intro = element('p', 'Vorwort');
    const tree = headingSections([intro, element('h2', 'Hafen'), element('p'), element('h3', 'Taverne'), element('p'), element('h2', 'Markt')]);

    assert.equal(tree[0], intro);
    assert.deepEqual(tree.slice(1).map((node) => node.tagName), ['details', 'details']);
    const harbour = tree[1];
    assert.equal(harbour.children[0].tagName, 'summary');
    assert.deepEqual(harbour.children.slice(1).map((node) => node.tagName), ['p', 'details']);
});

test('ticking a checkbox changes only its line', () => {
    const lines = ['# TODO', '- [ ] Karte', '  - [x] Wald', '> - [ ] im Zitat', 'kein - [ ] Punkt'];
    const text = lines.join('\n');
    const lineAfter = (line) => toggleTaskAt(text, line).split('\n')[line - 1];

    assert.equal(lineAfter(2), '- [x] Karte');
    assert.equal(lineAfter(3), '  - [ ] Wald');
    assert.equal(lineAfter(4), '> - [x] im Zitat');
    assert.equal(toggleTaskAt(text, 2).split('\n').filter((line, index) => line !== lines[index]).length, 1);
    assert.equal(toggleTaskAt(text, 5), text);
    assert.equal(toggleTaskAt(text, 99), text);
});

test('only the first section of the top level stays open when asked', () => {
    const tree = headingSections([element('h2', 'v1.3'), element('p'), element('h3', 'Neu'), element('h2', 'v1.2'), element('h2', 'v1.1')],
        { openFirstOnly: true });

    assert.deepEqual(tree.map((node) => node.properties.open), [true, false, false]);
    assert.equal(tree[0].children[2].properties.open, true);
});

test('parchment setting: defaults for missing or unknown values', async () => {
    const { parchmentSettingOf } = await import('./markdownAppearance.js');

    assert.deepEqual(parchmentSettingOf(null), { enabled: true, grain: 'fibres' });
    assert.deepEqual(parchmentSettingOf({ enabled: false, grain: 'marble' }), { enabled: false, grain: 'marble' });
    assert.deepEqual(parchmentSettingOf({ enabled: 'ja', grain: 'samt' }), { enabled: true, grain: 'fibres' });
});
