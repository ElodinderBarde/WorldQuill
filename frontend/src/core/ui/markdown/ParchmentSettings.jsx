import { PARCHMENT_GRAINS } from './markdownAppearance.js';

/** Switch for the parchment of the read view and choice of its grain (setting: useParchmentSetting). */
export default function ParchmentSettings({ setting }) {
    return (
        <span className="md-parchment-settings">
            <label>
                <input type="checkbox" checked={setting.enabled} onChange={(event) => setting.setEnabled(event.target.checked)} />
                Pergament
            </label>
            {setting.enabled && (
                <select value={setting.grain} aria-label="Maserung des Pergaments" onChange={(event) => setting.setGrain(event.target.value)}>
                    {PARCHMENT_GRAINS.map((grain) => <option key={grain.key} value={grain.key}>{grain.label}</option>)}
                </select>
            )}
        </span>
    );
}
