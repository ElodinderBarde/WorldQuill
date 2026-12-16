// TODO form (variant B): one line into the Markdown text "In Arbeit" under the heading of its kind. Pure functions.

import { pageLabel } from './feedbackRules.js';

export const TODO_KIND = { BUG: 'BUG', EXTENSION: 'EXTENSION', SYSTEM: 'SYSTEM' };

// The heading of a kind; an existing heading that starts with the same word also counts ("Bugs", "Erweiterungen").
export const TODO_KIND_HEADING = { [TODO_KIND.BUG]: 'Bug', [TODO_KIND.EXTENSION]: 'Erweiterung', [TODO_KIND.SYSTEM]: 'System' };

const NEW_HEADING_LEVEL = '##';
const HEADING = /^(#{1,6})\s+(.*)$/;

export function canAddTodo(text) {
    return text.trim().length > 0;
}

/** The task line: "- [ ] **Seite**: Text" (without page: "- [ ] Text"). Line breaks of the text become spaces. */
export function todoLine({ page, text }) {
    const oneLine = text.trim().replace(/\s*\n\s*/g, ' ');
    const label = pageLabel(page);
    return label ? `- [ ] **${label}**: ${oneLine}` : `- [ ] ${oneLine}`;
}

function headingIndex(lines, kind) {
    const word = TODO_KIND_HEADING[kind].toLowerCase();
    return lines.findIndex((line) => {
        const match = HEADING.exec(line);
        return match !== null && match[2].trim().toLowerCase().startsWith(word);
    });
}

/** End of the section of the heading at start: the next heading of the same or a higher level, or the end. */
function sectionEnd(lines, start) {
    const level = HEADING.exec(lines[start])[1].length;
    const next = lines.findIndex((line, index) => {
        const match = index > start ? HEADING.exec(line) : null;
        return match !== null && match[1].length <= level;
    });
    return next < 0 ? lines.length : next;
}

/**
 * The content with the new task line at the end of the section of its kind. Without such a heading the text gets a new
 * heading at its end.
 */
export function withTodoLine(content, entry) {
    const line = todoLine(entry);
    const lines = (content ?? '').replace(/\r\n/g, '\n').split('\n');
    const start = headingIndex(lines, entry.kind);
    if (start < 0) {
        const body = lines.join('\n').trimEnd();
        const heading = `${NEW_HEADING_LEVEL} ${TODO_KIND_HEADING[entry.kind]}`;
        return `${body ? `${body}\n\n` : ''}${heading}\n\n${line}\n`;
    }
    let end = sectionEnd(lines, start);
    while (end > start + 1 && lines[end - 1].trim() === '') --end;
    const blankAfterHeading = end === start + 1 ? [''] : [];
    const rest = lines.slice(end);
    const separator = rest.length > 0 && rest[0].trim() !== '' ? [''] : [];
    return [...lines.slice(0, end), ...blankAfterHeading, line, ...separator, ...rest].join('\n');
}
