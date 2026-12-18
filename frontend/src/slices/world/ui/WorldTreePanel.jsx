import { useCallback, useRef, useState } from 'react';
import TreeView from '@/core/ui/tree/TreeView.jsx';
import ContextMenu from '@/core/ui/menu/ContextMenu.jsx';
import {
    NODE_TYPE, RELIGION, canMoveInto, countEntities, entryMoveTarget, hasNoteSlot, isContainer, isEditableEntry, isMovableEntry,
    isOpenable, isOwnItem, nodeTypeLabel, rootSectionTitle, typeLabel, worldCategoryOf,
} from '../adapter/worldTreeConverter.js';
import { menuTitleOf, worldTreeMenuItems } from '../adapter/worldTreeMenu.js';
import { useWorlds } from '../usecase/worldsContext.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import CurrencyModeSelect from './CurrencyModeSelect.jsx';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

const DRAG_TYPE = 'application/x-realmquill-tree';
const PART_TYPES = [NODE_TYPE.PLAYER_BACKSTORY, NODE_TYPE.PLAYER_INVENTORY, NODE_TYPE.PARTY_INVENTORY];

function RenameInput({ node, onRename, onCancel }) {
    return (
        <input
            className="world-tree-rename"
            defaultValue={node.name}
            autoFocus
            onFocus={(event) => event.target.select()}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === 'Enter') onRename(node, event.currentTarget.value);
                if (event.key === 'Escape') onCancel();
            }}
            onBlur={(event) => onRename(node, event.currentTarget.value)}
        />
    );
}

function NodeLabel({ node }) {
    if (node.type === NODE_TYPE.GROUP) return <span>{node.name} ({countEntities(node)})</span>;
    if (node.type === NODE_TYPE.FOLDER) return <span title="Ordner">📁 {node.name}</span>;
    if (node.type === NODE_TYPE.NOTE) return <span title="Eigene Notiz">📄 {node.name}</span>;
    // Parts of a party or character: the full name ("Aria – Backstory") is the note title; the row shows the part.
    if (PART_TYPES.includes(node.type)) {
        return <span title={node.name}>{typeLabel(node.type)}{hasNoteSlot(node) && node.noteId && <span className="world-has-note" title="Hat eine Notiz"> ✎</span>}</span>;
    }
    const lineMark = node.type === NODE_TYPE.QUEST && node.subtype;
    // Government type of a faction, kind of another place ("Ruine", "Mine"), place of a battlemap.
    const kindMark = [NODE_TYPE.FACTION, NODE_TYPE.SITE, NODE_TYPE.BATTLEMAP].includes(node.type) && node.subtype;
    return (
        <span title={nodeTypeLabel(node)}>
            {node.name ?? '-'}
            {hasNoteSlot(node) && node.noteId && <span className="world-has-note" title="Hat eine Notiz"> ✎</span>}
            {kindMark && <span className="world-kind-mark"> · {node.subtype === RELIGION ? 'Religion' : node.subtype}</span>}
            {lineMark && <span className="world-quest-mark" title={`Questreihe ${node.subtype}`}>⛓ {node.subtype.split(' ').pop()}</span>}
        </span>
    );
}

/** Key of the first node of the selected entity (an NPC appears more than once). */
function findSelectedKey(nodes, matches) {
    for (const node of nodes ?? []) {
        if (matches(node)) return node.key;
        const key = findSelectedKey(node.children, matches);
        if (key) return key;
    }
    return null;
}

/**
 * Tree of the World view: campaign with its entries, below it the own notes and folders.
 * Click opens, Ctrl+click selects several rows, right click shows the context menu,
 * own notes and folders can be dragged into folders (and as [[link]] into the text field).
 */
export default function WorldTreePanel({ world, selection, ownNotes, entries, messages = [], openedNote, onOpen, menuActions }) {
    const { startIntro } = useWorlds();
    const [menu, setMenu] = useState(null);
    const draggedRef = useRef([]);
    const closeMenu = useCallback(() => setMenu(null), []);

    const isOpened = (node) => {
        if (!openedNote) return false;
        if (openedNote.entity) return node.type === openedNote.entity.type && node.id === openedNote.entity.id;
        return node.type === NODE_TYPE.NOTE && node.id === openedNote.noteId;
    };

    const handleSelect = (node, event) => {
        if (selection.click(node, event) && isOpenable(node)) onOpen(node);
    };

    const handleContextMenu = (node, event) => {
        event.preventDefault();
        const targets = selection.targetsOf(node);
        const items = worldTreeMenuItems(targets, menuActions);
        if (items.length > 0) setMenu({ position: { x: event.clientX, y: event.clientY }, targets, items });
    };

    const handleKeyDown = (event) => {
        if (event.target.tagName === 'INPUT') return;
        const selected = selection.selectedNodes;
        if (event.key === 'Delete' && selected.some(isOwnItem)) menuActions.trash(selected.filter(isOwnItem));
        if (event.key === 'F2' && selected.length === 1 && isOwnItem(selected[0]) && !selected[0].isRoot) {
            event.preventDefault();
            ownNotes.startRename(selected[0]);
        }
        if (event.key === 'F2' && selected.length === 1 && isEditableEntry(selected[0])) {
            event.preventDefault();
            entries.startRename(selected[0]);
        }
        if (event.key === 'Escape') selection.clear();
    };

    /** Dragged rows: the selection when the row belongs to it, only rows of the same kind (own items or one entry type). */
    const draggedRowsOf = (node) => {
        const sameKind = isOwnItem(node)
            ? (other) => isOwnItem(other) && !other.isRoot
            : (other) => other.type === node.type;
        return selection.selectedKeys.has(node.key) ? selection.selectedNodes.filter(sameKind) : [node];
    };

    const canDropDragged = (target) => {
        const dragged = draggedRef.current;
        if (dragged.length === 0) return false;
        return isOwnItem(dragged[0]) ? canMoveInto(target, dragged) : entryMoveTarget(dragged, target) !== null;
    };

    const dragAndDrop = {
        canDrag: (node) => ((isOwnItem(node) && !node.isRoot) || isMovableEntry(node))
            && ownNotes.editingKey !== node.key && entries.editingKey !== node.key,
        onDragStart: (node, event) => {
            draggedRef.current = draggedRowsOf(node);
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData(DRAG_TYPE, node.key);
            // Dropped into the text field of the editor, a note or entry becomes a wiki link.
            if (hasNoteSlot(node)) event.dataTransfer.setData('text/plain', `[[${node.name}]]`);
        },
        canDropOn: (node, event) => event.dataTransfer.types.includes(DRAG_TYPE) && canDropDragged(node),
        onDrop: (node) => {
            const dragged = draggedRef.current;
            draggedRef.current = [];
            if (isOwnItem(dragged[0])) ownNotes.move(dragged, node);
            else entries.move(dragged, node);
        },
    };

    return (
        <div className="world-tree" tabIndex={-1} onKeyDown={handleKeyDown}>
            <label>
                Welt{' '}
                <select value={world.campaignId ?? ''} onChange={(event) => world.selectCampaign(Number(event.target.value))}>
                    {sortedByLabel(world.campaigns, (campaign) => campaign.campaignName).map((campaign) => (
                        <option key={campaign.id} value={campaign.id}>{campaign.campaignName}</option>
                    ))}
                </select>
            </label>{' '}
            <button type="button" onClick={startIntro} title="Neue Welt mit Intro anlegen">+ Neue Welt</button>{' '}
            <CurrencyModeSelect />
            <div className="world-tree-toggle">
                <button type="button" className="btn-small" onClick={world.expandTree}>Alle aufklappen</button>
                <button type="button" className="btn-small" onClick={world.collapseTree}>Alle zuklappen</button>
            </div>
            <p className="world-hint">Strg+Klick: mehrere wählen. Rechtsklick: Aktionen.</p>
            {[ownNotes.message, entries.message, ...messages].filter(Boolean).map((message) => (
                <p key={message} className="world-message world-message--error">{message}</p>
            ))}

            {world.loading && <Skeleton lines={5} />}
            <TreeView
                nodes={world.nodes}
                expanded={world.expanded}
                onExpandedChange={world.setExpanded}
                selectedKey={findSelectedKey(world.nodes, isOpened)}
                selectedKeys={selection.selectedKeys}
                onSelect={handleSelect}
                onContextMenu={handleContextMenu}
                rowClassName={(node) => {
                    const category = worldCategoryOf(node);
                    return [isContainer(node) && 'tree-row--container', node.isRoot && 'tree-row--root',
                        category && `tree-row--category tree-row--category-${category}`].filter(Boolean).join(' ');
                }}
                dragAndDrop={dragAndDrop}
                sectionTitleOf={(node, index) => rootSectionTitle(world.nodes, index)}
                renderLabel={(node) => {
                    if (node.key === ownNotes.editingKey) return <RenameInput node={node} onRename={ownNotes.rename} onCancel={ownNotes.cancelRename} />;
                    if (node.key === entries.editingKey) return <RenameInput node={node} onRename={entries.rename} onCancel={entries.cancelRename} />;
                    return <NodeLabel node={node} />;
                }}
            />

            {menu && (
                <ContextMenu
                    position={menu.position}
                    title={menuTitleOf(menu.targets)}
                    items={menu.items}
                    onClose={closeMenu}
                />
            )}
        </div>
    );
}
