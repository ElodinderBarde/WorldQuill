import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import MarkdownView from '@/core/ui/markdown/MarkdownView.jsx';
import { ACTION_KIND, ACTION_KIND_OPTIONS } from '../adapter/playerCharacterView.js';
import { useRuleSearch } from '../usecase/useRuleLookup.js';

const TAB = { RULES: 'rules', OWN: 'own' };
const EMPTY_OWN = { kind: ACTION_KIND.FEATURE, name: '', description: '', attackBonus: '', damageDice: '' };

function RuleSearch({ onAdd, busy }) {
    const [query, setQuery] = useState('');
    const [openRef, setOpenRef] = useState(null);
    const search = useRuleSearch(query);
    return (
        <div className="ability-picker__search">
            <input type="search" value={query} autoFocus placeholder="Zauber, Klassenmerkmal oder Talent (deutsch oder englisch)"
                onChange={(event) => setQuery(event.target.value)} aria-label="In den Regeln suchen" />
            {search.loading && <p className="players-panel__hint">Suche …</p>}
            {search.error && <p className="players-panel__status players-panel__status--error">{search.error}</p>}
            {!search.loading && query.trim().length >= 2 && search.results.length === 0 && <p className="players-panel__hint">Nichts gefunden.</p>}
            <ul className="ability-picker__results">
                {search.results.map((entry) => (
                    <li key={entry.ref}>
                        <div className="ability-picker__row">
                            <button type="button" className="ability-picker__name" onClick={() => setOpenRef(openRef === entry.ref ? null : entry.ref)}>
                                <strong>{entry.nameDe}</strong> {entry.nameEn && <span>({entry.nameEn})</span>}
                                <small>{entry.subtitle}</small>
                            </button>
                            <button type="button" disabled={busy} onClick={() => onAdd({ kind: entry.kind, name: entry.nameDe, ruleRef: entry.ref })}>Hinzufügen</button>
                        </div>
                        {openRef === entry.ref && <MarkdownView value={entry.text ?? ''} collapsibleHeadings={false} className="ability-text" />}
                    </li>
                ))}
            </ul>
            <p className="players-panel__hint">Regeltexte: SRD 5.2.1 (CC-BY-4.0), siehe Info-Seite.</p>
        </div>
    );
}

function OwnAbility({ onAdd, busy }) {
    const [own, setOwn] = useState(EMPTY_OWN);
    const change = (key, value) => setOwn((current) => ({ ...current, [key]: value }));
    const submit = (event) => {
        event.preventDefault();
        const attackBonus = own.attackBonus.trim() === '' ? null : Number(own.attackBonus);
        onAdd({ kind: own.kind, name: own.name, description: own.description, attackBonus: Number.isFinite(attackBonus) ? attackBonus : null, damageDice: own.damageDice });
    };
    return (
        <form className="ability-picker__own" onSubmit={submit}>
            <label>Name <input value={own.name} maxLength={100} required onChange={(event) => change('name', event.target.value)} /></label>
            <label>Art
                <select value={own.kind} onChange={(event) => change('kind', event.target.value)}>
                    {ACTION_KIND_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
            </label>
            {own.kind === ACTION_KIND.ATTACK && (
                <>
                    <label>Angriffsbonus <input type="number" value={own.attackBonus} onChange={(event) => change('attackBonus', event.target.value)} /></label>
                    <label>Schaden <input value={own.damageDice} maxLength={30} placeholder="1d8+3" onChange={(event) => change('damageDice', event.target.value)} /></label>
                </>
            )}
            <label>Beschreibung (Markdown)
                <textarea rows={6} value={own.description} onChange={(event) => change('description', event.target.value)} />
            </label>
            <button type="submit" disabled={busy || !own.name.trim()}>Hinzufügen</button>
        </form>
    );
}

/** Adds an ability: from the official rules (search) or an own one with free text (any rule system). */
export default function AbilityPickerDialog({ onAdd, onClose, busy, error }) {
    const [tab, setTab] = useState(TAB.RULES);
    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton contentClassName="modal-content ability-picker">
            <h3>Fähigkeit hinzufügen</h3>
            <div className="ability-picker__tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === TAB.RULES} className={tab === TAB.RULES ? 'is-selected' : ''} onClick={() => setTab(TAB.RULES)}>Aus den Regeln</button>
                <button type="button" role="tab" aria-selected={tab === TAB.OWN} className={tab === TAB.OWN ? 'is-selected' : ''} onClick={() => setTab(TAB.OWN)}>Eigene</button>
            </div>
            {error && <p role="alert" className="players-panel__status players-panel__status--error">{error}</p>}
            {tab === TAB.RULES ? <RuleSearch onAdd={onAdd} busy={busy} /> : <OwnAbility onAdd={onAdd} busy={busy} />}
        </Modal>
    );
}
