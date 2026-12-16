// Checkboxes of a Markdown checklist ("- [ ] Text"): ticking a box changes the text. Pure functions.

const TASK_MARK = /^(\s*(?:>\s*)*(?:[-*+]|\d+[.)])\s+)\[([ xX])\]/;

/**
 * Text with the checkbox on the given line (1 = first line, as in the positions of the Markdown parser) ticked or
 * unticked. A line without checkbox leaves the text as it is.
 */
export function toggleTaskAt(markdown, line) {
    const lines = markdown.split('\n');
    const index = line - 1;
    if (index < 0 || index >= lines.length) return markdown;
    const match = lines[index].match(TASK_MARK);
    if (!match) return markdown;
    const mark = match[2] === ' ' ? 'x' : ' ';
    lines[index] = `${match[1]}[${mark}]${lines[index].slice(match[0].length)}`;
    return lines.join('\n');
}
