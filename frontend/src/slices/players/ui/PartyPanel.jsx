import { useState } from 'react';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import { formatPurse } from '../usecase/purse.js';
import PurseEditor from './PurseEditor.jsx';
import InventoryPanel from './InventoryPanel.jsx';
import { useInventoryDropTarget } from './useInventoryDrag.js';

/** Member of a party; takes inventory entries by drag and drop. */
function MemberChip({ member }) {
    const { dropProps, dropClassName } = useInventoryDropTarget({ label: member.characterName, holder: { playerCharacterId: member.id } });
    return <li className={`party-card__member ${dropClassName}`} {...dropProps}>{member.characterName}</li>;
}

function PartyCard({ party, parties }) {
    const [editingName, setEditingName] = useState(false);
    const [open, setOpen] = useState(false);
    const results = parties.refreshResults?.partyId === party.id ? parties.refreshResults.results : null;
    const currency = useCurrency();

    return (
        <article className="party-card">
            <header className="party-card__header">
                {editingName ? (
                    <input autoFocus defaultValue={party.name} aria-label="Name der Party"
                        onBlur={(event) => { setEditingName(false); if (event.target.value.trim() !== party.name) parties.rename(party, event.target.value); }}
                        onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); if (event.key === 'Escape') setEditingName(false); }} />
                ) : (
                    <h3 onDoubleClick={() => setEditingName(true)} title="Doppelklick: umbenennen">{party.name}</h3>
                )}
                {party.active && <span className="party-card__active" title="Home und Kampf zeigen nur diese Party">Aktiv</span>}
                <span className="players-panel__hint">{party.members.length} Mitglieder · Kasse {formatPurse(party.purse, currency)}</span>
            </header>
            {party.members.length ? (
                <ul className="party-card__members">
                    {party.members.map((member) => <MemberChip key={member.id} member={member} />)}
                </ul>
            ) : <p className="party-card__members">Noch keine Mitglieder: auf einer Spielerkarte die Party wählen.</p>}
            <div className="party-card__actions">
                <button type="button" onClick={() => parties.refresh(party)} disabled={party.members.length === 0}
                    title="Alle Mitglieder mit D&D-Beyond-Link neu laden">Gruppe aktualisieren</button>
                <button type="button" onClick={() => setOpen((current) => !current)}>{open ? 'Kasse/Inventar schliessen' : 'Kasse und Inventar'}</button>
                <button type="button" onClick={() => parties.activate(party.active ? null : party.id)}
                    title="Home und Kampf zeigen nur die Mitglieder der aktiven Party">
                    {party.active ? 'Nicht mehr aktiv' : 'Als aktive Party'}
                </button>
                <button type="button" onClick={() => parties.remove(party)}>Auflösen</button>
            </div>
            {results && (
                <ul className="party-card__results">
                    {results.map((result) => (
                        <li key={result.characterId} className={result.ok ? '' : 'is-error'}>
                            {result.characterName}: {result.message}
                        </li>
                    ))}
                </ul>
            )}
            {open && (
                <div className="party-card__details">
                    <PurseEditor key={JSON.stringify(party.purse)} purse={party.purse} title="Gruppenkasse"
                        onSave={(purse) => parties.savePurse(party, purse)} />
                    <InventoryPanel holder={{ partyId: party.id }} title="Gruppeninventar"
                        targets={party.members.map((member) => ({ label: member.characterName, holder: { playerCharacterId: member.id } }))} />
                </div>
            )}
        </article>
    );
}

/** Parties of the DM: any size, group cash and inventory, update of all members. */
export default function PartyPanel({ parties }) {
    const [name, setName] = useState('');

    return (
        <div className="players-panel">
            <h2>Partys</h2>
            {parties.message && <p className="players-panel__status players-panel__status--error">{parties.message}</p>}
            <form className="party-panel__create" onSubmit={(event) => { event.preventDefault(); if (name.trim()) { parties.create(name); setName(''); } }}>
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name der neuen Party" maxLength={100} />
                <button type="submit" disabled={!name.trim()}>Party anlegen</button>
            </form>
            <div className="party-panel__list">
                {parties.parties.map((party) => <PartyCard key={party.id} party={party} parties={parties} />)}
            </div>
        </div>
    );
}
