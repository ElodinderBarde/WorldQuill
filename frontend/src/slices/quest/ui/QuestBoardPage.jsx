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
            cancelLabel="Schließen"
            lockBodyScroll
            overlayClassName="modal-portal-overlay"
            contentClassName="min-w-[600px] h-[400px] p-2 border rounded resize-none"
            textareaClassName="w-full h-64 p-2 border rounded resize-none"
            buttonRowClassName="flex justify-between mt-4"
            saveButtonClassName="bg-primary text-primary-foreground px-4 py-2 rounded hover:opacity-90"
            cancelButtonClassName="bg-secondary text-secondary-foreground px-4 py-2 rounded hover:opacity-90"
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
                    />
                </GridItem>

                <GridItem x="10" y="0" w="2" h="11" contentStyle={{ overflowY: 'auto' }}>
                    <QuestLinePanel lines={board.lines} selectedLineId={board.selectedLineId} onSelect={board.selectLine} />
                </GridItem>

                <GridItem x="0" y="0" w="1" h="11">
                    <QuestCreateForm />
                </GridItem>
            </div>

            {board.notesQuest && <QuestNotesModal quest={board.notesQuest} onClose={board.closeNotes} />}
        </>
    );
}
