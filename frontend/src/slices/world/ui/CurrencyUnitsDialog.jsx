import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { formatCopper } from '@/core/usecase/coins.js';
import { MAX_UNITS, validateUnits } from '../usecase/currencyMode.js';

// Starting point for a new currency: two units, so the user sees how values relate.
const EXAMPLE_UNITS = [
    { code: 'KR', name: 'Krone', copper: 100 },
    { code: 'HE', name: 'Heller', copper: 1 },
];
const EMPTY_UNIT = { code: '', name: '', copper: '' };

/**
 * Own units of a world: code, name and value in copper pieces (1 GM = 100 KM). The value connects the units
 * with all stored prices (catalog, shops, quests). onSave(units) with the checked units.
 */
export default function CurrencyUnitsDialog({ units, onSave, onCancel, busy }) {
    const [draft, setDraft] = useState(() => (units.length ? units : EXAMPLE_UNITS).map((unit) => ({ ...unit })));
    const [error, setError] = useState('');

    const change = (index, key, value) => setDraft((current) => current.map((unit, at) => (at === index ? { ...unit, [key]: value } : unit)));
    const remove = (index) => setDraft((current) => current.filter((_, at) => at !== index));

    const submit = (event) => {
        event.preventDefault();
        const checked = validateUnits(draft);
        setError(checked.error ?? '');
        if (checked.units) onSave(checked.units);
    };
    const preview = validateUnits(draft).units;

    return (
        <Modal onClose={onCancel} closeOn={CLOSE_ON.OVERLAY} showCloseButton>
            <form className="currency-units" onSubmit={submit}>
                <h3>Eigene Währung</h3>
                <p className="rq-hint">
                    Jede Münze hat einen Wert in Kupfermünzen (1 GM = 100 KM). So bleiben die Preise aus dem Katalog,
                    den Shops und den Quests gültig und werden in deine Münzen umgerechnet.
                </p>
                <table className="rq-table">
                    <thead><tr><th>Kürzel</th><th>Name</th><th>Wert in KM</th><th aria-label="Entfernen" /></tr></thead>
                    <tbody>
                        {draft.map((unit, index) => (
                            // Rows have no id while they are edited; the order changes only by removing a row.
                            <tr key={index}>
                                <td><input value={unit.code} maxLength={6} size={6} aria-label="Kürzel" onChange={(event) => change(index, 'code', event.target.value)} /></td>
                                <td><input value={unit.name} maxLength={40} aria-label="Name" onChange={(event) => change(index, 'name', event.target.value)} /></td>
                                <td><input type="number" min={1} step={1} value={unit.copper} aria-label="Wert in Kupfermünzen" onChange={(event) => change(index, 'copper', event.target.value)} /></td>
                                <td><button type="button" title="Einheit entfernen" onClick={() => remove(index)}>✕</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <button type="button" disabled={draft.length >= MAX_UNITS} onClick={() => setDraft((current) => [...current, { ...EMPTY_UNIT }])}>
                    Einheit hinzufügen
                </button>
                {preview && <p className="rq-hint">Beispiel: ein Langschwert (15 GM) kostet {formatCopper(1500, 'CUSTOM', preview)}.</p>}
                {error && <p role="alert" style={{ color: 'var(--rq-danger-color)' }}>{error}</p>}
                <div className="currency-units__actions">
                    <button type="button" onClick={onCancel}>Abbrechen</button>
                    <button type="submit" disabled={busy}>Speichern</button>
                </div>
            </form>
        </Modal>
    );
}
