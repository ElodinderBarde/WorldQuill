import { useState } from 'react';
import { Dices, RefreshCw } from 'lucide-react';

import { Field, Message } from '@/slices/maps/ui/common/Controls.jsx';

const SEED_RANGE = 1_000_000;
const newSeed = () => Math.floor(Math.random() * SEED_RANGE);
const SOURCE_LABEL = { RULE: 'Regel', GENERATED: 'Generiert' };

/**
 * Test run of the rules for one place: which shops would the generator create, with which names and positions.
 * Names stay editable: a typed name gets the duplicate hint of the world, a generated name can be rerolled.
 */
export default function PlanPreview({ options, plan, rerollName, checkName }) {
    const [placeId, setPlaceId] = useState('');
    const [mapType, setMapType] = useState('');
    const [result, setResult] = useState(null);
    const [names, setNames] = useState([]);
    const [hints, setHints] = useState({});
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

    const run = async (nextPlaceId = placeId, nextMapType = mapType) => {
        if (!nextPlaceId) return;
        setBusy(true);
        setError(null);
        try {
            const planned = await plan(Number(nextPlaceId), nextMapType, newSeed());
            setResult(planned);
            setNames(planned.shops.map((shop) => shop.name));
            setHints({});
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const worldId = result?.place.worldId ?? null;
    const reroll = async (index) => {
        try {
            const { name } = await rerollName(worldId, result.shops[index].shopTypeId, names);
            setNames((current) => current.map((entry, i) => (i === index ? name : entry)));
            setHints((current) => ({ ...current, [index]: null }));
        } catch (err) {
            setError(err.message);
        }
    };
    const check = async (index) => {
        const name = names[index];
        if (name === result.shops[index].name) {
            setHints((current) => ({ ...current, [index]: null }));
            return;
        }
        const others = names.some((entry, i) => i !== index && entry.trim().toLowerCase() === name.trim().toLowerCase());
        const answer = await checkName(worldId, name).catch(() => ({ hint: null }));
        setHints((current) => ({ ...current, [index]: others ? 'Dieser Name kommt in dieser Ortschaft schon vor.' : answer.hint }));
    };

    const placesByWorld = options.worlds.map((world) => ({
        world, places: options.places.filter((place) => place.worldId === world.id),
    }));

    return (
        <div className="sr-plan">
            <section className="mm-panel sr-plan__form" aria-labelledby="sr-plan-form-title">
                <h2 id="sr-plan-form-title" className="mm-section-title">Testlauf</h2>
                <p className="mm-hint">
                    Der Testlauf wendet alle aktiven Regeln auf eine Ortschaft an und zeigt, welche Läden der Generator anlegen würde.
                    Er speichert nichts.
                </p>
                <div className="sr-plan__controls">
                    <Field label="Ortschaft">
                        <select value={placeId} onChange={(event) => { setPlaceId(event.target.value); run(event.target.value, mapType); }}>
                            <option value="">Bitte wählen …</option>
                            {placesByWorld.map(({ world, places }) => (
                                <optgroup key={world.value} label={world.label}>
                                    {places.map((place) => <option key={place.value} value={place.value}>{place.label}</option>)}
                                </optgroup>
                            ))}
                        </select>
                    </Field>
                    <Field label="Kartentyp">
                        <select value={mapType} onChange={(event) => { setMapType(event.target.value); run(placeId, event.target.value); }}>
                            <option value="">Beliebig</option>
                            {options.mapTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                        </select>
                    </Field>
                    <button type="button" className="mm-button mm-button--primary" disabled={!placeId || busy} onClick={() => run()}>
                        <Dices size={16} aria-hidden="true" /> Neu würfeln
                    </button>
                </div>
            </section>

            <section className="mm-panel sr-plan__result" aria-labelledby="sr-plan-result-title">
                <h2 id="sr-plan-result-title" className="mm-section-title">Ergebnis</h2>
                <Message onClose={() => setError(null)}>{error}</Message>
                {!result && !error && <p className="mm-empty">Wähle eine Ortschaft für den Testlauf.</p>}

                {result && (
                    <>
                        <div className="sr-plan__summary">
                            <span>Angewendet:</span>
                            {result.appliedRules.length === 0
                                ? <span className="mm-muted">keine Regel passt</span>
                                : result.appliedRules.map((name) => <span key={name} className="mm-chip is-static">{name}</span>)}
                        </div>
                        {result.conflicts.map((conflict) => <Message key={conflict} kind="warning">{conflict}</Message>)}
                        {result.specialNotes.length > 0 && (
                            <ul className="sr-notes">{result.specialNotes.map((note) => <li key={note}>{note}</li>)}</ul>
                        )}
                        {result.forbiddenShopTypes.length > 0 && (
                            <p className="mm-muted">Verboten: {result.forbiddenShopTypes.join(', ')}</p>
                        )}
                        {result.shops.length === 0
                            ? <p className="mm-empty">Die Regeln verlangen hier keine Läden.</p>
                            : (
                                <table className="rq-table sr-table">
                                    <thead>
                                        <tr><th>Ladentyp</th><th>Name</th><th>Herkunft</th><th>Stellt ein</th></tr>
                                    </thead>
                                    <tbody>
                                        {result.shops.map((shop, index) => (
                                            // Index as key: planned shops have no id; the plan does not reorder
                                            <tr key={index}>
                                                <td>{shop.shopTypeName}</td>
                                                <td>
                                                    <div className="sr-name-cell">
                                                        <input type="text" value={names[index] ?? ''} aria-label={`Name ${shop.shopTypeName}`}
                                                            onChange={(event) => setNames((current) => current.map((entry, i) => (i === index ? event.target.value : entry)))}
                                                            onBlur={() => check(index)} />
                                                        {shop.source === 'GENERATED' && (
                                                            <button type="button" className="mm-icon-button" title="Anderen Namen würfeln" aria-label="Anderen Namen würfeln"
                                                                onClick={() => reroll(index)}><RefreshCw size={15} /></button>
                                                        )}
                                                    </div>
                                                    {hints[index] && <span className="sr-hint">{hints[index]}</span>}
                                                </td>
                                                <td>
                                                    <span className={`sr-source sr-source--${shop.source.toLowerCase()}`} title={shop.ruleNames.join(', ')}>
                                                        {SOURCE_LABEL[shop.source]}
                                                    </span>
                                                </td>
                                                <td className="mm-muted">{shop.positions.join(', ') || '–'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                    </>
                )}
            </section>
        </div>
    );
}
