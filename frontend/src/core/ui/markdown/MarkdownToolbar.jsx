import {
    Bold, Code, Heading1, Heading2, Heading3, Info, Italic, Link, Link2, List, ListChecks, ListOrdered, Minus, Quote,
    SquareCode, Strikethrough, Table, Underline,
} from 'lucide-react';
import { MARKDOWN_ACTIONS, shortcutLabel } from './markdownActions.js';

const ICON_SIZE = 16;

const ACTION_ICONS = {
    heading1: Heading1,
    heading2: Heading2,
    heading3: Heading3,
    bold: Bold,
    italic: Italic,
    underline: Underline,
    strikethrough: Strikethrough,
    code: Code,
    bulletList: List,
    numberedList: ListOrdered,
    checklist: ListChecks,
    quote: Quote,
    callout: Info,
    codeBlock: SquareCode,
    table: Table,
    horizontalRule: Minus,
    link: Link,
    wikiLink: Link2,
};

const tooltipOf = (action) => (action.shortcut ? `${action.label} (${shortcutLabel(action)})` : action.label);

/** Formatting buttons. mousedown is cancelled, so the text field keeps focus and selection. */
export default function MarkdownToolbar({ onAction }) {
    return (
        <div className="md-toolbar" role="toolbar" aria-label="Formatierung">
            {MARKDOWN_ACTIONS.map((action, index) => {
                const Icon = ACTION_ICONS[action.id];
                const newGroup = index > 0 && MARKDOWN_ACTIONS[index - 1].group !== action.group;
                return (
                    <span key={action.id} className="md-toolbar__slot">
                        {newGroup && <span className="md-toolbar__separator" aria-hidden="true" />}
                        <button
                            type="button"
                            className="md-toolbar__button"
                            title={tooltipOf(action)}
                            aria-label={action.label}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => onAction(action)}
                        >
                            <Icon size={ICON_SIZE} />
                        </button>
                    </span>
                );
            })}
        </div>
    );
}
