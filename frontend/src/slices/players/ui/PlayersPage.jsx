import { useRef } from 'react';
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

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem id="playerImport" x="0" y="0" w="12" h="2">
                <CharacterImportPanel players={players} />
            </GridItem>

            <GridItem id="playerParties" x="0" y="10" w="12" h="7">
                <PartyPanel parties={parties} />
            </GridItem>

            <GridItem id="playerCharacters" x="0" y="2" w="12" h="8">
                <div className="players-panel">
                    {players.characters.length === 0 && !players.status.busy
                        ? <p className="players-panel__hint">Noch keine Spieler. Oben einen Charakter importieren.</p>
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
            </GridItem>
        </div>
    );
}
