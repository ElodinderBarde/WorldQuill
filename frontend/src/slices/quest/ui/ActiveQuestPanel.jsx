import './ActiveQuestPanel.css';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import { questRewardText } from '../adapter/questConverter.js';

const FIRST_QUEST_LETTER_CODE = 'A'.charCodeAt(0);

/** Switch between the active quests and show the selected one (home page). */
export default function ActiveQuestPanel({ quests, activeQuest, onSelectQuest }) {
    const currency = useCurrency();
    if (!activeQuest) return <div>Keine aktive Quest</div>;

    return (
        <div className="quest-panel">
            <div className="quest-switch">
                {quests.map((quest, index) => (
                    <button
                        type="button"
                        key={quest.questID}
                        className={quest.questID === activeQuest.questID ? 'active' : ''}
                        onClick={() => onSelectQuest(quest.questID)}
                    >
                        Quest {String.fromCharCode(FIRST_QUEST_LETTER_CODE + index)}
                    </button>
                ))}
            </div>

            <div className="quest-content">
                <p className="quest-title">{activeQuest.questName}</p>
                <h3>Beschreibung:</h3>
                <p>{activeQuest.description}</p>
                <div className="quest-meta">
                    <div>Ort: {activeQuest.locationName}</div>
                    <div>Gruppe: {activeQuest.group ?? '–'}</div>
                    <div>Belohnung: {questRewardText(activeQuest, currency.format)}</div>
                </div>
            </div>
        </div>
    );
}
