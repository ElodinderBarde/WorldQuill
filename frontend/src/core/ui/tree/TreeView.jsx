import { useState } from 'react';

const INDENT_REM = 1;

function TreeItem({ node, depth, expanded, onToggle, selectedKey, onSelect, renderLabel }) {
    const hasChildren = node.children?.length > 0;
    const isOpen = expanded.has(node.key);
    const isSelected = node.key === selectedKey;

    return (
        <li>
            <div
                className={`tree-row${isSelected ? ' is-selected' : ''}`}
                style={{ paddingLeft: `${depth * INDENT_REM}rem`, cursor: 'pointer', fontWeight: isSelected ? 'bold' : 'normal' }}
            >
                <button
                    type="button"
                    className="tree-toggle"
                    onClick={() => onToggle(node.key)}
                    disabled={!hasChildren}
                    aria-label={isOpen ? 'Zuklappen' : 'Aufklappen'}
                    style={{ visibility: hasChildren ? 'visible' : 'hidden', width: '1.5rem' }}
                >
                    {isOpen ? '▾' : '▸'}
                </button>
                <span className="tree-label" onClick={() => onSelect?.(node)}>{renderLabel(node)}</span>
            </div>
            {hasChildren && isOpen && (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {node.children.map((child) => (
                        <TreeItem
                            key={child.key}
                            node={child}
                            depth={depth + 1}
                            expanded={expanded}
                            onToggle={onToggle}
                            selectedKey={selectedKey}
                            onSelect={onSelect}
                            renderLabel={renderLabel}
                        />
                    ))}
                </ul>
            )}
        </li>
    );
}

function keysUpToDepth(nodes, maxDepth, depth = 0) {
    if (!nodes || depth >= maxDepth) return [];
    return nodes.flatMap((node) => [node.key, ...keysUpToDepth(node.children, maxDepth, depth + 1)]);
}

/**
 * Collapsible tree. Every node needs a unique `key` and may have `children`.
 *
 * renderLabel: (node) => content of the row
 * initiallyExpandedDepth: levels that are open at the start (0 = everything closed)
 */
export default function TreeView({ nodes, renderLabel, selectedKey, onSelect, initiallyExpandedDepth = 1, className = 'tree-view' }) {
    const [expanded, setExpanded] = useState(() => new Set(keysUpToDepth(nodes, initiallyExpandedDepth)));

    const toggle = (key) => setExpanded((current) => {
        const next = new Set(current);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
    });

    if (!nodes?.length) return null;

    return (
        <ul className={className} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {nodes.map((node) => (
                <TreeItem
                    key={node.key}
                    node={node}
                    depth={0}
                    expanded={expanded}
                    onToggle={toggle}
                    selectedKey={selectedKey}
                    onSelect={onSelect}
                    renderLabel={renderLabel}
                />
            ))}
        </ul>
    );
}
