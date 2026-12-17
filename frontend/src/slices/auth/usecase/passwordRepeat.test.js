import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passwordRepeatState, PASSWORD_REPEAT } from './passwordRepeat.js';

test('an empty field leaves the check open', () => {
    assert.equal(passwordRepeatState('', ''), PASSWORD_REPEAT.OPEN);
    assert.equal(passwordRepeatState('geheim', ''), PASSWORD_REPEAT.OPEN);
    assert.equal(passwordRepeatState('', 'geheim'), PASSWORD_REPEAT.OPEN);
});

test('equal passwords match', () => {
    assert.equal(passwordRepeatState('geheim', 'geheim'), PASSWORD_REPEAT.MATCH);
});

test('different passwords do not match, also by case or a space', () => {
    assert.equal(passwordRepeatState('geheim', 'Geheim'), PASSWORD_REPEAT.MISMATCH);
    assert.equal(passwordRepeatState('geheim', 'geheim '), PASSWORD_REPEAT.MISMATCH);
});
