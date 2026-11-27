import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useNotesPage } from '../usecase/useNotesPage.js';
import FolderTree from './sidebar/FolderTree.jsx';
import NoteEditor from './editor/NoteEditor.jsx';
import './NotesPage.css';
import './sidebar/Sidebar.css';

export default function NotesPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const page = useNotesPage();

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem x="0" y="0" w="3" h="12">
                <div className="sidebar">
                    <FolderTree onSelectFolder={page.selectFolder} onSelectNote={page.selectNote} selectedNoteId={page.selectedNoteId} />
                </div>
            </GridItem>

            <GridItem x="3" y="0" w="9" h="12">
                <NoteEditor note={page.selectedNote} refreshNotes={page.refreshNote} openWikiLink={page.openWikiLink} />
            </GridItem>
        </div>
    );
}
