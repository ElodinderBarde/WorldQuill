import { useCallback, useEffect, useMemo, useState } from 'react';

import { createMap, getMapPlaces, getMapWorlds } from '../framework/api/mapGateway.js';
import { newId } from '../framework/newId.js';
import {
    applyTypeDefaults, createMapRequest, initialChoices, isComplete, stepErrors, stepWarnings, WIZARD_STEPS,
} from './mapWizard.js';

/** State of the wizard "Neue Karte": choices, current step, places and worlds, creating the draft. */
export function useMapWizard() {
    const [choices, setChoices] = useState(() => initialChoices());
    const [stepIndex, setStepIndex] = useState(0);
    const [visited, setVisited] = useState(() => new Set([0]));
    const [worlds, setWorlds] = useState([]);
    const [places, setPlaces] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        Promise.all([getMapWorlds(), getMapPlaces(null)])
            .then(([worldList, placeList]) => {
                setWorlds(worldList);
                setPlaces(placeList);
            })
            .catch((err) => setError(`Orte nicht geladen: ${err.message}`));
    }, []);

    const step = WIZARD_STEPS[stepIndex];
    const errors = useMemo(() => stepErrors(step.id, choices), [step, choices]);
    const warnings = useMemo(() => stepWarnings(step.id, choices), [step, choices]);

    const update = useCallback((fields) => setChoices((current) => ({ ...current, ...fields })), []);
    const chooseType = useCallback((typeId) => setChoices((current) => applyTypeDefaults(current, typeId)), []);

    /** A place belongs to one world: choosing it also sets the world. */
    const choosePlace = useCallback((placeId) => {
        const place = places.find((entry) => entry.id === placeId);
        setChoices((current) => ({ ...current, placeId, worldId: place ? place.worldId : current.worldId }));
    }, [places]);

    const chooseWorld = useCallback((worldId) => setChoices((current) => {
        const place = places.find((entry) => entry.id === current.placeId);
        return { ...current, worldId, placeId: place && place.worldId === worldId ? current.placeId : null };
    }), [places]);

    const goTo = useCallback((index) => {
        setStepIndex(index);
        setVisited((current) => new Set([...current, index]));
    }, []);

    const next = useCallback(() => {
        if (errors.length === 0 && stepIndex < WIZARD_STEPS.length - 1) goTo(stepIndex + 1);
    }, [errors, stepIndex, goTo]);

    const back = useCallback(() => stepIndex > 0 && goTo(stepIndex - 1), [stepIndex, goTo]);

    /** Steps can be opened directly once visited, or when all steps before are complete. */
    const canOpen = useCallback((index) => visited.has(index)
        || WIZARD_STEPS.slice(0, index).every((entry) => stepErrors(entry.id, choices).length === 0), [visited, choices]);

    /** Creates the draft; returns its id. */
    const create = useCallback(async () => {
        if (!isComplete(choices)) return null;
        setSaving(true);
        setError(null);
        try {
            return (await createMap(createMapRequest(choices, newId))).summary.id;
        } catch (err) {
            setError(err.message);
            return null;
        } finally {
            setSaving(false);
        }
    }, [choices]);

    const placesOfWorld = useMemo(
        () => (choices.worldId == null ? places : places.filter((place) => place.worldId === choices.worldId)),
        [places, choices.worldId],
    );

    return {
        choices, update, chooseType, choosePlace, chooseWorld,
        step, stepIndex, errors, warnings, next, back, goTo, canOpen,
        worlds, places: placesOfWorld, saving, error, create, complete: isComplete(choices),
    };
}
