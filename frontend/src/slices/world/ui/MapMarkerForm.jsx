import { useEffect, useState } from 'react';
import { getNpcPage } from '@/slices/npc/framework/api/npcGateway.js';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';
import {
    BUILDING_FLAGS, FLAG_KEYS, FLAG_KIND, FLAG_LABELS, flagIcon, flagKind, flagLabel,
} from '../adapter/mapMarkerView.js';

const MAX_LABEL_LENGTH = 60;
const NPC_RESULTS = 50;

const npcName = (npc) => [npc.firstname, npc.lastname].filter(Boolean).join(' ') || `NPC ${npc.npcId}`;

const NPC_FLAGS = FLAG_KEYS.map((key) => ({ key, label: FLAG_LABELS[key] }));

function FlagButton({ flag, label, selected, onChange }) {
    const icon = flagIcon(flag);
    return (
        <button type="button" role="radio" aria-checked={selected} title={label}
                className={selected ? 'is-selected' : ''} onClick={() => onChange(flag)}>
            {icon ? <img src={icon} alt={label} /> : <span className="map-pin__dot" />}
        </button>
    );
}

/** Collapsible group of flags; the group of the chosen flag is open at the start. */
function FlagGroup({ title, flags, value, open, onChange }) {
    return (
        <details className="map-flag-group" open={open}>
            <summary>{title} ({flags.length})</summary>
            <div className="map-flags" role="radiogroup" aria-label={title}>
                {flags.map((flag) => (
                    <FlagButton key={flag.key} flag={flag.key} label={flag.label} selected={value === flag.key} onChange={onChange} />
                ))}
            </div>
        </details>
    );
}

function FlagPicker({ value, onChange }) {
    const kind = flagKind(value);
    return (
        <div className="map-flag-picker">
            <div className="map-flag-picker__chosen">
                <FlagButton flag={null} label="Stecknadel" selected={!value} onChange={onChange} />
                <span>Gewählt: <strong>{flagLabel(value)}</strong></span>
            </div>
            <FlagGroup title="Gebäude" flags={BUILDING_FLAGS} value={value} open={kind !== FLAG_KIND.NPC} onChange={onChange} />
            <FlagGroup title="NPC-Symbole" flags={NPC_FLAGS} value={value} open={kind === FLAG_KIND.NPC} onChange={onChange} />
        </div>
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
 * Fields of a marker: name, flag, links to shop and NPC, note source and note. A changed note source shows the other
 * note only after saving; until then the note field is locked, so no note is overwritten by mistake.
 */
export default function MapMarkerForm({ marker, locationId, shops, allShops = shops, busy, onSave, onCancel }) {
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
            if (valid) onSave({ ...draft, noteSource: source }, sourceChanged ? null : notes);
        }}>
            <label>Name
                <input value={draft.label ?? ''} maxLength={MAX_LABEL_LENGTH} autoFocus
                       onChange={(event) => change({ label: event.target.value })} placeholder="z. B. Zum Anker" />
            </label>
            <span className="map-marker-form__caption">Flagge</span>
            <FlagPicker value={draft.flag} onChange={(flag) => change({ flag })} />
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
