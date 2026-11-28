import { formatChange } from '../adapter/reputationView.js';

/** Changes of the selected standing, newest first. */
export default function ReputationHistory({ reputation }) {
    const { selected, history } = reputation;

    if (!selected?.standing) {
        return <p className="reputation-panel__hint">Kein Verlauf für diese Zelle.</p>;
    }

    return (
        <ul className="reputation-history">
            {history.map((event) => (
                <li key={event.id} className={event.spread ? 'reputation-history__spread' : undefined}>
                    <span className="reputation-history__change">{formatChange(event.change)}</span>
                    <span>→ {event.amountAfter}</span>
                    <span className="reputation-history__reason">{event.reason ?? '—'}</span>
                    <time dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString('de-CH')}</time>
                </li>
            ))}
        </ul>
    );
}
