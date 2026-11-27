import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import SelectList from '@/core/ui/select-list/SelectList.jsx';
import { useGridStack, STATIC_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';
import { useClanBoard } from '../usecase/useClanBoard.js';
import ClanDetails from './ClanDetails.jsx';
import ClanMembersTable from './ClanMembersTable.jsx';

const CLAN_GRID_OPTIONS = { ...STATIC_GRID_OPTIONS, cellHeight: 90 };

export default function ClanPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef, CLAN_GRID_OPTIONS);
    const board = useClanBoard();

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem x="0" y="0" w="2" h="8" contentStyle={{ padding: '1rem' }}>
                <h3>Clans</h3>
                <SelectList
                    items={board.clans}
                    activeId={board.selectedClan?.id}
                    onSelect={board.selectClan}
                    getId={(clan) => clan.id}
                    getLabel={(clan) => clan.clan}
                />
            </GridItem>

            <GridItem x="2" y="0" w="10" h="2" contentClassName="clan-details-container">
                <ClanDetails clan={board.selectedClan} refreshClan={board.refreshClan} />
            </GridItem>

            <GridItem x="2" y="2" w="10" h="6" contentClassName="mitglieder-container">
                <ClanMembersTable clan={board.selectedClan} />
            </GridItem>
        </div>
    );
}
