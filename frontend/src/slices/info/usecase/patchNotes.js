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

const NEW_VERSION_PREFIX = '## ';

/**
 * { intro, versions: [content] }: text before the first version heading and the versions (content with heading).
 * A text without a heading is only intro. joinPatchNotes is the inverse.
 */
export function splitPatchNotes(markdown) {
    const lines = linesOf(markdown);
    const levels = lines.map((line) => line.level).filter((level) => level > 0);
    if (levels.length === 0) return { intro: (markdown ?? '').trim(), versions: [] };
    const first = lines.findIndex((line) => line.level === Math.min(...levels));
    const intro = lines.slice(0, first).map((line) => line.text).join('\n').trim();
    return { intro, versions: patchNoteVersions(markdown).map((version) => version.content) };
}

export const joinPatchNotes = ({ intro, versions }) => [intro, ...versions].filter((part) => part.trim()).join('\n\n') + '\n';

/** Heading of a new update: "## 1.4 – 2026-12-19"; without version only the date. */
export const versionHeading = (version, date) => NEW_VERSION_PREFIX + [version.trim(), date].filter(Boolean).join(' – ');

/** The new update stands first (newest first), below the intro. */
export function withNewVersion(markdown, { version, date, text }) {
    const notes = splitPatchNotes(markdown);
    const entry = `${versionHeading(version, date)}\n\n${text.trim()}`;
    return joinPatchNotes({ intro: notes.intro, versions: [entry, ...notes.versions] });
}

/** content: whole version with heading, as the form shows it. */
export function withVersionReplaced(markdown, index, content) {
    const notes = splitPatchNotes(markdown);
    return joinPatchNotes({ intro: notes.intro, versions: notes.versions.map((old, at) => (at === index ? content.trim() : old)) });
}

export function withoutVersion(markdown, index) {
    const notes = splitPatchNotes(markdown);
    return joinPatchNotes({ intro: notes.intro, versions: notes.versions.filter((_, at) => at !== index) });
}
