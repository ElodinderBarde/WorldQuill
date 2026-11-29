import { useState } from 'react';

/** Amount with buttons for damage and healing. Enter applies damage, the most frequent case in a combat. */
export default function HitPointControl({ name, onChange }) {
    const [amount, setAmount] = useState('');
    const value = Number.parseInt(amount, 10);
    const valid = Number.isInteger(value) && value > 0;

    const apply = (sign) => {
        if (!valid) return;
        onChange(sign * value);
        setAmount('');
    };

    return (
        <form className="combat-hp-control" onSubmit={(event) => { event.preventDefault(); apply(-1); }}>
            <input type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)}
                placeholder="TP" aria-label={`Trefferpunkte von ${name}`} />
            <button type="submit" disabled={!valid} title="Schaden">−</button>
            <button type="button" disabled={!valid} onClick={() => apply(1)} title="Heilung">+</button>
        </form>
    );
}
