import { useEffect, useState } from 'react';
import { getPlayerCharacter } from '../framework/api/playerCharacterGateway.js';
import { updateCharacterPurse } from '../framework/api/partyGateway.js';

/** One player character for the detail page. */
export function usePlayerCharacter(characterId) {
    const [character, setCharacter] = useState(null);
    const [error, setError] = useState('');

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

    return { character, error, savePurse };
}
