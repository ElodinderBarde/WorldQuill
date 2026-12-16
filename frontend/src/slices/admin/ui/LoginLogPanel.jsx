import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getLoginOverview, unlockLogin } from '../framework/api/adminGateway.js';
import { browserName, loginWarning, outcomeLabel } from '../usecase/loginLog.js';
import { useChange } from './useChange.js';

const formatTime = (time) => new Date(time).toLocaleString('de-CH');

/** Login log: successful and failed logins, a warning for many failures, locked names with "Sperre aufheben". */
export default function LoginLogPanel() {
    const [failedOnly, setFailedOnly] = useState(false);
    const load = useCallback(() => getLoginOverview(failedOnly), [failedOnly]);
    const { data: overview, error, reload } = useResource(load, null);
    const change = useChange();
    const warning = loginWarning(overview);
    const unlock = async (username) => {
        if (await change.run(() => unlockLogin(username))) reload();
    };

    return (
        <section className="admin-panel admin-panel--wide">
            <h2>Anmeldungen</h2>
            <p className="admin-panel__hint">
                Erfolgreiche und fehlgeschlagene Anmeldungen der letzten 90 Tage. Nach 5 falschen Passwörtern in 15 Minuten ist ein
                Name 15 Minuten gesperrt, nach 20 Fehlversuchen auch die IP-Adresse.
            </p>
            {warning && <p className="admin-panel__warning">{warning}</p>}
            {overview?.lockedNames?.length > 0 && (
                <div className="admin-panel__row">
                    {overview.lockedNames.map((name) => (
                        <button key={name} type="button" onClick={() => unlock(name)}>Sperre aufheben: {name}</button>
                    ))}
                </div>
            )}
            <label className="admin-panel__row">
                <input type="checkbox" checked={failedOnly} onChange={(event) => setFailedOnly(event.target.checked)} />
                Nur fehlgeschlagene
            </label>
            {(error || change.error) && <p className="admin-panel__error">{error?.message ?? change.error}</p>}
            <div className="admin-table__scroll">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Zeit</th>
                            <th>Benutzer</th>
                            <th>Ergebnis</th>
                            <th>IP</th>
                            <th>Browser</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(overview?.attempts ?? []).map((attempt) => (
                            <tr key={attempt.id} className={attempt.failed ? 'admin-table__row--failed' : undefined}>
                                <td>{formatTime(attempt.attemptedAt)}</td>
                                <td>{attempt.username}</td>
                                <td>{outcomeLabel(attempt.outcome)}</td>
                                <td>{attempt.ip ?? ''}</td>
                                <td title={attempt.browser ?? ''}>{browserName(attempt.browser)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
