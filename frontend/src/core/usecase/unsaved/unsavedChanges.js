/**
 * Register of unsaved changes of the whole app. Two kinds of sources:
 * - Forms: every <form> in the app counts as changed after an input event and as saved after its submit
 *   (all forms of the app save with submit). A form that is no longer in the page (closed dialog,
 *   other page) does not count: closing is the decision of the user.
 * - Named sources: editors without <form> (notes) report their state with setSourceDirty.
 * No React here: the router guard, the modal and the hooks read the same register.
 */
export const UNSAVED_CHANGES_QUESTION = 'Es gibt ungespeicherte Änderungen. Wirklich verlassen? Die Änderungen gehen verloren.';

// Fields inside this attribute (search fields, filters) never count as change.
export const IGNORE_ATTRIBUTE = 'data-unsaved-ignore';

export function createUnsavedChangesRegistry() {
    const dirtyForms = new Set();
    const dirtySources = new Set();

    const pruneRemovedForms = () => {
        for (const form of dirtyForms) {
            if (!form.isConnected) dirtyForms.delete(form);
        }
    };

    return {
        /** Input or change event of the document. */
        onInput(event) {
            const target = event.target;
            const form = target?.form ?? target?.closest?.('form');
            if (!form || target.closest?.(`[${IGNORE_ATTRIBUTE}]`)) return;
            dirtyForms.add(form);
        },
        /** Submit event (saved) or reset event (changes thrown away) of the document. */
        onSubmitOrReset(event) {
            dirtyForms.delete(event.target);
        },
        setSourceDirty(source, isDirty) {
            if (isDirty) dirtySources.add(source);
            else dirtySources.delete(source);
        },
        /** container: only changes inside this element (a dialog); without container: the whole app. */
        hasUnsavedChanges(container) {
            pruneRemovedForms();
            if (container) return [...dirtyForms].some((form) => container.contains(form));
            return dirtyForms.size > 0 || dirtySources.size > 0;
        },
        /** After "leave anyway": the forms of the old page do not count any more. */
        discardForms() {
            dirtyForms.clear();
        },
    };
}

/** The one register of the app. */
export const unsavedChanges = createUnsavedChangesRegistry();

/** True when there is nothing to lose or the user confirms to discard. */
export function confirmDiscard(container, confirm = window.confirm) {
    return !unsavedChanges.hasUnsavedChanges(container) || confirm(UNSAVED_CHANGES_QUESTION);
}
