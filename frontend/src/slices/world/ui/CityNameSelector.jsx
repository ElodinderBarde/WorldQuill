import './CityNameSelector.css';
import { toLocationDisplayName } from '../adapter/locationConverter.js';

export default function CityNameSelector({ selectedLocation, onOpen }) {
    return (
        <div className="block-content">
            <h3>{selectedLocation ? toLocationDisplayName(selectedLocation) : 'City Name'}</h3>
            <button type="button" onClick={onOpen}>Ortschaften</button>
        </div>
    );
}
