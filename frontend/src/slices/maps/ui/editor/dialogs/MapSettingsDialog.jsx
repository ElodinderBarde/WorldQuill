import { useEffect, useState } from 'react';

import { getMapPlaces, getMapWorlds } from '../../../framework/api/mapGateway.js';
import { batch, changeSetting } from '../../../usecase/history.js';
import { MAP_TYPE } from '../../../usecase/mapDocument.js';
import { MAP_TYPES, MAX_NAME_LENGTH, MAX_SIDE_METERS, MIN_SIDE_METERS } from '../../../usecase/mapWizard.js';
import { Dialog, Field, Message, NumberInput } from '../../common/Controls.jsx';
import PatternStyleEditor from '../../common/PatternStyleEditor.jsx';
import { groupPlaces, placeLabel } from '../../../adapter/placeGroups.js';

/**
 * Settings of the map: basic data (name, type, place; saved at once on the server) and document settings
 * (size, scale, ground; undoable like every drawing step).
 */
export default function MapSettingsDialog({ editor, onClose }) {
    const { map, document } = editor;
    const [basic, setBasic] = useState({ name: map.name, type: map.type, placeId: map.placeId, worldId: map.worldId });
    const [size, setSize] = useState(document.size);
    const [metersPerPixel, setMetersPerPixel] = useState(document.metersPerPixel);
    const [background, setBackground] = useState(document.background);
    const [worlds, setWorlds] = useState([]);
    const [places, setPlaces] = useState([]);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        Promise.all([getMapWorlds(), getMapPlaces(null)])
            .then(([worldList, placeList]) => {
                setWorlds(worldList);
                setPlaces(placeList);
            })
            .catch((err) => setError(err.message));
    }, []);

    const save = async () => {
        setBusy(true);
        setError(null);
        try {
            const basicChanged = ['name', 'type', 'placeId', 'worldId'].some((key) => basic[key] !== map[key]);
            if (basicChanged) await editor.saveBasicData({ ...basic, name: basic.name.trim() });
            const commands = [];
            if (size.widthM !== document.size.widthM || size.heightM !== document.size.heightM) commands.push(changeSetting('size', document.size, size));
            if (metersPerPixel !== document.metersPerPixel) commands.push(changeSetting('metersPerPixel', document.metersPerPixel, metersPerPixel));
            if (background !== document.background) commands.push(changeSetting('background', document.background, background));
            if (commands.length) editor.run(batch(commands, 'Karteneinstellungen'));
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const placesOfWorld = basic.worldId == null ? places : places.filter((place) => place.worldId === basic.worldId);

    return (
        <Dialog
            title="Karteneinstellungen"
            onClose={onClose}
            wide
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onClose} disabled={busy}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={save} disabled={busy || !basic.name.trim()}>Übernehmen</button>
                </>
            )}
        >
            <div className="mm-form-grid mm-form-grid--two">
                <Field label="Name"><input type="text" value={basic.name} maxLength={MAX_NAME_LENGTH} onChange={(event) => setBasic({ ...basic, name: event.target.value })} /></Field>
                <Field label="Kartentyp">
                    <select value={basic.type} onChange={(event) => setBasic({ ...basic, type: event.target.value })}>
                        {MAP_TYPES.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
                    </select>
                </Field>
                <Field label="Welt" hint={basic.type === MAP_TYPE.WORLD ? 'Veröffentlicht: Weltkarte dieser Welt' : undefined}>
                    <select value={basic.worldId ?? ''} onChange={(event) => {
                        const worldId = event.target.value ? Number(event.target.value) : null;
                        const place = places.find((entry) => entry.id === basic.placeId);
                        setBasic({ ...basic, worldId, placeId: place && place.worldId === worldId ? basic.placeId : null });
                    }}>
                        <option value="">Ohne Welt</option>
                        {worlds.map((world) => <option key={world.id} value={world.id}>{world.name}</option>)}
                    </select>
                </Field>
                <Field label="Ortschaft">
                    <select value={basic.placeId ?? ''} onChange={(event) => {
                        const placeId = event.target.value ? Number(event.target.value) : null;
                        const place = places.find((entry) => entry.id === placeId);
                        setBasic({ ...basic, placeId, worldId: place ? place.worldId : basic.worldId });
                    }}>
                        <option value="">Ohne Ortschaft</option>
                        {groupPlaces(placesOfWorld).map((group) => (
                            <optgroup key={group.label} label={group.label}>
                                {group.places.map((place) => <option key={place.id} value={place.id}>{placeLabel(place)}</option>)}
                            </optgroup>
                        ))}
                    </select>
                </Field>
                <Field label="Breite"><NumberInput value={size.widthM} min={MIN_SIDE_METERS} max={MAX_SIDE_METERS} unit="m" onChange={(widthM) => setSize({ ...size, widthM })} /></Field>
                <Field label="Höhe"><NumberInput value={size.heightM} min={MIN_SIDE_METERS} max={MAX_SIDE_METERS} unit="m" onChange={(heightM) => setSize({ ...size, heightM })} /></Field>
                <Field label="Massstab" hint="Meter pro Pixel bei Zoom 100 % (Export)">
                    <NumberInput value={metersPerPixel} min={0.001} max={100} unit="m/px" onChange={setMetersPerPixel} />
                </Field>
            </div>
            <p className="mm-hint">Eine kleinere Karte schneidet keine Elemente ab. Elemente ausserhalb bleiben erhalten und sichtbar.</p>
            <h3 className="mm-subtitle">Untergrund</h3>
            <PatternStyleEditor value={background} onChange={setBackground} />
            <Message onClose={() => setError(null)}>{error}</Message>
        </Dialog>
    );
}
