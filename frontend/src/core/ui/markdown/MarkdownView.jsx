import { useMemo, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import remarkWikiLinks, { NOTE_IMAGE_ELEMENT, WIKI_LINK_ELEMENT } from './remarkWikiLinks.js';
import NoteImage from './NoteImage.jsx';
import remarkCallouts from './remarkCallouts.js';
import remarkUnderline from './remarkUnderline.js';
import remarkFonts, { FONT_ELEMENT } from './remarkFonts.js';
import { fontStyleOf } from './markdownFonts.js';
import { oldStyleClassNames } from './markdownAppearance.js';
import { useParchmentSetting } from './useParchmentSetting.js';
import rehypeHeadingSections, { hasSeveralSections } from './rehypeHeadingSections.js';

const REMARK_PLUGINS = [remarkGfm, remarkWikiLinks, remarkCallouts, remarkUnderline, remarkFonts];
const REHYPE_PLUGINS = [rehypeHighlight];
const REHYPE_PLUGINS_WITH_SECTIONS = [rehypeHighlight, rehypeHeadingSections];
const REHYPE_PLUGINS_FIRST_SECTION_OPEN = [rehypeHighlight, [rehypeHeadingSections, { openFirstOnly: true }]];

const TASK_ITEM_CLASS = 'task-list-item';

function ExternalLink({ href, children }) {
    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function rehypePluginsOf(collapsibleHeadings, openFirstSectionOnly) {
    if (!collapsibleHeadings) return REHYPE_PLUGINS;
    return openFirstSectionOnly ? REHYPE_PLUGINS_FIRST_SECTION_OPEN : REHYPE_PLUGINS_WITH_SECTIONS;
}

const isTaskItem = (node) => [node?.properties?.className].flat().includes(TASK_ITEM_CLASS);

/** Opens or closes every heading section of the view; the sections stay foldable one by one. */
function SectionToggle({ viewRef }) {
    const setAll = (open) => viewRef.current?.querySelectorAll('details.md-section').forEach((section) => {
        section.open = open;
    });
    return (
        <div className="md-section-toggle">
            <button type="button" className="btn-small" onClick={() => setAll(true)}>Alle aufklappen</button>
            <button type="button" className="btn-small" onClick={() => setAll(false)}>Alle zuklappen</button>
        </div>
    );
}

/**
 * Rendered Markdown with GitHub extensions (tables, checklists), callouts, ++underline++, clickable [[wiki links]]
 * embedded images ![[bild.webp]] (see NoteImageManager) and fonts {Text}(font=fraktur; size=1.5; color=red).
 * collapsibleHeadings: a click on a heading folds its text (the heading stays visible); openFirstSectionOnly: only
 * the first section of the top level starts open. inParchment: the text lies in a parchment (old fonts, see
 * markdownAppearance.oldStyleClassNames). onToggleTask(line): the checkboxes can be ticked; line is the line of
 * the checkbox in value (1 = first line, see markdownTasks.toggleTaskAt). Without it the checkboxes are read only.
 */
export default function MarkdownView({
    value, onWikiLink, className = '', collapsibleHeadings = true, openFirstSectionOnly = false, onToggleTask, inParchment = false,
}) {
    const oldStyle = oldStyleClassNames(useParchmentSetting(), inParchment);
    const viewRef = useRef(null);
    const components = useMemo(() => ({
        a: ExternalLink,
        [WIKI_LINK_ELEMENT]: ({ 'data-title': title, children }) => (
            <button type="button" className="md-wiki-link" title={`Notiz "${title}" öffnen`} onClick={() => onWikiLink?.(title)}>
                {children}
            </button>
        ),
        [FONT_ELEMENT]: ({ 'data-font': font, 'data-size': size, 'data-color': color, children }) => (
            <span className="md-font" style={fontStyleOf({ font, size, color })}>{children}</span>
        ),
        [NOTE_IMAGE_ELEMENT]: ({ 'data-name': name, 'data-width': width }) => (
            <NoteImage key={name} name={name} width={width ? Number(width) : null} />
        ),
        ...(onToggleTask && {
            // The change of a checkbox bubbles to its list item, which knows its line in the text.
            li: ({ node, children, ...props }) => (isTaskItem(node) ? (
                <li {...props} onChange={(event) => {
                    if (event.target.type !== 'checkbox') return;
                    event.stopPropagation();
                    onToggleTask(node.position.start.line);
                }}>{children}</li>
            ) : <li {...props}>{children}</li>),
            // remark-gfm renders the checkboxes disabled; here they can be ticked.
            input: ({ type, checked }) => (type === 'checkbox'
                ? <input type="checkbox" checked={Boolean(checked)} onChange={() => {}} className="md-task-checkbox" />
                : <input type={type} />),
        }),
    }), [onWikiLink, onToggleTask]);

    return (
        <div ref={viewRef} className={`md-view ${className} ${oldStyle}`}>
            {collapsibleHeadings && hasSeveralSections(value) && <SectionToggle viewRef={viewRef} />}
            <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={rehypePluginsOf(collapsibleHeadings, openFirstSectionOnly)}
                           components={components}>
                {value ?? ''}
            </ReactMarkdown>
        </div>
    );
}
