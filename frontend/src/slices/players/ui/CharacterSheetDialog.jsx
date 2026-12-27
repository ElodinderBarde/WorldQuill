import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { createPlayerCharacter, updateCharacterSheet } from '../framework/api/playerCharacterGateway.js';
import { ABILITY_LABELS, EMPTY_SHEET_FORM, RULE_SYSTEM_SUGGESTIONS, toSheetForm, toSheetRequest, usesDndValues } from '../usecase/characterSheetForm.js';
import SheetFieldsEditor from './SheetFieldsEditor.jsx';

const RULE_SYSTEM_LIST = 'character-rule-systems';

function Field({ label, name, form, onChange, type = 'text', ...rest }) {
    return (
        <label className="character-sheet__field">
            <span>{label}</span>
            <input type={type} value={form[name]} onChange={(event) => onChange(name, event.target.value)} {...rest} />
        </label>
    );
}

/** D&D 5e values; hidden for other rule systems (the stored values stay). */
function DndValues({ form, onChange, onAbility }) {
    return (
        <fieldset className="character-sheet__group">
            <legend>D&D-5e-Werte</legend>
            <div className="character-sheet__grid">
                <Field label="Volk" name="raceName" form={form} onChange={onChange} />
                <Field label="Klasse" name="className" form={form} onChange={onChange} />
                <Field label="Unterklasse" name="subclassName" form={form} onChange={onChange} />
                <Field label="Hintergrund" name="backgroundName" form={form} onChange={onChange} />
            </div>
            <div className="character-sheet__grid character-sheet__grid--abilities">
                {Object.entries(ABILITY_LABELS).map(([key, label]) => (
                    <label key={key} className="character-sheet__field">
                        <span>{label}</span>
                        <input type="number" value={form.abilities[key]} onChange={(event) => onAbility(key, event.target.value)} />
                    </label>
                ))}
            </div>
            <div className="character-sheet__grid">
                <Field label="Max. TP" name="maxHitPoints" form={form} onChange={onChange} type="number" />
                <Field label="RK" name="armorClass" form={form} onChange={onChange} type="number" />
                <Field label="Bewegung (ft)" name="speedFeet" form={form} onChange={onChange} type="number" />
                <Field label="Initiative" name="initiativeBonus" form={form} onChange={onChange} type="number" />
                <Field label="Übungsbonus" name="proficiencyBonus" form={form} onChange={onChange} type="number" />
                <Field label="Passive Wahrnehmung" name="passivePerception" form={form} onChange={onChange} type="number" />
            </div>
        </fieldset>
    );
}

/**
 * Sheet of a character: new character without import (character null) or changes of an existing one.
 * onSaved(character) with the answer of the backend.
 */
export default function CharacterSheetDialog({ character = null, onSaved, onCancel }) {
    const [form, setForm] = useState(() => (character ? toSheetForm(character) : EMPTY_SHEET_FORM));
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const change = (name, value) => setForm((current) => ({ ...current, [name]: value }));
    const changeAbility = (key, value) => setForm((current) => ({ ...current, abilities: { ...current.abilities, [key]: value } }));

    const submit = async (event) => {
        event.preventDefault();
        const { request, error: invalid } = toSheetRequest(form);
        setError(invalid ?? '');
        if (invalid) return;
        setBusy(true);
        try {
            onSaved(character ? await updateCharacterSheet(character.id, request) : await createPlayerCharacter(request));
        } catch (err) {
            setError(err?.message || 'Nicht gespeichert.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal onClose={onCancel} closeOn={CLOSE_ON.NONE} showCloseButton lockBodyScroll contentClassName="modal-content character-sheet-dialog">
            <form className="character-sheet" onSubmit={submit}>
                <h3>{character ? `Bogen von ${character.characterName}` : 'Charakter von Hand anlegen'}</h3>
                {character?.refreshable && (
                    <p className="players-panel__hint">Ein Update von D&D Beyond überschreibt die D&D-Werte wieder. Freie Felder, Regelwerk und eigene Fähigkeiten bleiben.</p>
                )}
                <div className="character-sheet__grid">
                    <Field label="Charaktername *" name="characterName" form={form} onChange={change} maxLength={100} autoFocus />
                    <Field label="Spieler" name="playerName" form={form} onChange={change} maxLength={100} />
                    <Field label="Regelwerk (leer = D&D 5e)" name="ruleSystem" form={form} onChange={change} maxLength={60} list={RULE_SYSTEM_LIST} />
                    <Field label="Stufe" name="level" form={form} onChange={change} type="number" min={1} />
                    <Field label="Alter" name="age" form={form} onChange={change} type="number" min={0} />
                    {(!character || character.importSource === 'MANUAL') && (
                        <Field label="Bild (Link)" name="avatarUrl" form={form} onChange={change} type="url" placeholder="https://…" />
                    )}
                </div>
                <datalist id={RULE_SYSTEM_LIST}>{RULE_SYSTEM_SUGGESTIONS.map((name) => <option key={name} value={name} />)}</datalist>
                {usesDndValues(form.ruleSystem) && <DndValues form={form} onChange={change} onAbility={changeAbility} />}
                <SheetFieldsEditor fields={form.sheetFields} onChange={(sheetFields) => change('sheetFields', sheetFields)} />
                {error && <p role="alert" className="players-panel__status players-panel__status--error">{error}</p>}
                <div className="character-sheet__actions">
                    <button type="button" onClick={onCancel}>Abbrechen</button>
                    <button type="submit" disabled={busy}>{character ? 'Speichern' : 'Anlegen'}</button>
                </div>
            </form>
        </Modal>
    );
}
