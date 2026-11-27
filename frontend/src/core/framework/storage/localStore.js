// Thin wrapper around localStorage with JSON values.
// Invalid entries are removed, because they block every later load.

export function loadJson(key) {
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    try {
        return JSON.parse(raw);
    } catch (err) {
        console.warn(`Failed to parse localStorage key ${key}:`, raw, err);
        removeKey(key);
        return null;
    }
}

export function saveJson(key, value) {
    try {
        if (value === null || value === undefined) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, JSON.stringify(value));
        }
    } catch (err) {
        console.warn(`Failed to write localStorage key ${key}:`, err);
    }
}

export function loadText(key) {
    return localStorage.getItem(key);
}

export function saveText(key, value) {
    localStorage.setItem(key, value);
}

export function removeKey(key) {
    try {
        localStorage.removeItem(key);
    } catch (err) {
        console.warn(`Failed to remove localStorage key ${key}:`, err);
    }
}
