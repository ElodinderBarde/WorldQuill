// remark plugin: Obsidian callouts. A quote that starts with "[!typ] Titel" becomes a coloured box:
//   > [!warning] Falle
//   > Der Boden gibt nach.

const CALLOUT_HEAD = /^\[!(\w+)\][+-]?[ \t]*([^\n]*)\n?/;

/** Known types with German default titles; aliases share the colour of their main type. */
const CALLOUT_TYPES = {
    note: { label: 'Notiz', colour: 'note' },
    info: { label: 'Info', colour: 'note' },
    abstract: { label: 'Zusammenfassung', colour: 'note' },
    summary: { label: 'Zusammenfassung', colour: 'note' },
    tip: { label: 'Tipp', colour: 'success' },
    success: { label: 'Erfolg', colour: 'success' },
    question: { label: 'Frage', colour: 'warning' },
    warning: { label: 'Warnung', colour: 'warning' },
    danger: { label: 'Gefahr', colour: 'danger' },
    bug: { label: 'Fehler', colour: 'danger' },
    example: { label: 'Beispiel', colour: 'note' },
    quote: { label: 'Zitat', colour: 'quote' },
};

const DEFAULT_TYPE = CALLOUT_TYPES.note;

export function calloutTypeOf(name) {
    return CALLOUT_TYPES[name.toLowerCase()] ?? DEFAULT_TYPE;
}

/** Turns the quote into a callout when its first text starts with [!typ]. Returns false otherwise. */
export function toCallout(blockquote) {
    const paragraph = blockquote.children?.[0];
    const firstText = paragraph?.type === 'paragraph' ? paragraph.children?.[0] : null;
    const head = firstText?.type === 'text' ? firstText.value.match(CALLOUT_HEAD) : null;
    if (!head) return false;

    const [whole, name, title] = head;
    const type = calloutTypeOf(name);
    firstText.value = firstText.value.slice(whole.length);
    if (firstText.value === '') paragraph.children.shift();
    if (paragraph.children.length === 0) blockquote.children.shift();

    blockquote.data = {
        hName: 'div',
        hProperties: { className: ['md-callout', `md-callout--${type.colour}`] },
    };
    blockquote.children.unshift({
        type: 'calloutTitle',
        data: { hName: 'div', hProperties: { className: ['md-callout__title'] } },
        children: [{ type: 'text', value: title.trim() || type.label }],
    });
    return true;
}

function transform(node) {
    if (node.type === 'blockquote') toCallout(node);
    node.children?.forEach(transform);
}

export default function remarkCallouts() {
    return transform;
}
