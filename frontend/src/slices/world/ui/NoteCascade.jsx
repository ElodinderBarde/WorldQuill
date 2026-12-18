import { useMemo, useState } from 'react';
import { NODE_TYPE } from '../adapter/worldTreeConverter.js';
import { buildNoteCascade, changeChoice } from '../adapter/noteTargetCascade.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { optionGroups } from '@/core/ui/filter/optionGroups.js';

const toOption = (option) => <option key={option.value} value={option.value}>{option.label}</option>;

/** Options with a group (places) come ordered and stand in optgroups; other options are sorted by label. */
function LevelOptions({ options }) {
    if (!options.some((option) => option.group)) return sortedByLabel(options, (option) => option.label).map(toOption);
    return optionGroups(options).map(({ group, items }) => <optgroup key={group} label={group}>{items.map(toOption)}</optgroup>);
}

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
                            <LevelOptions options={level.options} />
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
