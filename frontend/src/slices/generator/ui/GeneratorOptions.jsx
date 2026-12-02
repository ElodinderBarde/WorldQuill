import PresetModal from '@/slices/npc/ui/create/PresetModal.jsx';
import {
    ABILITIES,
    APPEARANCE_PRESETS,
    IDENTITY_PRESETS,
    MAX_FAMILY_MEMBERS,
    MIN_FAMILY_MEMBERS,
    PERSONALITY_PRESETS,
} from '../usecase/generatorForm.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

const RANDOM_PLACEHOLDER = 'zufällig';

const toOptions = (entries, valueKey, labelKey) =>
    entries.map((entry) => ({ value: entry[valueKey], label: entry[labelKey] }));

function FieldRow({ label, htmlFor, fixed, children }) {
    return (
        <div className={`generator-field${fixed ? ' generator-field--fixed' : ''}`}>
            <label htmlFor={htmlFor}>{label}</label>
            {children}
            <span className="generator-field__mark">{fixed ? 'fest' : ''}</span>
        </div>
    );
}

function SelectField({ label, name, value, options, onChange, disabled = false }) {
    const id = `generator-${name}`;
    return (
        <FieldRow label={label} htmlFor={id} fixed={value !== ''}>
            <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(name, event.target.value)}>
                <option value="">{RANDOM_PLACEHOLDER}</option>
                {sortedByLabel(options, (option) => option.label).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
        </FieldRow>
    );
}

function InputField({ label, name, value, onChange, type = 'text' }) {
    const id = `generator-${name}`;
    return (
        <FieldRow label={label} htmlFor={id} fixed={value !== ''}>
            <input id={id} type={type} min={type === 'number' ? 0 : undefined} value={value}
                   placeholder={RANDOM_PLACEHOLDER} onChange={(event) => onChange(name, event.target.value)} />
        </FieldRow>
    );
}

/** Text field with preset selection. A selected entry is fixed by id; free text becomes a new entry on save. */
function PresetField({ field, label, preset, onType, onOpenPreset }) {
    const id = `generator-${field}`;
    const title = preset.id == null && preset.text ? 'Neuer Eintrag: wird beim Speichern angelegt' : undefined;
    return (
        <FieldRow label={label} htmlFor={id} fixed={preset.text !== ''}>
            <span className="generator-field__input-with-button" title={title}>
                <input id={id} value={preset.text} placeholder={RANDOM_PLACEHOLDER}
                       onChange={(event) => onType(field, event.target.value)} />
                <button type="button" onClick={() => onOpenPreset(field)}>…</button>
            </span>
        </FieldRow>
    );
}

function PresetFields({ fields, generator }) {
    return fields.map(([field, label]) => (
        <PresetField key={field} field={field} label={label} preset={generator.form.presets[field]}
                     onType={generator.typePreset} onOpenPreset={generator.preset.open} />
    ));
}

function IdentitySection({ generator }) {
    const { form, lookups, changeField } = generator;
    return (
        <fieldset>
            <legend>Person</legend>
            <SelectField label="Volk" name="raceId" value={form.raceId} onChange={changeField}
                         options={toOptions(lookups.races, 'id', 'racename')} />
            <SelectField label="Geschlecht" name="genderId" value={form.genderId} onChange={changeField}
                         options={toOptions(lookups.genders, 'id', 'gendername')} />
            <PresetFields fields={IDENTITY_PRESETS} generator={generator} />
            <InputField label="Alter" name="npc_age" type="number" value={form.npc_age} onChange={changeField} />
        </fieldset>
    );
}

function CheckboxField({ label, name, checked, onChange, disabled = false }) {
    const id = `generator-${name}`;
    return (
        <FieldRow label={label} htmlFor={id} fixed={false}>
            <input id={id} type="checkbox" checked={checked} disabled={disabled}
                   onChange={(event) => onChange(name, event.target.checked)} />
        </FieldRow>
    );
}

function ClassSection({ generator }) {
    const { form, lookups, changeField, changeAbility } = generator;
    return (
        <fieldset>
            <legend>Klasse und Werte</legend>
            <CheckboxField label="Mit Klasse" name="withClass" checked={form.withClass} onChange={changeField} />
            <SelectField label="Klasse" name="classId" value={form.classId} onChange={changeField}
                         options={toOptions(lookups.classes, 'id', 'classname')} disabled={!form.withClass} />
            <SelectField label="Subklasse" name="subclassId" value={form.subclassId} onChange={changeField}
                         options={toOptions(lookups.subclasses, 'id', 'name')} disabled={!form.classId} />
            <SelectField label="Stufe" name="levelId" value={form.levelId} onChange={changeField}
                         options={toOptions(lookups.levels, 'id', 'lvl')} />
            <div className="generator-abilities">
                {ABILITIES.map(([key, label]) => (
                    <label key={key}>
                        {label}
                        <input type="number" min={1} value={form.abilities[key]} placeholder="W"
                               onChange={(event) => changeAbility(key, event.target.value)} />
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function AffiliationSection({ generator }) {
    const { form, lookups, changeField } = generator;
    return (
        <fieldset>
            <legend>Zugehörigkeit und Familie</legend>
            <SelectField label="Clan" name="clanId" value={form.clanId} onChange={changeField}
                         options={toOptions(lookups.clans, 'id', 'clan')} />
            <InputField label="Clanrolle" name="clan_position" value={form.clan_position} onChange={changeField} />
            <SelectField label="Symbol" name="symbol" value={form.symbol} onChange={changeField}
                         options={lookups.symbols.map((symbol) => ({ value: symbol, label: symbol }))} />
            <CheckboxField label="Hat Familie" name="hasFamily" checked={form.hasFamily} onChange={changeField} />
            <FieldRow label="Mitglieder" htmlFor="generator-familyMemberCount" fixed={false}>
                <input id="generator-familyMemberCount" type="number" min={MIN_FAMILY_MEMBERS} max={MAX_FAMILY_MEMBERS}
                       value={form.familyMemberCount} disabled={!form.hasFamily}
                       onChange={(event) => changeField('familyMemberCount', event.target.value)} />
            </FieldRow>
            <CheckboxField label="Familie mit Klasse" name="relativesWithClass" checked={form.relativesWithClass}
                           onChange={changeField} disabled={!form.hasFamily} />
        </fieldset>
    );
}

/**
 * Generator options. Every filled field is fixed and stays on each new generation; empty fields are random.
 */
export default function GeneratorOptions({ generator }) {
    const { form, status, preset, lookups } = generator;

    return (
        <div className="generator-panel generator-options">
            <p className="generator-panel__hint">
                Leere Felder füllt der Generator zufällig. Ausgefüllte Felder bleiben fest. Gespeichert wird erst mit „Speichern“.
            </p>

            <div className="generator-options__sections">
                <IdentitySection generator={generator} />
                <ClassSection generator={generator} />
                <AffiliationSection generator={generator} />
                <fieldset>
                    <legend>Persönlichkeit</legend>
                    <PresetFields fields={PERSONALITY_PRESETS} generator={generator} />
                </fieldset>
                <fieldset>
                    <legend>Aussehen</legend>
                    <PresetFields fields={APPEARANCE_PRESETS} generator={generator} />
                </fieldset>
            </div>

            <div className="generator-panel__actions">
                <button type="button" className="generator-button--primary" onClick={generator.generate} disabled={status.busy}>
                    Generieren
                </button>
                <button type="button" onClick={generator.resetForm} disabled={status.busy}>Alle Felder leeren</button>
            </div>

            {preset.field && (
                <PresetModal
                    field={preset.field}
                    entries={lookups.presetEntries[preset.field] ?? []}
                    selectedRaceId={form.raceId ? Number(form.raceId) : null}
                    selectedGenderId={form.genderId ? Number(form.genderId) : null}
                    onSelect={preset.select}
                    onClose={preset.close}
                />
            )}
        </div>
    );
}
