// TODO text "In Arbeit": "## High/Mid/Low Priority", below each a "### <Seite>" with its task lines. Pure functions.
// The form puts one task under its priority and page; "Einsortieren" moves the loose tasks of older sections
// ("## Bug", "## Erweiterung", "## System") into that structure.

import { pageLabel } from './feedbackRules.js';

export const TODO_PRIORITY = Object.freeze({ HIGH: 'HIGH', MID: 'MID', LOW: 'LOW' });
export const TODO_PRIORITY_HEADING = Object.freeze({
    [TODO_PRIORITY.HIGH]: 'High Priority', [TODO_PRIORITY.MID]: 'Mid Priority', [TODO_PRIORITY.LOW]: 'Low Priority',
});
const PRIORITY_ORDER = [TODO_PRIORITY.HIGH, TODO_PRIORITY.MID, TODO_PRIORITY.LOW];

/** Page heading of tasks without page (as in the text written by hand). */
export const GENERAL_PAGE_HEADING = 'Übergreifend';

// Older sections of the form (by kind) and the priority their tasks get.
const LOOSE_SECTIONS = [
    { word: 'bug', priority: TODO_PRIORITY.HIGH },
    { word: 'erweiterung', priority: TODO_PRIORITY.MID },
    { word: 'system', priority: TODO_PRIORITY.MID },
];

const PRIORITY_LEVEL = 2;
const PAGE_LEVEL = 3;
const HEADING = /^(#{1,6})\s+(.*)$/;
const RULE = /^\s*(-{3,}|\*{3,})\s*$/;
const TASK = /^(>?)(\s*)[-*+]\s+\[([ xX])\]\s+(.*)$/;
const PAGE_PREFIX = /^\*\*(.+?)\*\*:\s*/;

const toLines = (content) => (content ?? '').replace(/\r\n/g, '\n').split('\n');
const headingOf = (line) => {
    const match = HEADING.exec(line);
    return match ? { level: match[1].length, text: match[2].trim() } : null;
};
const sameText = (left, right) => left.localeCompare(right, 'de', { sensitivity: 'base' }) === 0;
const isBlankOrRule = (line) => line.trim() === '' || RULE.test(line);
// Indent without the quote mark: ">  - Unterpunkt" has the indent 2.
const indentOf = (line) => line.replace(/^>/, '').match(/^\s*/)[0].length;
const firstWord = (priority) => TODO_PRIORITY_HEADING[priority].split(' ')[0].toLowerCase();

export function canAddTodo(text) {
    return text.trim().length > 0;
}

/** Heading of the page of the form: its label, "Übergreifend" without page. */
export const pageHeadingOf = (page) => pageLabel(page) || GENERAL_PAGE_HEADING;

/** End of the section of the heading at start: the next heading of the same or a higher level, or the end. */
function sectionEnd(lines, start, level) {
    const next = lines.findIndex((line, index) => index > start && (headingOf(line)?.level ?? Infinity) <= level);
    return next < 0 ? lines.length : next;
}

/** Index after the last line of the section that is no blank line and no rule (there a new line goes). */
function contentEnd(lines, start, end) {
    let last = end;
    while (last > start + 1 && isBlankOrRule(lines[last - 1])) --last;
    return last;
}

const priorityIndex = (lines, priority) => lines.findIndex((line) => {
    const heading = headingOf(line);
    return heading?.level === PRIORITY_LEVEL && heading.text.toLowerCase().startsWith(firstWord(priority));
});

/** Index of the priority heading; a missing one goes after the previous priority, else before the next one. */
function ensurePriority(lines, priority) {
    const found = priorityIndex(lines, priority);
    if (found >= 0) return found;
    const position = PRIORITY_ORDER.indexOf(priority);
    const existing = PRIORITY_ORDER.map((other) => ({ other, index: priorityIndex(lines, other) }))
        .filter((entry) => entry.index >= 0);
    const before = existing.filter((entry) => PRIORITY_ORDER.indexOf(entry.other) < position);
    const after = existing.filter((entry) => PRIORITY_ORDER.indexOf(entry.other) > position);
    let at = lines.length;
    if (before.length > 0) at = sectionEnd(lines, before.at(-1).index, PRIORITY_LEVEL);
    else if (after.length > 0) at = after[0].index;
    lines.splice(at, 0, '', `## ${TODO_PRIORITY_HEADING[priority]}`, '');
    return at + 1;
}

/** Index of the page heading inside the priority section; a missing one goes to the end of the section. */
function ensurePage(lines, priorityAt, page) {
    const end = sectionEnd(lines, priorityAt, PRIORITY_LEVEL);
    for (let index = priorityAt + 1; index < end; ++index) {
        const heading = headingOf(lines[index]);
        if (heading?.level === PAGE_LEVEL && sameText(heading.text, page)) return index;
    }
    const at = contentEnd(lines, priorityAt, end);
    lines.splice(at, 0, '', `### ${page}`, '');
    return at + 1;
}

/**
 * Puts the task block (first line "- [ ] ...", then its sub-points) at the end of its page under its priority.
 * Blank lines are added freely; joined() keeps one of several.
 */
function insertTask(lines, priority, page, block) {
    const pageAt = ensurePage(lines, ensurePriority(lines, priority), page);
    const at = contentEnd(lines, pageAt, sectionEnd(lines, pageAt, PAGE_LEVEL));
    // Directly below the heading a blank line; below another task none, so that the list stays one list.
    const lead = at === pageAt + 1 ? [''] : [];
    lines.splice(at, 0, ...lead, ...block, '');
}

/** Lines as text: at most one blank line in a row, none at the start or the end; a final line break if asked. */
function joined(lines, finalLineBreak) {
    const kept = lines.filter((line, index) => line.trim() !== '' || (index > 0 && lines[index - 1].trim() !== ''));
    while (kept.length > 0 && kept[0].trim() === '') kept.shift();
    while (kept.length > 0 && kept.at(-1).trim() === '') kept.pop();
    return kept.join('\n') + (finalLineBreak ? '\n' : '');
}

const endsWithLineBreak = (content) => (content ?? '').endsWith('\n');

/** The task line of the form: "- [ ] Text" (line breaks become spaces). */
export function todoLine(text) {
    return `- [ ] ${text.trim().replace(/\s*\n\s*/g, ' ')}`;
}

/** The content with the new task under "## <Priorität>" and "### <Seite>"; missing headings are added. */
export function withTodoLine(content, { priority, page, text }) {
    const lines = (content ?? '').trim() === '' ? [] : toLines(content);
    insertTask(lines, priority, pageHeadingOf(page), [todoLine(text)]);
    return joined(lines, endsWithLineBreak(content));
}

const looseSectionOf = (heading) => (heading && heading.level <= PRIORITY_LEVEL
    ? LOOSE_SECTIONS.find((section) => heading.text.toLowerCase().startsWith(section.word)) ?? null
    : null);

/** One task block of a loose section, from its first line on: { priority, page, block, end }. */
function looseTaskAt(lines, index, end, priority) {
    const match = TASK.exec(lines[index]);
    const indent = match[2].length;
    let blockEnd = index + 1;
    while (blockEnd < end && lines[blockEnd].trim() !== '' && indentOf(lines[blockEnd]) > indent) ++blockEnd;
    const prefix = PAGE_PREFIX.exec(match[4]);
    const text = prefix ? match[4].slice(prefix[0].length) : match[4];
    return {
        priority,
        page: prefix ? prefix[1].trim() : GENERAL_PAGE_HEADING,
        block: [`${match[1]}${match[2]}- [${match[3]}] ${text}`, ...lines.slice(index + 1, blockEnd)],
        end: blockEnd,
    };
}

/** Task blocks of the loose sections and the indexes of their lines. */
function looseTasks(lines) {
    const tasks = [];
    const taken = new Set();
    lines.forEach((line, start) => {
        const heading = headingOf(line);
        const section = looseSectionOf(heading);
        if (!section) return;
        const end = sectionEnd(lines, start, heading.level);
        let index = start + 1;
        while (index < end) {
            if (!TASK.test(lines[index])) {
                ++index;
                continue;
            }
            const task = looseTaskAt(lines, index, end, section.priority);
            tasks.push(task);
            for (let taskLine = index; taskLine < task.end; ++taskLine) taken.add(taskLine);
            index = task.end;
        }
    });
    return { tasks, taken };
}

/** Removes the loose sections that hold nothing but blank lines and rules after their tasks left. */
function withoutEmptyLooseSections(lines) {
    const result = [...lines];
    for (let start = result.length - 1; start >= 0; --start) {
        const heading = headingOf(result[start]);
        if (!looseSectionOf(heading)) continue;
        const end = sectionEnd(result, start, heading.level);
        if (result.slice(start + 1, end).every(isBlankOrRule)) result.splice(start, end - start);
    }
    return result;
}

/** Number of tasks in the loose sections (for the button). */
export function looseTaskCount(content) {
    return looseTasks(toLines(content)).tasks.length;
}

/**
 * The content with the tasks of "## Bug" (High), "## Erweiterung" and "## System" (Mid) moved to their priority and
 * page; "**Seite**:" becomes the page heading, without it the page is "Übergreifend". Empty loose sections go.
 */
export function withLooseTasksSorted(content) {
    const lines = toLines(content);
    const { tasks, taken } = looseTasks(lines);
    if (tasks.length === 0) return content;
    const rest = withoutEmptyLooseSections(lines.filter((_, index) => !taken.has(index)));
    tasks.forEach((task) => insertTask(rest, task.priority, task.page, task.block));
    return joined(rest, true);
}
