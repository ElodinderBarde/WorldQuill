import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { locationOfSettlement } from '../adapter/locationConverter.js';
import { useLocations } from '../usecase/useLocations.js';
import LocationMap from './LocationMap.jsx';

// Open or closed stays for all settlements: who uses the map wants it on the next city too.
const OPEN_STORAGE_KEY = 'world.settlementMapOpen';

/** Map of the settlement chosen in the World tree (city, village, other place), like on the home page. */
export default function SettlementMapSection({ entity }) {
    const { locations } = useLocations();
    const [storedOpen, setStoredOpen] = usePersistedState(OPEN_STORAGE_KEY);
    // Nothing stored yet: open.
    const open = storedOpen !== false;
    const location = locationOfSettlement(locations, entity);
    if (!location) return null;

    return (
        <section className="world-summary world-settlement-map">
            <button type="button" className="world-section-toggle" onClick={() => setStoredOpen(!open)}>
                {open ? '▾' : '▸'} Karte
            </button>
            {open && (
                <div className="world-settlement-map__frame">
                    <LocationMap key={location.locationId} selectedLocation={location} />
                </div>
            )}
        </section>
    );
}
