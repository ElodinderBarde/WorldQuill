import { useState } from 'react';
import { createMonster } from '../framework/api/monsterGateway.js';
import { EMPTY_MONSTER_FORM, toCreateMonsterRequest } from '../adapter/monsterConverter.js';

const FEEDBACK_TYPE = { SUCCESS: 'success', ERROR: 'error' };

export function useMonsterForm(onCreated) {
    const [form, setForm] = useState(EMPTY_MONSTER_FORM);
    const [feedback, setFeedback] = useState(null);
    const [saving, setSaving] = useState(false);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        const checkboxValue = checked ? 1 : 0;
        setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checkboxValue : value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setFeedback(null);

        try {
            await createMonster(toCreateMonsterRequest(form));
            setForm(EMPTY_MONSTER_FORM);
            setFeedback({ type: FEEDBACK_TYPE.SUCCESS, text: 'Monster erfolgreich erstellt.' });
            onCreated?.();
        } catch (err) {
            console.error(err);
            setFeedback({ type: FEEDBACK_TYPE.ERROR, text: 'Fehler beim Erstellen.' });
        } finally {
            setSaving(false);
        }
    };

    return {
        form,
        feedback,
        isSuccess: feedback?.type === FEEDBACK_TYPE.SUCCESS,
        saving,
        handleChange,
        handleSubmit,
    };
}
