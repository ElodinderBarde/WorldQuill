import BoardLayout from '@/core/ui/board/BoardLayout.jsx';
import { useMonsterBoard } from '../usecase/useMonsterBoard.js';
import { useMonsterLookups } from '../usecase/useMonsterLookups.js';
import { usePdfViewer } from '../usecase/usePdfViewer.js';
import MonsterForm from './MonsterForm.jsx';
import MonsterFilterPanel from './MonsterFilterPanel.jsx';
import MonsterList from './MonsterList.jsx';
import MonsterDetail from './MonsterDetail.jsx';
import PdfViewer from './PdfViewer.jsx';

export default function MonsterBoardPage() {
    const lookups = useMonsterLookups();
    const board = useMonsterBoard();
    const pdf = usePdfViewer();

    return (
        <>
            <BoardLayout
                form={<MonsterForm books={lookups.books} />}
                filter={<MonsterFilterPanel lookups={lookups} values={board.filters} onChange={board.setFilter} />}
                list={<MonsterList monsters={board.monsters} onSelect={board.select} onDoubleClick={board.clear} />}
                detail={<MonsterDetail monster={board.selected} onOpenPdf={pdf.open} hiding={board.hiding} />}
                hasSelection={Boolean(board.selected)}
                onClose={board.clear}
                loading={board.loading}
                error={board.error}
            />
            {pdf.isOpen && <PdfViewer monster={pdf.pdfMonster} onClose={pdf.close} />}
        </>
    );
}
