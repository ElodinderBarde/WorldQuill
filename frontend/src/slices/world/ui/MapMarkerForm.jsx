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

/** NPC of the location, or any NPC by name. */
function NpcPicker({ locationId, value, valueName, onChange }) {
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

    const options = value && !npcs.some((npc) => npc.npcId === value)
        ? [{ npcId: value, firstname: valueName ?? `NPC ${value}` }, ...npcs]
        : npcs;

    return (
        <div className="map-marker-form__npc">
            <input value={search} onChange={(event) => setSearch(event.target.value)}
                   placeholder="NPC suchen (leer: NPCs dieses Ortes)" aria-label="NPC suchen" />
            <select value={value ?? ''} aria-label="NPC"
                    onChange={(event) => {
                        const npc = options.find((candidate) => String(candidate.npcId) === event.target.value);
                        onChange(npc ? { npcId: npc.npcId, npcName: npcName(npc) } : { npcId: null, npcName: null });
                    }}>
                <option value="">Kein NPC</option>
                {options.map((npc) => <option key={npc.npcId} value={npc.npcId}>{npcName(npc)}</option>)}
            </select>
        </div>
    );
}

/** Fields of a marker: name, flag, shop, NPC and note. */
export default function MapMarkerForm({ marker, locationId, shops, busy, onSave, onCancel }) {
    const [draft, setDraft] = useState(marker);
    const [notes, setNotes] = useState(marker.notes ?? '');
    // Only another marker starts the form again; a moved marker keeps the unsaved input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { setDraft(marker); setNotes(marker.notes ?? ''); }, [marker.id]);
    const change = (fields) => setDraft((current) => ({ ...current, ...fields }));
    const valid = draft.label?.trim().length > 0;

    return (
        <form className="map-marker-form" onSubmit={(event) => { event.preventDefault(); if (valid) onSave(draft, notes); }}>
            <label>Name
                <input value={draft.label ?? ''} maxLength={MAX_LABEL_LENGTH} autoFocus
                       onChange={(event) => change({ label: event.target.value })} placeholder="z. B. Zum Anker" />
            </label>
            <span className="map-marker-form__caption">Flagge</span>
            <FlagPicker value={draft.flag} onChange={(flag) => change({ flag })} />
            <label>Shop
                <select value={draft.shopId ?? ''} onChange={(event) => {
                    const shop = shops.find((candidate) => String(candidate.id) === event.target.value);
                    change({ shopId: shop?.id ?? null, shopName: shop?.name ?? null });
                }}>
                    <option value="">Kein Shop</option>
                    {shops.map((shop) => <option key={shop.id} value={shop.id}>{shop.name}</option>)}
                </select>
            </label>
            <span className="map-marker-form__caption">NPC</span>
            <NpcPicker locationId={locationId} value={draft.npcId} valueName={draft.npcName} onChange={change} />
            <label>Notiz (Markdown)
                <textarea rows={6} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
            <div className="map-marker-form__actions">
                <button type="submit" disabled={!valid || busy}>Speichern</button>
                <button type="button" onClick={onCancel}>Abbrechen</button>
            </div>
        </form>
    );
}
