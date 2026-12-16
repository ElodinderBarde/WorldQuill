// Tidying of the TODO text: remove ticked tasks, sort the tasks of each section by page. Pure functions.
// A task block is a task line ("- [ ] ...") with the more indented lines below it (sub-points, continued text).

const TASK = /^(\s*)[-*+]\s+\[([ xX])\]\s/;
const PAGE = /^\s*[-*+]\s+\[[ xX]\]\s+\*\*(.+?)\*\*:/;

const indentOf = (line) => line.match(/^\s*/)[0].length;
const isBlank = (line) => line.trim() === '';

/** Splits the lines into parts: { lines, task } for a task block, { lines } for every other line. */
function blocksOf(lines) {
    const blocks = [];
    let index = 0;
    while (index < lines.length) {
        const match = TASK.exec(lines[index]);
        if (!match) {
            blocks.push({ lines: [lines[index]] });
            ++index;
            continue;
        }
        const indent = match[1].length;
        let end = index + 1;
        while (end < lines.length && !isBlank(lines[end]) && indentOf(lines[end]) > indent) ++end;
        blocks.push({ lines: lines.slice(index, end), task: true, done: match[2] !== ' ', indent });
        index = end;
    }
    return blocks;
}

const toLines = (content) => (content ?? '').replace(/\r\n/g, '\n').split('\n');

/** The text without the ticked tasks and their sub-points. */
export function withoutDoneTasks(content) {
    return blocksOf(toLines(content)).filter((block) => !(block.task && block.done)).flatMap((block) => block.lines).join('\n');
}

/** Number of ticked tasks (for the button text and the confirmation). */
export function doneTaskCount(content) {
    return blocksOf(toLines(content)).filter((block) => block.task && block.done).length;
}

const GENERAL = '￿';
const pageOf = (block) => PAGE.exec(block.lines[0])?.[1].trim() ?? GENERAL;
const byPage = (left, right) => pageOf(left).localeCompare(pageOf(right), 'de', { sensitivity: 'base' });

/**
 * The text with the tasks of each list sorted by their page ("- [ ] **Seite**: Text"); tasks without page come
 * last. Only tasks next to each other on the same indent move; headings, other lines and the order inside a page stay.
 */
export function withTasksSortedByPage(content) {
    const result = [];
    let run = [];
    const flush = () => {
        run.toSorted(byPage).forEach((block) => result.push(...block.lines));
        run = [];
    };
    blocksOf(toLines(content)).forEach((block) => {
        if (block.task && (run.length === 0 || run[0].indent === block.indent)) {
            run.push(block);
            return;
        }
        flush();
        if (block.task) run.push(block);
        else result.push(...block.lines);
    });
    flush();
    return result.join('\n');
}
