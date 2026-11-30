import { useState } from 'react';
import { COINS, formatValue, toPurse } from '../usecase/purse.js';

/** Coins of a character or of the party; "Speichern" writes all coins at once. */
export default function PurseEditor({ purse, onSave, title = 'Geldbörse' }) {
    const [draft, setDraft] = useState(() => toPurse(purse));
    const changed = COINS.some(({ key }) => draft[key] !== (purse?.[key] ?? 0));

    return (
        <section className="purse-editor">
            <h4>{title} <small>({formatValue(draft)})</small></h4>
            <div className="purse-editor__coins">
                {COINS.map(({ key, label, title: coinTitle }) => (
                    <label key={key} title={coinTitle}>
                        <span>{label}</span>
                        <input type="number" min={0} value={draft[key]}
                            onChange={(event) => setDraft((current) => ({ ...current, [key]: Math.max(0, Number(event.target.value) || 0) }))} />
                    </label>
                ))}
            </div>
            <button type="button" disabled={!changed} onClick={() => onSave(toPurse(draft))}>Speichern</button>
        </section>
    );
}
