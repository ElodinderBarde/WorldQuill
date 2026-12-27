import { useState } from 'react';
import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import { formatAttack, groupActions } from '../adapter/playerCharacterView.js';
import { useRuleLookup } from '../usecase/useRuleLookup.js';
import AbilityPickerDialog from './AbilityPickerDialog.jsx';

/**
 * Text of the official rules for the name; shown when there is no own description.
 * With a rule reference (set by the import or the picker) only that entry, not every class feature of the same name.
 */
function RuleText({ name, ruleRef }) {
    const lookup = useRuleLookup(name, true);
    if (lookup.loading) return <p className="players-panel__hint">Suche Regeltext …</p>;
    if (lookup.error) return <p className="players-panel__status players-panel__status--error">{lookup.error}</p>;
    if (lookup.entries.length === 0) {
        return <p className="players-panel__hint">Kein Regeltext zu diesem Namen gefunden. Eine eigene Beschreibung hilft weiter.</p>;
    }
    const referenced = lookup.entries.filter((entry) => entry.ref === ruleRef);
    return (referenced.length > 0 ? referenced : lookup.entries).map((entry) => (
        <div key={entry.ref} className="ability-text">
            <p className="players-panel__hint">{entry.nameDe}{entry.nameEn ? ` (${entry.nameEn})` : ''} · {entry.subtitle} · SRD 5.2.1 S. {entry.page}</p>
            <MarkdownView value={entry.text ?? ''} collapsibleHeadings={false} />
        </div>
    ));
}

function AbilityDetails({ ability, abilities }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(ability.description ?? '');
    const save = async () => {
        if (await abilities.saveDescription(ability, draft)) setEditing(false);
    };
    return (
        <div className="ability-details">
            {editing ? (
                <>
                    <textarea rows={5} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Eigene Beschreibung (Markdown); leer = Regeltext" />
                    <div className="ability-details__actions">
                        <button type="button" onClick={() => setEditing(false)}>Abbrechen</button>
                        <button type="button" disabled={abilities.busy} onClick={save}>Speichern</button>
                    </div>
                </>
            ) : (
                <>
                    {ability.description ? <MarkdownView value={ability.description} collapsibleHeadings={false} /> : <RuleText name={ability.name} ruleRef={ability.ruleRef} />}
                    <div className="ability-details__actions">
                        <button type="button" onClick={() => setEditing(true)}>{ability.description ? 'Beschreibung bearbeiten' : 'Eigene Beschreibung'}</button>
                        {ability.custom && <button type="button" disabled={abilities.busy} onClick={() => abilities.remove(ability)}>Entfernen</button>}
                    </div>
                </>
            )}
        </div>
    );
}

/**
 * Attacks, actions and abilities of the character. A click on a name shows the own description or the text of
 * the official rules (German or English name). Own abilities stay with the next import.
 */
export default function AbilitiesPanel({ character, abilities }) {
    const [openId, setOpenId] = useState(null);
    const [picking, setPicking] = useState(false);
    const add = async (ability) => {
        if (await abilities.add(ability)) setPicking(false);
    };
    return (
        <div className="players-panel">
            <div className="players-panel__title-row">
                <h3>Angriffe und Fähigkeiten</h3>
                <button type="button" onClick={() => setPicking(true)}>Fähigkeit hinzufügen</button>
            </div>
            {character.actions.length === 0 && <p className="players-panel__hint">Noch keine Fähigkeiten.</p>}
            {groupActions(character.actions).map((group) => (
                <div key={group.kind} className="character-card__actions">
                    <span className="character-card__label">{group.label}</span>
                    <ul className="ability-list">
                        {group.actions.map((ability) => (
                            <li key={ability.id ?? ability.name}>
                                <button type="button" className="ability-list__name" aria-expanded={openId === ability.id}
                                    title="Beschreibung anzeigen" onClick={() => setOpenId(openId === ability.id ? null : ability.id)}>
                                    {formatAttack(ability)}{ability.custom && <small> (eigene)</small>}
                                </button>
                                {openId === ability.id && <AbilityDetails ability={ability} abilities={abilities} />}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
            {abilities.error && !picking && <p className="players-panel__status players-panel__status--error">{abilities.error}</p>}
            {picking && <AbilityPickerDialog onAdd={add} onClose={() => setPicking(false)} busy={abilities.busy} error={abilities.error} />}
        </div>
    );
}
