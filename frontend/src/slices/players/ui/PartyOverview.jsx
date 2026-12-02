import { useNavigate } from 'react-router-dom';
import { usePlayerCharacters } from '../usecase/usePlayerCharacters.js';
import { useParties } from '../usecase/useParties.js';
import { usePartySelection } from '../usecase/usePartySelection.js';
import HitPointBar from './HitPointBar.jsx';
import './Players.css';
import { sortedByLabel } from '@/core/usecase/sorting.js';

/**
 * Short info of the player characters for the home page: name, hit points, armor class.
 * The active party (also chosen on the players page) shows only its members; "Aktualisieren" loads all members
 * with a D&D Beyond link again.
 */
export default function PartyOverview() {
    const players = usePlayerCharacters();
    const parties = useParties(players.reload);
    const { party, members: shown, selectParty } = usePartySelection(parties, players.characters);
    const navigate = useNavigate();

    return (
        <div>
            {parties.parties.length > 0 && (
                <div className="party-overview__select">
                    <select value={party?.id ?? ''} onChange={(event) => selectParty(event.target.value ? Number(event.target.value) : null)}
                        aria-label="Party auf der Startseite">
                        <option value="">Alle Spieler</option>
                        {sortedByLabel(parties.parties, (candidate) => candidate.name).map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}
                    </select>
                    {party && <button type="button" onClick={() => parties.refresh(party)} title="Alle Mitglieder neu laden">Aktualisieren</button>}
                </div>
            )}
            {shown.length === 0 && <p className="players-panel__hint">{players.status.busy ? 'Lade Party…' : 'Keine Spieler erfasst.'}</p>}
            <ul className="party-overview">
                {shown.map((character) => (
                    <li key={character.id} onDoubleClick={() => navigate(`/players/${character.id}`)} title="Doppelklick: Details">
                        <span className="party-overview__name">{character.characterName}</span>
                        <span className="party-overview__ac" title="Rüstungsklasse">RK {character.armorClass ?? '—'}</span>
                        <HitPointBar character={character} compact />
                    </li>
                ))}
            </ul>
            {party && parties.refreshResults?.partyId === party.id && parties.refreshResults.results.some((result) => !result.ok) && (
                <p className="players-panel__hint">
                    Nicht aktualisiert: {parties.refreshResults.results.filter((result) => !result.ok).map((result) => result.characterName).join(', ')}
                </p>
            )}
        </div>
    );
}
