import { useEffect, useState } from 'react';
import { createGuidePage, deleteGuidePage, getGuidePage, updateGuidePage } from '../framework/api/guideGateway.js';

const FAILED_MESSAGE = 'Aktion fehlgeschlagen.';

/**
 * One page of the guide; ADMIN edits it. draft: { isNew, folderPath, title, content } or null (read view).
 * onTreeChanged(page): a page was saved or deleted (page null); the tree reloads and shows it.
 */
export function useGuidePage(pageId, onTreeChanged) {
    const [page, setPage] = useState(null);
    const [draft, setDraft] = useState(null);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (pageId == null) return undefined;
        let active = true;
        getGuidePage(pageId)
            .then((loaded) => { if (active) { setPage(loaded); setDraft(null); setMessage(null); } })
            .catch((err) => { if (active) setMessage(err?.message || FAILED_MESSAGE); });
        return () => { active = false; };
    }, [pageId]);

    const run = async (action) => {
        try {
            setMessage(null);
            await action();
        } catch (err) {
            setMessage(err?.message || FAILED_MESSAGE);
        }
    };

    const save = () => run(async () => {
        const body = { folderPath: draft.folderPath, title: draft.title, content: draft.content };
        const saved = draft.isNew ? await createGuidePage(body) : await updateGuidePage(page.id, body);
        setPage(saved);
        setDraft(null);
        onTreeChanged(saved);
    });

    const remove = () => {
        if (!page || !window.confirm(`Guide-Seite «${page.title}» für alle Benutzer löschen?`)) return;
        run(async () => {
            await deleteGuidePage(page.id);
            setPage(null);
            onTreeChanged(null);
        });
    };

    return {
        page,
        draft,
        message,
        startEdit: () => setDraft({ isNew: false, folderPath: page.folderPath, title: page.title, content: page.content }),
        startNew: () => setDraft({ isNew: true, folderPath: page?.folderPath ?? '', title: '', content: '' }),
        changeDraft: (fields) => setDraft((current) => ({ ...current, ...fields })),
        cancel: () => setDraft(null),
        save,
        remove,
    };
}
