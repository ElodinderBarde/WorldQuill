import { useEffect, useMemo, useState } from 'react';
import { useOwnMapSymbols } from '../usecase/useOwnMapSymbols.js';
import { ownSymbolFlags } from '../adapter/ownMapSymbols.js';
import OwnSymbolManager from './OwnSymbolManager.jsx';
import { getNpcPage } from '@/slices/npc/framework/api/npcGateway.js';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';
import { getClans } from '@/slices/clan/framework/api/clanGateway.js';
import {
    BUILDING_FLAGS, CLAN_HOUSE_FLAG, FLAG_KIND, NPC_FLAGS, SPECIAL_FLAGS, distinctImageFlags, flagIcon, flagKind,
    flagLabel,
} from '../adapter/mapMarkerView.js';
import { toLocationDisplayName } from '../adapter/locationConverter.js';
import LocationOptions from './LocationOptions.jsx';
import MapColorPicker from './MapColorPicker.jsx';
import { LayerSelect } from './MapLayerPanel.jsx';

const MAX_LABEL_LENGTH = 60;
const NPC_RESULTS = 50;

// Size of the images in the flag picker (px), stored in the browser.
const FLAG_SIZE_KEY = 'rq.mapFlagPickerSize';
const FLAG_SIZE = { MIN: 26, DEFAULT: 40, MAX: 96, STEP: 2 };
const PREVIEW_SIZE = 180;
const PREVIEW_GAP = 12;

const storedFlagSize = () => {
    const stored = Number(localStorage.getItem(FLAG_SIZE_KEY));
    return stored >= FLAG_SIZE.MIN && stored <= FLAG_SIZE.MAX ? stored : FLAG_SIZE.DEFAULT;
};

const npcName = (npc) => [npc.firstname, npc.lastname].filter(Boolean).join(' ') || `NPC ${npc.npcId}`;


function FlagButton({ flag, label, selected, onChange, onPreview }) {
    const icon = flagIcon(flag);
    const showPreview = (event) => {
        if (!icon || !onPreview) return;
        const box = event.currentTarget.getBoundingClientRect();
        onPreview({ icon, label, left: box.left, top: box.top + box.height / 2 });
    };
    return (
        <button type="button" role="radio" aria-checked={selected} title={label}
                className={selected ? 'is-selected' : ''} onClick={() => onChange(flag)}
                onMouseEnter={showPreview} onMouseLeave={() => onPreview?.(null)}>
            {icon ? <img src={icon} alt={label} /> : <span className="map-pin__dot" />}
        </button>
    );
}

/** Collapsible group of flags; the group of the chosen flag is open at the start. */
function FlagGroup({ title, flags, value, open, onChange, onPreview }) {
    return (
        <details className="map-flag-group" open={open}>
            <summary>{title} ({flags.length})</summary>
            <div className="map-flags" role="radiogroup" aria-label={title}>
                {flags.map((flag) => (
                    <FlagButton key={flag.key} flag={flag.key} label={flag.label} selected={value === flag.key}
                                onChange={onChange} onPreview={onPreview} />
                ))}
            </div>
        </details>
    );
}

/** Large image of the flag under the mouse, left of the button (the form is at the right edge of the map). */
function FlagPreview({ preview }) {
    if (!preview) return null;
    const style = {
        left: Math.max(PREVIEW_GAP, preview.left - PREVIEW_SIZE - PREVIEW_GAP),
        top: Math.max(PREVIEW_GAP, Math.min(window.innerHeight - PREVIEW_SIZE - PREVIEW_GAP, preview.top - PREVIEW_SIZE / 2)),
        width: PREVIEW_SIZE,
    };
    return (
        <div className="map-flag-preview" style={style} aria-hidden="true">
            <img src={preview.icon} alt="" />
            <span>{preview.label}</span>
        </div>
    );
}

function FlagPicker({ value, onChange }) {
    const kind = flagKind(value);
    const [size, setSize] = useState(storedFlagSize);
    const [preview, setPreview] = useState(null);
    const buildings = useMemo(() => distinctImageFlags(BUILDING_FLAGS, value), [value]);
    const ownSymbols = useOwnMapSymbols();
    // The registry of the own symbols follows ownSymbols.symbols; the list changes with it.
    const own = useMemo(() => ownSymbolFlags(), [ownSymbols.symbols]);
    const changeSize = (event) => {
        const next = Number(event.target.value);
        setSize(next);
        localStorage.setItem(FLAG_SIZE_KEY, String(next));
    };
    return (
        <div className="map-flag-picker" style={{ '--map-flag-size': `${size}px` }}>
            <div className="map-flag-picker__chosen">
                <FlagButton flag={null} label="Stecknadel" selected={!value} onChange={onChange} />
                <span>Gewählt: <strong>{flagLabel(value)}</strong></span>
            </div>
            <label className="map-flag-picker__size">Bildgrösse
                <input type="range" min={FLAG_SIZE.MIN} max={FLAG_SIZE.MAX} step={FLAG_SIZE.STEP} value={size} onChange={changeSize} />
            </label>
            <FlagGroup title="Gebäude" flags={buildings} value={value} open={kind === FLAG_KIND.BUILDING || kind === FLAG_KIND.NONE}
                       onChange={onChange} onPreview={setPreview} />
            <FlagGroup title="Spezial (nur Spielleiter)" flags={SPECIAL_FLAGS} value={value} open={kind === FLAG_KIND.SPECIAL}
                       onChange={onChange} onPreview={setPreview} />
            <FlagGroup title="NPC-Symbole" flags={NPC_FLAGS} value={value} open={kind === FLAG_KIND.NPC}
                       onChange={onChange} onPreview={setPreview} />
            {own.length > 0 && (
                <FlagGroup title="Eigene Symbole" flags={own} value={value} open={kind === FLAG_KIND.OWN}
                           onChange={onChange} onPreview={setPreview} />
            )}
            <OwnSymbolManager ownSymbols={ownSymbols} />
            <FlagPreview preview={preview} />
        </div>
    );
}

/** Clan of the marker (for example a clan house: the map shows the crest of the clan). */
function ClanChoice({ value, onChange }) {
    const [clans, setClans] = useState([]);
    useEffect(() => {
        let active = true;
        getClans().then((loaded) => { if (active) setClans(Array.isArray(loaded) ? loaded : []); }).catch(() => {});
        return () => { active = false; };
    }, []);
    return (
        <select value={value ?? ''} aria-label="Clan der Markierung"
                onChange={(event) => {
                    const clan = clans.find((entry) => String(entry.id) === event.target.value);
                    onChange({ clanId: clan?.id ?? null, clanName: clan?.clan ?? null });
                }}>
            <option value="">Kein Clan</option>
            {clans.map((clan) => <option key={clan.id} value={clan.id}>{clan.clan}</option>)}
        </select>
    );
}

/** Etage of the marker on a Map Maker map with several height levels; "Alle Etagen": always visible. */
function LevelSelect({ value, levels, onChange }) {
    return (
        <select value={value ?? ''} aria-label="Etage der Markierung"
                onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}>
            <option value="">Alle Etagen</option>
            {levels.map((group) => <option key={group.level} value={group.level}>{group.name}</option>)}
        </select>
    );
}

const SHOP_RESULTS = 8;

/**
 * One search for shops and NPCs. Empty: the shops and NPCs of this location; with text: all shops and NPCs whose
 * name contains it. A click links the result; the chips show the links and remove them again.
 */
function LinkSearch({ locationId, shops, allShops, draft, onChange }) {
    const [search, setSearch] = useState('');
    const [npcs, setNpcs] = useState([]);
    const query = useDebouncedValue(search.trim());

    useEffect(() => {
        let active = true;
        const filters = query ? { search: query } : { locationId };
        getNpcPage(filters, 0, NPC_RESULTS)
            .then((page) => { if (active) setNpcs(page?.items ?? []); })
            .catch(() => { if (active) setNpcs([]); });
        return () => { active = false; };
    }, [query, locationId]);

    const text = query.toLowerCase();
    const shopHits = (text ? allShops.filter((shop) => (shop.name ?? '').toLowerCase().includes(text)) : shops).slice(0, SHOP_RESULTS);
    const npcHits = npcs.slice(0, SHOP_RESULTS);

    return (
        <div className="map-link-search">
            <div className="map-link-search__chips">
                {draft.shopId
                    ? <button type="button" onClick={() => onChange({ shopId: null, shopName: null })} title="Verknüpfung lösen">Shop: {draft.shopName} ✕</button>
                    : <span className="map-panel__hint">Kein Shop</span>}
                {draft.npcId
                    ? <button type="button" onClick={() => onChange({ npcId: null, npcName: null })} title="Verknüpfung lösen">NPC: {draft.npcName} ✕</button>
                    : <span className="map-panel__hint">Kein NPC</span>}
            </div>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
                   placeholder="Shop oder NPC suchen (leer: dieser Ort)" aria-label="Shop oder NPC suchen" />
            <ul className="map-link-search__results">
                {shopHits.map((shop) => (
                    <li key={`shop-${shop.id}`}>
                        <button type="button" className={draft.shopId === shop.id ? 'is-selected' : ''}
                                onClick={() => onChange({ shopId: shop.id, shopName: shop.name })}>
                            <small>Shop</small> {shop.name}{shop.cityName && shop.locationId !== locationId ? ` · ${shop.cityName}` : ''}
                        </button>
                    </li>
                ))}
                {npcHits.map((npc) => (
                    <li key={`npc-${npc.npcId}`}>
                        <button type="button" className={draft.npcId === npc.npcId ? 'is-selected' : ''}
                                onClick={() => onChange({ npcId: npc.npcId, npcName: npcName(npc) })}>
                            <small>NPC</small> {npcName(npc)}{npc.shopRelation ? ` · ${npc.shopRelation}` : ''}
                        </button>
                    </li>
                ))}
                {shopHits.length + npcHits.length === 0 && <li className="map-panel__hint">Keine Treffer.</li>}
            </ul>
        </div>
    );
}

const NOTE_SOURCES = [
    { source: 'OWN', label: 'Eigene Notiz' },
    { source: 'SHOP', label: 'Notiz des Shops' },
    { source: 'NPC', label: 'Notiz des NPC' },
];

/** Which note the marker shows: its own or the shared note of the linked shop or NPC. */
function NoteSourceChoice({ draft, onChange }) {
    const available = { OWN: true, SHOP: Boolean(draft.shopId), NPC: Boolean(draft.npcId) };
    return (
        <div className="map-note-source" role="radiogroup" aria-label="Notiz der Markierung">
            {NOTE_SOURCES.map((entry) => (
                <label key={entry.source} className={available[entry.source] ? '' : 'is-disabled'}>
                    <input type="radio" name="noteSource" checked={(draft.noteSource ?? 'OWN') === entry.source}
                           disabled={!available[entry.source]} onChange={() => onChange({ noteSource: entry.source })} />
                    {entry.label}
                </label>
            ))}
        </div>
    );
}

/**
 * Place whose map opens on a double click (for example a city on the world map or a battlemap in a tavern). The places
 * are grouped like every place list: faction, kind, all battlemaps in their own group.
 */
function LinkedLocationChoice({ value, locations, onChange }) {
    return (
        <select value={value ?? ''} aria-label="Führt zu Ort"
                onChange={(event) => {
                    const location = locations.find((entry) => String(entry.locationId) === event.target.value);
                    onChange({
                        linkedLocationId: location?.locationId ?? null,
                        linkedLocationName: location ? toLocationDisplayName(location) : null,
                    });
                }}>
            <option value="">Keine Karte</option>
            <LocationOptions locations={locations} />
        </select>
    );
}

/**
 * Fields of a marker: name, flag, links to shop and NPC, note source and note. A changed note source shows the other
 * note only after saving; until then the note field is locked, so no note is overwritten by mistake.
 */
export default function MapMarkerForm({
    marker, locationId, shops, allShops = shops, locations = [], layers = [], levels = [], busy, onSave, onCancel,
}) {
    const [draft, setDraft] = useState(marker);
    const [notes, setNotes] = useState(marker.notes ?? '');
    // Only another marker starts the form again; a moved marker keeps the unsaved input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { setDraft(marker); setNotes(marker.notes ?? ''); }, [marker.id]);
    const change = (fields) => setDraft((current) => ({ ...current, ...fields }));
    const valid = draft.label?.trim().length > 0;
    // A link that goes away also ends a shared note with it.
    const source = (draft.noteSource === 'SHOP' && !draft.shopId) || (draft.noteSource === 'NPC' && !draft.npcId) ? 'OWN' : (draft.noteSource ?? 'OWN');
    const sourceChanged = source !== (marker.noteSource ?? 'OWN');

    return (
        <form className="map-marker-form" onSubmit={(event) => {
            event.preventDefault();
            // A layer deleted meanwhile counts as no layer.
            const layerId = layers.some((layer) => layer.id === draft.layerId) ? draft.layerId : null;
            if (valid) onSave({ ...draft, noteSource: source, layerId }, sourceChanged ? null : notes);
        }}>
            <label>Name
                <input value={draft.label ?? ''} maxLength={MAX_LABEL_LENGTH} autoFocus
                       onChange={(event) => change({ label: event.target.value })} placeholder="z. B. Zum Anker" />
            </label>
            <span className="map-marker-form__caption">Flagge</span>
            <FlagPicker value={draft.flag} onChange={(flag) => change({ flag })} />
            <span className="map-marker-form__caption">Farbe</span>
            <MapColorPicker value={draft.color} label="Farbe der Markierung" onChange={(color) => change({ color })} />
            <span className="map-marker-form__caption">Ebene</span>
            <LayerSelect value={draft.layerId} layers={layers} onChange={(layerId) => change({ layerId })} />
            {levels.length > 0 && (
                <>
                    <span className="map-marker-form__caption">Etage</span>
                    <LevelSelect value={draft.level ?? null} levels={levels} onChange={(level) => change({ level })} />
                </>
            )}
            <span className="map-marker-form__caption">{draft.flag === CLAN_HOUSE_FLAG ? 'Clan (Wappen auf der Karte)' : 'Clan'}</span>
            <ClanChoice value={draft.clanId} onChange={change} />
            <span className="map-marker-form__caption">Führt zu Ort (Doppelklick öffnet seine Karte; ohne Ort: Interieur des verknüpften Shops)</span>
            <LinkedLocationChoice value={draft.linkedLocationId} locations={locations} onChange={change} />
            <span className="map-marker-form__caption">Verknüpfen</span>
            <LinkSearch locationId={locationId} shops={shops} allShops={allShops} draft={draft} onChange={change} />
            <span className="map-marker-form__caption">Notiz der Markierung</span>
            <NoteSourceChoice draft={{ ...draft, noteSource: source }} onChange={change} />
            <label>{source === 'OWN' ? 'Notiz (Markdown)' : `Gemeinsame Notiz mit ${source === 'SHOP' ? draft.shopName : draft.npcName} (Markdown)`}
                <textarea rows={6} value={notes} disabled={sourceChanged} onChange={(event) => setNotes(event.target.value)} />
            </label>
            {sourceChanged && <p className="map-panel__hint">Nach dem Speichern zeigt die Markierung diese Notiz.</p>}
            <div className="map-marker-form__actions">
                <button type="submit" disabled={!valid || busy}>Speichern</button>
                <button type="button" onClick={onCancel}>Abbrechen</button>
            </div>
        </form>
    );
}
