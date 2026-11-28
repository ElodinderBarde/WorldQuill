import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { moveItem } from '../adapter/questLineIndex.js';

/** Order of a quest line: drag the quests (or use the arrows), then save; optionally write the index note. */
export default function QuestLineDialog({ line, onSave, onWriteIndex, onCancel }) {
    const [quests, setQuests] = useState(line.children);
    const [dragIndex, setDragIndex] = useState(null);

    return (
        <Modal onClose={onCancel} closeOn={CLOSE_ON.OVERLAY} contentClassName="world-dialog">
            <h3>{line.name}</h3>
            <p className="world-hint">Ziehe die Quests in die richtige Reihenfolge.</p>
            <ol className="world-quest-order">
                {quests.map((quest, index) => (
                    <li
                        key={quest.id}
                        draggable
                        className={dragIndex === index ? 'is-dragged' : ''}
                        onDragStart={(event) => { setDragIndex(index); event.dataTransfer.effectAllowed = 'move'; }}
                        onDragOver={(event) => {
                            event.preventDefault();
                            if (dragIndex === null || dragIndex === index) return;
                            setQuests((current) => moveItem(current, dragIndex, index));
                            setDragIndex(index);
                        }}
                        onDragEnd={() => setDragIndex(null)}
                    >
                        <span className="world-quest-order__handle" aria-hidden="true">⠿</span>
                        <span>{quest.name}</span>
                        <span className="world-quest-order__arrows">
                            <button type="button" aria-label="Nach oben" disabled={index === 0}
                                onClick={() => setQuests((current) => moveItem(current, index, index - 1))}>▲</button>
                            <button type="button" aria-label="Nach unten" disabled={index === quests.length - 1}
                                onClick={() => setQuests((current) => moveItem(current, index, index + 1))}>▼</button>
                        </span>
                    </li>
                ))}
            </ol>
            <div className="world-dialog__buttons">
                <button type="button" onClick={onCancel}>Abbrechen</button>
                <button type="button" onClick={() => onWriteIndex(line, quests)}>Indexnotiz schreiben</button>
                <button type="button" onClick={() => onSave(quests)}>Reihenfolge speichern</button>
            </div>
        </Modal>
    );
}
