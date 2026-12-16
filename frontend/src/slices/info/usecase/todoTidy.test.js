import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doneTaskCount, withTasksSortedByPage, withoutDoneTasks } from './todoTidy.js';

const TODO = [
    '## Bug',
    '',
    '- [ ] **Welt**: Baum',
    '- [x] **Admin**: erledigt',
    '  - Unterpunkt des erledigten',
    '- [ ] Ohne Seite',
    '- [ ] **Admin**: offen',
    '',
    '## Erweiterung',
    '- [X] **Shops**: auch erledigt',
].join('\n');

test('a ticked task goes with its sub-points; open tasks and headings stay', () => {
    assert.equal(doneTaskCount(TODO), 2);
    assert.equal(withoutDoneTasks(TODO), [
        '## Bug', '', '- [ ] **Welt**: Baum', '- [ ] Ohne Seite', '- [ ] **Admin**: offen', '', '## Erweiterung',
    ].join('\n'));
});

test('tasks are sorted by page inside their section; tasks without page come last', () => {
    assert.equal(withTasksSortedByPage(TODO), [
        '## Bug',
        '',
        '- [x] **Admin**: erledigt',
        '  - Unterpunkt des erledigten',
        '- [ ] **Admin**: offen',
        '- [ ] **Welt**: Baum',
        '- [ ] Ohne Seite',
        '',
        '## Erweiterung',
        '- [X] **Shops**: auch erledigt',
    ].join('\n'));
});

test('a text without tasks stays as it is', () => {
    assert.equal(withTasksSortedByPage('# Titel\n\nText\r\n'), '# Titel\n\nText\n');
    assert.equal(withoutDoneTasks(''), '');
});
