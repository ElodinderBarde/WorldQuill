import './ActiveQuestPanel.css';

const FIRST_QUEST_LETTER_CODE = 'A'.charCodeAt(0);

/** Switch between the active quests and show the selected one (home page). */
export default function ActiveQuestPanel({ quests, activeQuest, onSelectQuest }) {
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
                <p className="quest-title">{activeQuest.QuestName}</p>
                <h3>Beschreibung:</h3>
                <p>{activeQuest.description}</p>
                <div className="quest-meta">
                    <div>Ort: {activeQuest.locationName}</div>
                    <div>Gruppe: {activeQuest.group ?? '–'}</div>
                    <div>Gegenstände: {activeQuest.price_item ?? '–'}</div>
                </div>
            </div>
        </div>
    );
}
