import { useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import {
    addFeedback, addFeedbackComment, deleteFeedback, deleteFeedbackComment, getFeedback, setFeedbackSeen, setFeedbackVote,
} from '../framework/api/infoGateway.js';
import { DEFAULT_FEEDBACK_VIEW, FEEDBACK_KIND, NO_PAGE, canSendFeedback, feedbackView } from './feedbackRules.js';

const NO_ENTRIES = [];
const IDLE = { busy: false, error: null };
const EMPTY_DRAFT = { kind: FEEDBACK_KIND.SUGGESTION, page: NO_PAGE, text: '' };

/** Feedback of all users: list with filter and order, form, votes; for the moderator "seen" and comments. */
export function useFeedback() {
    const { data, loading, reload } = useResource(getFeedback, NO_ENTRIES);
    const [view, setView] = useState(DEFAULT_FEEDBACK_VIEW);
    const [draft, setDraft] = useState(EMPTY_DRAFT);
    const [status, setStatus] = useState(IDLE);
    const entries = useMemo(() => feedbackView(data ?? NO_ENTRIES, view), [data, view]);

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
        const sent = await run(() => addFeedback(draft.kind, draft.page || null, draft.text.trim()));
        if (sent) setDraft((current) => ({ ...current, text: '' }));
    };

    const remove = (entry) => {
        if (!window.confirm('Eintrag löschen?')) return;
        run(() => deleteFeedback(entry.id));
    };

    const removeComment = (comment) => {
        if (!window.confirm('Kommentar löschen?')) return;
        run(() => deleteFeedbackComment(comment.id));
    };

    return {
        entries,
        loading,
        view,
        changeView: (field, value) => setView((current) => ({ ...current, [field]: value })),
        draft,
        change: (field, value) => setDraft((current) => ({ ...current, [field]: value })),
        canSend: canSendFeedback(draft.text) && !status.busy,
        send,
        remove,
        toggleVote: (entry) => run(() => setFeedbackVote(entry.id, !entry.votedByMe)),
        toggleSeen: (entry) => run(() => setFeedbackSeen(entry.id, !entry.seen)),
        /** @returns {Promise<boolean>} true when the comment was saved */
        comment: (entry, text) => run(() => addFeedbackComment(entry.id, text.trim())),
        removeComment,
        status,
    };
}
