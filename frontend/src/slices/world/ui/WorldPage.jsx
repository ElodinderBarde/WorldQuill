import { useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUnsavedChangesWarning } from '@/core/adapter/hooks/useUnsavedChangesWarning.js';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack, VIEWPORT_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';
import { useWorldTree } from '../usecase/useWorldTree.js';
import { useWorldNote } from '../usecase/useWorldNote.js';
import { useNoteSearch } from '../usecase/useNoteSearch.js';
import { useTreeSelection } from '../usecase/useTreeSelection.js';
import { useOwnNotes } from '../usecase/useOwnNotes.js';
import { useNotesTrash } from '../usecase/useNotesTrash.js';
import { useWorldEntries } from '../usecase/useWorldEntries.js';
import { useQuestLines } from '../usecase/useQuestLines.js';
import { NODE_TYPE, clansOf, indexByKey } from '../adapter/worldTreeConverter.js';
import WorldTreePanel from './WorldTreePanel.jsx';
import WorldNotePanel from './WorldNotePanel.jsx';
import NoteHitList from './NoteHitList.jsx';
import TrashPanel from './TrashPanel.jsx';
import NameDialog from './NameDialog.jsx';
import ClanMergeDialog from './ClanMergeDialog.jsx';
import NoteCascade from './NoteCascade.jsx';
import QuestLineDialog from './QuestLineDialog.jsx';
import './WorldPage.css';

const DISCARD_QUESTION = 'Die Änderungen an der offenen Notiz sind nicht gespeichert. Trotzdem wechseln?';

const NEW_ENTRY_TITLES = {
    [NODE_TYPE.FACTION]: 'Neue Fraktion',
    [NODE_TYPE.CITY]: 'Neue Stadt',
    [NODE_TYPE.VILLAGE]: 'Neues Dorf',
    [NODE_TYPE.SITE]: 'Neuer anderer Ort',
    [NODE_TYPE.BATTLEMAP]: 'Neue Battlemap',
    [NODE_TYPE.SHOP]: 'Neuer Shop',
    [NODE_TYPE.CLAN]: 'Neuer Clan',
    [NODE_TYPE.QUEST]: 'Neue Quest',
};

/** Ids of all notes in the nodes and below them (a deleted folder takes its notes with it). */
const noteIdsIn = (nodes) => [...indexByKey(nodes).values()]
    .filter((node) => node.type === NODE_TYPE.NOTE).map((node) => node.id);

/**
 * World view ("simplified Obsidian"): tree of the campaign and the own notes on the left, note in the middle,
 * search, backlinks and recycle bin on the right.
 */
export default function WorldPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef, VIEWPORT_GRID_OPTIONS);
    const navigate = useNavigate();
    const world = useWorldTree();
    const note = useWorldNote(world.reload);
    const search = useNoteSearch();
    const selection = useTreeSelection(world.nodesByKey);
    const trash = useNotesTrash(world.reloadFolders);
    useUnsavedChangesWarning(note.isDirty);

    // Switching the note must not lose unsaved text silently.
    const confirmed = useCallback(
        (open) => (target) => { if (!note.isDirty || window.confirm(DISCARD_QUESTION)) open(target); },
        [note.isDirty],
    );

    // options.edit: open in edit mode (new note). Without unsaved changes the confirmation is skipped.
    const openNode = useCallback((node, options) => {
        const open = () => (node.type === NODE_TYPE.NOTE
            ? note.openNote({ id: node.id, title: node.name }, options)
            : note.openEntity(node, options));
        if (!note.isDirty || window.confirm(DISCARD_QUESTION)) open();
    }, [note]);

    const ownNoteHooks = useMemo(() => ({
        onCreatedNote: (created, options) => openNode({ type: NODE_TYPE.NOTE, id: created.id, name: created.title }, options),
        onRenamed: (node, name) => { if (node.type === NODE_TYPE.NOTE) note.retitle(node.id, name); },
        onTrashed: (nodes) => { note.closeIfAmong(noteIdsIn(nodes)); selection.clear(); },
        onTrashChanged: trash.reload,
    }), [openNode, note, selection, trash.reload]);
    const ownNotes = useOwnNotes(world, ownNoteHooks);
    const openNewEntry = useCallback((node) => openNode(node, { edit: true }), [openNode]);
    const entryHooks = useMemo(() => ({
        onRenamed: note.retitleEntity,
        onDeleted: note.closeEntity,
    }), [note]);
    const entries = useWorldEntries(world, openNewEntry, entryHooks);
    const questLines = useQuestLines(world, openNode);

    const menuActions = {
        open: openNode,
        navigate,
        copyWikiLink: (node) => navigator.clipboard.writeText(`[[${node.name}]]`),
        newNote: ownNotes.newNote,
        newFolder: ownNotes.newFolder,
        rename: ownNotes.startRename,
        trash: ownNotes.trash,
        expandAll: world.expandAll,
        collapseAll: world.collapseAll,
        createEntry: entries.createEntry,
        renameEntry: entries.startRename,
        deleteEntry: entries.remove,
        newFactionFolder: ownNotes.newFactionFolder,
        mergeClan: entries.startMerge,
        releaseCoreClan: entries.releaseCore,
        createRandomNpc: entries.createRandomNpc,
        editQuestLine: questLines.editOrder,
        writeQuestLineIndex: questLines.writeIndexNote,
        clearSelection: selection.clear,
    };

    return (
        <>
            <div ref={gridRef} className="grid-stack world-page">
                <GridItem title="Welt-Baum" x="0" y="0" w="2" h="13" contentClassName="world-panel">
                    <WorldTreePanel
                        world={world}
                        selection={selection}
                        ownNotes={ownNotes}
                        entries={entries}
                        messages={[questLines.message]}
                        openedNote={note.selection}
                        onOpen={openNode}
                        menuActions={menuActions}
                    />
                </GridItem>

                <GridItem title="Notiz" x="2" y="0" w="8" h="13" contentClassName="world-panel">
                    <WorldNotePanel
                        key={note.selection ? `${note.selection.entity?.type ?? 'NOTE'}-${note.selection.entity?.id ?? note.selection.noteId}` : 'none'}
                        note={note}
                        onWikiLink={confirmed(note.openWikiLink)}
                        campaignId={world.campaignId}
                        onEntryChanged={world.reload}
                    />
                </GridItem>

                <GridItem title="Suche und Verweise" x="10" y="0" w="2" h="13" contentClassName="world-panel world-side-column">
                    <section>
                        <h3>Suche</h3>
                        <input
                            type="search"
                            value={search.text}
                            onChange={(event) => search.setText(event.target.value)}
                            placeholder="In allen Notizen suchen"
                        />
                        {search.isActive && (
                            <NoteHitList hits={search.hits} emptyText={search.loading ? 'Suche...' : 'Keine Treffer'} onOpen={confirmed(note.openNote)} />
                        )}
                    </section>
                    <NoteCascade nodes={world.nodes} onOpen={(node) => openNode(node, { edit: !node.noteId })} onCreateInFolder={ownNotes.newNote} />
                    <section>
                        <h3>Verweise auf diese Notiz</h3>
                        <NoteHitList hits={note.backlinks} emptyText="Keine Verweise" onOpen={confirmed(note.openNote)} />
                    </section>
                    <TrashPanel trash={trash} />
                </GridItem>
            </div>

            {questLines.editedLine && (
                <QuestLineDialog
                    line={questLines.editedLine}
                    onSave={questLines.saveOrder}
                    onWriteIndex={questLines.writeIndexNote}
                    onCancel={questLines.cancelOrder}
                />
            )}
            {entries.mergeTarget && (
                <ClanMergeDialog
                    faction={entries.mergeTarget}
                    clans={clansOf(world.nodes)}
                    onConfirm={entries.confirmMerge}
                    onCancel={entries.cancelMerge}
                />
            )}
            {entries.pendingEntry && (
                <NameDialog
                    title={entries.pendingEntry.kind === 'RELIGIOUS' ? 'Neue Religion' : NEW_ENTRY_TITLES[entries.pendingEntry.type]}
                    onConfirm={entries.confirmEntry}
                    onCancel={entries.cancelEntry}
                />
            )}
        </>
    );
}
