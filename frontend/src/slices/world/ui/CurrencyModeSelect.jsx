import { useState } from 'react';
import { CURRENCY_MODE } from '@/core/usecase/coins.js';
import { changeCurrencyMode } from '../framework/api/worldGateway.js';
import { CURRENCY_MODES, currencyOfWorld } from '../usecase/currencyMode.js';
import { useWorlds } from '../usecase/worldsContext.js';
import CurrencyUnitsDialog from './CurrencyUnitsDialog.jsx';

/** World page: how the active world shows prices (coins, gold only or own currency with its units). */
export default function CurrencyModeSelect() {
    const { worlds, activeWorldId, reloadWorlds } = useWorlds();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState(false);
    if (activeWorldId == null) return null;
    const current = currencyOfWorld(worlds, activeWorldId);

    const save = async (currencyMode, units) => {
        setBusy(true);
        setError('');
        try {
            await changeCurrencyMode(activeWorldId, currencyMode, units);
            await reloadWorlds();
            setEditing(false);
        } catch (err) {
            setError(`Währung nicht gespeichert: ${err?.message ?? err}`);
        } finally {
            setBusy(false);
        }
    };

    // A world without own units first defines them; the mode changes only on "Speichern".
    const choose = (mode) => {
        if (mode === CURRENCY_MODE.CUSTOM && current.units.length === 0) setEditing(true);
        else save(mode);
    };

    return (
        <label title={CURRENCY_MODES.find((mode) => mode.key === current.mode)?.title}>
            Preise{' '}
            <select value={current.mode} disabled={busy} onChange={(event) => choose(event.target.value)}>
                {CURRENCY_MODES.map((mode) => <option key={mode.key} value={mode.key} title={mode.title}>{mode.label}</option>)}
            </select>
            {current.mode === CURRENCY_MODE.CUSTOM && (
                <button type="button" disabled={busy} onClick={() => setEditing(true)} title="Münzen der eigenen Währung bearbeiten">
                    {current.units.map((unit) => unit.code).join(' · ')} bearbeiten
                </button>
            )}
            {error && <span className="world-message world-message--error"> {error}</span>}
            {editing && (
                <CurrencyUnitsDialog units={current.units} busy={busy}
                    onSave={(units) => save(CURRENCY_MODE.CUSTOM, units)} onCancel={() => setEditing(false)} />
            )}
        </label>
    );
}
