import { FILTER_FIELD_TYPE } from './filterFieldType.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

function FilterInput({ field, value, onChange }) {
    if (field.type === FILTER_FIELD_TYPE.CHECKBOX) {
        return (
            <input
                type="checkbox"
                name={field.name}
                checked={Boolean(value)}
                onChange={(event) => onChange(field.name, event.target.checked)}
            />
        );
    }

    if (field.type === FILTER_FIELD_TYPE.TEXT) {
        return (
            <input
                type="text"
                name={field.name}
                placeholder={field.placeholder}
                value={value ?? ''}
                onChange={(event) => onChange(field.name, event.target.value)}
            />
        );
    }

    return (
        <select name={field.name} value={value ?? ''} onChange={(event) => onChange(field.name, event.target.value)}>
            {field.emptyLabel !== null && <option value="">{field.emptyLabel ?? 'Alle'}</option>}
            {(field.keepOrder ? field.options || [] : sortedByLabel(field.options, (option) => option.label)).map((option) => (
                <option key={option.value} value={option.value} disabled={option.disabled}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}

/**
 * Filter form driven by a field configuration. The values live in the caller (see useFilter).
 *
 * field: { name, label?, type?: 'select'|'text'|'checkbox', options?: [{ value, label }],
 *          emptyLabel?: string|null, placeholder?, visible?: boolean, keepOrder?: boolean }
 * The options are alphabetical; keepOrder keeps a meaningful order (sort modes, rarity, status).
 */
export default function FilterPanel({
    title,
    fields,
    values,
    onChange,
    className = 'board-filter',
    fieldClassName = 'filter-field',
    style,
    children,
}) {
    return (
        <div className={className} style={style}>
            {title && <h3>{title}</h3>}

            {fields
                .filter((field) => field.visible !== false)
                .map((field) => (
                    <div key={field.name} className={fieldClassName}>
                        {field.label && <label>{field.label}</label>}
                        <FilterInput field={field} value={values[field.name]} onChange={onChange} />
                    </div>
                ))}

            {children}
        </div>
    );
}
