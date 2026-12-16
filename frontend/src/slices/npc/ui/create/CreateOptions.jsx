import { STAT_KEYS, ROLE } from '../../usecase/npcCreateForm.js';
import { PresetInputRow, SelectRow } from './FormRow.jsx';
import PresetModal from './PresetModal.jsx';
import RelativeForm from '../relatives/RelativeForm.jsx';
import RelativeList from '../relatives/RelativeList.jsx';
import OwnPositionQuickAdd from '@/slices/shop/ui/OwnPositionQuickAdd.jsx';
import { positionLabel } from '@/slices/shop/usecase/shopPositions.js';
import { useAddedPositions } from '@/slices/shop/usecase/useAddedPositions.js';
import SymbolPicker from '../flag/SymbolPicker.jsx';
import ShopTypeOptions from '@/slices/shop/ui/ShopTypeOptions.jsx';
import EmptyFieldsDialog from './EmptyFieldsDialog.jsx';
import './CreateNpc.css';

const PERSONALITY_FIELDS = [
    ['personality', 'Persönlichkeit:'],
    ['otherDescription', 'Weitere Information:'],
    ['likes', 'Gefällt:'],
    ['dislikes', 'Gefällt nicht:'],
    ['ideals', 'Ideale:'],
    ['flaw', 'Mangel:'],
];

const SPEECH_FIELDS = [
    ['betonung', 'Betonung:'],
    ['talkingstyle', 'Sprechstil:'],
];

const APPEARANCE_FIELDS = [
    ['kleidungsQuali', 'Kleidungsqualität:'],
    ['jackets', 'Oberteil:'],
    ['trousers', 'Beinkleid:'],
    ['jewellery', 'Schmuck:'],
    ['hairstyle', 'Haarstil:'],
    ['hairColor', 'Haarfarbe:'],
    ['beardstyle', 'Bartstil:'],
];

const FIELD_LABELS = Object.fromEntries([
    ['vorname', 'Vorname'], ['nachname', 'Nachname'], ['background', 'Background'],
    ...PERSONALITY_FIELDS, ...SPEECH_FIELDS, ...APPEARANCE_FIELDS,
]);

const toOptions = (entries, valueKey, labelKey) =>
    entries.map((entry) => ({ value: entry[valueKey], label: entry[labelKey] }));

const roleId = (role, idKey) => role[idKey] ?? role.id;

function StatInput({ statKey, value, onChange }) {
    return (
        <div className="stat-cell">
            <label>{statKey}</label>
            <input
                type="number"
                value={value ?? ''}
                onChange={(event) => onChange(statKey, event.target.value)}
                style={{ width: '60px', marginLeft: '5px' }}
            />
        </div>
    );
}

function PresetRows({ fields, form, onChange, onOpenPreset }) {
    return fields.map(([name, label]) => (
        <PresetInputRow key={name} label={label} name={name} form={form} onChange={onChange} onOpenPreset={onOpenPreset} />
    ));
}

function DetailsColumn({ npcCreate }) {
    const { form, stats, lookups, subclasses, handleChange, changeStat, rollStats, preset } = npcCreate;
    const subclassOptions = subclasses.map((subclass) => {
        const subclassId = subclass.subclassId ?? subclass.subclass_ID ?? subclass.id;
        return { value: subclassId, label: subclass.subclassname };
    });

    return (
        <div className="left-column">
            <SelectRow label="Volk:" name="race" value={form.race} onChange={handleChange}
                emptyLabel="Wähle Volk" options={toOptions(lookups.races, 'id', 'racename')} />
            <SelectRow label="Geschlecht" name="genderId" value={form.genderId} onChange={handleChange}
                emptyLabel="Wähle ein Geschlecht" options={toOptions(lookups.genders, 'id', 'gendername')} />

            <PresetInputRow label="Vorname:" name="vorname" form={form} onChange={handleChange} onOpenPreset={preset.open}
                disabled={!form.raceId || !form.genderId} presetDisabled={!form.raceId} />
            <PresetInputRow label="Nachname:" name="nachname" form={form} onChange={handleChange} onOpenPreset={preset.open}
                disabled={!form.raceId} presetDisabled={!form.raceId} />
            <PresetInputRow label="Alter:" name="npc_age" form={form} onChange={handleChange} />
            <PresetInputRow label="Background:" name="background" form={form} onChange={handleChange} onOpenPreset={preset.open} />

            <div>
                <div className="stats-grid">
                    <SelectRow label="Klasse:" name="classId" value={form.classId || ''} onChange={handleChange}
                        emptyLabel="Wähle eine Klasse" options={toOptions(lookups.classes, 'id', 'classname')} />
                    <SelectRow label="Subklasse:" name="subclass" value={form.subclass} onChange={handleChange}
                        emptyLabel="Wähle eine Subklasse" options={subclassOptions} disabled={!form.classId} />
                    <div className="field-row">
                        <label>Stufe:</label>
                        <input name="npc_lvl" id="npc_lvl" value={form.npc_lvl} onChange={handleChange} />
                    </div>
                    <br />
                    <br />
                    {STAT_KEYS.map((key) => <StatInput key={key} statKey={key} value={stats[key]} onChange={changeStat} />)}
                </div>
                <button type="button" onClick={rollStats}>Zufallswerte</button>
            </div>
        </div>
    );
}

function RelativesSection({ relatives }) {
    return (
        <fieldset className="npc-create__relatives">
            <legend>Verwandtschaft</legend>
            <RelativeForm onAdd={relatives.add} />
            <RelativeList relatives={relatives.entries} onRemove={relatives.remove} />
        </fieldset>
    );
}

function PersonalityColumn({ npcCreate }) {
    const { form, handleChange, preset, relatives } = npcCreate;

    return (
        <div className="middle-column">
            <div>
                <PresetRows fields={PERSONALITY_FIELDS} form={form} onChange={handleChange} onOpenPreset={preset.open} />
                <br />
                <PresetRows fields={SPEECH_FIELDS} form={form} onChange={handleChange} onOpenPreset={preset.open} />
                <br />
                <br />
                <label>Notizen:</label>
                <textarea name="notes" className="notizfeld" value={form.notes} onChange={handleChange} />
                <RelativesSection relatives={relatives} />
            </div>
        </div>
    );
}

function RoleRadio({ label, value, form, onChange }) {
    return (
        <label>
            {label}
            <input type="radio" name="customerOrEmployee" value={value} checked={form.customerOrEmployee === value} onChange={onChange} />
        </label>
    );
}

function AppearanceAndPlaceColumn({ npcCreate }) {
    const { form, lookups, availableShopTypes, availableShops, handleChange, submit, preset, emptyCheck } = npcCreate;
    const employeeRoles = useAddedPositions(lookups.employeeRoles);
    const selectNewEmployeeRole = (position) => {
        employeeRoles.add(position);
        handleChange({ target: { name: 'employeePosition', value: String(position.id) } });
    };
    const locationOptions = lookups.locations.map((location) => ({
        key: location.locationId,
        value: location.locationId,
        label: location.cityName || location.villageName,
    }));

    return (
        <div className="right-column">
            <div>
                <PresetRows fields={APPEARANCE_FIELDS} form={form} onChange={handleChange} onOpenPreset={preset.open} />
                <br />
                <br />

                <SelectRow label="Aufenthaltsort:" name="location" value={form.location} onChange={handleChange}
                    emptyLabel="Wähle eine Ortschaft" options={locationOptions} />
                <SelectRow label="Gebäudetyp:" name="shopType" value={form.shopType} onChange={handleChange}
                    emptyLabel="Wähle einen Shoptyp" disabled={!form.location}>
                    <ShopTypeOptions shopTypes={availableShopTypes} />
                </SelectRow>

                <div className="field-row">
                    <label>Gebäude:</label>
                    <select name="shop" value={form.shop || ''} onChange={handleChange} disabled={!form.shopType || !form.location}>
                        <option value="shop">Wähle ein Gebäude</option>
                        {availableShops.map((shop) => <option key={shop.id} value={shop.id}>{shop.name}</option>)}
                    </select>
                </div>

                <div className="field-row">
                    <RoleRadio label="Mitarbeiter" value={ROLE.EMPLOYEE} form={form} onChange={handleChange} />
                    <RoleRadio label="Kunde" value={ROLE.CUSTOMER} form={form} onChange={handleChange} />
                </div>

                <SelectRow label="Position:" name="employeePosition" value={form.employeePosition} onChange={handleChange}
                    emptyLabel="Wähle den Beruf"
                    options={employeeRoles.positions.map((role) => ({ value: roleId(role, 'shop_employee_ID'), label: positionLabel(role) }))}
                    disabled={form.customerOrEmployee !== ROLE.EMPLOYEE} />
                {form.customerOrEmployee === ROLE.EMPLOYEE && (
                    <div className="field-row">
                        <label />
                        <OwnPositionQuickAdd positions={employeeRoles.positions} onCreated={selectNewEmployeeRole} />
                    </div>
                )}
                <SelectRow label="Kundentyp:" name="customerRoleId" value={form.customerRoleId} onChange={handleChange}
                    emptyLabel="Wähle den Kundentyp"
                    options={lookups.customerRoles.map((role) => ({ value: roleId(role, 'shop_customer_ID'), label: role.position }))}
                    disabled={form.customerOrEmployee !== ROLE.CUSTOMER} />

                <br />
                <br />
                <br />

                <div className="field-row">
                    <label>Symbol:</label>
                    <SymbolPicker keys={lookups.symbols} value={form.symbol}
                        onChange={(symbol) => handleChange({ target: { name: 'symbol', value: symbol } })} />
                </div>

                <br />
                <br />
                <button type="button" onClick={submit}>Npc Erstellen</button>
            </div>

            {preset.field && (
                <PresetModal
                    field={preset.field}
                    entries={lookups.presetEntries[preset.field] ?? []}
                    selectedRaceId={form.raceId}
                    selectedGenderId={form.genderId}
                    onSelect={preset.select}
                    onClose={preset.close}
                />
            )}
            {emptyCheck && (
                <EmptyFieldsDialog fields={emptyCheck.fields} labels={FIELD_LABELS} onFill={emptyCheck.fill}
                    onKeepEmpty={emptyCheck.keepEmpty} onCancel={emptyCheck.cancel} />
            )}
        </div>
    );
}

/** Input form of the NPC create page. The state comes from useNpcCreate. */
export default function CreateOptions({ npcCreate }) {
    return (
        <div className="npc-options-grid">
            <DetailsColumn npcCreate={npcCreate} />
            <PersonalityColumn npcCreate={npcCreate} />
            <AppearanceAndPlaceColumn npcCreate={npcCreate} />
        </div>
    );
}
