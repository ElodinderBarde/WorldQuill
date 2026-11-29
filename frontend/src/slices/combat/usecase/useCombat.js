import { useCallback } from 'react';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import {
    EMPTY_COMBAT, endCombat, moveCombatant, nextTurn, previousTurn, startCombat, withInitiative,
    withMonsterHitPointChange, withMonsters, withoutCombatant, withPlayers, withRolledMonsterInitiative,
} from './combat.js';

const COMBAT_KEY = 'combat.state';

/**
 * Combat of the DM on this device. It survives a reload (localStorage), so a combat can go on after
 * a page change. Player hit points are not part of it: they stay with the character in the backend.
 */
export function useCombat() {
    const [stored, setStored] = usePersistedState(COMBAT_KEY);
    const combat = stored ?? EMPTY_COMBAT;
    const change = useCallback((rule) => setStored((current) => rule(current ?? EMPTY_COMBAT)), [setStored]);

    return {
        combat,
        addPlayers: (characters) => change((current) => withPlayers(current, characters)),
        addMonsters: (group) => change((current) => withMonsters(current, group)),
        setInitiative: (id, initiative) => change((current) => withInitiative(current, id, initiative)),
        rollMonsters: () => change((current) => withRolledMonsterInitiative(current)),
        move: (id, direction) => change((current) => moveCombatant(current, id, direction)),
        remove: (id) => change((current) => withoutCombatant(current, id)),
        changeMonsterHitPoints: (id, hitPointChange) => change((current) => withMonsterHitPointChange(current, id, hitPointChange)),
        start: () => change(startCombat),
        next: () => change(nextTurn),
        previous: () => change(previousTurn),
        end: () => {
            if (window.confirm('Kampf beenden? Die Monster werden entfernt, die Spieler bleiben.')) change(endCombat);
        },
    };
}
