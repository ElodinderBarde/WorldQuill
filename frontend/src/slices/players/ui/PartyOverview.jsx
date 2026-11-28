import { useNavigate } from 'react-router-dom';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { usePlayerCharacters } from '../usecase/usePlayerCharacters.js';
import { useParties } from '../usecase/useParties.js';
import HitPointBar from './HitPointBar.jsx';
import './Players.css';

const HOME_PARTY_KEY = 'home.partyId';

/**
 * Short info of the player characters for the home page: name, hit points, armor class.
 * A chosen party shows only its members; "Aktualisieren" loads all members with a D&D Beyond link again.
 */
export default function PartyOverview() {
    const players = usePlayerCharacters();
    const parties = useParties(players.reload);
    const [partyId, setPartyId] = usePersistedState(HOME_PARTY_KEY);
    const navigate = useNavigate();
    const party = parties.parties.find((candidate) => candidate.id === partyId) ?? null;
    const shown = party ? players.characters.filter((character) => character.partyId === party.id) : players.characters;

    return (
        <div>
            {parties.parties.length > 0 && (
                <div className="party-overview__select">
                    <select value={party?.id ?? ''} onChange={(event) => setPartyId(event.target.value ? Number(event.target.value) : null)}
                        aria-label="Party auf der Startseite">
                        <option value="">Alle Spieler</option>
                        {parties.parties.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}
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
