import { useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { addFeedback, deleteFeedback, getFeedback } from '../framework/api/infoGateway.js';
import { ALL_KINDS, FEEDBACK_KIND, canSendFeedback, filterFeedback } from './feedbackRules.js';

const NO_ENTRIES = [];
const IDLE = { busy: false, error: null };

/** Feedback of all users: list, filter by kind, form and delete. */
export function useFeedback() {
    const { data, loading, reload } = useResource(getFeedback, NO_ENTRIES);
    const [shownKind, setShownKind] = useState(ALL_KINDS);
    const [draft, setDraft] = useState({ kind: FEEDBACK_KIND.SUGGESTION, text: '' });
    const [status, setStatus] = useState(IDLE);
    const entries = useMemo(() => filterFeedback(data ?? NO_ENTRIES, shownKind), [data, shownKind]);

    const run = async (action) => {
        setStatus({ busy: true, error: null });
        try {
            await action();
            setStatus(IDLE);
            reload();
            return true;
        } catch (err) {
            setStatus({ busy: false, error: err.message });
            return false;
        }
    };

    const send = async () => {
        const sent = await run(() => addFeedback(draft.kind, draft.text.trim()));
        if (sent) setDraft((current) => ({ ...current, text: '' }));
    };

    const remove = (entry) => {
        if (!window.confirm('Eintrag löschen?')) return;
        run(() => deleteFeedback(entry.id));
    };

    return {
        entries,
        loading,
        shownKind,
        setShownKind,
        draft,
        change: (field, value) => setDraft((current) => ({ ...current, [field]: value })),
        canSend: canSendFeedback(draft.text) && !status.busy,
        send,
        remove,
        status,
    };
}
