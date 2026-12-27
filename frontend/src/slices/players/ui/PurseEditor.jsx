import { useState } from 'react';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import { coinCount, formatValue, hiddenDndCoins, isSamePurse, purseCoins, toPurse, withCoinCount } from '../usecase/purse.js';

/**
 * Coins of a character or of the party in the currency of the active world; "Speichern" writes all coins at once.
 * In a world with own currency the D&D coins stay stored and are only named in a hint.
 */
export default function PurseEditor({ purse, onSave, title = 'Geldbörse' }) {
    const currency = useCurrency();
    const [draft, setDraft] = useState(() => toPurse(purse));
    const changed = !isSamePurse(draft, purse);
    const hidden = hiddenDndCoins(draft, currency);

    return (
        <section className="purse-editor">
            <h4>{title} <small>({formatValue(draft, currency)})</small></h4>
            <div className="purse-editor__coins">
                {purseCoins(currency).map((coin) => (
                    <label key={coin.key} title={coin.title}>
                        <span>{coin.label}</span>
                        <input type="number" min={0} value={coinCount(draft, coin)}
                            onChange={(event) => setDraft((current) => withCoinCount(current, coin, event.target.value))} />
                    </label>
                ))}
            </div>
            {hidden && <p className="players-panel__hint">Dazu D&D-Münzen aus der Zeit vor der eigenen Währung: {hidden}</p>}
            <button type="button" disabled={!changed} onClick={() => onSave(toPurse(draft))}>Speichern</button>
        </section>
    );
}
