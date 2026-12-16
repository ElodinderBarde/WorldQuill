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

    const options = field.keepOrder ? field.options || [] : sortedByLabel(field.options, (option) => option.label);
    const toOption = (option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
        </option>
    );
    return (
        <select name={field.name} value={value ?? ''} onChange={(event) => onChange(field.name, event.target.value)}>
            {field.emptyLabel !== null && <option value="">{field.emptyLabel ?? 'Alle'}</option>}
            {options.some((option) => option.group)
                ? optionGroups(options).map(({ group, items }) => <optgroup key={group} label={group}>{items.map(toOption)}</optgroup>)
                : options.map(toOption)}
        </select>
    );
}

/** Consecutive options with the same group in one optgroup (the caller orders the options by group). */
function optionGroups(options) {
    return options.reduce((groups, option) => {
        const last = groups[groups.length - 1];
        if (last && last.group === option.group) last.items.push(option);
        else groups.push({ group: option.group ?? '', items: [option] });
        return groups;
    }, []);
}

/**
 * Filter form driven by a field configuration. The values live in the caller (see useFilter).
 *
 * field: { name, label?, type?: 'select'|'text'|'checkbox', options?: [{ value, label, group? }],
 *          emptyLabel?: string|null, placeholder?, visible?: boolean, keepOrder?: boolean }
 * The options are alphabetical; keepOrder keeps a meaningful order (sort modes, rarity, status).
 * Options with group are shown in optgroups; such options need keepOrder and come ordered by group.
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
