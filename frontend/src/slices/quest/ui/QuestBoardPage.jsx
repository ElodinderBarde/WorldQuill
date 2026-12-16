import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import NotesModal from '@/core/ui/notes/NotesModal.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useQuestBoard } from '../usecase/useQuestBoard.js';
import { useQuestBoardNotes } from '../usecase/useQuestNotes.js';
import QuestFilterPanel from './QuestFilterPanel.jsx';
import QuestList from './QuestList.jsx';
import QuestCreateForm from './QuestCreateForm.jsx';
import QuestLinePanel from './QuestLinePanel.jsx';
import './QuestBoard.css';

function QuestNotesModal({ quest, onClose }) {
    const notes = useQuestBoardNotes(quest, onClose);

    return (
        <NotesModal
            title="Notizen zur Quest"
            value={notes.text}
            onChange={notes.setText}
            onSave={notes.save}
            onClose={onClose}
            cancelLabel="Schliessen"
            lockBodyScroll
        />
    );
}

export default function QuestBoardPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const board = useQuestBoard();

    return (
        <>
            <div className="grid-stack" ref={gridRef}>
                <GridItem x="1" y="0" w="9" h="1">
                    <QuestFilterPanel options={board.filterOptions} values={board.filters} onChange={board.setFilter} />
                </GridItem>

                <GridItem x="1" y="1" w="9" h="10">
                    <QuestList
                        quests={board.quests}
                        onToggleActive={board.toggleActive}
                        onComplete={board.complete}
                        onRemove={board.remove}
                        onReopen={board.reopen}
                        onOpenNotes={board.openNotes}
                        onEdit={board.edit}
                    />
                </GridItem>

                <GridItem x="10" y="0" w="2" h="11" contentStyle={{ overflowY: 'auto' }}>
                    <QuestLinePanel lines={board.lines} selectedLineId={board.selectedLineId} onSelect={board.selectLine} />
                </GridItem>

                <GridItem x="0" y="0" w="1" h="11">
                    <QuestCreateForm editedQuest={board.editedQuest} onSaved={board.editSaved} onCancel={board.endEditing} />
                </GridItem>
            </div>

            {board.notesQuest && <QuestNotesModal quest={board.notesQuest} onClose={board.closeNotes} />}
        </>
    );
}
