import { useState } from 'react';
import { saveEntityNote } from '@/slices/world/framework/api/worldGateway.js';

const NOTE_TYPE = 'player';

/** Notes of the game master about the character; the same note as in the World view. onSaved reloads the character. */
export default function CharacterNotesPanel({ character, onSaved }) {
    const [draft, setDraft] = useState(character.notes ?? '');
    const [status, setStatus] = useState({ busy: false, message: '', error: false });
    const changed = draft !== (character.notes ?? '');

    const save = async () => {
        setStatus({ busy: true, message: '', error: false });
        try {
            await saveEntityNote(NOTE_TYPE, character.id, draft);
            setStatus({ busy: false, message: 'Gespeichert.', error: false });
            onSaved();
        } catch (err) {
            setStatus({ busy: false, message: err?.message || 'Nicht gespeichert.', error: true });
        }
    };

    return (
        <div className="players-panel">
            <h3>Notizen</h3>
            <textarea className="character-notes__text" value={draft} onChange={(event) => setDraft(event.target.value)}
                placeholder="Eigene Notizen zum Charakter: Ziele, Geheimnisse, Abmachungen … (Markdown, auch in der Welt-Ansicht)" />
            <div className="character-notes__actions">
                <button type="button" disabled={!changed || status.busy} onClick={save}>Speichern</button>
                {status.message && <span className={`players-panel__status${status.error ? ' players-panel__status--error' : ''}`}>{status.message}</span>}
            </div>
        </div>
    );
}
