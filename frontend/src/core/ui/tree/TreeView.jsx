import { Fragment, useState } from 'react';
import MenuButton from '@/core/ui/menu/MenuButton.jsx';
import '@/core/ui/menu/ContextMenu.css';
import { keysUpToDepth } from './treeKeys.js';

const INDENT_REM = 1;
const NO_KEYS = new Set();

function TreeItem({ node, depth, tree }) {
    const [isDropTarget, setIsDropTarget] = useState(false);
    const hasChildren = node.children?.length > 0;
    const isOpen = tree.expanded.has(node.key);
    const isSelected = node.key === tree.selectedKey || tree.selectedKeys.has(node.key);
    const dnd = tree.dragAndDrop;
    const canDrop = (event) => dnd?.canDropOn?.(node, event);

    const dropHandlers = dnd ? {
        onDragOver: (event) => {
            if (!canDrop(event)) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            setIsDropTarget(true);
        },
        onDragLeave: () => setIsDropTarget(false),
        onDrop: (event) => {
            setIsDropTarget(false);
            if (!canDrop(event)) return;
            event.preventDefault();
            dnd.onDrop(node, event);
        },
    } : {};

    const className = [
        'tree-row',
        isSelected && 'is-selected',
        isDropTarget && 'is-drop-target',
        tree.rowClassName?.(node),
    ].filter(Boolean).join(' ');

    return (
        <li className={hasChildren && isOpen ? 'tree-node is-open' : 'tree-node'}>
            <div
                className={className}
                style={{ paddingLeft: `${depth * INDENT_REM}rem`, cursor: 'pointer' }}
                onContextMenu={tree.onContextMenu ? (event) => tree.onContextMenu(node, event) : undefined}
                draggable={Boolean(dnd?.canDrag?.(node))}
                onDragStart={dnd ? (event) => dnd.onDragStart(node, event) : undefined}
                {...dropHandlers}
            >
                <button
                    type="button"
                    className="tree-toggle"
                    onClick={() => tree.toggle(node.key)}
                    disabled={!hasChildren}
                    aria-label={isOpen ? 'Zuklappen' : 'Aufklappen'}
                    style={{ visibility: hasChildren ? 'visible' : 'hidden', width: '1.5rem' }}
                >
                    {isOpen ? '▾' : '▸'}
                </button>
                <span
                    className="tree-label"
                    onClick={(event) => tree.onSelect?.(node, event)}
                    onDoubleClick={() => hasChildren && tree.toggle(node.key)}
                >
                    {tree.renderLabel(node)}
                </span>
                {tree.onContextMenu && <MenuButton onOpen={(event) => tree.onContextMenu(node, event)} />}
            </div>
            {hasChildren && isOpen && (
                <ul className="tree-children" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {node.children.map((child) => <TreeItem key={child.key} node={child} depth={depth + 1} tree={tree} />)}
                </ul>
            )}
        </li>
    );
}

/**
 * Collapsible tree. Every node needs a unique `key` and may have `children`.
 *
 * renderLabel: (node) => content of the row
 * initiallyExpandedDepth: levels that are open at the start (0 = everything closed)
 * selectedKey / selectedKeys: one selected row, or a Set of selected rows (multiple selection)
 * onSelect(node, event): click on the label (event for Ctrl+click)
 * onContextMenu(node, event): right click on the row, or the ⋯ button of the row (MenuButton)
 * rowClassName(node): additional CSS class of the row
 * expanded + onExpandedChange: optional; without them the tree keeps the open rows itself
 * dragAndDrop: optional { canDrag(node), onDragStart(node, event), canDropOn(node, event), onDrop(node, event) }
 * sectionTitleOf(node, index): optional; a text shows a heading row above this root node (groups of roots)
 */
export default function TreeView({
    nodes, renderLabel, selectedKey, selectedKeys = NO_KEYS, onSelect, onContextMenu, rowClassName,
    initiallyExpandedDepth = 1, expanded: controlledExpanded, onExpandedChange, dragAndDrop, className = 'tree-view',
    sectionTitleOf,
}) {
    const [ownExpanded, setOwnExpanded] = useState(() => new Set(keysUpToDepth(nodes, initiallyExpandedDepth)));
    const expanded = controlledExpanded ?? ownExpanded;
    const setExpanded = onExpandedChange ?? setOwnExpanded;

    const toggle = (key) => {
        const next = new Set(expanded);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        setExpanded(next);
    };

    if (!nodes?.length) return null;

    const tree = {
        expanded, toggle, selectedKey, selectedKeys, onSelect, onContextMenu, rowClassName, renderLabel, dragAndDrop,
    };

    return (
        <ul className={className} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {nodes.map((node, index) => {
                const sectionTitle = sectionTitleOf?.(node, index) ?? null;
                return (
                    <Fragment key={node.key}>
                        {sectionTitle && <li className="tree-section-title" role="presentation">{sectionTitle}</li>}
                        <TreeItem node={node} depth={0} tree={tree} />
                    </Fragment>
                );
            })}
        </ul>
    );
}
