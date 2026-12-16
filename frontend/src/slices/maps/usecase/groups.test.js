import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duplicateElements } from './editorTools.js';
import { canGroup, groupElements, hasGroup, renewGroups, ungroupElements, withGroupMembers } from './groups.js';
import { ELEMENT_TYPE } from './mapDocument.js';

const area = (id, groupId, color) => ({ id, type: ELEMENT_TYPE.AREA, points: [0, 0, 1, 0, 1, 1], fill: { color }, ...(groupId ? { groupId } : {}) });
const counter = () => {
    let next = 0;
    return () => `n${++next}`;
};

test('a click on one member selects the whole group, across layers', () => {
    const document = { layers: [{ elements: [area('a', 'g1'), area('b')] }, { elements: [area('c', 'g1'), area('d', 'g2')] }] };
    assert.deepEqual(withGroupMembers(document, ['a']), ['a', 'c']);
    assert.deepEqual(withGroupMembers(document, ['b']), ['b']);
    assert.deepEqual(withGroupMembers(document, ['b', 'd']), ['b', 'd']);
});

test('grouping keeps the look of every element; ungrouping removes only the group', () => {
    const grouped = groupElements([area('a', null, 'red'), area('b', 'old', 'blue')], counter());
    assert.deepEqual(grouped.map((element) => [element.groupId, element.fill.color]), [['n1', 'red'], ['n1', 'blue']]);
    assert.equal(canGroup(grouped), false);
    assert.equal(canGroup([grouped[0], area('c')]), true);
    assert.equal(canGroup([area('c')]), false);
    const loose = ungroupElements(grouped);
    assert.equal(hasGroup(loose), false);
    assert.deepEqual(loose.map((element) => element.fill.color), ['red', 'blue']);
});

test('copies get groups of their own', () => {
    const copies = renewGroups([area('a', 'g1'), area('b', 'g1'), area('c', 'g2'), area('d')], counter());
    assert.deepEqual(copies.map((element) => element.groupId), ['n1', 'n1', 'n2', undefined]);
    const duplicated = duplicateElements([area('a', 'g1'), area('b', 'g1')], counter(), 1);
    assert.equal(duplicated[0].groupId, duplicated[1].groupId);
    assert.notEqual(duplicated[0].groupId, 'g1');
});
