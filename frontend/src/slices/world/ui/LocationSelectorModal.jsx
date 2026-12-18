import { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/core/ui/shadcn/dialog';
import { useLocations } from '../usecase/useLocations.js';
import {
    isFactionOpenByDefault, locationLabelOf, locationNameOf, toLocationGroups,
} from '../usecase/locationGroups.js';
import './LocationSelector.css';

function LocationButton({ location, selectedId, onSelect }) {
    const selected = location.locationId === selectedId;
    return (
        <li>
            <button type="button" className={`location-selector__entry${selected ? ' is-selected' : ''}`}
                aria-current={selected ? 'true' : undefined} onClick={() => onSelect(location)}>
                {locationLabelOf(location)}
                {selected && <span className="location-selector__check" aria-label="gewählt">✓</span>}
            </button>
        </li>
    );
}

function FactionGroup({ group, open, onToggle, selectedId, onSelect }) {
    return (
        <details className="location-selector__faction" open={open} onToggle={(event) => onToggle(group.key, event.currentTarget.open)}>
            <summary>
                {group.label}
                <span className="location-selector__count">{group.count}</span>
            </summary>
            {group.kinds.map((kind) => (
                <details key={kind.kind} className="location-selector__kind" open>
                    <summary>{kind.label} <span className="location-selector__count">{kind.locations.length}</span></summary>
                    <ul>
                        {kind.locations.map((location) => (
                            <LocationButton key={location.locationId} location={location} selectedId={selectedId} onSelect={onSelect} />
                        ))}
                    </ul>
                </details>
            ))}
        </details>
    );
}

/** Location selection of the home page: search, last chosen locations, then factions with cities, villages and other places. */
export default function LocationSelectorModal({ open, setOpen, selectedLocation, recentLocations = [], onSelectLocation }) {
    const selectedId = selectedLocation?.locationId;
    const { locations } = useLocations();
    const [searchText, setSearchText] = useState('');
    // Factions the user opened or closed; the others follow isFactionOpenByDefault.
    const [toggledFactions, setToggledFactions] = useState({});

    const searching = searchText.trim() !== '';
    const groups = useMemo(() => toLocationGroups(locations, searchText), [locations, searchText]);
    const recentOthers = recentLocations.filter((location) => location.locationId !== selectedId);

    const isOpen = (group) => searching
        || (toggledFactions[group.key] ?? isFactionOpenByDefault(group, { searching, selectedId, groupCount: groups.length }));
    const toggleFaction = (key, nowOpen) => {
        if (!searching) setToggledFactions((previous) => ({ ...previous, [key]: nowOpen }));
    };

    const choose = (location) => {
        onSelectLocation(location);
        setSearchText('');
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="location-selector">
                <DialogTitle>Ortschaft wählen</DialogTitle>
                <DialogDescription className="location-selector__hint">Nach Fraktion geordnet. Suche über alle Orte.</DialogDescription>

                <input type="search" className="location-selector__search" placeholder="Stadt, Dorf oder Ort suchen …" autoFocus
                    value={searchText} onChange={(event) => setSearchText(event.target.value)} />

                {!searching && recentOthers.length > 0 && (
                    <section className="location-selector__recent" aria-label="Zuletzt gewählt">
                        <h4>Zuletzt gewählt</h4>
                        <div>
                            {recentOthers.map((location) => (
                                <button key={location.locationId} type="button" onClick={() => choose(location)}>{locationNameOf(location)}</button>
                            ))}
                        </div>
                    </section>
                )}

                <div className="location-selector__groups" onWheel={(event) => event.stopPropagation()}>
                    {groups.length === 0 && <p className="location-selector__hint">Keine Ortschaft gefunden.</p>}
                    {groups.map((group) => (
                        <FactionGroup key={group.key} group={group} open={isOpen(group)} onToggle={toggleFaction}
                            selectedId={selectedId} onSelect={choose} />
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
