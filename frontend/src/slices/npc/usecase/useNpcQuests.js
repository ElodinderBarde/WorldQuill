import { useCallback, useEffect, useState } from 'react';
import { addNpcToQuest, getQuestChoices, getQuestLinksOfNpc, removeQuestLink } from '../framework/api/npcGateway.js';
import { addableQuests } from './npcQuests.js';

const asList = (value) => (Array.isArray(value) ? value : []);

/** Quests of one NPC: list, add to a quest, remove from a quest. */
export function useNpcQuests(npcId) {
    const [links, setLinks] = useState([]);
    const [quests, setQuests] = useState([]);
    const [message, setMessage] = useState(null);

    const load = useCallback(async () => {
        try {
            const [loadedLinks, loadedQuests] = await Promise.all([getQuestLinksOfNpc(npcId), getQuestChoices()]);
            setLinks(asList(loadedLinks));
            setQuests(asList(loadedQuests));
        } catch (err) {
            setMessage(err?.message || 'Quests nicht geladen.');
        }
    }, [npcId]);

    useEffect(() => {
        load();
    }, [load]);

    const run = async (action) => {
        setMessage(null);
        try {
            await action();
            await load();
            return true;
        } catch (err) {
            setMessage(err?.message || 'Änderung nicht gespeichert.');
            return false;
        }
    };

    return {
        links,
        addable: addableQuests(quests, links),
        message,
        add: (questId, questFunction) => run(() => addNpcToQuest(Number(questId), Number(npcId), questFunction)),
        remove: (link) => run(() => removeQuestLink(link.questNpcId)),
    };
}
