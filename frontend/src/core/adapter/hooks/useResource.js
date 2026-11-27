import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data with an async loader and holds data, loading and error state.
 * The caller memoizes the loader with useCallback. A new loader reference loads again.
 *
 * @param {() => Promise<any>} load
 * @param {any} initialData value before the first load and after an error
 */
export function useResource(load, initialData = null) {
    const [data, setData] = useState(initialData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(null);

        Promise.resolve()
            .then(load)
            .then((result) => {
                if (active) setData(result);
            })
            .catch((err) => {
                console.error(err);
                if (active) setError(err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => { active = false; };
    }, [load, version]);

    const reload = useCallback(() => setVersion((current) => current + 1), []);

    return { data, setData, loading, error, reload };
}
