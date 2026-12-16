import { test } from 'node:test';
import assert from 'node:assert/strict';

import { splitUnderlines } from './remarkUnderline.js';
import { hasSeveralSections, headingSections } from './rehypeHeadingSections.js';
import { toggleTaskAt } from './markdownTasks.js';
import { splitWikiLinks } from './remarkWikiLinks.js';
import { insertImageEmbeds } from './markdownCommands.js';

test('![[bild.png]] becomes an image, ![[bild.png|300]] with width; a "!" before a note link stays text', () => {
    const nodes = splitWikiLinks('Karte: ![[Karte Stadt.png|300]] und ![[x.webp]], siehe ![[Notiz]]');
    const images = nodes.filter((node) => node.type === 'noteImage');
    assert.deepEqual(images.map((node) => node.data.hProperties.dataName), ['Karte Stadt.png', 'x.webp']);
    assert.equal(images[0].data.hProperties.dataWidth, 300);
    assert.equal(images[1].data.hProperties.dataWidth, undefined);
    assert.equal(nodes.at(-2).value, ', siehe !');
    assert.equal(nodes.at(-1).type, 'wikiLink');
});

test('uploaded images are embedded on their own lines at the cursor', () => {
    const next = insertImageEmbeds({ text: 'Vorher', start: 6, end: 6 }, ['a.png', 'b.png']);
    assert.equal(next.text, 'Vorher\n\n![[a.png]]\n![[b.png]]\n');
});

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

    const defaults = { enabled: true, grain: 'fibres', headings: false, initial: false, body: false, parchmentOnly: true };
    assert.deepEqual(parchmentSettingOf(null), defaults);
    assert.deepEqual(parchmentSettingOf({ enabled: false, grain: 'marble' }), { ...defaults, enabled: false, grain: 'marble' });
    assert.deepEqual(parchmentSettingOf({ enabled: 'ja', grain: 'samt', headings: 1 }), defaults);
});

test('old fonts: each part on its own; with "only in the parchment" none outside of it', async () => {
    const { oldStyleClassNames, parchmentSettingOf } = await import('./markdownAppearance.js');
    const setting = parchmentSettingOf({ headings: true, initial: true });
    assert.equal(oldStyleClassNames(setting, true), 'md-old-headings md-old-initial');
    assert.equal(oldStyleClassNames(setting, false), '');
    assert.equal(oldStyleClassNames({ ...setting, parchmentOnly: false, body: true }, false), 'md-old-headings md-old-initial md-old-body');
});

test('the buttons to fold all sections need two headings outside code blocks', () => {
    assert.equal(hasSeveralSections('# Eins\nText'), false);
    assert.equal(hasSeveralSections('# Eins\n## Zwei'), true);
    assert.equal(hasSeveralSections('# Eins\n```\n# kein Titel\n```'), false);
    assert.equal(hasSeveralSections(null), false);
});
