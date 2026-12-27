import { useCallback, useEffect, useState } from 'react';
import {
    deletePlayerCharacter,
    getPlayerCharacters,
    importCharacterFromDndBeyond,
    importCharacterPdf,
    refreshPlayerCharacter,
    updateHitPoints,
} from '../framework/api/playerCharacterGateway.js';
import { renamePlayer, updateCharacterPurse } from '../framework/api/partyGateway.js';
import { applyHitPointChange } from './hitPoints.js';

const IDLE = { busy: false, message: '', error: false };

// Same order as the backend: name, then id (two imports can have the same name).
const byName = (left, right) => left.characterName.localeCompare(right.characterName) || left.id - right.id;

/** Replaces the character with the same id, or adds it (import of a new character). */
function upsert(characters, character) {
    const others = characters.filter((existing) => existing.id !== character.id);
    return [...others, character].sort(byName);
}

/** Player characters of the DM: list, import, update from the link, hit point tracking. */
export function usePlayerCharacters() {
    const [characters, setCharacters] = useState([]);
    const [status, setStatus] = useState(IDLE);

    const run = useCallback(async (action, successMessage) => {
        setStatus({ busy: true, message: '', error: false });
        try {
            const result = await action();
            setStatus({ busy: false, message: successMessage?.(result) ?? '', error: false });
        } catch (err) {
            console.error(err);
            setStatus({ busy: false, message: err?.message || 'Unbekannter Fehler', error: true });
        }
    }, []);

    const reload = useCallback(() => run(async () => setCharacters(await getPlayerCharacters())), [run]);

    useEffect(() => {
        reload();
    }, [reload]);

    const store = useCallback((character) => {
        setCharacters((current) => upsert(current, character));
        return character;
    }, []);

    const importPdf = useCallback((file) => run(
        async () => store(await importCharacterPdf(file)),
        (character) => `${character.characterName} aus PDF übernommen.`
    ), [run, store]);

    const importLink = useCallback((url) => run(
        async () => store(await importCharacterFromDndBeyond(url)),
        (character) => `${character.characterName} von D&D Beyond übernommen.`
    ), [run, store]);

    const refresh = useCallback((characterId) => run(
        async () => store(await refreshPlayerCharacter(characterId)),
        (character) => `${character.characterName} aktualisiert.`
    ), [run, store]);

    const changeHitPoints = useCallback((character, change) => run(async () => {
        const { current, temporary } = applyHitPointChange(character, change);
        return store(await updateHitPoints(character.id, current, temporary));
    }), [run, store]);

    const remove = useCallback((character) => {
        if (!window.confirm(`${character.characterName} entfernen?`)) return undefined;
        return run(async () => {
            await deletePlayerCharacter(character.id);
            setCharacters((current) => current.filter((existing) => existing.id !== character.id));
        }, () => `${character.characterName} entfernt.`);
    }, [run]);

    /** Empty name: the name from the sheet comes back with the next import. */
    const changePlayerName = useCallback((character, playerName) => run(
        async () => store(await renamePlayer(character.id, playerName.trim()))
    ), [run, store]);

    const savePurse = useCallback((character, purse) => run(
        async () => store(await updateCharacterPurse(character.id, purse)),
        () => `Geldbörse von ${character.characterName} gespeichert.`
    ), [run, store]);

    /** A character created on the page (CharacterSheetDialog). */
    const added = useCallback((character) => {
        store(character);
        setStatus({ busy: false, message: `${character.characterName} angelegt.`, error: false });
    }, [store]);

    return { characters, status, added, importPdf, importLink, refresh, changeHitPoints, remove, changePlayerName, savePurse, reload };
}
