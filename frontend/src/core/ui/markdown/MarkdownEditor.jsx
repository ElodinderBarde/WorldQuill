import { useCallback, useState } from 'react';
import { PanelTopClose, PanelTopOpen } from 'lucide-react';
import ContextMenu from '@/core/ui/menu/ContextMenu.jsx';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { MARKDOWN_ACTIONS, shortcutLabel } from './markdownActions.js';
import { useMarkdownTextarea } from './useMarkdownTextarea.js';
import { useWikiTitleSuggestions } from './useWikiTitleSuggestions.js';
import MarkdownToolbar from './MarkdownToolbar.jsx';
import MarkdownView from './MarkdownView.jsx';
import Parchment from './Parchment.jsx';
import { APPEARANCE } from './markdownAppearance.js';
import './Markdown.css';

const TOOLBAR_STORAGE_KEY = 'markdown.toolbarHidden';

/** Entries of the context menu in the text field: clipboard, then the formatting groups. */
function contextMenuItems(textarea, apply) {
    const selected = textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);
    const clipboard = [
        {
            id: 'cut', label: 'Ausschneiden', shortcut: 'Strg+X', disabled: !selected,
            onSelect: () => navigator.clipboard.writeText(selected).then(() => apply((state) => ({
                text: state.text.slice(0, state.start) + state.text.slice(state.end), start: state.start, end: state.start,
            }))),
        },
        { id: 'copy', label: 'Kopieren', shortcut: 'Strg+C', disabled: !selected, onSelect: () => navigator.clipboard.writeText(selected) },
        {
            id: 'paste', label: 'Einfügen', shortcut: 'Strg+V',
            // The browser asks once for permission to read the clipboard.
            onSelect: () => navigator.clipboard.readText().then((text) => apply((state) => ({
                text: state.text.slice(0, state.start) + text + state.text.slice(state.end),
                start: state.start + text.length,
                end: state.start + text.length,
            }))).catch(() => textarea.focus()),
        },
    ];
    const formatting = MARKDOWN_ACTIONS.flatMap((action, index) => {
        const item = { id: action.id, label: action.label, shortcut: shortcutLabel(action), onSelect: () => apply(action.run) };
        const newGroup = index === 0 || MARKDOWN_ACTIONS[index - 1].group !== action.group;
        return newGroup ? [{ separator: true }, item] : [item];
    });
    return [...clipboard, ...formatting];
}

function WikiLinkSuggestions({ suggestions, onPick }) {
    return (
        <ul className="md-suggestions" role="listbox" aria-label="Notizen verknüpfen">
            {suggestions.titles.map((title, index) => (
                <li key={title} role="option" aria-selected={index === suggestions.activeIndex}>
                    <button
                        type="button"
                        className={index === suggestions.activeIndex ? 'is-active' : ''}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => suggestions.setActiveIndex(index)}
                        onClick={() => onPick(title)}
                    >
                        {title}
                    </button>
                </li>
            ))}
        </ul>
    );
}

/**
 * Markdown editor: text field with toolbar, shortcuts, context menu and [[ title suggestions, preview beside it.
 * In read mode only the rendered text is shown (appearance "parchment": as parchment scroll).
 *
 * searchWikiTitles(query) => Promise<string[]>: optional, gives the title suggestions after "[[".
 * onSave: optional, Ctrl+S calls it.
 * rollKey: changes when another note is shown (the parchment unrolls again). parchmentGrain: grain of the parchment.
 */
export default function MarkdownEditor({
    value, onChange, onWikiLink, readOnly, onSave, searchWikiTitles, appearance = APPEARANCE.PLAIN, rollKey,
    parchmentGrain,
}) {
    const [toolbarHidden, setToolbarHidden] = usePersistedState(TOOLBAR_STORAGE_KEY);
    const [menuPosition, setMenuPosition] = useState(null);
    const editor = useMarkdownTextarea({ onChange, onSave });
    const suggestions = useWikiTitleSuggestions(editor.openWikiLink, searchWikiTitles);
    const { textareaRef } = editor;
    // After the menu the text field gets the focus back (shortcuts like Ctrl+S work at once).
    const closeMenu = useCallback(() => {
        setMenuPosition(null);
        textareaRef.current?.focus({ preventScroll: true });
    }, [textareaRef]);

    const handleKeyDown = (event) => {
        if (suggestions.visible) {
            const keyActions = {
                ArrowDown: () => suggestions.move(1),
                ArrowUp: () => suggestions.move(-1),
                Enter: () => editor.insertWikiTitle(suggestions.titles[suggestions.activeIndex]),
                Tab: () => editor.insertWikiTitle(suggestions.titles[suggestions.activeIndex]),
                Escape: editor.closeWikiLinkSuggestions,
            };
            const keyAction = keyActions[event.key];
            if (keyAction) {
                event.preventDefault();
                keyAction();
                return;
            }
        }
        editor.handleKeyDown(event);
    };

    const openMenu = (event) => {
        // Shift + right click keeps the menu of the browser (spell check, ...).
        if (event.shiftKey) return;
        event.preventDefault();
        setMenuPosition({ x: event.clientX, y: event.clientY });
    };

    const preview = <MarkdownView value={value} onWikiLink={onWikiLink} />;
    const isEmpty = !value?.trim();

    if (readOnly) {
        return (
            <div className="markdown-editor markdown-editor--read">
                {isEmpty && <p className="md-empty">Die Notiz ist leer.</p>}
                {!isEmpty && (appearance === APPEARANCE.PARCHMENT ? <Parchment rollKey={rollKey} grain={parchmentGrain}>{preview}</Parchment> : preview)}
            </div>
        );
    }

    return (
        <div className="markdown-editor">
            <div className="md-toolbar-row">
                {!toolbarHidden && <MarkdownToolbar onAction={(action) => editor.apply(action.run)} />}
                <button
                    type="button"
                    className="md-toolbar__button md-toolbar__toggle"
                    title={toolbarHidden ? 'Formatierungsleiste zeigen' : 'Formatierungsleiste ausblenden'}
                    onClick={() => setToolbarHidden(!toolbarHidden)}
                >
                    {toolbarHidden ? <PanelTopOpen size={16} /> : <PanelTopClose size={16} />}
                </button>
            </div>
            <div className="markdown-editor__panes">
                <div className="markdown-editor__input">
                    <textarea
                        ref={editor.textareaRef}
                        value={value}
                        onChange={(event) => { onChange(event.target.value); editor.refreshWikiLink(); }}
                        onKeyDown={handleKeyDown}
                        onKeyUp={(event) => { if (event.key.startsWith('Arrow') && !suggestions.visible) editor.refreshWikiLink(); }}
                        onClick={editor.refreshWikiLink}
                        onBlur={editor.closeWikiLinkSuggestions}
                        onContextMenu={openMenu}
                        placeholder="Schreibe Markdown… [[ verknüpft eine Notiz, Rechtsklick zeigt die Formatierungen."
                        spellCheck
                    />
                    {suggestions.visible && <WikiLinkSuggestions suggestions={suggestions} onPick={editor.insertWikiTitle} />}
                </div>
                {preview}
            </div>
            {menuPosition && (
                <ContextMenu
                    position={menuPosition}
                    title="Shift+Rechtsklick: Menü des Browsers"
                    items={contextMenuItems(editor.textareaRef.current, editor.apply)}
                    onClose={closeMenu}
                />
            )}
        </div>
    );
}
