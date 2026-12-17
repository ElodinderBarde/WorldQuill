// Patch notes are one Markdown text of the operator. Each heading of the top level (usually "## 1.4 – 2026-12-17")
// starts the entry of one version. Pure functions: the tree of the world notes shows every version as an own entry.

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const FENCE = /^\s*(```|~~~)/;

/** Lines with { text, level }; level 0 = no heading (also every line inside a code block). */
function linesOf(markdown) {
    let inFence = false;
    return (markdown ?? '').split(/\r?\n/).map((text) => {
        if (FENCE.test(text)) {
            inFence = !inFence;
            return { text, level: 0 };
        }
        const match = inFence ? null : HEADING.exec(text);
        return { text, level: match ? match[1].length : 0, title: match?.[2] };
    });
}

/**
 * [{ index, title, content }] in the order of the text (newest version first, when the text is written like that).
 * content includes the heading. Text before the first heading belongs to no version. A text without a heading is one
 * entry with the title fallbackTitle; an empty text has no entries.
 */
export function patchNoteVersions(markdown, fallbackTitle = 'Patchnotes') {
    const lines = linesOf(markdown);
    const levels = lines.map((line) => line.level).filter((level) => level > 0);
    if (levels.length === 0) {
        return (markdown ?? '').trim() ? [{ index: 0, title: fallbackTitle, content: markdown.trim() }] : [];
    }
    const topLevel = Math.min(...levels);
    const versions = [];
    lines.forEach((line) => {
        if (line.level === topLevel) versions.push({ index: versions.length, title: line.title, lines: [line.text] });
        else versions.at(-1)?.lines.push(line.text);
    });
    return versions.map(({ index, title, lines: versionLines }) => ({ index, title, content: versionLines.join('\n').trim() }));
}
