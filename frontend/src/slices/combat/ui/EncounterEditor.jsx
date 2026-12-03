import { useState } from 'react';
import { NEW_GROUP, NEW_WAVE, isEncounterValid, waveLabel } from '../usecase/encounterDraft.js';
import { parseDice } from '../usecase/diceNotation.js';

const MAX_NAME_LENGTH = 80;
const MAX_WAVE_NAME_LENGTH = 40;
const MAX_GROUP_NAME_LENGTH = 100;
const MAX_COUNT = 30;
const MAX_WAVES = 10;
const MAX_GROUPS = 20;
const DATALIST_ID = 'encounter-monster-names';

const replaceAt = (list, index, value) => list.map((entry, position) => (position === index ? value : entry));
const removeAt = (list, index) => list.filter((_, position) => position !== index);

/** One group of monsters in a wave: name (from the monster list or free), count, hit points, AC, initiative bonus. */
function GroupRow({ group, monsters, onChange, onRemove }) {
    const field = (key) => ({ value: group[key], onChange: (event) => onChange({ ...group, [key]: event.target.value }) });
    const hitPointsValid = group.hitPoints.trim() === '' || parseDice(group.hitPoints) != null;
    const changeName = (event) => {
        const name = event.target.value;
        const known = monsters.find((monster) => monster.name?.toLowerCase() === name.trim().toLowerCase());
        onChange({ ...group, name, monsterId: known?.id ?? null });
    };
    return (
        <div className="encounter-group">
            <input list={DATALIST_ID} value={group.name} onChange={changeName} maxLength={MAX_GROUP_NAME_LENGTH}
                   placeholder="Monster, z. B. Goblin" aria-label="Monster" />
            <label>Anzahl<input type="number" min="1" max={MAX_COUNT} {...field('count')} /></label>
            <label>TP<input placeholder="2d8+4" maxLength={14} aria-invalid={!hitPointsValid} {...field('hitPoints')} /></label>
            <label>RK<input type="number" min="0" {...field('armorClass')} /></label>
            <label title="Meist der GE-Modifikator: Initiative = W20 + Bonus">Ini<input type="number" {...field('initiativeBonus')} /></label>
            <button type="button" onClick={onRemove} title="Gruppe entfernen" aria-label="Gruppe entfernen">×</button>
        </div>
    );
}

/**
 * Form of an encounter: name, category, quest and the waves with their groups. With one wave the form looks like
 * a plain list of groups; "+ Welle" adds the next wave.
 */
export default function EncounterEditor({ encounter, categories, quests, monsters, busy, onSave, onRemove, onCancel }) {
    const [draft, setDraft] = useState(encounter);
    const change = (fields) => setDraft((current) => ({ ...current, ...fields }));
    const changeWave = (index, wave) => change({ waves: replaceAt(draft.waves, index, wave) });
    const valid = isEncounterValid(draft);

    return (
        <form className="encounter-editor" onSubmit={(event) => {
            event.preventDefault();
            if (valid) onSave(draft);
        }}>
            <datalist id={DATALIST_ID}>
                {monsters.map((monster) => <option key={monster.id} value={monster.name} />)}
            </datalist>
            <label>Name
                <input value={draft.name} maxLength={MAX_NAME_LENGTH} autoFocus placeholder="z. B. Hinterhalt am Pass"
                       onChange={(event) => change({ name: event.target.value })} />
            </label>
            <div className="encounter-editor__links">
                <label>Kategorie
                    <select value={draft.categoryId ?? ''} onChange={(event) => change({ categoryId: event.target.value ? Number(event.target.value) : null })}>
                        <option value="">Ohne Kategorie</option>
                        {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                </label>
                <label>Quest
                    <select value={draft.questId ?? ''} onChange={(event) => change({ questId: event.target.value ? Number(event.target.value) : null })}>
                        <option value="">Ohne Quest</option>
                        {quests.map((quest) => <option key={quest.questID} value={quest.questID}>{quest.questName}</option>)}
                    </select>
                </label>
            </div>
            {draft.waves.map((wave, waveIndex) => (
                // Waves have no id; their order is their identity.
                <fieldset key={waveIndex} className="encounter-wave">
                    <legend>{draft.waves.length > 1 ? waveLabel(wave, waveIndex) : 'Monster'}</legend>
                    {draft.waves.length > 1 && (
                        <div className="encounter-wave__head">
                            <input value={wave.name} maxLength={MAX_WAVE_NAME_LENGTH} placeholder={`Welle ${waveIndex + 1}`}
                                   aria-label="Name der Welle" onChange={(event) => changeWave(waveIndex, { ...wave, name: event.target.value })} />
                            <button type="button" onClick={() => change({ waves: removeAt(draft.waves, waveIndex) })}>Welle entfernen</button>
                        </div>
                    )}
                    {wave.groups.map((group, groupIndex) => (
                        <GroupRow key={groupIndex} group={group} monsters={monsters}
                                  onChange={(next) => changeWave(waveIndex, { ...wave, groups: replaceAt(wave.groups, groupIndex, next) })}
                                  onRemove={() => changeWave(waveIndex, { ...wave, groups: removeAt(wave.groups, groupIndex) })} />
                    ))}
                    <button type="button" disabled={wave.groups.length >= MAX_GROUPS}
                            onClick={() => changeWave(waveIndex, { ...wave, groups: [...wave.groups, NEW_GROUP] })}>+ Gruppe</button>
                </fieldset>
            ))}
            <button type="button" disabled={draft.waves.length >= MAX_WAVES} onClick={() => change({ waves: [...draft.waves, NEW_WAVE] })}
                    title="Weitere Monster, die später in den Kampf kommen">+ Welle</button>
            <div className="encounter-editor__actions">
                <button type="submit" disabled={!valid || busy}>Speichern</button>
                {draft.id && <button type="button" className="encounter-editor__remove" onClick={() => onRemove(draft)}>Löschen</button>}
                <button type="button" onClick={onCancel}>Abbrechen</button>
            </div>
        </form>
    );
}
