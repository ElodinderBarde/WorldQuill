import { useEffect } from 'react';

const UNSAVED_CHANGES_MESSAGE = 'Vergiss nicht, deine Änderungen zu speichern!';

/**
 * Asks the browser to confirm leaving the page while there are unsaved changes.
 *
 * @param {boolean} isDirty
 */
export function useUnsavedChangesWarning(isDirty) {
    useEffect(() => {
        if (!isDirty) return undefined;

        const handleBeforeUnload = (event) => {
            event.preventDefault();
            // Older browsers need returnValue to show the dialog.
            event.returnValue = UNSAVED_CHANGES_MESSAGE;
            return UNSAVED_CHANGES_MESSAGE;
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);
}
