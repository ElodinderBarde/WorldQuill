import { useCallback, useState } from 'react';
import { createWorldEntry } from '@/slices/world/framework/api/worldGateway.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { canCreateClan, emptyClanCreateForm, toClanEntryRequest } from '../adapter/clanCreate.js';
import { updateClan } from '../framework/api/clanGateway.js';

/**
 * Dialog "Neuer Clan" of the clan page. The clan is created like in the World tree (with its note slot and its world);
 * a family clan gets the flag in a second step. onCreated(clanId) receives the id of the new clan.
 */
export function useClanCreate(onCreated) {
    const { worlds, activeWorldId } = useWorlds();
    const [form, setForm] = useState(() => emptyClanCreateForm(activeWorldId));
    const [status, setStatus] = useState({ busy: false, error: '' });

    const create = useCallback(async () => {
        setStatus({ busy: true, error: '' });
        try {
            const node = await createWorldEntry(form.worldId, toClanEntryRequest(form));
            if (form.isFamilyClan) await updateClan(node.id, { name: node.name, isFamilyClan: true, locationId: null });
            setStatus({ busy: false, error: '' });
            onCreated(node.id);
        } catch (err) {
            console.error(err);
            setStatus({ busy: false, error: err?.message || 'Der Clan konnte nicht angelegt werden.' });
        }
    }, [form, onCreated]);

    return {
        form,
        worlds,
        change: (name, value) => setForm((current) => ({ ...current, [name]: value })),
        canCreate: canCreateClan(form) && !status.busy,
        status,
        create,
    };
}
