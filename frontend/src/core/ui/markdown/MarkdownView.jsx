import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import remarkWikiLinks, { WIKI_LINK_ELEMENT } from './remarkWikiLinks.js';
import remarkCallouts from './remarkCallouts.js';

const REMARK_PLUGINS = [remarkGfm, remarkWikiLinks, remarkCallouts];
const REHYPE_PLUGINS = [rehypeHighlight];

function ExternalLink({ href, children }) {
    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

/** Rendered Markdown with GitHub extensions (tables, checklists), callouts and clickable [[wiki links]]. */
export default function MarkdownView({ value, onWikiLink, className = '' }) {
    const components = useMemo(() => ({
        a: ExternalLink,
        [WIKI_LINK_ELEMENT]: ({ 'data-title': title, children }) => (
            <button type="button" className="md-wiki-link" title={`Notiz "${title}" öffnen`} onClick={() => onWikiLink?.(title)}>
                {children}
            </button>
        ),
    }), [onWikiLink]);

    return (
        <div className={`md-view ${className}`}>
            <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={components}>
                {value ?? ''}
            </ReactMarkdown>
        </div>
    );
}
