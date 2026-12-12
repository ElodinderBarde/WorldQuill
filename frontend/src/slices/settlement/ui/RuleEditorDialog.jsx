import { useMemo, useState } from 'react';
import { Ban, Plus, Trash2, X } from 'lucide-react';

import { Dialog, Field, Message, NumberInput } from '@/slices/maps/ui/common/Controls.jsx';
import {
    addCondition, addRequirement, CONDITION_FIELDS, conditionValues, draftProblems, MAX_PRIORITY, MAX_SHOP_COUNT,
    MIN_PRIORITY, removeCondition, removeRequirement, RULE_MODES, updateCondition, updateRequirement,
} from '../usecase/ruleDraft.js';

const HTTP_CONFLICT = 409;

/**
 * Editor of one rule: scope (world), conditions from dropdowns, shops with count and fixed names, special rule text.
 * The dialog saves only a draft without problems; the backend checks the same limits again.
 */
export default function RuleEditorDialog({ initialDraft, options, onSave, onClose }) {
    const [draft, setDraft] = useState(initialDraft);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);
    const [triedSave, setTriedSave] = useState(false);
    const problems = draftProblems(draft);

    const save = async () => {
        setTriedSave(true);
        if (problems.length > 0) return;
        setBusy(true);
        setError(null);
        try {
            await onSave(draft);
            onClose();
        } catch (err) {
            setError(err.status === HTTP_CONFLICT
                ? 'Die Regel wurde inzwischen an anderer Stelle geändert. Schliesse den Editor und lade die Seite neu.'
                : err.message);
        } finally {
            setBusy(false);
        }
    };

    const changeWorld = (value) => {
        const worldId = value === '' ? null : Number(value);
        // Factions of another world never fit: remove them with the change of the world.
        const factionIds = new Set(conditionValues('FACTION', options, worldId).map((faction) => faction.value));
        setDraft({
            ...draft,
            worldId,
            conditions: draft.conditions.filter((condition) => condition.field !== 'FACTION' || !condition.value || factionIds.has(condition.value)),
        });
    };

    return (
        <Dialog
            title={draft.id == null ? 'Neue Regel' : 'Regel bearbeiten'}
            onClose={onClose}
            wide
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onClose} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={save} disabled={busy}>
                        {busy ? 'Speichert …' : 'Regel speichern'}
                    </button>
                </>
            )}
        >
            <div className="sr-editor">
                <div className="sr-grid">
                    <Field label="Name">
                        <input type="text" value={draft.name} maxLength={80} autoFocus placeholder="z. B. Konföderierte Städte"
                            onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
                    </Field>
                    <Field label="Gilt in" hint="Eine Regel ohne Welt gilt in allen Welten.">
                        <select value={draft.worldId ?? ''} onChange={(event) => changeWorld(event.target.value)}>
                            <option value="">Alle Welten</option>
                            {options.worlds.map((world) => <option key={world.value} value={world.value}>{world.label}</option>)}
                        </select>
                    </Field>
                    <Field label="Priorität" hint={`${MIN_PRIORITY} bis ${MAX_PRIORITY}; höher gewinnt.`}>
                        <NumberInput value={draft.priority} min={MIN_PRIORITY} max={MAX_PRIORITY} step={1}
                            onChange={(priority) => setDraft({ ...draft, priority: Math.round(priority) })} />
                    </Field>
                    <label className="sr-check">
                        <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
                        Regel ist aktiv
                    </label>
                </div>

                <section className="sr-section">
                    <h3>Wirkung</h3>
                    <div className="sr-segmented" role="radiogroup">
                        {RULE_MODES.map((mode) => (
                            <button key={mode.id} type="button" role="radio" aria-checked={draft.mode === mode.id}
                                className={draft.mode === mode.id ? 'is-active' : ''} onClick={() => setDraft({ ...draft, mode: mode.id })}>
                                <strong>{mode.label}</strong>
                                <span>{mode.hint}</span>
                            </button>
                        ))}
                    </div>
                </section>

                <ConditionsSection draft={draft} setDraft={setDraft} options={options} />
                <ShopsSection draft={draft} setDraft={setDraft} options={options} />

                <section className="sr-section">
                    <h3>Spezialregel</h3>
                    <p className="mm-muted sr-help">Freier Text für Regeln, die die Auswahlfelder nicht abbilden. Der Testlauf und der Generator zeigen ihn an.</p>
                    <textarea rows={3} maxLength={2000} value={draft.specialNote}
                        placeholder="z. B. Die Pontisbank steht immer am Hauptplatz neben dem Rathaus."
                        onChange={(event) => setDraft({ ...draft, specialNote: event.target.value })} />
                </section>

                {triedSave && problems.length > 0 && (
                    <Message kind="warning">{problems.join(' ')}</Message>
                )}
                <Message onClose={() => setError(null)}>{error}</Message>
            </div>
        </Dialog>
    );
}

function ConditionsSection({ draft, setDraft, options }) {
    return (
        <section className="sr-section">
            <h3>Bedingungen</h3>
            <p className="mm-muted sr-help">
                Verschiedene Felder müssen alle passen. Mehrere Werte im gleichen Feld sind Alternativen (Stadt oder Dorf).
                Ohne Bedingung gilt die Regel für jede Ortschaft.
            </p>
            {draft.conditions.length > 0 && (
                <ul className="sr-rows">
                    {draft.conditions.map((condition, index) => {
                        const values = conditionValues(condition.field, options, draft.worldId);
                        return (
                            // Index as key: conditions have no id; the order is stable while editing
                            <li key={index} className="sr-row">
                                <select value={condition.field} aria-label="Feld"
                                    onChange={(event) => setDraft(updateCondition(draft, index, { field: event.target.value, value: '' }))}>
                                    {CONDITION_FIELDS.map((field) => <option key={field.id} value={field.id}>{field.label}</option>)}
                                </select>
                                <span className="mm-muted">ist</span>
                                <select value={condition.value} aria-label="Wert" className={condition.value ? '' : 'is-missing'}
                                    onChange={(event) => setDraft(updateCondition(draft, index, { value: event.target.value }))}>
                                    <option value="">Bitte wählen …</option>
                                    {values.map((value) => <option key={value.value} value={value.value}>{value.label}</option>)}
                                </select>
                                <button type="button" className="mm-icon-button" title="Bedingung entfernen" aria-label="Bedingung entfernen"
                                    onClick={() => setDraft(removeCondition(draft, index))}><X size={16} /></button>
                            </li>
                        );
                    })}
                </ul>
            )}
            <div className="mm-row">
                {CONDITION_FIELDS.map((field) => (
                    <button key={field.id} type="button" className="mm-button" onClick={() => setDraft(addCondition(draft, field.id))}>
                        <Plus size={14} aria-hidden="true" /> {field.label}
                    </button>
                ))}
            </div>
        </section>
    );
}

function ShopsSection({ draft, setDraft, options }) {
    const typesById = useMemo(() => new Map(options.shopTypes.map((type) => [type.id, type])), [options.shopTypes]);
    const unused = options.shopTypes.filter((type) => !draft.requirements.some((requirement) => requirement.shopTypeId === type.id));
    return (
        <section className="sr-section">
            <h3>Läden</h3>
            <p className="mm-muted sr-help">
                Mindestanzahl je Ladentyp. Feste Namen sind von der Doppelt-Prüfung ausgenommen; fehlende Läden bekommen einen
                generierten Namen, der in der Welt noch frei ist.
            </p>
            {draft.requirements.length > 0 && (
                <ul className="sr-rows">
                    {draft.requirements.map((requirement, index) => {
                        const type = typesById.get(requirement.shopTypeId);
                        const update = (patch) => setDraft(updateRequirement(draft, index, patch));
                        return (
                            <li key={requirement.shopTypeId} className="sr-shop">
                                <div className="sr-shop__head">
                                    <strong>{type?.name ?? `Ladentyp ${requirement.shopTypeId}`}</strong>
                                    <div className="sr-segmented sr-segmented--small" role="radiogroup">
                                        <button type="button" role="radio" aria-checked={!requirement.forbidden}
                                            className={requirement.forbidden ? '' : 'is-active'} onClick={() => update({ forbidden: false })}>Mindestens</button>
                                        <button type="button" role="radio" aria-checked={requirement.forbidden}
                                            className={requirement.forbidden ? 'is-active' : ''} onClick={() => update({ forbidden: true })}><Ban size={13} aria-hidden="true" /> Verboten</button>
                                    </div>
                                    {!requirement.forbidden && (
                                        <NumberInput value={Math.max(requirement.minCount, requirement.fixedNames.filter((name) => name.trim()).length)}
                                            min={1} max={MAX_SHOP_COUNT} step={1} unit="×" title="Mindestanzahl"
                                            onChange={(count) => update({ minCount: Math.round(count) })} />
                                    )}
                                    <button type="button" className="mm-icon-button mm-icon-button--danger" title="Ladentyp entfernen" aria-label="Ladentyp entfernen"
                                        onClick={() => setDraft(removeRequirement(draft, index))}><Trash2 size={16} /></button>
                                </div>
                                {!requirement.forbidden && (
                                    <NamesInput names={requirement.fixedNames} onChange={(fixedNames) => update({ fixedNames })} />
                                )}
                                {type?.positions.length > 0 && (
                                    <p className="mm-muted sr-positions">Stellt ein: {type.positions.map((position) => position.name).join(', ')}</p>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
            <select value="" aria-label="Ladentyp hinzufügen" disabled={unused.length === 0}
                onChange={(event) => event.target.value && setDraft(addRequirement(draft, Number(event.target.value)))}>
                <option value="">{unused.length === 0 ? 'Alle Ladentypen sind in der Regel' : '+ Ladentyp hinzufügen …'}</option>
                {unused.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
            </select>
        </section>
    );
}

/** Fixed names as chips: Enter or comma adds the typed name, × removes one. */
function NamesInput({ names, onChange }) {
    const [text, setText] = useState('');
    const add = () => {
        const name = text.trim();
        if (name && !names.includes(name)) onChange([...names, name]);
        setText('');
    };
    return (
        <div className="sr-names">
            {names.map((name) => (
                <span key={name} className="sr-name">
                    {name}
                    <button type="button" aria-label={`${name} entfernen`} onClick={() => onChange(names.filter((entry) => entry !== name))}>×</button>
                </span>
            ))}
            <input type="text" value={text} maxLength={80} placeholder={names.length === 0 ? 'Feste Namen (optional), Enter fügt hinzu' : 'Weiterer Name'}
                onChange={(event) => setText(event.target.value.replace(',', ''))}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ',') {
                        event.preventDefault();
                        add();
                    } else if (event.key === 'Backspace' && !text && names.length > 0) {
                        onChange(names.slice(0, -1));
                    }
                }}
                onBlur={add} />
        </div>
    );
}
