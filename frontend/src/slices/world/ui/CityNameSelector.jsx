import './CityNameSelector.css';
import { toLocationDisplayName } from '../adapter/locationConverter.js';

/** Chosen location of the home page; "Ortschaften" opens the selection (last chosen, factions, kinds). */
export default function CityNameSelector({ selectedLocation, onOpen }) {
    return (
        <div className="block-content">
            <h3><strong>{selectedLocation ? toLocationDisplayName(selectedLocation) : 'Keine Ortschaft gewählt'}</strong></h3>
            <button type="button" onClick={onOpen}>Ortschaften</button>
        </div>
    );
}
