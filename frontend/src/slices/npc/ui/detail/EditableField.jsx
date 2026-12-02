import { useId, useState } from 'react';
import { LIST_TEXT, NPC_FIELDS, displayValue } from '../../adapter/npcEditFields.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/**
 * One value of the NPC page. A click on ✎ (or on the value) opens the edit; Enter saves, Escape cancels.
 * Free text fields suggest the existing entries; a new text becomes a new entry. Fixed lists show a choice.
 */
export default function EditableField({ attribute, editor, lists }) {
    const field = NPC_FIELDS[attribute];
    const [editing, setEditing] = useState(false);
    const [text, setText] = useState('');
    const [choice, setChoice] = useState('');
    const suggestionsId = useId();
    const { npc, status } = editor;

    const start = () => {
        if (field.presetField) {
            editor.loadSuggestions(field.presetField);
            setText(npc?.[field.valueKey] ?? '');
        } else {
            setChoice(String(npc?.attributeIds?.[attribute] ?? ''));
        }
        setEditing(true);
    };

    const empty = field.presetField ? text.trim() === '' : choice === '';
    const blocked = field.required && empty;

    const save = async () => {
        if (blocked) return;
        const saved = field.presetField
            ? await editor.saveText(attribute, text)
            : await editor.saveChoice(attribute, choice === '' ? null : Number(choice));
        if (saved) setEditing(false);
    };

    const onKeyDown = (event) => {
        if (event.key === 'Enter') { event.preventDefault(); save(); }
        if (event.key === 'Escape') setEditing(false);
    };

    if (!editing) {
        return (
            <div className="npc-field">
                <span className="npc-field__label">{field.label}</span>
                <button type="button" className="npc-field__value" onClick={start} title={`${field.label} bearbeiten`}>
                    {displayValue(npc, attribute)} <span aria-hidden="true" className="npc-field__pen">✎</span>
                </button>
            </div>
        );
    }

    const options = field.list === 'subclasses' ? editor.subclasses : lists[field.list] ?? [];
    return (
        <div className="npc-field npc-field--editing">
            <label className="npc-field__label" htmlFor={suggestionsId + '-input'}>{field.label}</label>
            {field.presetField ? (
                <>
                    <input id={suggestionsId + '-input'} value={text} list={suggestionsId} autoFocus
                           onChange={(event) => setText(event.target.value)} onKeyDown={onKeyDown}
                           placeholder={field.required ? 'Pflichtfeld' : 'leer: Wert entfernen'} />
                    <datalist id={suggestionsId}>
                        {(editor.suggestions[field.presetField] ?? []).map((entry) => <option key={entry} value={entry} />)}
                    </datalist>
                </>
            ) : (
                <select id={suggestionsId + '-input'} value={choice} autoFocus onKeyDown={onKeyDown}
                        onChange={(event) => setChoice(event.target.value)}>
                    {!field.required && <option value="">— keine Angabe —</option>}
                    {sortedByLabel(options, LIST_TEXT[field.list]).map((entry) => (
                        <option key={entry.id} value={entry.id}>{LIST_TEXT[field.list](entry)}</option>
                    ))}
                </select>
            )}
            <div className="npc-field__actions">
                <button type="button" onClick={save} disabled={blocked || status.busy}>Speichern</button>
                <button type="button" onClick={() => setEditing(false)}>Abbrechen</button>
            </div>
        </div>
    );
}
