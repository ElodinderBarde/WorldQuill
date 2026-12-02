import { getQuestDisplayName, isQuestCompleted } from '../adapter/questConverter.js';

function QuestLineNode({ node }) {
    const { quest } = node;
    const completed = isQuestCompleted(quest);
    return (
        <li>
            <span className={completed ? 'quest-line__quest quest-line__quest--completed' : 'quest-line__quest'}>
                {completed && <span aria-label="abgeschlossen" title="Abgeschlossen">✓ </span>}
                {getQuestDisplayName(quest)}
                {quest.active && <span className="quest-line__active" title="Aktive Quest"> (aktiv)</span>}
            </span>
            {node.followUps.length > 0 && (
                <ul className="quest-line__follow-ups">
                    {node.followUps.map((next) => <QuestLineNode key={next.quest.questID} node={next} />)}
                </ul>
            )}
        </li>
    );
}

/**
 * Quest lines as trees: the head quest is the parent, the follow-up quests stand below it.
 * A click on a line filters the table to this line; a second click removes the filter.
 */
export default function QuestLinePanel({ lines, selectedLineId, onSelect }) {
    return (
        <section className="quest-line-panel">
            <header className="quest-line-panel__header">
                <h3>Questreihen</h3>
                {selectedLineId && <button type="button" onClick={() => onSelect(null)}>Alle Quests</button>}
            </header>
            {lines.length === 0 && <p className="quest-line-panel__empty">Keine Questreihe. Eine Reihe entsteht mit „Vorherige Quest“.</p>}
            {lines.map((line) => {
                const selected = String(line.quest.questID) === selectedLineId;
                return (
                    <button
                        key={line.quest.questID}
                        type="button"
                        className={selected ? 'quest-line quest-line--selected' : 'quest-line'}
                        aria-pressed={selected}
                        onClick={() => onSelect(selected ? null : line.quest.questID)}
                    >
                        <ul className="quest-line__tree">
                            <QuestLineNode node={line} />
                        </ul>
                    </button>
                );
            })}
        </section>
    );
}
