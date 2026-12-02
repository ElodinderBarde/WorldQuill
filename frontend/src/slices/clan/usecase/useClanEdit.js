import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getLocations } from '@/slices/world/framework/api/locationGateway.js';
import { splitLocations } from '@/slices/world/adapter/locationConverter.js';
import { toClanForm, toClanUpdateRequest } from '../adapter/clanConverter.js';
import { deleteClan, updateClan } from '../framework/api/clanGateway.js';

const NO_LOCATIONS = [];

/**
 * Edit dialog of a clan: name, family clan and seat (city or village). onChanged receives the changed clan,
 * or null after a delete.
 */
export function useClanEdit(clan, onChanged) {
    const { data: locations } = useResource(getLocations, NO_LOCATIONS);
    const [form, setForm] = useState(() => toClanForm(clan));
    const [status, setStatus] = useState({ busy: false, error: '' });

    const run = useCallback(async (action) => {
        setStatus({ busy: true, error: '' });
        try {
            await action();
            setStatus({ busy: false, error: '' });
        } catch (err) {
            console.error(err);
            setStatus({ busy: false, error: err?.message || 'Unbekannter Fehler' });
        }
    }, []);

    const save = useCallback(() => run(async () => {
        onChanged(await updateClan(clan.id, toClanUpdateRequest(form)));
    }), [clan, form, onChanged, run]);

    const remove = useCallback(() => {
        const question = `Clan "${clan.clan}" löschen? Die ${clan.memberCount ?? 0} Mitglieder bleiben ohne Clan. `
            + 'Ruf-Einträge und Beziehungen dieses Clans werden gelöscht.';
        if (!window.confirm(question)) return undefined;
        return run(async () => {
            await deleteClan(clan.id);
            onChanged(null);
        });
    }, [clan, onChanged, run]);

    return {
        form,
        change: (name, value) => setForm((current) => ({ ...current, [name]: value })),
        seats: splitLocations(locations),
        canSave: form.name.trim() !== '' && !status.busy,
        status,
        save,
        remove,
    };
}
