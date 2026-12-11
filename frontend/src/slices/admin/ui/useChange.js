import { useState } from 'react';

/** Runs a change and shows its error; returns true on success. */
export function useChange() {
    const [error, setError] = useState(null);
    const run = async (change) => {
        try {
            await change();
            setError(null);
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    };
    return { error, run };
}
