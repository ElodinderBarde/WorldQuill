import BoardLayout from '@/core/ui/board/BoardLayout.jsx';
import BoardForm from '@/core/ui/board/BoardForm.jsx';
import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import EntityList from '@/core/ui/list/EntityList.jsx';
import DetailPanel from '@/core/ui/detail/DetailPanel.jsx';
import { toOptions } from '@/core/usecase/text.js';
import { useTestBoard } from '../usecase/useTestBoard.js';

// Shows how the generic core board components work together.
const TYPE_VALUES = ['Humanoid', 'Drache', 'Untot'];
const HG_VALUES = [1, 2, 10];

const FILTER_FIELDS = [
    { name: 'type', label: 'Typ', options: toOptions(TYPE_VALUES) },
    { name: 'hg', label: 'HG', options: toOptions(HG_VALUES) },
];

const FORM_FIELDS = [
    { key: 'name', label: 'Name' },
    { key: 'hg', label: 'HG', type: 'number' },
    { key: 'type', label: 'Typ', type: 'select', options: TYPE_VALUES },
];

const COLUMNS = [
    { key: 'name', label: 'Name' },
    { key: 'hg', label: 'HG' },
    { key: 'type', label: 'Typ' },
];

const DETAIL_FIELDS = [
    { key: 'name', label: 'Name' },
    { key: 'hg', label: 'Herausforderungsgrad' },
    { key: 'type', label: 'Typ' },
];

export default function TestBoardPage() {
    const board = useTestBoard();

    return (
        <BoardLayout
            form={<BoardForm config={FORM_FIELDS} onSubmit={board.create} />}
            filter={<FilterPanel title="Filter" fields={FILTER_FIELDS} values={board.filters} onChange={board.setFilter} />}
            list={<EntityList rows={board.monsters} columns={COLUMNS} onSelect={board.select} onDoubleClick={board.clear} />}
            detail={<DetailPanel data={board.selected} fields={DETAIL_FIELDS} />}
            hasSelection={Boolean(board.selected)}
            onClose={board.clear}
        />
    );
}
