import { useSyncExternalStore } from 'react';

/**
 * Small shared value for components in different trees (settings menu in the navigation bar, page below it).
 * use() reads the value in a component and renders again when it changes.
 */
export function createSignal(initialValue) {
    let value = initialValue;
    const listeners = new Set();

    const subscribe = (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };

    return {
        get: () => value,
        set: (next) => {
            value = next;
            listeners.forEach((listener) => listener());
        },
        use: () => useSyncExternalStore(subscribe, () => value),
    };
}
