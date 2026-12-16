// rehype plugin: every heading of the top level opens a section up to the next heading of the same or a higher
// level. The section is a <details>: the heading stays visible as <summary>, a click folds the text below it.
// Sub-headings nest, so folding "## Hafen" folds its "### Taverne" too. All sections start open; with
// openFirstOnly only the first section of the top level (for example the newest patch notes).

const HEADING = /^h([1-6])$/;

const levelOf = (node) => (node.type === 'element' ? Number(node.tagName.match(HEADING)?.[1] ?? 0) : 0);

function section(heading, open) {
    return {
        type: 'element',
        tagName: 'details',
        properties: { open, className: ['md-section'] },
        children: [{ type: 'element', tagName: 'summary', properties: { className: ['md-section__summary'] }, children: [heading] }],
    };
}

/** The children of the root, with each heading and its text in a section. */
export function headingSections(children, { openFirstOnly = false } = {}) {
    const top = [];
    const open = [{ level: 0, children: top }];
    children.forEach((node) => {
        const level = levelOf(node);
        if (level === 0) {
            open.at(-1).children.push(node);
            return;
        }
        while (open.at(-1).level >= level) open.pop();
        const isLaterTopSection = open.length === 1 && top.some((sibling) => sibling.tagName === 'details');
        const details = section(node, !(openFirstOnly && isLaterTopSection));
        open.at(-1).children.push(details);
        open.push({ level, children: details.children });
    });
    return top;
}

const FENCED_CODE = /^```[\s\S]*?^```/gm;
const HEADING_LINE = /^#{1,6}\s/gm;

/** True when the Markdown text has at least two headings outside code blocks: then folding all sections helps. */
export function hasSeveralSections(markdown) {
    const text = (markdown ?? '').replace(FENCED_CODE, '');
    return (text.match(HEADING_LINE) ?? []).length > 1;
}

export default function rehypeHeadingSections(options) {
    return (tree) => {
        tree.children = headingSections(tree.children, options);
    };
}
