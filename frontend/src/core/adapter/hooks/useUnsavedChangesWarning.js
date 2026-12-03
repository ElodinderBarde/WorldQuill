import { useEffect, useId } from 'react';
import { unsavedChanges } from '@/core/usecase/unsaved/unsavedChanges.js';

/**
 * Reports unsaved changes of an editor without <form> (for example notes) to the register.
 * The UnsavedChangesGuard asks then before every page change, reload and closing of the tab.
 *
 * @param {boolean} isDirty
 */
export function useUnsavedChangesWarning(isDirty) {
    const source = useId();

    useEffect(() => {
        unsavedChanges.setSourceDirty(source, isDirty);
        return () => unsavedChanges.setSourceDirty(source, false);
    }, [source, isDirty]);
}
