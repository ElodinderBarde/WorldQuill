import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useNpcBoard } from '../../usecase/useNpcBoard.js';
import { useNpcNavigation } from '../../usecase/useNpcNavigation.js';
import NpcFilterPanel from './NpcFilterPanel.jsx';
import NpcList from './NpcList.jsx';
import NpcDetail from './NpcDetail.jsx';
import NpcNotes from '../NpcNotes.jsx';
import './NpcBoard.css';

export default function NpcBoardPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const board = useNpcBoard();
    const { openNpc, openNpcCreate } = useNpcNavigation();

    return (
        <div ref={gridRef} className="grid-stack">
            <main style={{ padding: '2rem' }}>
                <h2>NPC Page</h2>
            </main>

            <GridItem id="npcDetail" x="9" y="6" w="3" h="6">
                <NpcDetail npc={board.selected} />
            </GridItem>

            <GridItem id="npcFilter" x="0" y="0" w="9" h="1">
                <NpcFilterPanel filters={board.filters} onChange={board.changeFilter} onCreateNpc={openNpcCreate} />
            </GridItem>

            <GridItem id="npcList" x="0" y="1" w="9" h="7.5">
                <NpcList
                    npcs={board.npcs}
                    totalItems={board.totalItems}
                    hasMore={board.hasNext}
                    loadingMore={board.loading}
                    onLoadMore={board.loadMore}
                    selectedNpc={board.selected}
                    onSelect={board.select}
                    onDoubleClick={(npc) => openNpc(npc.npcId)}
                />
            </GridItem>

            <GridItem id="npcNotes" x="9" y="6" w="3" h="2.5">
                <NpcNotes npc={board.selected} />
            </GridItem>
        </div>
    );
}
