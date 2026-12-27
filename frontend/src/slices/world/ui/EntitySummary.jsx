import { useState } from 'react';
import { typeLabel } from '../adapter/worldTreeConverter.js';
import { optionGroups } from '@/core/ui/filter/optionGroups.js';
import { useCurrency } from '../usecase/useCurrency.js';

const KIND = { TEXT: 'TEXT', NUMBER: 'NUMBER', PRICE: 'PRICE', SELECT: 'SELECT', READONLY: 'READONLY' };

/** Text or number: saved on Enter or when the field loses the focus, only when the value changed. */
function TypedInput({ field, onChange }) {
    const [draft, setDraft] = useState(field.value);
    const commit = () => { if (draft !== field.value) onChange(field.key, draft); };
    return (
        <input
            type={field.kind === KIND.NUMBER ? 'number' : 'text'}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
        />
    );
}

/** Price in copper: shown and typed in the currency of the world, sent as copper ("" = none). */
function PriceInput({ field, onChange }) {
    const currency = useCurrency();
    const shown = field.value === '' ? '' : currency.format(Number(field.value));
    const [draft, setDraft] = useState(shown);
    const [error, setError] = useState('');
    const commit = () => {
        if (draft.trim() === shown) return;
        const parsed = draft.trim() ? currency.parse(draft) : { copper: '' };
        setError(parsed.error ?? '');
        if (!parsed.error) onChange(field.key, String(parsed.copper));
    };
    return (
        <>
            <input value={draft} placeholder={currency.example} onChange={(event) => setDraft(event.target.value)} onBlur={commit}
                onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
            {error && <span className="world-message world-message--error"> {error}</span>}
        </>
    );
}

const toOption = (option) => <option key={option.value} value={option.value}>{option.label}</option>;

/** Options with a group (places: "Konföderation · Städte") in optgroups; the backend sends them ordered by group. */
function SelectOptions({ options }) {
    return optionGroups(options).map(({ group, items }) => (group
        ? <optgroup key={group} label={group}>{items.map(toOption)}</optgroup>
        : items.map(toOption)));
}

function FieldControl({ field, onChange }) {
    if (field.kind === KIND.READONLY) return <span className="world-summary__value">{field.value || '-'}</span>;
    if (field.kind === KIND.SELECT) {
        return (
            <select value={field.value} onChange={(event) => onChange(field.key, event.target.value)}>
                <SelectOptions options={field.options} />
            </select>
        );
    }
    if (field.kind === KIND.PRICE) return <PriceInput key={`${field.key}:${field.value}`} field={field} onChange={onChange} />;
    // The key with the value starts the input again when the backend answers with another value.
    return <TypedInput key={`${field.key}:${field.value}`} field={field} onChange={onChange} />;
}

/** Summary above the note of an entry (like the properties of an Obsidian note); each type has its fields. */
export default function EntitySummary({ summary }) {
    const [open, setOpen] = useState(true);
    if (!summary.hasSummary) return null;

    return (
        <section className="world-summary">
            <button type="button" className="world-section-toggle" onClick={() => setOpen((current) => !current)}>
                {open ? '▾' : '▸'} Steckbrief {summary.summary ? `(${typeLabel(summary.summary.type)})` : ''}
            </button>
            {summary.message && <p className="world-message world-message--error">{summary.message}</p>}
            {open && summary.summary && (
                <dl>
                    {summary.summary.fields.map((field) => (
                        <div key={field.key} className="world-summary__row">
                            <dt>{field.label}</dt>
                            <dd><FieldControl field={field} onChange={summary.change} /></dd>
                        </div>
                    ))}
                </dl>
            )}
        </section>
    );
}
