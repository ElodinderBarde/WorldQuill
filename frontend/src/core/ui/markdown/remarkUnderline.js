// remark plugin: ++Text++ becomes underlined text (<u>). Markdown has no own underline, and the view renders no raw
// HTML (no <u> in the text). The same syntax as markdown-it-ins. Known limit: the marks must stand in one text, so
// "++**fett**++" stays as it is; "**++fett++**" works.

// Not after a letter or digit, so "C++ und C++" stays text; no space directly inside the marks.
const UNDERLINE = /(?<![\p{L}\p{N}+])\+\+([^+\s](?:[^\n]*?[^+\s])?)\+\+/gu;

/** Nodes whose text stays literal. */
const SKIPPED_PARENTS = new Set(['link', 'linkReference', 'wikiLink', 'inlineCode', 'code']);

const underlineNode = (value) => ({
    type: 'underline',
    data: { hName: 'u' },
    children: [{ type: 'text', value }],
});

/** Splits one text into text and underline nodes. Returns null when the text has no underline. */
export function splitUnderlines(value) {
    const nodes = [];
    let last = 0;
    for (const match of value.matchAll(UNDERLINE)) {
        if (match.index > last) nodes.push({ type: 'text', value: value.slice(last, match.index) });
        nodes.push(underlineNode(match[1]));
        last = match.index + match[0].length;
    }
    if (nodes.length === 0) return null;
    if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) });
    return nodes;
}

function transform(node) {
    if (!node.children || SKIPPED_PARENTS.has(node.type)) return;
    node.children = node.children.flatMap((child) => {
        if (child.type === 'text') return splitUnderlines(child.value) ?? [child];
        transform(child);
        return [child];
    });
}

export default function remarkUnderline() {
    return transform;
}
