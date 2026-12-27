import { useCallback, useEffect, useState } from 'react';
import {
    addCharacterAbility,
    getPlayerCharacter,
    removeCharacterAbility,
    updateCharacterAbility,
} from '../framework/api/playerCharacterGateway.js';
import { updateCharacterPurse } from '../framework/api/partyGateway.js';

/** Fields of an ability for the update request (an own ability is sent whole). */
const abilityRequest = (ability, description) => ({
    kind: ability.kind, name: ability.name, description, ruleRef: ability.ruleRef,
    attackBonus: ability.attackBonus, damageDice: ability.damageDice, damageType: ability.damageType,
});

/** One player character for the detail page: purse, sheet, abilities. */
export function usePlayerCharacter(characterId) {
    const [character, setCharacter] = useState(null);
    const [error, setError] = useState('');
    const [abilityState, setAbilityState] = useState({ busy: false, error: '' });

    const reload = useCallback(() => getPlayerCharacter(characterId)
        .then(setCharacter)
        .catch((err) => setError(err?.message || 'Charakter nicht gefunden')), [characterId]);

    useEffect(() => {
        let active = true;
        getPlayerCharacter(characterId)
            .then((loaded) => { if (active) setCharacter(loaded); })
            .catch((err) => { if (active) setError(err?.message || 'Charakter nicht gefunden'); });
        return () => { active = false; };
    }, [characterId]);

    const savePurse = (purse) => updateCharacterPurse(character.id, purse)
        .then(setCharacter)
        .catch((err) => setError(err?.message || 'Geldbörse nicht gespeichert'));

    /** Runs a request that answers with the character; true on success. */
    const runAbility = async (request) => {
        setAbilityState({ busy: true, error: '' });
        try {
            setCharacter(await request());
            setAbilityState({ busy: false, error: '' });
            return true;
        } catch (err) {
            setAbilityState({ busy: false, error: err?.message || 'Fähigkeit nicht gespeichert' });
            return false;
        }
    };

    const abilities = {
        ...abilityState,
        add: (ability) => runAbility(() => addCharacterAbility(character.id, ability)),
        saveDescription: (ability, description) =>
            runAbility(() => updateCharacterAbility(character.id, ability.id, abilityRequest(ability, description))),
        remove: (ability) => (window.confirm(`${ability.name} entfernen?`)
            ? runAbility(() => removeCharacterAbility(character.id, ability.id)) : Promise.resolve(false)),
    };

    return { character, error, savePurse, abilities, setCharacter, reload };
}
