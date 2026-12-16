import { sortedByLabel } from '@/core/usecase/sorting.js';

/** Label, text input and optional preset button of the NPC create form. */
export function PresetInputRow({ label, name, form, onChange, onOpenPreset, disabled = false, presetDisabled = false }) {
    return (
        <div className="field-row">
            <label>{label}</label>
            <input name={name} value={form[name]} onChange={onChange} disabled={disabled} />
            {onOpenPreset && (
                <button type="button" onClick={() => onOpenPreset(name)} disabled={presetDisabled}>Preset</button>
            )}
        </div>
    );
}

/** Label and select of the NPC create form. options: [{ value, label }]. */
/** children (optional) replace the options, for example optgroups. */
export function SelectRow({ label, name, value, onChange, emptyLabel, options = [], disabled = false, children }) {
    return (
        <div className="field-row">
            <label>{label}</label>
            <select name={name} value={value ?? ''} onChange={onChange} disabled={disabled}>
                <option value="">{emptyLabel}</option>
                {children ?? sortedByLabel(options, (option) => option.label).map((option) => <option key={option.key ?? option.value} value={option.value}>{option.label}</option>)}
            </select>
        </div>
    );
}
