import { useCallback, useState } from 'react';
import { createWorld } from '../framework/api/worldGateway.js';
import { useWorlds } from './worldsContext.js';
import {
    EMPTY_SETUP_FORM, LAST_DATA_STEP, SETUP_STEPS, canLeaveStep, toSetupRequest, withoutSkippedSteps,
} from './worldSetup.js';

const FIRST_STEP_INDEX = 0;

/**
 * State of the intro: current step, form, skipped steps. "Weiter" on the last data step creates the world
 * in one request and makes it the active world; the tour follows.
 */
export function useWorldSetup() {
    const { selectWorld, reloadWorlds } = useWorlds();
    const [stepIndex, setStepIndex] = useState(FIRST_STEP_INDEX);
    const [form, setForm] = useState(EMPTY_SETUP_FORM);
    const [skippedSteps, setSkippedSteps] = useState(() => new Set());
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [createdWorld, setCreatedWorld] = useState(null);

    const step = SETUP_STEPS[stepIndex];
    const isLastStep = stepIndex === SETUP_STEPS.length - 1;
    // After the world exists, the data steps are closed: going back would suggest that changes are saved.
    const canGoBack = stepIndex > FIRST_STEP_INDEX && !createdWorld;

    const changeField = useCallback((field, value) => {
        setForm((current) => ({ ...current, [field]: value }));
    }, []);

    const create = async (skipped) => {
        setSaving(true);
        setError(null);
        try {
            const world = await createWorld(toSetupRequest(withoutSkippedSteps(form, skipped)));
            setCreatedWorld(world);
            selectWorld(world.id);
            reloadWorlds();
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setSaving(false);
        }
    };

    const leave = async (skipped) => {
        if (step.id === LAST_DATA_STEP && !createdWorld && !(await create(skipped))) return;
        if (!isLastStep) setStepIndex((current) => current + 1);
    };

    const next = () => {
        if (!canLeaveStep(step.id, form)) return;
        const skipped = new Set(skippedSteps);
        skipped.delete(step.id);
        setSkippedSteps(skipped);
        leave(skipped);
    };

    const skip = () => {
        if (!step.skippable) return;
        const skipped = new Set(skippedSteps).add(step.id);
        setSkippedSteps(skipped);
        leave(skipped);
    };

    const back = () => {
        if (canGoBack) setStepIndex((current) => current - 1);
    };

    return {
        step,
        stepNumber: stepIndex + 1,
        stepCount: SETUP_STEPS.length,
        form,
        changeField,
        canContinue: canLeaveStep(step.id, form) && !saving,
        canGoBack,
        isLastStep,
        saving,
        error,
        createdWorld,
        next,
        skip,
        back,
    };
}
