import './SelectList.css';

/**
 * Bullet list with one active entry.
 */
export default function SelectList({ items = [], activeId, onSelect, onDoubleClick, getLabel, getId }) {
    return (
        <ul className="select-list">
            {items.map((item) => {
                const id = getId(item);
                const isActive = id === activeId;

                return (
                    <li
                        key={id}
                        className={`select-list-item ${isActive ? 'active' : ''}`}
                        onClick={() => onSelect?.(item)}
                        onDoubleClick={() => onDoubleClick?.(item)}
                    >
                        <span className="bullet" />
                        <span className="label">{getLabel(item)}</span>
                    </li>
                );
            })}
        </ul>
    );
}
