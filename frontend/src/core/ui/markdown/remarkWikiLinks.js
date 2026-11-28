// remark plugin: [[Titel]], [[Titel|Anzeige]] and [[Titel#Abschnitt]] become wiki link nodes.
// They work in every text (lists, bold text, tables), not only in plain paragraphs.
// The node is rendered as the element <wiki-link data-title="...">; the editor maps it to a clickable link.

// Known limit: in a table cell, "|" ends the cell, so a link with alias does not work there.
const WIKI_LINK = /\[\[([^\]|\\#]+)(#[^\]|\\]*)?(?:\|([^\]]+))?\]\]/g;

export const WIKI_LINK_ELEMENT = 'wiki-link';

/** Nodes whose text stays literal. */
const SKIPPED_PARENTS = new Set(['link', 'linkReference', 'wikiLink']);

export function wikiLinkNode(title, label) {
    return {
        type: 'wikiLink',
        data: { hName: WIKI_LINK_ELEMENT, hProperties: { dataTitle: title } },
        children: [{ type: 'text', value: label }],
    };
}

/** Splits one text into text and wiki link nodes. Returns null when the text has no wiki link. */
export function splitWikiLinks(value) {
    const nodes = [];
    let last = 0;
    for (const match of value.matchAll(WIKI_LINK)) {
        const [whole, rawTitle, section, alias] = match;
        const title = rawTitle.trim();
        if (match.index > last) nodes.push({ type: 'text', value: value.slice(last, match.index) });
        nodes.push(wikiLinkNode(title, (alias ?? `${title}${section ?? ''}`).trim()));
        last = match.index + whole.length;
    }
    if (nodes.length === 0) return null;
    if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) });
    return nodes;
}

function transform(node) {
    if (!node.children || SKIPPED_PARENTS.has(node.type)) return;
    node.children = node.children.flatMap((child) => {
        if (child.type === 'text') return splitWikiLinks(child.value) ?? [child];
        transform(child);
        return [child];
    });
}

export default function remarkWikiLinks() {
    return transform;
}
