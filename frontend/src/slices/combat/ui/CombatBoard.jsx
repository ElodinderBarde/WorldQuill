import { useMemo, useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack, VIEWPORT_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getMonsters } from '@/slices/monster/framework/api/monsterGateway.js';
import { usePlayerCharacters } from '@/slices/players/usecase/usePlayerCharacters.js';
import { useParties } from '@/slices/players/usecase/useParties.js';
import { usePartySelection } from '@/slices/players/usecase/usePartySelection.js';
import { useCombat } from '../usecase/useCombat.js';
import CombatPlayersPanel from './CombatPlayersPanel.jsx';
import CombatMonstersPanel from './CombatMonstersPanel.jsx';
import InitiativeOrderPanel from './InitiativeOrderPanel.jsx';
import './Combat.css';

const NO_MONSTERS = [];
// 11 of the 12 viewport rows: the mode switch of the home page needs the rest.
const PANEL_HEIGHT = 11;

/** Combat mode of the home page: players, monster list and initiative order side by side. */
export default function CombatBoard() {
    const gridRef = useRef(null);
    useGridStack(gridRef, VIEWPORT_GRID_OPTIONS);
    const combat = useCombat();
    const players = usePlayerCharacters();
    const parties = useParties(players.reload);
    const selection = usePartySelection(parties.parties, players.characters);
    const { data: monsters } = useResource(getMonsters, NO_MONSTERS);
    const charactersById = useMemo(
        () => new Map(players.characters.map((character) => [character.id, character])),
        [players.characters]
    );

    return (
        <div ref={gridRef} className="grid-stack combat-board">
            <GridItem x="0" y="0" w="3" h={PANEL_HEIGHT} contentClassName="combat-panel">
                <CombatPlayersPanel combat={combat.combat} actions={combat} parties={parties.parties} selection={selection} />
            </GridItem>
            <GridItem x="3" y="0" w="3" h={PANEL_HEIGHT} contentClassName="combat-panel">
                <CombatMonstersPanel combat={combat.combat} actions={combat} monsters={monsters ?? NO_MONSTERS} />
            </GridItem>
            <GridItem x="6" y="0" w="6" h={PANEL_HEIGHT} contentClassName="combat-panel">
                <InitiativeOrderPanel combat={combat.combat} actions={combat} charactersById={charactersById}
                    onPlayerHitPoints={players.changeHitPoints} />
                {players.status.error && <p className="combat-panel__error">{players.status.message}</p>}
            </GridItem>
        </div>
    );
}
