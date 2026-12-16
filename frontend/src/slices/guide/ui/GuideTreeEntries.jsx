import { useState } from 'react';
import { openPathsFor } from '../usecase/guideTree.js';

const INDENT = 14;
const PAGE_INDENT = 28;
const GUIDE_ROOT_KEY = '';

function GuideFolder({ folder, depth, openPaths, onToggle, selectedPageId, onSelectPage }) {
    const isOpen = openPaths.has(folder.path);
    return (
        <div className={`folder-node${isOpen ? ' is-open' : ''}`}>
            <div className="folder-header" style={{ paddingLeft: depth * INDENT }} onClick={() => onToggle(folder.path)}>
                <span className="folder-toggle">{isOpen ? '▼' : '▶'}</span>
                <span className="folder-icon">📘</span>
                <span className="folder-name">{folder.name}</span>
            </div>
            {isOpen && (
                <div className="folder-children">
                    {folder.pages.map((page) => (
                        <div key={page.id} className={`note-row${selectedPageId === page.id ? ' is-selected' : ''}`}
                             style={{ paddingLeft: depth * INDENT + PAGE_INDENT }} onClick={() => onSelectPage(page.id)}>
                            <span className="note-icon">📖</span>
                            <span className="note-title">{page.title}</span>
                        </div>
                    ))}
                    {folder.folders.map((child) => (
                        <GuideFolder key={child.path} folder={child} depth={depth + 1} openPaths={openPaths} onToggle={onToggle}
                                     selectedPageId={selectedPageId} onSelectPage={onSelectPage} />
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Fixed folder "Realmquill Guide" at the top of the notes tree (read only; ADMIN edits the pages in the panel).
 * selectedPage: open page, its folders open with it.
 */
export default function GuideTreeEntries({ guide, selectedPage, onSelectPage }) {
    const [toggled, setToggled] = useState(() => new Set());
    if (guide.pageCount === 0) return null;

    // The folders of the open page stay open.
    const openPaths = new Set([...toggled, ...(selectedPage ? [GUIDE_ROOT_KEY, ...openPathsFor(selectedPage)] : [])]);
    const toggle = (path) => setToggled((current) => {
        const next = new Set(current);
        if (next.has(path)) next.delete(path); else next.add(path);
        return next;
    });
    const root = { ...guide.tree, name: 'Realmquill Guide', path: GUIDE_ROOT_KEY };

    return (
        <div className="guide-tree">
            <GuideFolder folder={root} depth={0} openPaths={openPaths}
                         onToggle={toggle} selectedPageId={selectedPage?.id ?? null} onSelectPage={onSelectPage} />
            <button type="button" className="guide-tree__hide" title="Den Guide in deinem Ordnerbaum ausblenden"
                    onClick={() => guide.setHidden(true)}>Guide ausblenden</button>
        </div>
    );
}
