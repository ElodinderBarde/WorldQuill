import { useCallback, useEffect, useState } from 'react';
import { getQuestNpcs, getQuests, setQuestPosted } from '../framework/api/questGateway.js';
import { questLineOf, withPosted } from './noticeBoard.js';

const asList = (value) => (Array.isArray(value) ? value : []);
const LOAD_FAILED_MESSAGE = 'Quest nicht geladen.';

/** One quest with its quest line, its NPCs and its note; reload after a change of the note. */
export function useQuestDetail(questId) {
    const [quests, setQuests] = useState([]);
    const [npcs, setNpcs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);

    const load = useCallback(async () => {
        setMessage(null);
        try {
            const [loadedQuests, loadedNpcs] = await Promise.all([getQuests(), getQuestNpcs(questId)]);
            setQuests(asList(loadedQuests));
            setNpcs(asList(loadedNpcs));
        } catch (err) {
            setMessage(err?.message || LOAD_FAILED_MESSAGE);
        } finally {
            setLoading(false);
        }
    }, [questId]);

    useEffect(() => {
        load();
    }, [load]);

    const quest = quests.find((entry) => entry.questID === questId) ?? null;

    const togglePosted = async () => {
        if (!quest) return;
        try {
            await setQuestPosted(quest.questID, !quest.posted);
            setQuests((current) => withPosted(current, quest.questID, !quest.posted));
        } catch (err) {
            setMessage(err?.message || LOAD_FAILED_MESSAGE);
        }
    };

    return { quest, line: quest ? questLineOf(quests, quest) : null, npcs, loading, message, reload: load, togglePosted };
}
