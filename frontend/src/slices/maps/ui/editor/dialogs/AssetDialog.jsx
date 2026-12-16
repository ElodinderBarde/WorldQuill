import { useState } from 'react';

import { categoryGroupsOf, isSubcategoryOf } from '../../../usecase/assetCategories.js';
import { BUILDING_FLAGS } from '../../../usecase/buildingFlags.js';
import { BIOMES, SECTIONS } from '../../../usecase/mapLabels.js';
import { MAP_TYPES } from '../../../usecase/mapWizard.js';
import { ConfirmDialog, Dialog, Field, Message, NumberInput, PercentSlider } from '../../common/Controls.jsx';

const ACCEPTED_FILES = '.svg,.png,.webp,image/svg+xml,image/png,image/webp';
const MAX_FILE_BYTES = 5 * 1024 * 1024;

const emptyData = (section) => ({
    name: '', section, style: 'Standard', mapTypes: [], biomes: [], sizeMinMeters: 1, sizeMaxMeters: 10,
    footprintCellsWide: 1, footprintCellsHigh: 1, brushSpacing: section === 'BRUSH' ? 0.25 : null, buildingFlag: null,
    subcategory: null,
});

const toData = (asset) => ({
    name: asset.name, section: asset.section, style: asset.style, mapTypes: [...asset.mapTypes], biomes: [...asset.biomes],
    sizeMinMeters: asset.sizeMinMeters, sizeMaxMeters: asset.sizeMaxMeters, footprintCellsWide: asset.footprintCellsWide,
    footprintCellsHigh: asset.footprintCellsHigh, brushSpacing: asset.brushSpacing, buildingFlag: asset.buildingFlag ?? null,
    subcategory: isSubcategoryOf(asset.subcategory, asset.section) ? asset.subcategory : null,
});

const toggle = (list, value) => (list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]);

/**
 * Upload of an own asset (asset = null) or change of an own asset: data, new file (new revision), delete.
 * The server checks the file (type from the content, SVG cleaning); its message appears here.
 */
export default function AssetDialog({ asset, section, library, onClose }) {
    const [data, setData] = useState(() => (asset ? toData(asset) : emptyData(section)));
    const [file, setFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState(null);
    const [error, setError] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const set = (fields) => setData((current) => ({ ...current, ...fields }));
    const isBrush = data.section === 'BRUSH';

    const chooseFile = (chosen) => {
        if (!chosen) return;
        if (chosen.size > MAX_FILE_BYTES) {
            setError('Die Datei ist grösser als 5 MB.');
            return;
        }
        setError(null);
        setFile(chosen);
        if (!data.name) set({ name: chosen.name.replace(/\.[^.]+$/, '') });
    };

    const save = async () => {
        setBusy(true);
        setError(null);
        try {
            const payload = { ...data, name: data.name.trim(), brushSpacing: isBrush ? data.brushSpacing : null };
            if (asset) {
                await library.update(asset.id, payload);
                if (file) await library.replaceFile(asset.id, file, file.name);
            } else {
                await library.upload(payload, file, file.name, ({ loaded, total }) => total && setProgress(Math.round((loaded / total) * 100)));
            }
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
            setProgress(null);
        }
    };

    const remove = async () => {
        setBusy(true);
        try {
            await library.remove(asset.id);
            onClose();
        } catch (err) {
            setError(err.message);
            setConfirmDelete(false);
        } finally {
            setBusy(false);
        }
    };

    const valid = data.name.trim() && (asset || file) && data.sizeMinMeters > 0 && data.sizeMinMeters <= data.sizeMaxMeters;

    return (
        <Dialog
            title={asset ? `«${asset.name}» bearbeiten` : 'Asset hochladen'}
            onClose={onClose}
            wide
            footer={(
                <>
                    {asset && <button type="button" className="mm-button mm-button--danger" onClick={() => setConfirmDelete(true)} disabled={busy}>Löschen</button>}
                    <span className="mm-spacer" />
                    <button type="button" className="mm-button" onClick={onClose} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={save} disabled={!valid || busy}>
                        {busy ? (progress != null ? `Hochladen ${progress} %` : 'Speichern …') : 'Speichern'}
                    </button>
                </>
            )}
        >
            <div className="mm-form-grid mm-form-grid--two">
                <Field label={asset ? 'Neue Datei (optional)' : 'Datei'} hint="SVG, PNG oder WebP, höchstens 5 MB. Ansicht von oben; Pinselspitzen weiss auf transparent.">
                    <input type="file" accept={ACCEPTED_FILES} onChange={(event) => chooseFile(event.target.files?.[0])} />
                </Field>
                <Field label="Name">
                    <input type="text" value={data.name} maxLength={80} onChange={(event) => set({ name: event.target.value })} />
                </Field>
                <Field label="Bereich">
                    <select value={data.section} onChange={(event) => set({
                        section: event.target.value,
                        brushSpacing: event.target.value === 'BRUSH' ? (data.brushSpacing ?? 0.25) : null,
                        // A subcategory belongs to one section.
                        subcategory: isSubcategoryOf(data.subcategory, event.target.value) ? data.subcategory : null,
                    })}>
                        {SECTIONS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                    </select>
                </Field>
                {categoryGroupsOf(data.section).length > 0 && (
                    <Field label="Kategorie" hint="Filter in der Bibliothek.">
                        <select value={data.subcategory ?? ''} onChange={(event) => set({ subcategory: event.target.value || null })}>
                            <option value="">Keine</option>
                            {categoryGroupsOf(data.section).map((entry) => (
                                <optgroup key={entry.key} label={entry.label}>
                                    {entry.subcategories.map((sub) => <option key={sub.key} value={sub.key}>{sub.label}</option>)}
                                </optgroup>
                            ))}
                        </select>
                    </Field>
                )}
                <Field label="Stil" hint="Zum Beispiel «Standard», «Handgezeichnet», «Nordisch».">
                    <input type="text" value={data.style} maxLength={40} onChange={(event) => set({ style: event.target.value })} />
                </Field>
                {!isBrush && (
                    <>
                        <Field label="Kleinste Grösse" hint="Längere Seite">
                            <NumberInput value={data.sizeMinMeters} min={0.01} max={10000} unit="m" onChange={(sizeMinMeters) => set({ sizeMinMeters })} />
                        </Field>
                        <Field label="Grösste Grösse" hint="Ein Palast wird nie so klein wie ein Haus.">
                            <NumberInput value={data.sizeMaxMeters} min={0.01} max={10000} unit="m" onChange={(sizeMaxMeters) => set({ sizeMaxMeters })} />
                        </Field>
                        <Field label="Rasterfelder breit">
                            <NumberInput value={data.footprintCellsWide} min={1} max={400} onChange={(value) => set({ footprintCellsWide: Math.round(value) })} />
                        </Field>
                        <Field label="Rasterfelder hoch">
                            <NumberInput value={data.footprintCellsHigh} min={1} max={400} onChange={(value) => set({ footprintCellsHigh: Math.round(value) })} />
                        </Field>
                    </>
                )}
                {isBrush && (
                    <Field label="Abstand der Abdrücke" hint="Teil der Pinselgrösse">
                        <PercentSlider value={data.brushSpacing ?? 0.25} min={0.02} max={2} onChange={(brushSpacing) => set({ brushSpacing })} />
                    </Field>
                )}
                {(data.section === 'BUILDING' || data.section === 'STRUCTURE') && (
                    <Field label="Gebäudetyp" hint="Verbindet den Stempel mit einem Shoptyp. Die Generierung wählt danach.">
                        <select value={data.buildingFlag ?? ''} onChange={(event) => set({ buildingFlag: event.target.value || null })}>
                            <option value="">Keiner</option>
                            {BUILDING_FLAGS.map((flag) => <option key={flag.key} value={flag.key}>{flag.label}</option>)}
                        </select>
                    </Field>
                )}
            </div>
            <Field label="Passt zu Kartentypen" hint="Keine Auswahl: passt zu allen.">
                <div className="mm-chips">
                    {MAP_TYPES.map((type) => (
                        <button key={type.id} type="button" className={`mm-chip ${data.mapTypes.includes(type.id) ? 'is-selected' : ''}`} onClick={() => set({ mapTypes: toggle(data.mapTypes, type.id) })}>
                            {type.label}
                        </button>
                    ))}
                </div>
            </Field>
            <Field label="Biome" hint="Für die spätere Generierung. Keine Auswahl: überall.">
                <div className="mm-chips">
                    {BIOMES.map((biome) => (
                        <button key={biome.id} type="button" className={`mm-chip ${data.biomes.includes(biome.id) ? 'is-selected' : ''}`} onClick={() => set({ biomes: toggle(data.biomes, biome.id) })}>
                            {biome.label}
                        </button>
                    ))}
                </div>
            </Field>
            <Message onClose={() => setError(null)}>{error}</Message>
            {confirmDelete && (
                <ConfirmDialog
                    title="Asset löschen"
                    text={`«${asset.name}» löschen? Stempel auf Karten zeigen danach einen roten Platzhalter.`}
                    confirmLabel="Löschen"
                    danger
                    busy={busy}
                    onCancel={() => setConfirmDelete(false)}
                    onConfirm={remove}
                />
            )}
        </Dialog>
    );
}
