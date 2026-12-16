// Text commands of the Markdown editor. Pure functions, no React and no DOM:
// each command gets the editor state { text, start, end } (start/end = selection) and returns the new state.

const LIST_INDENT = '    ';
const NUMBERED_ITEM = /^(\s*)(\d+)\.\s/;
// Order matters: a checklist item is also a bullet item.
const LIST_ITEM = /^(\s*)([-*+] \[[ xX]\] |[-*+] |\d+\. )/;
const HEADING = /^(#{1,6}) /;

export const TABLE_TEMPLATE = '| Spalte 1 | Spalte 2 |\n| --- | --- |\n| Wert | Wert |';
export const CODE_BLOCK_FENCE = '```';

const selectedText = ({ text, start, end }) => text.slice(start, end);

function replaceRange(state, from, to, insert, selectFrom, selectTo) {
    return {
        text: state.text.slice(0, from) + insert + state.text.slice(to),
        start: selectFrom,
        end: selectTo,
    };
}

/** Start of the line that contains the position. */
const lineStartOf = (text, position) => text.lastIndexOf('\n', position - 1) + 1;

function lineEndOf(text, position) {
    const end = text.indexOf('\n', position);
    return end === -1 ? text.length : end;
}

/** Range of the full lines that the selection touches. */
function selectedLines(state) {
    const from = lineStartOf(state.text, state.start);
    // A selection that ends at the start of a line does not include that line.
    const lastPosition = state.end > state.start && state.text[state.end - 1] === '\n' ? state.end - 1 : state.end;
    const to = lineEndOf(state.text, lastPosition);
    return { from, to, lines: state.text.slice(from, to).split('\n') };
}

function replaceLines(state, mapLines) {
    const { from, to, lines } = selectedLines(state);
    const replacement = mapLines(lines).join('\n');
    return replaceRange(state, from, to, replacement, from, from + replacement.length);
}

/**
 * Puts the marker before and after the selection, or removes it when the selection is already wrapped.
 * Without a selection, the placeholder is inserted and selected.
 */
export function toggleWrap(state, marker, placeholder = 'Text', closingMarker = marker) {
    const { text, start, end } = state;
    const outerStart = start - marker.length;
    const outerEnd = end + closingMarker.length;
    if (outerStart >= 0 && text.slice(outerStart, start) === marker && text.slice(end, outerEnd) === closingMarker) {
        return replaceRange(state, outerStart, outerEnd, selectedText(state), outerStart, end - marker.length);
    }
    const inner = start === end ? placeholder : selectedText(state);
    const innerStart = start + marker.length;
    return replaceRange(state, start, end, marker + inner + closingMarker, innerStart, innerStart + inner.length);
}

/** Sets the heading level of the selected lines; the same level again removes the heading. */
export function toggleHeading(state, level) {
    const prefix = `${'#'.repeat(level)} `;
    return replaceLines(state, (lines) => lines.map((line) => {
        const current = line.match(HEADING);
        const content = current ? line.slice(current[0].length) : line;
        return current?.[0] === prefix ? content : prefix + content;
    }));
}

/**
 * Puts the prefix before every selected line, or removes it when all lines have it already.
 * prefixOf(index) gives the prefix of the n-th line (numbered lists count up).
 */
function toggleLinePrefix(state, prefixOf, hasPrefix) {
    return replaceLines(state, (lines) => {
        const contentLines = lines.filter((line) => line.trim() !== '');
        const remove = contentLines.length > 0 && contentLines.every(hasPrefix);
        let number = 0;
        return lines.map((line) => {
            if (line.trim() === '') return line;
            if (remove) return line.replace(LIST_ITEM, '$1').replace(/^> ?/, '');
            const [, indent, rest] = line.match(/^(\s*)(.*)$/);
            const withoutList = rest.replace(LIST_ITEM, '');
            number += 1;
            return indent + prefixOf(number) + withoutList;
        });
    });
}

export const toggleBulletList = (state) =>
    toggleLinePrefix(state, () => '- ', (line) => /^\s*[-*+] (?!\[[ xX]\] )/.test(line));

export const toggleNumberedList = (state) =>
    toggleLinePrefix(state, (number) => `${number}. `, (line) => NUMBERED_ITEM.test(line));

export const toggleChecklist = (state) =>
    toggleLinePrefix(state, () => '- [ ] ', (line) => /^\s*[-*+] \[[ xX]\] /.test(line));

export const toggleQuote = (state) =>
    toggleLinePrefix(state, () => '> ', (line) => /^\s*>/.test(line));

/** Inserts a block on its own lines (with empty lines around it) and selects the given part of it. */
export function insertBlock(state, block, selectInBlock = null) {
    const { text, start, end } = state;
    const before = text.slice(0, start);
    const after = text.slice(end);
    const leading = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    const trailing = after.startsWith('\n') ? '' : '\n';
    const blockStart = start + leading.length;
    const [selectFrom, selectTo] = selectInBlock
        ? [blockStart + selectInBlock.from, blockStart + selectInBlock.to]
        : [blockStart + block.length, blockStart + block.length];
    return replaceRange(state, start, end, leading + block + trailing, selectFrom, selectTo);
}

/** Embeds uploaded images (one line each) at the cursor: ![[name]]. */
export const insertImageEmbeds = (state, names) => insertBlock(state, names.map((name) => `![[${name}]]`).join('\n'));

export function insertCodeBlock(state) {
    const content = state.start === state.end ? 'Code' : selectedText(state);
    const block = `${CODE_BLOCK_FENCE}\n${content}\n${CODE_BLOCK_FENCE}`;
    const contentStart = CODE_BLOCK_FENCE.length + 1;
    return insertBlock(state, block, { from: contentStart, to: contentStart + content.length });
}

export const insertTable = (state) => insertBlock(state, TABLE_TEMPLATE, { from: 2, to: 10 });

export const insertHorizontalRule = (state) => insertBlock(state, '---');

/** Obsidian callout: > [!note] Titel */
export function insertCallout(state, type = 'note') {
    const content = state.start === state.end ? 'Text' : selectedText(state);
    const head = `> [!${type}] Hinweis\n> `;
    return insertBlock(state, head + content.split('\n').join('\n> '), { from: head.length, to: head.length + content.length });
}

/** [Text](Adresse); the address is selected so that it can be typed at once. */
export function insertLink(state) {
    const label = state.start === state.end ? 'Text' : selectedText(state);
    const url = 'https://';
    const inserted = `[${label}](${url})`;
    const urlStart = state.start + label.length + 3;
    return replaceRange(state, state.start, state.end, inserted, urlStart, urlStart + url.length);
}

/** [[Titel]]; without a selection the cursor stands between the brackets (the title suggestions open). */
export function insertWikiLink(state) {
    const title = selectedText(state);
    const inserted = `[[${title}]]`;
    const titleStart = state.start + 2;
    return replaceRange(state, state.start, state.end, inserted, titleStart, titleStart + title.length);
}

/** Tab / Shift+Tab: indents or outdents the selected lines by one level. */
export function indentLines(state, outdent = false) {
    if (!outdent && state.start === state.end && !LIST_ITEM.test(currentLine(state))) {
        return replaceRange(state, state.start, state.end, LIST_INDENT, state.start + LIST_INDENT.length, state.start + LIST_INDENT.length);
    }
    const { from } = selectedLines(state);
    const result = replaceLines(state, (lines) => lines.map((line) => {
        if (!outdent) return LIST_INDENT + line;
        const removable = line.match(/^( {1,4}|\t)/);
        return removable ? line.slice(removable[0].length) : line;
    }));
    // A single cursor stays at its place in the text.
    if (state.start === state.end) {
        const shift = result.text.length - state.text.length;
        const position = Math.max(from, state.start + shift);
        return { ...result, start: position, end: position };
    }
    return result;
}

const currentLine = ({ text, start }) => text.slice(lineStartOf(text, start), lineEndOf(text, start));

/**
 * Enter inside a list item: the new line gets the same marker (numbers count up, checkboxes start empty).
 * Enter in an empty list item ends the list. Returns null when the line is not a list item.
 */
export function continueList(state) {
    if (state.start !== state.end) return null;
    const lineStart = lineStartOf(state.text, state.start);
    const line = currentLine(state);
    const match = line.match(LIST_ITEM);
    if (!match) return null;
    const [marker, indent, kind] = match;
    if (line.trim() === marker.trim()) {
        return replaceRange(state, lineStart, lineStart + line.length, '', lineStart, lineStart);
    }
    const number = kind.match(/^(\d+)\./);
    const nextKind = number ? `${Number(number[1]) + 1}. ` : kind.replace(/\[[xX]\]/, '[ ]');
    const inserted = `\n${indent}${nextKind}`;
    const cursor = state.start + inserted.length;
    return replaceRange(state, state.start, state.end, inserted, cursor, cursor);
}

/**
 * Open wiki link before the cursor: "[[Tex|" gives { query: 'Tex', from } (from = position after "[[").
 * Returns null when the cursor is not inside an unclosed [[ on the same line.
 */
export function openWikiLinkAt({ text, start, end }) {
    if (start !== end) return null;
    const lineBefore = text.slice(lineStartOf(text, start), start);
    const open = lineBefore.lastIndexOf('[[');
    if (open === -1) return null;
    const query = lineBefore.slice(open + 2);
    if (query.includes(']]') || query.includes('|')) return null;
    return { query, from: start - query.length };
}

/** Completes the open wiki link with the title and closes it (an existing "]]" behind the cursor is reused). */
export function completeWikiLink(state, title) {
    const open = openWikiLinkAt(state);
    if (!open) return state;
    const closing = state.text.startsWith(']]', state.end) ? 2 : 0;
    const inserted = `${title}]]`;
    const cursor = open.from + inserted.length;
    return replaceRange(state, open.from, state.end + closing, inserted, cursor, cursor);
}
