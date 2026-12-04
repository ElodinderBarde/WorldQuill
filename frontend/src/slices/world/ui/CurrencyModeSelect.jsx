import { useState } from 'react';
import { changeCurrencyMode } from '../framework/api/worldGateway.js';
import { CURRENCY_MODES, currencyModeOfWorld } from '../usecase/currencyMode.js';
import { useWorlds } from '../usecase/worldsContext.js';

/** World page: how the active world shows prices (coins or gold only). */
export default function CurrencyModeSelect() {
    const { worlds, activeWorldId, reloadWorlds } = useWorlds();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    if (activeWorldId == null) return null;
    const current = currencyModeOfWorld(worlds, activeWorldId);

    const change = async (currencyMode) => {
        setBusy(true);
        setError('');
        try {
            await changeCurrencyMode(activeWorldId, currencyMode);
            await reloadWorlds();
        } catch (err) {
            setError(`Währung nicht gespeichert: ${err?.message ?? err}`);
        } finally {
            setBusy(false);
        }
    };

    return (
        <label title={CURRENCY_MODES.find((mode) => mode.key === current)?.title}>
            Preise{' '}
            <select value={current} disabled={busy} onChange={(event) => change(event.target.value)}>
                {CURRENCY_MODES.map((mode) => <option key={mode.key} value={mode.key} title={mode.title}>{mode.label}</option>)}
            </select>
            {error && <span className="world-message world-message--error"> {error}</span>}
        </label>
    );
}
