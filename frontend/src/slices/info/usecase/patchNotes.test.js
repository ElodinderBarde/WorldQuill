import { test } from 'node:test';
import assert from 'node:assert/strict';

import { patchNoteVersions, splitPatchNotes, withNewVersion, withVersionReplaced, withoutVersion } from './patchNotes.js';

test('each top-level heading starts a version; sub-headings stay in it', () => {
    const text = 'Intro\n## 1.2\n- neu\n### Karte\n- fix\n## 1.1\n- alt\n';
    const versions = patchNoteVersions(text);
    assert.deepEqual(versions.map((version) => version.title), ['1.2', '1.1']);
    assert.equal(versions[0].content, '## 1.2\n- neu\n### Karte\n- fix');
    assert.equal(versions[1].index, 1);
});

test('the smallest heading level is the version level', () => {
    assert.deepEqual(patchNoteVersions('### a\n#### b\n### c').map((version) => version.title), ['a', 'c']);
});

test('headings in code blocks do not count', () => {
    const versions = patchNoteVersions('## 1.0\n```\n## kein Titel\n```\n');
    assert.equal(versions.length, 1);
    assert.match(versions[0].content, /## kein Titel/);
});

test('text without heading is one entry, an empty text none', () => {
    assert.deepEqual(patchNoteVersions('nur Text', 'Patchnotes'), [{ index: 0, title: 'Patchnotes', content: 'nur Text' }]);
    assert.deepEqual(patchNoteVersions('  '), []);
    assert.deepEqual(patchNoteVersions(null), []);
});

test('a new update stands first below the intro and keeps the old versions', () => {
    const text = 'Einleitung\n\n## 1.0 – 2026-12-01\n\nAlt';
    assert.equal(withNewVersion(text, { version: '1.1', date: '2026-12-19', text: ' Neu ' }),
        'Einleitung\n\n## 1.1 – 2026-12-19\n\nNeu\n\n## 1.0 – 2026-12-01\n\nAlt\n');
    assert.equal(withNewVersion('', { version: '', date: '2026-12-19', text: 'Erstes' }), '## 2026-12-19\n\nErstes\n');
});

test('one version is replaced or removed, the others stay', () => {
    const text = '## 2\n\nB\n\n## 1\n\nA\n';
    assert.equal(withVersionReplaced(text, 1, '## 1\n\nA geaendert'), '## 2\n\nB\n\n## 1\n\nA geaendert\n');
    assert.equal(withoutVersion(text, 0), '## 1\n\nA\n');
    assert.deepEqual(splitPatchNotes('nur Text'), { intro: 'nur Text', versions: [] });
});
