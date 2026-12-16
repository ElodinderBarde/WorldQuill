// Removing the ticked tasks of the TODO text. Pure functions.
// A task block is a task line ("- [ ] ...", also quoted ">- [ ] ...") with the more indented lines below it.

const TASK = /^>?(\s*)[-*+]\s+\[([ xX])\]\s/;

// Indent without the quote mark: ">  - Unterpunkt" has the indent 2.
const indentOf = (line) => line.replace(/^>/, '').match(/^\s*/)[0].length;
const isBlank = (line) => line.replace(/^>/, '').trim() === '';

/** Splits the lines into parts: { lines, task, done } for a task block, { lines } for every other line. */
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
        blocks.push({ lines: lines.slice(index, end), task: true, done: match[2] !== ' ' });
        index = end;
    }
    return blocks;
}

const toLines = (content) => (content ?? '').replace(/\r\n/g, '\n').split('\n');
const isDoneTask = (block) => block.task && block.done;

/** The text without the ticked tasks and their sub-points. */
export function withoutDoneTasks(content) {
    return blocksOf(toLines(content)).filter((block) => !isDoneTask(block)).flatMap((block) => block.lines).join('\n');
}

/** Number of ticked tasks (for the button text and the confirmation). */
export function doneTaskCount(content) {
    return blocksOf(toLines(content)).filter(isDoneTask).length;
}
