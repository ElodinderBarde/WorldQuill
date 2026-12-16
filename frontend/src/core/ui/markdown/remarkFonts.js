// remark plugin: {Text}(font=fraktur; size=1.5; color=#8b0000) becomes a font node (element <md-font>).
// Known limit: the text inside the braces is plain text; Markdown inside it (bold, links) is not read.
import { parseFontOptions } from './markdownFonts.js';

const FONT_SPAN = /\{([^{}\n]+)\}\(([^()\n]*)\)/g;

export const FONT_ELEMENT = 'md-font';

/** Nodes whose text stays literal. */
const SKIPPED_PARENTS = new Set(['link', 'linkReference', 'inlineCode', 'code']);

/** Splits one text into text and font nodes. Returns null when the text has no valid font span. */
export function splitFonts(value) {
    const nodes = [];
    let last = 0;
    for (const match of value.matchAll(FONT_SPAN)) {
        const [whole, inner, rawOptions] = match;
        const options = parseFontOptions(rawOptions);
        if (!options) continue;
        if (match.index > last) nodes.push({ type: 'text', value: value.slice(last, match.index) });
        nodes.push({
            type: 'fontSpan',
            data: { hName: FONT_ELEMENT, hProperties: { dataFont: options.font, dataSize: options.size, dataColor: options.color } },
            children: [{ type: 'text', value: inner }],
        });
        last = match.index + whole.length;
    }
    if (nodes.length === 0) return null;
    if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) });
    return nodes;
}

function transform(node) {
    if (!node.children || SKIPPED_PARENTS.has(node.type)) return;
    node.children = node.children.flatMap((child) => {
        if (child.type === 'text') return splitFonts(child.value) ?? [child];
        transform(child);
        return [child];
    });
}

export default function remarkFonts() {
    return transform;
}
