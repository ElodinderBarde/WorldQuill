import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    addCondition, addRequirement, CONDITION_FIELD, conditionValues, copyDraft, describeRule, draftFromRule, draftProblems,
    emptyDraft, removeRequirement, toRequest, updateRequirement,
} from './ruleDraft.js';

const options = {
    placeKinds: [{ value: 'CITY', label: 'Stadt' }, { value: 'VILLAGE', label: 'Dorf' }],
    mapTypes: [{ value: 'CITY', label: 'Stadt' }],
    factions: [{ value: '1', label: 'Konföderation', worldId: 1 }, { value: '3', label: 'Eisenbund', worldId: 2 }],
    shopTypes: [{ id: 2, name: 'Bank' }, { id: 4, name: 'Bücherei' }, { id: 13, name: 'Spielhaus' }],
};

const aurelia = {
    id: 7, version: 3, worldId: 1, name: 'Konföderierte Städte', active: true, mode: 'ADD', priority: 60,
    conditions: [{ field: 'PLACE_KIND', value: 'CITY' }, { field: 'FACTION', value: '1' }],
    shopRequirements: [
        { shopTypeId: 2, minCount: 2, fixedNames: ['Pontisbank', 'Konföderiertenbank'], forbidden: false },
        { shopTypeId: 13, minCount: 0, fixedNames: [], forbidden: true },
    ],
    specialNote: null,
};

test('a rule survives the way through the draft unchanged', () => {
    const request = toRequest(draftFromRule(aurelia));
    assert.deepEqual(request.shopRequirements, aurelia.shopRequirements);
    assert.deepEqual(request.conditions, aurelia.conditions);
    assert.equal(request.version, 3);
    assert.equal(request.specialNote, null);
});

test('the request cleans names and raises the count to the number of fixed names', () => {
    let draft = addRequirement({ ...emptyDraft(1), name: ' Bücher ' }, 4);
    draft = updateRequirement(draft, 0, { minCount: 1, fixedNames: [' Der Lernende', 'Der Wissende', '', 'Der Lernende'] });
    const request = toRequest(draft);
    assert.equal(request.name, 'Bücher');
    assert.deepEqual(request.shopRequirements[0].fixedNames, ['Der Lernende', 'Der Wissende']);
    assert.equal(request.shopRequirements[0].minCount, 2);
});

test('a forbidden shop type sends no count and no names', () => {
    const draft = updateRequirement(addRequirement({ ...emptyDraft(), name: 'X' }, 2), 0, { forbidden: true, fixedNames: ['A'] });
    assert.deepEqual(toRequest(draft).shopRequirements[0], { shopTypeId: 2, minCount: 0, fixedNames: [], forbidden: true });
});

test('problems name what is missing', () => {
    assert.ok(draftProblems(emptyDraft()).includes('Die Regel braucht einen Namen.'));
    const twice = addRequirement(addRequirement({ ...emptyDraft(), name: 'X' }, 2), 2);
    assert.ok(draftProblems(twice).includes('Jeder Ladentyp darf nur einmal vorkommen.'));
    const emptyCondition = addCondition(addRequirement({ ...emptyDraft(), name: 'X' }, 2), CONDITION_FIELD.FACTION);
    assert.ok(draftProblems(emptyCondition).includes('Eine Bedingung hat noch keinen Wert.'));
    assert.deepEqual(draftProblems(draftFromRule(aurelia)), []);
    assert.deepEqual(draftProblems(removeRequirement(draftFromRule(aurelia), 0)), []);
});

test('factions follow the world of the rule', () => {
    assert.deepEqual(conditionValues(CONDITION_FIELD.FACTION, options, 2).map((faction) => faction.label), ['Eisenbund']);
    assert.equal(conditionValues(CONDITION_FIELD.FACTION, options, null).length, 2);
});

test('the list line describes conditions and effects', () => {
    assert.equal(describeRule(aurelia, options), 'Stadt · Konföderation → 2× Bank, ohne Spielhaus');
    assert.equal(describeRule({ ...aurelia, conditions: [], shopRequirements: [] }, options), 'Jede Ortschaft → nur Spezialregel');
});

test('a copy is a new rule', () => {
    const copy = copyDraft(aurelia);
    assert.equal(copy.id, null);
    assert.equal(copy.version, null);
    assert.equal(copy.name, 'Konföderierte Städte (Kopie)');
});
