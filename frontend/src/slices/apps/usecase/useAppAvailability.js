import { useEffect, useState } from 'react';

export const AVAILABILITY = Object.freeze({ CHECKING: 'checking', AVAILABLE: 'available', MISSING: 'missing' });

const HTML_TYPE = 'text/html';

// The dev server (Vite) answers an unknown path with index.html and status 200: only a non-HTML answer is a file.
async function fileExists(path) {
    try {
        const response = await fetch(path, { method: 'HEAD', cache: 'no-store' });
        return response.ok && !(response.headers.get('content-type') ?? '').startsWith(HTML_TYPE);
    } catch {
        return false;
    }
}

/** Availability per app id: the file is on the server or not (yet). */
export function useAppAvailability(apps) {
    const [availability, setAvailability] = useState(() => Object.fromEntries(apps.map((app) => [app.id, AVAILABILITY.CHECKING])));

    useEffect(() => {
        let active = true;
        Promise.all(apps.map(async (app) => [app.id, await fileExists(app.path) ? AVAILABILITY.AVAILABLE : AVAILABILITY.MISSING]))
            .then((entries) => { if (active) setAvailability(Object.fromEntries(entries)); });
        return () => { active = false; };
    }, [apps]);

    return availability;
}
