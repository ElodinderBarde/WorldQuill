import { test } from 'node:test';
import assert from 'node:assert/strict';

import { resolveOrCreateId } from './resolveOrCreateId.js';

const ELF = 1;
const HUMAN = 2;

function gatewayWith(entries) {
    const created = [];
    return {
        created,
        getEntries: async () => entries,
        createEntry: async (_resource, entry) => {
            created.push(entry);
            return { id: 99, ...entry };
        },
    };
}

const firstnameRequest = (value, raceId) => ({
    resource: 'first-names', value, idKey: 'id', matchField: 'firstname',
    contextFilter: (entry) => entry.raceId === raceId,
    newEntryFields: { raceId },
});

test('a name of the same race is used again', async () => {
    const gateway = gatewayWith([{ id: 5, firstname: 'Aria', raceId: ELF }]);
    assert.equal(await resolveOrCreateId(firstnameRequest('aria', ELF), gateway), 5);
    assert.equal(gateway.created.length, 0);
});

test('a name of another race becomes a new entry with the chosen race', async () => {
    const gateway = gatewayWith([{ id: 5, firstname: 'Aria', raceId: ELF }]);
    assert.equal(await resolveOrCreateId(firstnameRequest('Aria', HUMAN), gateway), 99);
    assert.deepEqual(gateway.created, [{ raceId: HUMAN, firstname: 'Aria' }]);
});

test('without context an entry with the same text is used again', async () => {
    const gateway = gatewayWith([{ id: 7, description: 'Mutig' }]);
    const request = { resource: 'personalities', value: 'mutig', idKey: 'id', matchField: 'description' };
    assert.equal(await resolveOrCreateId(request, gateway), 7);
});
