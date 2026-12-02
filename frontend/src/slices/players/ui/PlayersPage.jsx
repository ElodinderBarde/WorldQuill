import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { usePlayerCharacters } from '../usecase/usePlayerCharacters.js';
import CharacterImportPanel from './CharacterImportPanel.jsx';
import CharacterCard from './CharacterCard.jsx';
import PartyPanel from './PartyPanel.jsx';
import { useParties } from '../usecase/useParties.js';
import './Players.css';

/** Central page of the DM with all player characters. */
export default function PlayersPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const navigate = useNavigate();
    const players = usePlayerCharacters();
    const parties = useParties(players.reload);
    // The import form is needed rarely; closed, the character list gets its space.
    const [importOpen, setImportOpen] = useState(false);

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem id="playerParties" x="0" y="8" w="12" h="4">
                <PartyPanel parties={parties} />
            </GridItem>

            <GridItem id="playerCharacters" x="0" y="0" w="12" h="8">
                <div className="players-panel players-characters">
                    <div className="players-characters__list">
                        {players.characters.length === 0 && !players.status.busy
                            ? <p className="players-panel__hint">Noch keine Spieler. Mit + einen Charakter importieren.</p>
                            : (
                                <div className="players-grid">
                                    {players.characters.map((character) => (
                                        <CharacterCard
                                            key={character.id}
                                            character={character}
                                            busy={players.status.busy}
                                            onOpen={() => navigate(`/players/${character.id}`)}
                                            onChangeHitPoints={players.changeHitPoints}
                                            onRefresh={players.refresh}
                                            onRemove={players.remove}
                                            onRenamePlayer={players.changePlayerName}
                                            parties={parties.parties}
                                            onAssignParty={parties.assign}
                                        />
                                    ))}
                                </div>
                            )}
                    </div>
                    <div className="players-characters__footer">
                        {importOpen && <CharacterImportPanel players={players} />}
                        <button type="button" className="players-characters__toggle" aria-expanded={importOpen}
                            title={importOpen ? 'Import schliessen' : 'Charakter importieren'}
                            onClick={() => setImportOpen((open) => !open)}>
                            {importOpen ? '−' : '+'}
                        </button>
                    </div>
                </div>
            </GridItem>
        </div>
    );
}
