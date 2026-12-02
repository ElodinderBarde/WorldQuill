import { useState } from 'react';

/**
 * Create form driven by a field configuration.
 *
 * field: { key, label, type?: 'text'|'number'|'select', options?: Array<string|number> }
 */
export default function BoardForm({ config = [], onSubmit, submitLabel = 'Erstellen' }) {
    const [form, setForm] = useState({});

    const handleChange = (key, value) => setForm((current) => ({ ...current, [key]: value }));

    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit?.(form);
    };

    return (
        <form onSubmit={handleSubmit} className="board-form">
            {config.map((field) => (
                <div key={field.key}>
                    <label>{field.label}</label>
                    {field.type === 'select' ? (
                        <select value={form[field.key] || ''} onChange={(event) => handleChange(field.key, event.target.value)}>
                            <option value="">-- wählen --</option>
                            {(field.options || []).map((option) => (
                                <option key={option} value={option}>{option}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type={field.type || 'text'}
                            value={form[field.key] || ''}
                            onChange={(event) => handleChange(field.key, event.target.value)}
                        />
                    )}
                </div>
            ))}
            <button type="submit">{submitLabel}</button>
        </form>
    );
}
