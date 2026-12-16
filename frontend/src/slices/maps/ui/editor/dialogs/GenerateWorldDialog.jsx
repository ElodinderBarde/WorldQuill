import { useState } from 'react';

import { newId } from '../../../framework/newId.js';
import { createRandom, randomSeed } from '../../../usecase/generation/random.js';
import {
    CLIMATES, LAND_SHARES, MAX_CONTINENTS, MIN_CONTINENTS, RIVER_AMOUNTS, generateWorld,
} from '../../../usecase/generation/worldGenerator.js';
import { worldCommand } from '../../../usecase/generation/worldCommand.js';
import { elementCount } from '../../../usecase/mapDocument.js';
import { formatMeters } from '../../../usecase/mapLabels.js';
import { Dialog, Field, Message } from '../../common/Controls.jsx';

const INITIAL = { landShare: 'MID', climate: 'TEMPERATE', continents: 2, rivers: 'FEW' };
const CONTINENT_COUNTS = Array.from({ length: MAX_CONTINENTS - MIN_CONTINENTS + 1 }, (_, index) => MIN_CONTINENTS + index);

/**
 * Decision window of the world generation: land share, climate, continents, rivers. The result goes into the map once
 * (Ctrl+Z removes it); afterwards the user changes the areas and rivers with the normal tools.
 */
export default function GenerateWorldDialog({ editor, onClose, onGenerated }) {
    const { document } = editor;
    const [choices, setChoices] = useState(INITIAL);
    const [seed, setSeed] = useState('');
    const [error, setError] = useState(null);
    const existing = elementCount(document);
    const set = (key, value) => setChoices((current) => ({ ...current, [key]: value }));

    const generate = () => {
        setError(null);
        try {
            const usedSeed = seed === '' ? randomSeed() : Number(seed);
            const result = generateWorld({
                widthM: document.size.widthM, heightM: document.size.heightM, choices, random: createRandom(usedSeed), newId,
            });
            editor.run(worldCommand(document, result, newId));
            onGenerated({ ...result.report, seed: usedSeed });
            onClose();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <Dialog
            title="Weltkarte generieren"
            onClose={onClose}
            footer={(
                <>
                    <button type="button" className="mm-button" onClick={onClose}>Abbrechen</button>
                    <button type="button" className="mm-button mm-button--primary" onClick={generate}>Generieren</button>
                </>
            )}
        >
            <p className="mm-hint">
                Der Generator füllt die Karte ({formatMeters(document.size.widthM)} × {formatMeters(document.size.heightM)}) mit Meer,
                Kontinenten, Gebirgen und Klimazonen als Gebiete mit weichem Rand, dazu Flüsse. Oben und unten ist es kalt, in der Mitte warm.
                Danach änderst du alles mit den normalen Werkzeugen. Ctrl+Z entfernt die ganze Generierung.
            </p>
            {existing > 0 && <Message kind="warning">Die Karte hat schon {existing} Elemente. Die generierten Elemente kommen dazu.</Message>}
            {error && <Message>{error}</Message>}
            <div className="mm-form-grid mm-form-grid--two">
                <Field label="Land">
                    <select value={choices.landShare} onChange={(event) => set('landShare', event.target.value)}>
                        {LAND_SHARES.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                    </select>
                </Field>
                <Field label="Kontinente" hint="Kerne der Landmassen; nahe Kerne wachsen zusammen.">
                    <select value={choices.continents} onChange={(event) => set('continents', Number(event.target.value))}>
                        {CONTINENT_COUNTS.map((count) => <option key={count} value={count}>{count}</option>)}
                    </select>
                </Field>
                <Field label="Klima">
                    <select value={choices.climate} onChange={(event) => set('climate', event.target.value)}>
                        {CLIMATES.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                    </select>
                </Field>
                <Field label="Flüsse">
                    <select value={choices.rivers} onChange={(event) => set('rivers', event.target.value)}>
                        {RIVER_AMOUNTS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                    </select>
                </Field>
                <Field label="Startwert" hint="Gleicher Startwert und gleiche Angaben geben dieselbe Welt.">
                    <input type="number" min={0} step={1} placeholder="zufällig" value={seed}
                           onChange={(event) => setSeed(event.target.value)} onKeyDown={(event) => event.stopPropagation()} />
                </Field>
            </div>
        </Dialog>
    );
}
