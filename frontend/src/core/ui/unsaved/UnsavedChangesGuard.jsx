import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import { UNSAVED_CHANGES_QUESTION, unsavedChanges } from '@/core/usecase/unsaved/unsavedChanges.js';

const blockWhenUnsaved = ({ currentLocation, nextLocation }) =>
    currentLocation.pathname !== nextLocation.pathname && unsavedChanges.hasUnsavedChanges();

/**
 * Asks before the user leaves a page with unsaved changes: links, back button, navigate() (router blocker)
 * and reload or closing of the tab (beforeunload, the browser shows its own text).
 * Mounted once in the app layout; the forms report through the register.
 */
export default function UnsavedChangesGuard() {
    const blocker = useBlocker(blockWhenUnsaved);

    useEffect(() => {
        if (blocker.state !== 'blocked') return;
        if (window.confirm(UNSAVED_CHANGES_QUESTION)) {
            unsavedChanges.discardForms();
            blocker.proceed();
        } else {
            blocker.reset();
        }
    }, [blocker]);

    useEffect(() => {
        const onInput = (event) => unsavedChanges.onInput(event);
        const onSubmitOrReset = (event) => unsavedChanges.onSubmitOrReset(event);
        const onBeforeUnload = (event) => {
            if (!unsavedChanges.hasUnsavedChanges()) return;
            event.preventDefault();
            // Older browsers need returnValue to show the dialog.
            event.returnValue = UNSAVED_CHANGES_QUESTION;
        };
        document.addEventListener('input', onInput, true);
        document.addEventListener('change', onInput, true);
        document.addEventListener('submit', onSubmitOrReset, true);
        document.addEventListener('reset', onSubmitOrReset, true);
        window.addEventListener('beforeunload', onBeforeUnload);
        return () => {
            document.removeEventListener('input', onInput, true);
            document.removeEventListener('change', onInput, true);
            document.removeEventListener('submit', onSubmitOrReset, true);
            document.removeEventListener('reset', onSubmitOrReset, true);
            window.removeEventListener('beforeunload', onBeforeUnload);
        };
    }, []);

    return null;
}
