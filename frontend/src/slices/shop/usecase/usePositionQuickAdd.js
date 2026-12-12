import { useState } from 'react';
import { createOwnShopPosition } from '../framework/api/shopPositionGateway.js';
import { positionNameProblem } from './shopPositions.js';

/**
 * Creates an own position next to a position select (OwnPositionQuickAdd).
 *
 * @param positions the positions of the select (global and own), for the name check
 * @param onCreated receives the new position { id, position, global }
 */
export function usePositionQuickAdd(positions, onCreated) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const close = () => {
        setOpen(false);
        setName('');
        setError('');
    };

    const submit = async () => {
        const problem = positionNameProblem(name, positions);
        if (problem) {
            setError(problem);
            return;
        }
        setBusy(true);
        try {
            onCreated(await createOwnShopPosition(name.trim()));
            close();
        } catch (err) {
            setError(err?.message || 'Fehler beim Speichern');
        } finally {
            setBusy(false);
        }
    };

    return { open, name, busy, error, start: () => setOpen(true), close, changeName: setName, submit };
}
