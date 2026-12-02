import { useNoteKind } from '../usecase/useNoteKind.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

const NEW_KIND = '__new__';

/** Bottom right of an own note: kind of the note (e.g. Sitzung, Lore, Idee); "Neuer Typ ..." adds one. */
export default function NoteKindSelect({ noteId }) {
    const noteKind = useNoteKind(noteId);

    const handleChange = (value) => {
        if (value !== NEW_KIND) {
            noteKind.choose(value);
            return;
        }
        const name = window.prompt('Name des neuen Notiztyps:')?.trim();
        if (name) noteKind.addKind(name);
    };

    return (
        <label className="world-note-kind">
            Typ{' '}
            <select value={noteKind.kindId} onChange={(event) => handleChange(event.target.value)}>
                {noteKind.kindId === '' && <option value="">-</option>}
                {sortedByLabel(noteKind.kinds, (kind) => kind.name).map((kind) => <option key={kind.id} value={String(kind.id)}>{kind.name}</option>)}
                <option value={NEW_KIND}>Neuer Typ ...</option>
            </select>
        </label>
    );
}
