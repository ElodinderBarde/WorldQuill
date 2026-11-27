import { useCallback } from 'react';
import { useUnsavedChangesWarning } from '@/core/adapter/hooks/useUnsavedChangesWarning.js';
import { useWorldTree } from '../usecase/useWorldTree.js';
import { useWorldNote } from '../usecase/useWorldNote.js';
import { useNoteSearch } from '../usecase/useNoteSearch.js';
import WorldTreePanel from './WorldTreePanel.jsx';
import WorldNotePanel from './WorldNotePanel.jsx';
import NoteHitList from './NoteHitList.jsx';
import './WorldPage.css';

const DISCARD_QUESTION = 'Die Änderungen an der offenen Notiz sind nicht gespeichert. Trotzdem wechseln?';

/**
 * World view ("simplified Obsidian"): tree of the campaign on the left, note in the middle,
 * search and backlinks on the right. The styling follows with the UI redesign.
 */
export default function WorldPage() {
    const world = useWorldTree();
    const note = useWorldNote(world.reload);
    const search = useNoteSearch();
    useUnsavedChangesWarning(note.isDirty);

    // Switching the note must not lose unsaved text silently.
    const confirmed = useCallback(
        (open) => (target) => { if (!note.isDirty || window.confirm(DISCARD_QUESTION)) open(target); },
        [note.isDirty],
    );

    return (
        <div className="world-page">
            <aside className="world-column world-tree-column">
                <WorldTreePanel
                    campaigns={world.campaigns}
                    campaignId={world.campaignId}
                    onSelectCampaign={world.selectCampaign}
                    tree={world.tree}
                    loading={world.loading}
                    selectedEntity={note.selection?.entity}
                    onSelectEntity={confirmed(note.openEntity)}
                />
            </aside>

            <main className="world-column world-note-column">
                <WorldNotePanel note={note} onWikiLink={confirmed(note.openWikiLink)} />
            </main>

            <aside className="world-column world-side-column">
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
                <section>
                    <h3>Verweise auf diese Notiz</h3>
                    <NoteHitList hits={note.backlinks} emptyText="Keine Verweise" onOpen={confirmed(note.openNote)} />
                </section>
            </aside>
        </div>
    );
}
