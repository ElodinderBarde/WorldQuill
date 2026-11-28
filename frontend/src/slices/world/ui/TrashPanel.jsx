import { useState } from 'react';

const MS_PER_HOUR = 3_600_000;
const MS_PER_MINUTE = 60_000;

function remainingText(expiresAt) {
    const remaining = new Date(expiresAt).getTime() - Date.now();
    if (remaining <= 0) return 'läuft ab';
    if (remaining >= MS_PER_HOUR) return `noch ${Math.floor(remaining / MS_PER_HOUR)} h`;
    return `noch ${Math.max(1, Math.floor(remaining / MS_PER_MINUTE))} min`;
}

function describe(item) {
    if (item.itemType === 'NOTE') return 'Notiz';
    return item.noteCount === 1 ? 'Ordner, 1 Notiz' : `Ordner, ${item.noteCount} Notizen`;
}

/** Recycle bin of the own notes and folders: restore or delete finally. Entries expire after 24 hours. */
export default function TrashPanel({ trash }) {
    const [open, setOpen] = useState(false);

    return (
        <section className="world-trash">
            <h3>
                <button type="button" className="world-section-toggle" onClick={() => setOpen((current) => !current)}>
                    {open ? '▾' : '▸'} Papierkorb ({trash.items.length})
                </button>
            </h3>
            {open && (
                <>
                    <p className="world-hint">Gelöschte Notizen und Ordner bleiben 24 Stunden erhalten.</p>
                    {trash.failed && <p className="world-message world-message--error">Papierkorb konnte nicht geladen werden.</p>}
                    {trash.items.length === 0 && <p className="world-empty">Leer</p>}
                    <ul className="world-trash__list">
                        {trash.items.map((item) => (
                            <li key={item.id}>
                                <span className="world-trash__title">{item.itemType === 'FOLDER' ? '📁' : '📄'} {item.title}</span>
                                <small>{describe(item)}, {remainingText(item.expiresAt)}</small>
                                <span className="world-trash__actions">
                                    <button type="button" onClick={() => trash.restore(item)}>Wiederherstellen</button>
                                    <button type="button" className="world-danger" onClick={() => trash.deleteForever(item)}>Endgültig löschen</button>
                                </span>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
