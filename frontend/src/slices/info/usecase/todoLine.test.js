import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TODO_KIND, canAddTodo, todoLine, withTodoLine } from './todoLine.js';

test('the task line names the page and keeps the text on one line', () => {
    assert.equal(todoLine({ page: 'SHOPS', text: ' Filter\nfehlt ' }), '- [ ] **Shops**: Filter fehlt');
    assert.equal(todoLine({ page: '', text: 'Allgemein' }), '- [ ] Allgemein');
    assert.equal(canAddTodo('  '), false);
});

test('the line goes to the end of the section of its kind', () => {
    const content = '# In Arbeit\n\n## Bugs\n\n- [ ] alt\n\n## Erweiterungen\n\n- [x] fertig\n';
    assert.equal(withTodoLine(content, { kind: TODO_KIND.BUG, page: 'NPC', text: 'neu' }),
        "# In Arbeit\n\n## Bugs\n\n- [ ] alt\n- [ ] **NPC's**: neu\n\n## Erweiterungen\n\n- [x] fertig\n");
    assert.equal(withTodoLine(content, { kind: TODO_KIND.EXTENSION, page: '', text: 'mehr' }),
        '# In Arbeit\n\n## Bugs\n\n- [ ] alt\n\n## Erweiterungen\n\n- [x] fertig\n- [ ] mehr\n');
});

test('a missing heading is added at the end', () => {
    assert.equal(withTodoLine('', { kind: TODO_KIND.SYSTEM, page: '', text: 'Backup' }), '## System\n\n- [ ] Backup\n');
    assert.equal(withTodoLine('## Bug\n', { kind: TODO_KIND.BUG, page: '', text: 'x' }), '## Bug\n\n- [ ] x\n');
    assert.equal(withTodoLine('Text', { kind: TODO_KIND.SYSTEM, page: '', text: 'y' }), 'Text\n\n## System\n\n- [ ] y\n');
});
