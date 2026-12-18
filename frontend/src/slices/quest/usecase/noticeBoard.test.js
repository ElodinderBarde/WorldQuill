import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    PLACE_KIND, jobsForKind, pickJobs, placeKindOf, postedQuests, questLineOf, questsOfPlace, withPosted,
} from './noticeBoard.js';

const QUESTS = [
    { questID: 1, locationId: 5, posted: true, status: 'offen', previousQuestId: 0 },
    { questID: 2, locationId: 5, posted: false, status: 'offen', previousQuestId: 1 },
    { questID: 3, locationId: 5, posted: true, status: 'abgeschlossen', previousQuestId: 1 },
    { questID: 4, locationId: 6, posted: true, status: 'offen', previousQuestId: 0 },
];

test('the kind of place comes from the name fields; a battlemap has no board', () => {
    assert.equal(placeKindOf({ cityName: 'Aurel' }), PLACE_KIND.CITY);
    assert.equal(placeKindOf({ villageName: 'Mühl' }), PLACE_KIND.VILLAGE);
    assert.equal(placeKindOf({ siteName: 'Turm' }), PLACE_KIND.SITE);
    assert.equal(placeKindOf({ siteName: 'Hofstatt', siteType: 'HAMLET' }), PLACE_KIND.HAMLET);
    assert.equal(placeKindOf({ siteName: 'Stollen', siteType: 'MINE' }), PLACE_KIND.SITE);
    assert.equal(placeKindOf({ battlemapName: 'Keller', cityName: 'Aurel' }), null);
    assert.equal(placeKindOf(null), null);
});

test('the board shows the posted open quests of the place', () => {
    assert.deepEqual(postedQuests(QUESTS, 5).map((quest) => quest.questID), [1]);
    assert.equal(questsOfPlace(QUESTS, 5).length, 3);
    assert.equal(withPosted(QUESTS, 2, true)[1].posted, true);
});

test('nonsense jobs of the kind and of every kind; the pick has no doubles', () => {
    const jobs = [{ title: 'a', placeKind: null }, { title: 'b', placeKind: 'CITY' }, { title: 'c', placeKind: 'VILLAGE' }];
    assert.deepEqual(jobsForKind(jobs, 'CITY').map((job) => job.title), ['a', 'b']);
    const picked = pickJobs(jobs, 5, () => 0);
    assert.deepEqual(picked.map((job) => job.title), ['a', 'b', 'c']);
    assert.equal(pickJobs(jobs, 2, () => 0.99).length, 2);
});

test('the quest line of a quest: previous quest and follow-up quests', () => {
    const line = questLineOf(QUESTS, QUESTS[0]);
    assert.equal(line.previous, null);
    assert.deepEqual(line.followUps.map((quest) => quest.questID), [2, 3]);
    assert.equal(questLineOf(QUESTS, QUESTS[1]).previous.questID, 1);
});
