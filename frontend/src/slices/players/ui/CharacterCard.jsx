import { useState } from 'react';
import { formatAttack, formatBonus, groupActions, toClassLine } from '../adapter/playerCharacterView.js';
import HitPointBar from './HitPointBar.jsx';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { useInventoryDropTarget } from './useInventoryDrag.js';

const DEFAULT_CHANGE = '5';

function HitPointControls({ character, busy, onChange }) {
    const [amount, setAmount] = useState(DEFAULT_CHANGE);
    const value = Math.abs(Number.parseInt(amount, 10) || 0);

    return (
        <div className="character-card__hp-controls" onDoubleClick={(event) => event.stopPropagation()}>
            <button type="button" disabled={busy || value === 0} onClick={() => onChange(character, -value)} title="Schaden">−</button>
            <input type="number" min={0} value={amount} aria-label="Trefferpunkte ändern"
                   onChange={(event) => setAmount(event.target.value)} />
            <button type="button" disabled={busy || value === 0} onClick={() => onChange(character, value)} title="Heilung">+</button>
        </div>
    );
}

function ActionList({ actions }) {
    return groupActions(actions).map((group) => (
        <div key={group.kind} className="character-card__actions">
            <span className="character-card__label">{group.label}</span>
            <ul>
                {group.actions.map((action) => (
                    <li key={`${group.kind}-${action.name}`}>{formatAttack(action)}</li>
                ))}
            </ul>
        </div>
    ));
}

/** Overview of one player character: hit points, combat values and actions. Double click opens the detail page. */
function PlayerName({ character, onRename }) {
    const [editing, setEditing] = useState(false);
    if (editing) {
        return (
            <span className="character-card__player">
                Spieler:
                <input autoFocus defaultValue={character.playerName ?? ''} maxLength={100} aria-label="Spielername"
                    onBlur={(event) => { setEditing(false); if (event.target.value !== (character.playerName ?? '')) onRename(character, event.target.value); }}
                    onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); if (event.key === 'Escape') setEditing(false); }} />
            </span>
        );
    }
    return (
        <span className="character-card__player">
            Spieler:{' '}
            <span className="character-card__player-name" onClick={() => setEditing(true)} title="Klick: Spielername ändern">
                {character.playerName || 'eintragen'}
            </span>
        </span>
    );
}

function PartySelect({ character, parties, onAssign }) {
    return (
        <label className="character-card__party">
            Party:
            <select value={character.partyId ?? ''} onChange={(event) => onAssign(character.id, event.target.value ? Number(event.target.value) : null)}>
                <option value="">keine</option>
                {sortedByLabel(parties, (party) => party.name).map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}
            </select>
        </label>
    );
}

export default function CharacterCard({
    character, busy, onOpen, onChangeHitPoints, onRefresh, onRemove, onRenamePlayer, parties = [], onAssignParty,
}) {
    const { dropProps, dropClassName } = useInventoryDropTarget({ label: character.characterName, holder: { playerCharacterId: character.id } });
    return (
        <article className={`character-card ${dropClassName}`} onDoubleClick={() => onOpen(character)} title="Doppelklick: Details"
                 {...dropProps}>
            <header className="character-card__header">
                {character.avatarUrl && <img className="character-card__avatar" src={character.avatarUrl} alt="" />}
                <div>
                    <h3>{character.characterName}</h3>
                    <p className="character-card__meta">{[character.race, toClassLine(character)].filter(Boolean).join(' · ')}</p>
                </div>
            </header>
            <div className="character-card__meta" onDoubleClick={(event) => event.stopPropagation()}>
                {onRenamePlayer ? <PlayerName character={character} onRename={onRenamePlayer} /> : character.playerName}
                {onAssignParty && <PartySelect character={character} parties={parties} onAssign={onAssignParty} />}
            </div>

            <HitPointBar character={character} />
            <HitPointControls character={character} busy={busy} onChange={onChangeHitPoints} />

            <dl className="character-card__values">
                <div><dt>RK</dt><dd>{character.armorClass ?? '—'}</dd></div>
                <div><dt>Init.</dt><dd>{formatBonus(character.initiativeBonus)}</dd></div>
                <div><dt>Pass. Wahrn.</dt><dd>{character.passivePerception ?? '—'}</dd></div>
                <div><dt>Bew.</dt><dd>{character.speedFeet != null ? `${character.speedFeet} ft` : '—'}</dd></div>
            </dl>

            <ActionList actions={character.actions} />

            <footer className="character-card__footer" onDoubleClick={(event) => event.stopPropagation()}>
                {character.refreshable && (
                    <button type="button" disabled={busy} onClick={() => onRefresh(character.id)}
                            title="Daten erneut von D&D Beyond laden">Aktualisieren</button>
                )}
                <button type="button" disabled={busy} onClick={() => onRemove(character)}>Entfernen</button>
            </footer>
        </article>
    );
}
