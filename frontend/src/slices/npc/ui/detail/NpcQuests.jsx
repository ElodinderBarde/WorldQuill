import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNpcQuests } from '../../usecase/useNpcQuests.js';

const NO_QUEST = '';
// Length of the column quest_npc.function.
const MAX_FUNCTION_LENGTH = 100;

/** Quests of the NPC with its function; adds the NPC to another quest. */
export default function NpcQuests({ npcId }) {
    const npcQuests = useNpcQuests(npcId);
    const [questId, setQuestId] = useState(NO_QUEST);
    const [questFunction, setQuestFunction] = useState('');

    const add = async (event) => {
        event.preventDefault();
        if (await npcQuests.add(questId, questFunction)) {
            setQuestId(NO_QUEST);
            setQuestFunction('');
        }
    };

    return (
        <section className="npc-card npc-quests">
            {npcQuests.message && <p className="npc-edit__error" role="alert">{npcQuests.message}</p>}
            {npcQuests.links.length === 0 ? <p>In keiner Quest.</p> : (
                <ul className="npc-quests__list">
                    {npcQuests.links.map((link) => (
                        <li key={link.questNpcId}>
                            <Link to={`/quests/${link.questId}`}>{link.questName}</Link>
                            {link.function ? ` (${link.function})` : ''}
                            <button type="button" className="btn-small" title="Aus der Quest entfernen"
                                    aria-label={`Aus ${link.questName} entfernen`} onClick={() => npcQuests.remove(link)}>✕</button>
                        </li>
                    ))}
                </ul>
            )}
            <form className="npc-quests__form" onSubmit={add}>
                <select value={questId} aria-label="Quest" onChange={(event) => setQuestId(event.target.value)}>
                    <option value={NO_QUEST}>Quest wählen …</option>
                    {npcQuests.addable.map((quest) => <option key={quest.questID} value={quest.questID}>{quest.questName}</option>)}
                </select>
                <input value={questFunction} maxLength={MAX_FUNCTION_LENGTH} placeholder="Funktion (z. B. Auftraggeber)"
                       aria-label="Funktion in der Quest" onChange={(event) => setQuestFunction(event.target.value)} />
                <button type="submit" disabled={questId === NO_QUEST}>Zur Quest hinzufügen</button>
            </form>
        </section>
    );
}
