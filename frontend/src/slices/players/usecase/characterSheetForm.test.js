import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_SHEET_FORM, toSheetForm, toSheetRequest, usesDndValues, withTemplate } from './characterSheetForm.js';

const form = (changes) => ({ ...EMPTY_SHEET_FORM, characterName: 'Shepard', ...changes });

test('toSheetRequest: numbers, empty texts and default ability scores', () => {
    const { request } = toSheetRequest(form({ level: '3', armorClass: '', ruleSystem: ' DSA 5 ', abilities: { ...EMPTY_SHEET_FORM.abilities, strength: '' } }));
    assert.equal(request.level, 3);
    assert.equal(request.armorClass, null);
    assert.equal(request.ruleSystem, 'DSA 5');
    assert.equal(request.playerName, null);
    assert.equal(request.abilities.strength, 10);
});

test('toSheetRequest: errors for missing name, wrong numbers and double field names', () => {
    assert.ok(toSheetRequest(form({ characterName: ' ' })).error);
    assert.match(toSheetRequest(form({ level: 'drei' })).error, /Stufe/);
    assert.match(toSheetRequest(form({ sheetFields: [{ section: '', name: 'Mut', value: '1' }, { section: '', name: 'mut', value: '2' }] })).error, /zweimal/);
    assert.match(toSheetRequest(form({ sheetFields: [{ section: '', name: '', value: '2' }] })).error, /Namen/);
});

test('toSheetRequest leaves out empty sheet rows', () => {
    const { request } = toSheetRequest(form({ sheetFields: [{ section: 'A', name: '', value: '' }, { section: ' A ', name: ' Mut ', value: ' 14 ' }] }));
    assert.deepEqual(request.sheetFields, [{ section: 'A', name: 'Mut', value: '14' }]);
});

test('toSheetForm fills the form from a character', () => {
    const sheet = toSheetForm({ characterName: 'Elodin', race: 'Elf', level: 5, abilities: { strength: 8 }, importSource: 'DNDBEYOND', avatarUrl: 'x', sheetFields: [{ section: '', name: 'A', value: '1' }] });
    assert.equal(sheet.raceName, 'Elf');
    assert.equal(sheet.level, '5');
    assert.equal(sheet.abilities.strength, '8');
    assert.equal(sheet.abilities.charisma, '10');
    assert.equal(sheet.avatarUrl, '');
    assert.equal(sheet.sheetFields.length, 1);
});

test('usesDndValues and withTemplate', () => {
    assert.ok(usesDndValues(''));
    assert.ok(usesDndValues('Mass Effect (5e)'));
    assert.ok(!usesDndValues('DSA 5'));
    const fields = withTemplate([{ section: '', name: 'Mut', value: '15' }], 'dsa5');
    assert.equal(fields.length, 8);
    assert.equal(fields[0].value, '15');
});
