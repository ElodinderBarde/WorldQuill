import { test } from 'node:test';
import assert from 'node:assert/strict';

import { FONT_GROUP, MARKDOWN_FONTS, cssSizeOf, fontStyleOf, fontsByGroup, parseFontOptions, wrapWithFont } from './markdownFonts.js';
import { splitFonts } from './remarkFonts.js';

test('{Text}(options) becomes a font node; invalid options keep the text', () => {
    const nodes = splitFonts('Ein {alter Brief}(font=fraktur; size=1.5; color=#8b0000) und {x}(foo=bar)');
    assert.deepEqual(nodes.map((node) => node.type), ['text', 'fontSpan', 'text']);
    assert.deepEqual(nodes[1].data.hProperties, { dataFont: 'fraktur', dataSize: '1.5', dataColor: '#8b0000' });
    assert.equal(nodes[1].children[0].value, 'alter Brief');
    assert.equal(nodes[2].value, ' und {x}(foo=bar)');
    assert.equal(splitFonts('kein {Text} (hier)'), null);
});

test('only safe values reach the style', () => {
    assert.deepEqual(parseFontOptions('font=Unbekannt; color=red;background:url(x)'), { color: 'red' });
    assert.deepEqual(parseFontOptions('color=red;x'), { color: 'red' });
    assert.equal(parseFontOptions(''), null);
    assert.equal(parseFontOptions('color=expression(alert(1))'), null);
    assert.equal(cssSizeOf('2'), '2em');
    assert.equal(cssSizeOf('24px'), '24px');
    assert.equal(cssSizeOf('500px'), null);
    assert.deepEqual(fontStyleOf({ font: 'buch', size: '20px', color: 'nope;' }).fontSize, '20px');
    assert.equal(fontStyleOf({ color: 'nope;' }).color, undefined);
});

test('the dialog wraps the selection, or a selected placeholder', () => {
    const wrapped = wrapWithFont({ text: 'Hallo Welt', start: 6, end: 10 }, { font: 'kalligrafie', color: 'red' });
    assert.equal(wrapped.text, 'Hallo {Welt}(font=kalligrafie; color=red)');
    assert.equal(wrapped.text.slice(wrapped.start, wrapped.end), 'Welt');
    const empty = wrapWithFont({ text: '', start: 0, end: 0 }, { size: '2' });
    assert.equal(empty.text, '{Text}(size=2)');
});

test('fontsByGroup: every font in exactly one group, in the order of FONT_GROUP', () => {
    const groups = fontsByGroup();
    assert.deepEqual(groups.map((entry) => entry.group), Object.values(FONT_GROUP));
    assert.equal(groups.flatMap((entry) => entry.fonts).length, MARKDOWN_FONTS.length);
});

test('fontsByGroup leaves out groups without fonts', () => {
    const fonts = [{ key: 'a', group: FONT_GROUP.SCRIPT }];
    assert.deepEqual(fontsByGroup(fonts), [{ group: FONT_GROUP.SCRIPT, fonts }]);
});

test('the bundled fonts are valid font keys', () => {
    assert.deepEqual(parseFontOptions('font=Zierschrift'), { font: 'zierschrift' });
    assert.match(fontStyleOf({ font: 'titel' }).fontFamily, /^Fraunces/);
});
