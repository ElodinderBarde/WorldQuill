import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useNotesPage } from '../usecase/useNotesPage.js';
import FolderTree from './sidebar/FolderTree.jsx';
import NoteEditor from './editor/NoteEditor.jsx';
import InfoTextPanel from '@/slices/info/ui/InfoTextPanel.jsx';
import { useInfoText } from '@/slices/info/usecase/useInfoText.js';
import { INFO_TEXT_KEY } from '@/slices/info/framework/api/infoGateway.js';
import { operatorText } from '../usecase/operatorTexts.js';
import { useGuide } from '@/slices/guide/usecase/useGuide.js';
import { getGuidePageByTitle } from '@/slices/guide/framework/api/guideGateway.js';
import GuidePagePanel from '@/slices/guide/ui/GuidePagePanel.jsx';
import '@/slices/guide/ui/Guide.css';
import './NotesPage.css';
import './sidebar/Sidebar.css';

export default function NotesPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const page = useNotesPage();
    // Only ADMIN may edit the operator texts; the answer of the text says it.
    const isOperator = useInfoText(INFO_TEXT_KEY.IN_WORK).text.editable;
    const operatorEntry = isOperator ? operatorText(page.operatorTextKey) : null;
    const guide = useGuide();
    const selectGuidePageById = (id) => page.selectGuidePage(findGuidePage(guide.tree, id));
    // A wiki link in the guide opens a guide page; without one with this title a note.
    const openGuideLink = async (title) => {
        try {
            page.selectGuidePage(await getGuidePageByTitle(title));
        } catch {
            page.openWikiLink(title);
        }
    };
    const guideChanged = async (saved) => {
        await guide.reload();
        page.selectGuidePage(saved);
    };

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem x="0" y="0" w="3" h="12">
                <div className="sidebar">
                    <FolderTree onSelectFolder={page.selectFolder} onSelectNote={page.selectNote} selectedNoteId={page.selectedNoteId}
                                operatorTexts={isOperator ? { selectedKey: page.operatorTextKey, onSelect: page.selectOperatorText } : null}
                                guide={{ guide, selectedPage: page.guidePage, onSelectPage: selectGuidePageById }} />
                </div>
            </GridItem>

            <GridItem x="3" y="0" w="9" h="12">
                {page.guidePage ? (
                    <GuidePagePanel key={page.guidePage.id} pageId={page.guidePage.id} editable={guide.editable}
                                    onWikiLink={openGuideLink} onTreeChanged={guideChanged} />
                ) : operatorEntry ? (
                    <div className="note-editor operator-text">
                        <InfoTextPanel key={operatorEntry.key} textKey={operatorEntry.key} title={operatorEntry.title}
                                       todoForm={operatorEntry.todoForm} removable={operatorEntry.removable} />
                    </div>
                ) : (
                    <NoteEditor note={page.selectedNote} refreshNotes={page.refreshNote} openWikiLink={page.openWikiLink} />
                )}
            </GridItem>
        </div>
    );
}

/** Page { id, folderPath, title } of the guide tree with this id, or null. */
function findGuidePage(folder, id) {
    return folder.pages.find((entry) => entry.id === id)
        ?? folder.folders.reduce((found, child) => found ?? findGuidePage(child, id), null);
}
