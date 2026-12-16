import { OPERATOR_TEXTS } from '../../usecase/operatorTexts.js';

/** Fixed entries of the operator texts at the top of the tree (only for ADMIN). */
export default function OperatorTextEntries({ selectedKey, onSelect }) {
    return (
        <div className="operator-texts">
            {OPERATOR_TEXTS.map((entry) => (
                <div key={entry.key} className={`note-row${selectedKey === entry.key ? ' is-selected' : ''}`}
                     style={{ paddingLeft: 10 }} onClick={() => onSelect(entry.key)}>
                    <span className="note-icon">📌</span>
                    <span className="note-title">{entry.title}</span>
                </div>
            ))}
        </div>
    );
}
