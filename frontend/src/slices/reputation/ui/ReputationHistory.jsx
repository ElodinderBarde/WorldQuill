import { formatChange } from '../adapter/reputationView.js';

/** Changes of the selected standing, newest first; one booking or the standing as a whole can be removed. */
export default function ReputationHistory({ reputation }) {
    const { selected, history, removeStanding, removeBooking, status } = reputation;

    if (!selected?.standing) {
        return <p className="reputation-panel__hint">Kein Verlauf für diese Zelle.</p>;
    }

    return (
        <>
        <div className="reputation-history__head">
            <span>{selected.rowLabel} / {selected.columnLabel}: <strong>{selected.standing.amount}</strong></span>
            <button type="button" className="reputation-history__remove" disabled={status.busy} onClick={removeStanding}
                title="Diesen Ruf-Eintrag mit Punkten und Verlauf löschen">Eintrag entfernen</button>
        </div>
        <ul className="reputation-history">
            {history.map((event) => (
                <li key={event.id} className={event.spread ? 'reputation-history__spread' : undefined}>
                    <span className="reputation-history__change">{formatChange(event.change)}</span>
                    <span>→ {event.amountAfter}</span>
                    <span className="reputation-history__reason">{event.reason ?? '—'}</span>
                    <time dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString('de-CH')}</time>
                    <button type="button" className="reputation-history__remove-booking" disabled={status.busy}
                        onClick={() => removeBooking(event)} title="Diese Buchung löschen" aria-label="Buchung löschen">✕</button>
                </li>
            ))}
        </ul>
        </>
    );
}
