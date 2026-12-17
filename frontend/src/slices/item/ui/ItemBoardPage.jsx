import BoardLayout from '@/core/ui/board/BoardLayout.jsx';
import { useItemBoard } from '../usecase/useItemBoard.js';
import { useItemLookups } from '../usecase/useItemLookups.js';
import ItemForm from './ItemForm.jsx';
import ItemFilterPanel from './ItemFilterPanel.jsx';
import ItemList from './ItemList.jsx';
import ItemDetail from './ItemDetail.jsx';

export default function ItemBoardPage() {
    const lookups = useItemLookups();
    const board = useItemBoard();

    return (
        <BoardLayout
            form={<ItemForm lookups={lookups} />}
            filter={<ItemFilterPanel lookups={lookups} values={board.filters} onChange={board.setFilter} showHiddenToggle />}
            list={<ItemList items={board.items} onSelect={board.select} onDoubleClick={board.clear} />}
            detail={<ItemDetail item={board.selected} hiding={board.hiding} pricing={board.pricing} customizing={board.customizing}
                                rarities={lookups.rarities} />}
            hasSelection={Boolean(board.selected)}
            onClose={board.clear}
        />
    );
}
