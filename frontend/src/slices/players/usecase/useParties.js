import { useCallback, useEffect, useState } from 'react';
import {
    assignParty, createParty, deleteParty, getParties, refreshParty, renameParty, setActiveParty, updatePartyPurse,
} from '../framework/api/partyGateway.js';

const NONE = [];

/** Parties of the DM: create, rename, delete, members, group cash, update of all members. */
export function useParties(onMembersChanged) {
    const [parties, setParties] = useState(NONE);
    const [message, setMessage] = useState('');
    const [refreshResults, setRefreshResults] = useState(null);

    const load = useCallback(() => getParties().then(setParties).catch((err) => setMessage(err?.message ?? 'Fehler')), []);
    useEffect(() => { load(); }, [load]);

    const run = useCallback(async (action) => {
        setMessage('');
        try {
            await action();
            await load();
        } catch (err) {
            setMessage(err?.message ?? 'Unbekannter Fehler');
        }
    }, [load]);

    return {
        parties,
        message,
        refreshResults,
        create: (name) => run(() => createParty(name)),
        rename: (party, name) => run(() => renameParty(party.id, name)),
        remove: (party) => {
            if (!window.confirm(`Party "${party.name}" auflösen? Die Spieler bleiben, das Gruppeninventar wird gelöscht.`)) return;
            run(async () => { await deleteParty(party.id); onMembersChanged?.(); });
        },
        assign: (characterId, partyId) => run(async () => { await assignParty(characterId, partyId); onMembersChanged?.(); }),
        savePurse: (party, purse) => run(() => updatePartyPurse(party.id, purse)),
        /** partyId null: no active party. Saved per user, so every device shows the same party. */
        activate: (partyId) => run(() => setActiveParty(partyId)),
        refresh: (party) => run(async () => {
            setRefreshResults({ partyId: party.id, results: await refreshParty(party.id) });
            onMembersChanged?.();
        }),
        reload: load,
    };
}
