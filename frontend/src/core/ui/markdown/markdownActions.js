// Formatting actions of the Markdown editor. Toolbar, context menu and keyboard shortcuts use this one list.
import {
    indentLines, insertCallout, insertCodeBlock, insertHorizontalRule, insertLink, insertTable, insertWikiLink,
    toggleBulletList, toggleChecklist, toggleHeading, toggleNumberedList, toggleQuote, toggleWrap,
} from './markdownCommands.js';

/** group: actions of one group stand together; a separator stands between the groups. */
export const MARKDOWN_ACTIONS = [
    { id: 'heading1', group: 'heading', label: 'Überschrift 1', run: (state) => toggleHeading(state, 1) },
    { id: 'heading2', group: 'heading', label: 'Überschrift 2', run: (state) => toggleHeading(state, 2) },
    { id: 'heading3', group: 'heading', label: 'Überschrift 3', run: (state) => toggleHeading(state, 3) },
    { id: 'bold', group: 'inline', label: 'Fett', shortcut: { key: 'b' }, run: (state) => toggleWrap(state, '**') },
    { id: 'italic', group: 'inline', label: 'Kursiv', shortcut: { key: 'i' }, run: (state) => toggleWrap(state, '*') },
    { id: 'underline', group: 'inline', label: 'Unterstrichen', shortcut: { key: 'u' }, run: (state) => toggleWrap(state, '++') },
    { id: 'strikethrough', group: 'inline', label: 'Durchgestrichen', shortcut: { key: 'x', shift: true }, run: (state) => toggleWrap(state, '~~') },
    { id: 'code', group: 'inline', label: 'Code im Text', shortcut: { key: 'e' }, run: (state) => toggleWrap(state, '`', 'Code') },
    { id: 'bulletList', group: 'list', label: 'Aufzählung', shortcut: { key: '8', shift: true }, run: toggleBulletList },
    { id: 'numberedList', group: 'list', label: 'Nummerierte Liste', shortcut: { key: '7', shift: true }, run: toggleNumberedList },
    { id: 'checklist', group: 'list', label: 'Checkliste', shortcut: { key: '9', shift: true }, run: toggleChecklist },
    { id: 'quote', group: 'block', label: 'Zitat', run: toggleQuote },
    { id: 'callout', group: 'block', label: 'Hinweisbox', run: insertCallout },
    { id: 'codeBlock', group: 'block', label: 'Codeblock', run: insertCodeBlock },
    { id: 'table', group: 'block', label: 'Tabelle', run: insertTable },
    { id: 'horizontalRule', group: 'block', label: 'Trennlinie', run: insertHorizontalRule },
    { id: 'link', group: 'link', label: 'Link', shortcut: { key: 'k' }, run: insertLink },
    { id: 'wikiLink', group: 'link', label: 'Wiki-Link [[ ]]', shortcut: { key: 'k', shift: true }, run: insertWikiLink },
];

const ACTIONS_BY_ID = Object.fromEntries(MARKDOWN_ACTIONS.map((action) => [action.id, action]));

export const markdownAction = (id) => ACTIONS_BY_ID[id];

const isCommandKey = (event) => event.ctrlKey || event.metaKey;

/** Key code of the digit keys, because Shift+7 gives "/" (Swiss layout) or "&" (US layout) as key. */
function keyOf(event) {
    const digit = event.code?.match(/^Digit(\d)$/);
    return digit ? digit[1] : event.key?.toLowerCase();
}

/** Action for a key event (Ctrl or Cmd plus key), or undefined. */
export function actionForKey(event) {
    if (!isCommandKey(event) || event.altKey) return undefined;
    const key = keyOf(event);
    return MARKDOWN_ACTIONS.find(({ shortcut }) =>
        shortcut && shortcut.key === key && Boolean(shortcut.shift) === event.shiftKey);
}

/** Shortcut text for tooltips and the context menu, e.g. "Strg+Shift+K". */
export function shortcutLabel(action) {
    if (!action.shortcut) return '';
    return ['Strg', action.shortcut.shift && 'Shift', action.shortcut.key.toUpperCase()].filter(Boolean).join('+');
}

/** Tab and Shift+Tab indent the selected lines. */
export const indentAction = (outdent) => (state) => indentLines(state, outdent);
