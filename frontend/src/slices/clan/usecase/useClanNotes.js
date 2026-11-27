import { useCallback } from 'react';
import { useNotesDraft } from '@/core/adapter/hooks/useNotesDraft.js';
import { getClanNotes, saveClanNotes } from '../framework/api/clanGateway.js';

/** Clan notes in the notes modal; the text is loaded again when the modal opens. */
export function useClanNotes(clan, onSaved) {
    const clanId = clan?.id;
    const initialText = clan?.clanNotes || '';

    const load = useCallback(() => (clanId ? getClanNotes(clanId) : initialText), [clanId, initialText]);
    const save = useCallback((text) => saveClanNotes(clanId, text).then(() => text), [clanId]);
    const draft = useNotesDraft(load, save);

    const saveAndRefresh = useCallback(async () => {
        if (!clanId) {
            console.error('Clan hat keine gültige ID');
            return;
        }
        if (await draft.save()) await onSaved(clanId);
    }, [clanId, draft, onSaved]);

    return { ...draft, save: saveAndRefresh };
}
