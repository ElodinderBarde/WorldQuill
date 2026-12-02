import { useId, useState } from 'react';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { RELATION_OPTIONS } from '@/slices/generator/adapter/relationLabels.js';
import { isCompleteRelative } from '../../usecase/relativeDraft.js';
import { useNpcSearch } from '../../usecase/useNpcSearch.js';
import './Relatives.css';

const EMPTY_CHOICE = { npcId: '', relationType: '' };

/**
 * Chooses an existing NPC and its role for this NPC ("Lia ist Geschwister von diesem NPC").
 * onAdd({ npcId, name, relationType }) may be async; busy blocks the button.
 */
export default function RelativeForm({ excludedNpcId, onAdd, busy = false }) {
    const id = useId();
    const [searchText, setSearchText] = useState('');
    const [choice, setChoice] = useState(EMPTY_CHOICE);
    const { results, error } = useNpcSearch(searchText, excludedNpcId);
    const chosenNpc = results.find((result) => result.npcId === Number(choice.npcId));

    const changeChoice = (name, value) => setChoice((current) => ({ ...current, [name]: value }));

    const add = async () => {
        try {
            await onAdd({ npcId: chosenNpc.npcId, name: chosenNpc.name, relationType: choice.relationType });
        } catch {
            // The caller shows the error; the choice stays for a new attempt.
            return;
        }
        setChoice(EMPTY_CHOICE);
        setSearchText('');
    };

    return (
        <div className="relative-form">
            <label className="rq-label" htmlFor={`${id}-search`}>NPC suchen</label>
            <input id={`${id}-search`} type="search" value={searchText} placeholder="Vor- oder Nachname"
                   onChange={(event) => setSearchText(event.target.value)} />

            <label className="rq-label" htmlFor={`${id}-npc`}>Verwandter</label>
            <select id={`${id}-npc`} value={choice.npcId} disabled={results.length === 0}
                    onChange={(event) => changeChoice('npcId', event.target.value)}>
                <option value="">{results.length === 0 ? 'Zuerst suchen' : 'NPC wählen'}</option>
                {sortedByLabel(results, (result) => result.name).map((result) => (
                    <option key={result.npcId} value={result.npcId}>{result.name}</option>
                ))}
            </select>

            <label className="rq-label" htmlFor={`${id}-role`}>ist … von diesem NPC</label>
            {/* The roles keep the order of the family groups (partner, parents, siblings, ...). */}
            <select id={`${id}-role`} value={choice.relationType}
                    onChange={(event) => changeChoice('relationType', event.target.value)}>
                <option value="">Verwandtschaft wählen</option>
                {RELATION_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>

            <button type="button" className="relative-form__add" onClick={add}
                    disabled={busy || !chosenNpc || !isCompleteRelative(choice)}>
                Verwandten hinzufügen
            </button>
            {error && <p className="relative-form__error">Die Suche ist fehlgeschlagen.</p>}
        </div>
    );
}
