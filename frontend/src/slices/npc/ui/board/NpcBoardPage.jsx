import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import PhoneSheet from '@/core/ui/layout/PhoneSheet.jsx';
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
    const { openNpc, openNpcCreate, openGenerator } = useNpcNavigation();

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem id="npcActions" title="Neuer NPC" x="9" y="0" w="3" h="1">
                <div className="npc-actions">
                    <button type="button" onClick={openNpcCreate}>NPC erstellen</button>
                    <button type="button" onClick={openGenerator}>Generator</button>
                </div>
            </GridItem>

            <GridItem id="npcDetail" x="9" y="1" w="3" h="5">
                <PhoneSheet open={Boolean(board.selected)} onClose={() => board.select(null)}>
                    <NpcDetail npc={board.selected} />
                </PhoneSheet>
            </GridItem>

            <GridItem id="npcFilter" x="0" y="0" w="9" h="1">
                <NpcFilterPanel filters={board.filters} onChange={board.changeFilter} />
            </GridItem>

            <GridItem id="npcList" x="0" y="1" w="9" h="10">
                <NpcList
                    npcs={board.npcs}
                    totalItems={board.totalItems}
                    hasMore={board.hasNext}
                    loadingMore={board.loading}
                    onLoadMore={board.loadMore}
                    selectedNpc={board.selected}
                    onSelect={board.select}
                    onDoubleClick={(npc) => openNpc(npc.npcId)}
                    bulk={board.bulk}
                />
            </GridItem>

            <GridItem id="npcNotes" x="9" y="6" w="3" h="5">
                <NpcNotes npc={board.selected} />
            </GridItem>
        </div>
    );
}
