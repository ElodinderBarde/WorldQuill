import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { usePlayerCharacters } from '../usecase/usePlayerCharacters.js';
import CharacterImportPanel from './CharacterImportPanel.jsx';
import CharacterCard from './CharacterCard.jsx';
import CharacterFilterBar from './CharacterFilterBar.jsx';
import { NO_FILTER, classesOf, filterCharacters } from '../usecase/characterFilter.js';
import PartyPanel from './PartyPanel.jsx';
import { InventoryDragProvider } from './InventoryDragProvider.jsx';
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
    const [storedFilter, setFilter] = usePersistedState('players.filter');
    // Stored filters of an older version may miss fields.
    const filter = { ...NO_FILTER, ...storedFilter };
    const activeParty = parties.parties.find((party) => party.active) ?? null;
    const classes = useMemo(() => classesOf(players.characters), [players.characters]);
    // Without characters the three ways to add one are shown at once.
    const noCharacters = players.characters.length === 0 && !players.status.busy;
    const shown = filterCharacters(players.characters, filter, activeParty?.id ?? null);

    return (
        <InventoryDragProvider>
            <div ref={gridRef} className="grid-stack">
                <GridItem id="playerParties" title="Partys" x="0" y="8" w="12" h="4">
                    <PartyPanel parties={parties} />
                </GridItem>

                <GridItem id="playerCharacters" title="Spieler" x="0" y="0" w="12" h="8">
                    <div className="players-panel players-characters">
                        {players.characters.length > 0 && (
                            <CharacterFilterBar filter={filter} onChange={setFilter} parties={parties.parties} classes={classes}
                                                activeParty={activeParty} shownCount={shown.length} totalCount={players.characters.length} />
                        )}
                        <div className="players-characters__list">
                            {players.characters.length === 0 && !players.status.busy
                                ? <p className="players-panel__hint">Noch keine Spieler. Unten einen Charakter von D&D Beyond laden, ein PDF importieren oder von Hand anlegen.</p>
                                : (
                                    <div className="players-grid">
                                        {shown.map((character) => (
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
                            {(importOpen || noCharacters) && <CharacterImportPanel players={players} />}
                            <button type="button" className="players-characters__toggle" aria-expanded={importOpen}
                                title={importOpen ? 'Schliessen' : 'Charakter hinzufügen: D&D Beyond, PDF oder von Hand'}
                                onClick={() => setImportOpen((open) => !open)}>
                                {importOpen ? '−' : '+'}
                            </button>
                        </div>
                    </div>
                </GridItem>
            </div>
        </InventoryDragProvider>
    );
}
