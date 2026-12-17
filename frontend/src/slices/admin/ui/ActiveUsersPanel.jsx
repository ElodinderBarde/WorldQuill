import { useEffect } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getActiveUsers } from '../framework/api/adminGateway.js';
import { lastRequestText } from '../usecase/activeUsers.js';

const REFRESH_MS = 60_000;

/** Logged-in users: number and list, refreshed every minute. */
export default function ActiveUsersPanel() {
    const { data: status, error, reload } = useResource(getActiveUsers, null);

    useEffect(() => {
        const timer = setInterval(reload, REFRESH_MS);
        return () => clearInterval(timer);
    }, [reload]);

    const now = Date.now();
    return (
        <section className="admin-panel">
            <h2>Angemeldet {status && <span className="admin-badge">{status.count}</span>}</h2>
            {error && <p className="admin-panel__error">{error.message}</p>}
            {status && (
                <>
                    <p className="admin-panel__hint">
                        Benutzer mit einer Anfrage in den letzten {status.windowMinutes} Minuten. Die Liste beginnt nach jedem Deploy leer.
                    </p>
                    {status.users.length === 0 && <p>Niemand aktiv.</p>}
                    <ul className="admin-entries">
                        {status.users.map((user) => (
                            <li key={user.username}>
                                <span>{user.username}</span>
                                <small className="admin-panel__hint">{lastRequestText(user.lastRequest, now)}</small>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
