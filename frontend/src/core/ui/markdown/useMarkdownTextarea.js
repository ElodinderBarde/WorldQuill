import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { actionForKey, indentAction } from './markdownActions.js';
import { completeWikiLink, continueList, openWikiLinkAt } from './markdownCommands.js';

const stateOf = (textarea) => ({ text: textarea.value, start: textarea.selectionStart, end: textarea.selectionEnd });

/** Smallest changed range between two texts, so that the browser undo (Ctrl+Z) keeps working. */
function changedRange(before, after) {
    let prefix = 0;
    while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix += 1;
    let suffix = 0;
    while (suffix < before.length - prefix && suffix < after.length - prefix
        && before[before.length - 1 - suffix] === after[after.length - 1 - suffix]) suffix += 1;
    return { from: prefix, to: before.length - suffix, insert: after.slice(prefix, after.length - suffix) };
}

/**
 * Writes the new text into the textarea through the browser edit command, which keeps the undo history.
 * execCommand is deprecated, but it is the only way to keep the undo history; without it, onChange is the fallback.
 */
function writeThroughBrowser(textarea, nextText) {
    const { from, to, insert } = changedRange(textarea.value, nextText);
    if (from === to && insert === '') return true;
    textarea.focus();
    textarea.setSelectionRange(from, to);
    const command = insert === '' ? 'delete' : 'insertText';
    try {
        return document.execCommand(command, false, insert) && textarea.value === nextText;
    } catch {
        return false;
    }
}

/**
 * Editing logic of the Markdown text field: formatting commands, keyboard shortcuts, list continuation
 * and the open wiki link before the cursor (for the title suggestions).
 */
export function useMarkdownTextarea({ onChange, onSave }) {
    const textareaRef = useRef(null);
    const pendingSelection = useRef(null);
    const [openWikiLink, setOpenWikiLink] = useState(null);

    // After a fallback onChange, React writes the value after the render; the selection is set afterwards.
    useLayoutEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea || !pendingSelection.current) return;
        const { start, end } = pendingSelection.current;
        pendingSelection.current = null;
        textarea.setSelectionRange(start, end);
    });

    const refreshWikiLink = useCallback(() => {
        const textarea = textareaRef.current;
        setOpenWikiLink(textarea ? openWikiLinkAt(stateOf(textarea)) : null);
    }, []);

    /** Runs a command (state -> state) on the textarea. */
    const apply = useCallback((command) => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        const next = command(stateOf(textarea));
        if (!next) return;
        if (!writeThroughBrowser(textarea, next.text)) onChange(next.text);
        pendingSelection.current = { start: next.start, end: next.end };
        textarea.setSelectionRange(next.start, next.end);
        refreshWikiLink();
    }, [onChange, refreshWikiLink]);

    const insertWikiTitle = useCallback((title) => apply((state) => completeWikiLink(state, title)), [apply]);

    const handleKeyDown = useCallback((event) => {
        if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 's') {
            event.preventDefault();
            onSave?.();
            return;
        }
        const action = actionForKey(event);
        if (action) {
            event.preventDefault();
            apply(action.run);
            return;
        }
        if (event.key === 'Tab' && !event.ctrlKey && !event.altKey) {
            event.preventDefault();
            apply(indentAction(event.shiftKey));
            return;
        }
        if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.isComposing) {
            const textarea = textareaRef.current;
            if (continueList(stateOf(textarea))) {
                event.preventDefault();
                apply(continueList);
            }
        }
    }, [apply, onSave]);

    const closeWikiLinkSuggestions = useCallback(() => setOpenWikiLink(null), []);

    return { textareaRef, apply, handleKeyDown, refreshWikiLink, openWikiLink, insertWikiTitle, closeWikiLinkSuggestions };
}
