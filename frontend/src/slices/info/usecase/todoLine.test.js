import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TODO_PRIORITY, canAddTodo, looseTaskCount, todoLine, withLooseTasksSorted, withTodoLine } from './todoLine.js';

// Shape of the TODO text the operator writes by hand.
const TODO = [
    '# TODO – RealmQuill',
    '',
    '## High Priority',
    '',
    '### Übergreifend',
    '',
    '>- [ ] Template-User abschliessen',
    '>  - Offen: Inhalt der Vorlage füllen.',
    '',
    '### Questboard',
    '',
    '- [ ] Questseite -> Gridelement als Hintergrund',
    '',
    '---',
    '',
    '## Mid Priority',
    '',
    '### Login',
    '',
    '>- [ ] Registrierung: persönliche Codes generieren',
    '',
    '## Low Priority',
    '',
    '---',
    '',
    '### Anderes',
    '',
    '>- [ ] Desktop-App erstellen',
    '',
    '## Keine Arbeiten geplant',
    'Players, Monster',
    '',
    '## Erweiterung',
    '',
    '- [ ] **Welt**: Ordner auf- und zuklappen',
    '',
    '## Bug',
    '',
    '- [ ] **Questboard**: Liste flackert',
    '  - nur in Firefox',
    '- [ ] Ortschaften-Dropdown anpassen',
    '',
].join('\n');

test('the task line keeps the text on one line', () => {
    assert.equal(todoLine(' Filter\nfehlt '), '- [ ] Filter fehlt');
    assert.equal(canAddTodo('  '), false);
});

test('a new task goes to the end of its page under its priority', () => {
    const result = withTodoLine(TODO, { priority: TODO_PRIORITY.HIGH, page: 'QUESTS', text: 'Filter fehlt' });
    assert.ok(result.includes('- [ ] Questseite -> Gridelement als Hintergrund\n- [ ] Filter fehlt\n\n---\n\n## Mid Priority'));
});

test('a missing page heading goes to the end of the priority, before the rule', () => {
    const result = withTodoLine(TODO, { priority: TODO_PRIORITY.HIGH, page: 'SHOPS', text: 'Preise' });
    assert.ok(result.includes('- [ ] Questseite -> Gridelement als Hintergrund\n\n### Shops\n\n- [ ] Preise\n\n---\n\n## Mid'));
    const general = withTodoLine(TODO, { priority: TODO_PRIORITY.LOW, page: '', text: 'Sprachen' });
    assert.ok(general.includes('>- [ ] Desktop-App erstellen\n\n### Übergreifend\n\n- [ ] Sprachen\n\n## Keine Arbeiten'));
});

test('an empty text gets the priority and the page heading', () => {
    assert.equal(withTodoLine('', { priority: TODO_PRIORITY.MID, page: 'NPC', text: 'x' }),
        "## Mid Priority\n\n### NPC's\n\n- [ ] x");
    assert.equal(withTodoLine('## Low Priority\n', { priority: TODO_PRIORITY.HIGH, page: '', text: 'y' }),
        '## High Priority\n\n### Übergreifend\n\n- [ ] y\n\n## Low Priority\n');
});

test('"Einsortieren": Bug goes to High, Erweiterung to Mid, by page; the empty sections go', () => {
    assert.equal(looseTaskCount(TODO), 3);
    const result = withLooseTasksSorted(TODO);
    assert.equal(looseTaskCount(result), 0);
    assert.ok(!result.includes('## Bug') && !result.includes('## Erweiterung'));
    assert.ok(result.includes('- [ ] Questseite -> Gridelement als Hintergrund\n- [ ] Liste flackert\n  - nur in Firefox\n\n---'));
    assert.ok(result.includes('>  - Offen: Inhalt der Vorlage füllen.\n- [ ] Ortschaften-Dropdown anpassen\n\n### Questboard'));
    assert.ok(result.includes('>- [ ] Registrierung: persönliche Codes generieren\n\n### Welt\n\n- [ ] Ordner auf- und zuklappen\n\n## Low'));
    assert.ok(result.endsWith('## Keine Arbeiten geplant\nPlayers, Monster\n'));
    assert.equal(withLooseTasksSorted(result), result);
});
