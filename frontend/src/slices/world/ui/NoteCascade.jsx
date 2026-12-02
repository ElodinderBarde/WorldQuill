import { useMemo, useState } from 'react';
import { NODE_TYPE } from '../adapter/worldTreeConverter.js';
import { buildNoteCascade, changeChoice } from '../adapter/noteTargetCascade.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/**
 * "Notiz hinzufügen": selection lists from top to bottom (Ortschaft -> Art -> Shop-Typ -> Shop -> NPC,
 * Clan -> NPC, Quest, Eigener Ordner). The deepest chosen entry gets the note.
 */
export default function NoteCascade({ nodes, onOpen, onCreateInFolder }) {
    const [choices, setChoices] = useState([]);
    const [title, setTitle] = useState('');
    const { levels, target } = useMemo(() => buildNoteCascade(nodes, choices), [nodes, choices]);
    const isFolder = target?.type === NODE_TYPE.FOLDER;

    const submit = (event) => {
        event.preventDefault();
        if (!target) return;
        if (isFolder) {
            if (!title.trim()) return;
            onCreateInFolder(target, title.trim());
            setTitle('');
        } else {
            onOpen(target);
        }
    };

    return (
        <section className="world-cascade">
            <h3>Notiz hinzufügen</h3>
            <form onSubmit={submit}>
                {levels.map((level, index) => (
                    <label key={level.label}>
                        <span>{level.label}</span>
                        <select value={level.value} onChange={(event) => setChoices(changeChoice(choices, index, event.target.value))}>
                            <option value="">{index === 0 ? 'Bitte wählen' : 'bis hier'}</option>
                            {sortedByLabel(level.options, (option) => option.label).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                        </select>
                    </label>
                ))}
                {isFolder && (
                    <label>
                        <span>Titel</span>
                        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Titel der Notiz" />
                    </label>
                )}
                <button type="submit" disabled={!target || (isFolder && !title.trim())}>
                    {target && !isFolder && target.noteId ? `Notiz von ${target.name} öffnen` : 'Notiz anlegen'}
                </button>
            </form>
        </section>
    );
}
