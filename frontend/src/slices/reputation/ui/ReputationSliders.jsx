import { useState } from 'react';
import { toTierLabel } from '../adapter/reputationView.js';
import { markerPercent } from '../usecase/reputationSliders.js';
import { useHomeReputation } from '../usecase/useHomeReputation.js';
import './ReputationSliders.css';

/**
 * Reputation of the party with chosen clans (home page): red-to-green bar with marker, only to read.
 * "Parteien bearbeiten" chooses the clans; changes happen on the reputation page.
 */
export default function ReputationSliders() {
    const reputation = useHomeReputation();
    const [editing, setEditing] = useState(false);

    return (
        <div className="reputation-sliders">
            {reputation.sliders.length === 0 && !editing && (
                <p className="reputation-sliders__empty">Keine Parteien gewählt.</p>
            )}
            {reputation.sliders.map((slider) => (
                <div key={slider.clanId} className="reputation-slider" title={`${slider.amount} von -1000 bis 1000`}>
                    <div className="reputation-slider__label">
                        <strong>{slider.name}:</strong> <small>{toTierLabel(slider.tier)}</small>
                    </div>
                    <div className="reputation-slider__bar" role="meter" aria-valuemin={-1000} aria-valuemax={1000}
                        aria-valuenow={slider.amount} aria-label={`Ruf bei ${slider.name}`}>
                        <span className="reputation-slider__marker" style={{ left: `${markerPercent(slider.amount)}%` }} />
                    </div>
                </div>
            ))}
            {editing && (
                <ul className="reputation-sliders__choice">
                    {reputation.clans.map((clan) => (
                        <li key={clan.id}>
                            <label>
                                <input type="checkbox" checked={reputation.chosenClanIds.includes(clan.id)}
                                    onChange={() => reputation.toggle(clan.id)} />
                                {clan.clan}
                            </label>
                        </li>
                    ))}
                </ul>
            )}
            <button type="button" className="reputation-sliders__edit" onClick={() => setEditing((current) => !current)}>
                {editing ? 'Fertig' : '+ Parteien bearbeiten'}
            </button>
        </div>
    );
}
