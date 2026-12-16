import { useEffect, useState } from 'react';
import { isNewVersion } from './appVersion.js';
import './UpdateNotice.css';

const CHECK_INTERVAL_MS = 5 * 60 * 1000;

function runningScript() {
    return document.querySelector('script[type="module"][src]')?.src ?? null;
}

/**
 * Note "Neue Version" after an update of the server (deploy/scripts/auto-update.sh). The page asks index.html every
 * few minutes and when it becomes visible again. Reload stays with the user: an automatic reload could lose input.
 */
export default function UpdateNotice() {
    const [available, setAvailable] = useState(false);

    useEffect(() => {
        if (available) return undefined;
        const running = runningScript();
        const check = async () => {
            if (document.visibilityState === 'hidden') return;
            try {
                const response = await fetch('/index.html', { cache: 'no-store' });
                if (response.ok && isNewVersion(running, await response.text())) setAvailable(true);
            } catch {
                // Offline or server restart: the next check tries again.
            }
        };
        const timer = setInterval(check, CHECK_INTERVAL_MS);
        document.addEventListener('visibilitychange', check);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', check);
        };
    }, [available]);

    if (!available) return null;
    return (
        <div className="update-notice" role="status">
            <span>Neue Version von RealmQuill verfügbar.</span>
            <button type="button" onClick={() => window.location.reload()}>Neu laden</button>
            <button type="button" className="update-notice__later" onClick={() => setAvailable(false)}>Später</button>
        </div>
    );
}
