import { test } from 'node:test';
import assert from 'node:assert/strict';

import { generatedDrafts, interiorPublishText, publishInteriors } from './interiorPublishing.js';

test('only the drafts generated from the town map are published', () => {
    const summaries = [
        { id: 1, status: 'LIVE', sourceMapId: 10 },
        { id: 2, status: 'DRAFT', sourceMapId: 10 },
        { id: 3, status: 'DRAFT', sourceMapId: 11 },
        { id: 4, status: 'DRAFT', sourceMapId: null },
    ];
    assert.deepEqual(generatedDrafts(summaries, 10).map((summary) => summary.id), [2]);
});

test('a failed draft stays a draft, the others go live with their current version', async () => {
    const published = [];
    const api = {
        getMap: async (id) => ({ version: id * 10 }),
        publishMap: async (id, version, publication) => {
            if (id === 2) throw new Error('Konflikt');
            published.push([id, version, publication]);
            return { map: { summary: { id: id + 100 } } };
        },
    };
    const progress = [];
    const result = await publishInteriors([{ id: 1, name: 'Schmiede' }, { id: 2, name: 'Taverne' }, { id: 3, name: 'Tempel' }], api,
        (done, total) => progress.push(`${done}/${total}`));
    assert.deepEqual(result.liveIds, [101, 103]);
    assert.deepEqual(published, [[1, 10, {}], [3, 30, {}]]);
    assert.deepEqual(progress, ['1/3', '2/3', '3/3']);
    assert.equal(interiorPublishText(result), '2 Interieurs sind live. Nicht veröffentlicht: Taverne (Konflikt).');
    assert.equal(interiorPublishText({ liveIds: [1], failures: [] }), '1 Interieur ist live. Die Kartenbilder entstehen im Hintergrund.');
});
