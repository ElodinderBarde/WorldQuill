import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doneTaskCount, withoutDoneTasks } from './todoTidy.js';

test('a ticked task goes with its sub-points, also in a quote; open tasks and headings stay', () => {
    const todo = [
        '### Server',
        '',
        '>- [x] Observer einrichten',
        '>  - Auf Admin-Page deaktivierbar',
        '>- [ ] Backup',
        '- [X] **Admin**: erledigt',
        '- [ ] offen',
    ].join('\n');
    assert.equal(doneTaskCount(todo), 2);
    assert.equal(withoutDoneTasks(todo), ['### Server', '', '>- [ ] Backup', '- [ ] offen'].join('\n'));
});

test('a text without tasks stays as it is', () => {
    assert.equal(withoutDoneTasks('# Titel\n\nText'), '# Titel\n\nText');
    assert.equal(doneTaskCount(''), 0);
});
