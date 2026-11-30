import { formatChange, tierClass, toRelationLabel, toTierLabel } from '../adapter/reputationView.js';

// Scale -1000..1000 (backend Reputation.MIN_AMOUNT/MAX_AMOUNT).
const QUICK_CHANGES = [-100, -50, -10, -1, 1, 10, 50, 100];

function Effects({ effects }) {
    if (effects.length === 0) return null;
    return (
        <table className="rq-table reputation-effects">
            <caption>Vorschau</caption>
            <tbody>
            {effects.map((effect) => (
                <tr key={`${effect.standing.clanId}-${effect.standing.partyName}-${effect.relation ?? 'direct'}`}>
                    <td>{effect.standing.partyName}{effect.relation ? ` (${toRelationLabel(effect.relation)})` : ''}</td>
                    <td>{effect.amountBefore} → <strong>{effect.amountAfter}</strong> ({formatChange(effect.change)})</td>
                    <td><span className={`reputation-badge ${tierClass(effect.tierAfter)}`}>{toTierLabel(effect.tierAfter)}</span></td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}

/** Change of the selected standing: amount, reason, spread over the clan relations, preview. */
export default function ReputationChangePanel({ reputation }) {
    const { selected, draft, changeDraft, preview, apply, status } = reputation;

    if (!selected) {
        return <p className="reputation-panel__hint">Eine Zelle der Tabelle wählen.</p>;
    }

    return (
        <div className="reputation-change">
            <h3>{selected.rowLabel} · {selected.columnLabel}</h3>
            <p className="reputation-panel__hint">
                {selected.standing
                    ? <>Aktuell {selected.standing.amount} · <span className={`reputation-badge ${tierClass(selected.standing.tier)}`}>{toTierLabel(selected.standing.tier)}</span></>
                    : 'Noch kein Ruf (Start bei 0).'}
            </p>

            {!selected.changeable
                ? <p className="reputation-panel__hint">Für diesen alten Eintrag gibt es keinen Clan; er kann hier nicht geändert werden.</p>
                : (
                    <>
                        <div className="reputation-change__quick">
                            {QUICK_CHANGES.map((value) => (
                                <button key={value} type="button" onClick={() => changeDraft('change', value)}
                                        className={Number(draft.change) === value ? 'reputation-change__active' : undefined}>
                                    {formatChange(value)}
                                </button>
                            ))}
                            <input type="number" value={draft.change} aria-label="Änderung"
                                   onChange={(event) => changeDraft('change', event.target.value)} />
                        </div>
                        <input type="text" value={draft.reason} maxLength={255} placeholder="Grund (z. B. Karawane gerettet)"
                               onChange={(event) => changeDraft('reason', event.target.value)} />
                        {selected.spreadable !== false && (
                            <label className="reputation-change__spread">
                                <input type="checkbox" checked={draft.spread}
                                       onChange={(event) => changeDraft('spread', event.target.checked)} />
                                Auswirkung auf verbündete und verfeindete Clans
                            </label>
                        )}
                        <Effects effects={preview} />
                        <button type="button" className="reputation-change__apply" onClick={apply}
                                disabled={status.busy || preview.length === 0}>
                            Anwenden
                        </button>
                    </>
                )}
            {status.message && (
                <p className={`reputation-panel__status${status.error ? ' reputation-panel__status--error' : ''}`}>{status.message}</p>
            )}
        </div>
    );
}
