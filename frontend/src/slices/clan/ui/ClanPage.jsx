import { useRef, useState } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import SelectList from '@/core/ui/select-list/SelectList.jsx';
import { SINGLE_COLUMN_WIDTH, useGridStack, STATIC_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';
import { useClanBoard } from '../usecase/useClanBoard.js';
import ClanDetails from './ClanDetails.jsx';
import ClanMembersTable from './ClanMembersTable.jsx';
import ClanCreateModal from './ClanCreateModal.jsx';
import ImageGallery from '@/slices/gallery/ui/ImageGallery.jsx';
import { IMAGE_SUBJECT } from '@/slices/gallery/framework/api/galleryGateway.js';

const CLAN_GRID_OPTIONS = { ...STATIC_GRID_OPTIONS, cellHeight: 90 };
const PHONE_QUERY = `(max-width: ${SINGLE_COLUMN_WIDTH - 1}px)`;

export default function ClanPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef, CLAN_GRID_OPTIONS);
    const board = useClanBoard();
    const detailsRef = useRef(null);
    const [creating, setCreating] = useState(false);
    // On a phone the details stand below the clan list: show them after a choice.
    const selectClan = (clan) => {
        board.selectClan(clan);
        // After the render: loading the members changes the height of the page, which stops a smooth scroll.
        if (window.matchMedia(PHONE_QUERY).matches) requestAnimationFrame(() => detailsRef.current?.scrollIntoView({ block: 'start' }));
    };

    const created = async (clanId) => {
        setCreating(false);
        await board.clanCreated(clanId);
    };

    return (
        <>
        {creating && <ClanCreateModal onCreated={created} onClose={() => setCreating(false)} />}
        <div className="grid-stack" ref={gridRef}>
            <GridItem x="0" y="0" w="2" h="12" contentStyle={{ padding: '1rem' }}>
                <div className="clan-list-head">
                    <h3>Clans</h3>
                    <button type="button" onClick={() => setCreating(true)}>Neuer Clan</button>
                </div>
                <SelectList
                    items={board.clans}
                    activeId={board.selectedClan?.id}
                    onSelect={selectClan}
                    getId={(clan) => clan.id}
                    getLabel={(clan) => clan.clan}
                />
            </GridItem>

            <GridItem x="3" y="0" w="9" h="2" contentClassName="clan-details-container">
                <div ref={detailsRef} className="clan-details-anchor">
                    <ClanDetails clan={board.selectedClan} refreshClan={board.refreshClan} onClanChanged={board.clanChanged} />
                </div>
            </GridItem>

            <GridItem x="2" y="0" w="1" h="2" contentStyle={{ padding: '0.5rem', overflowY: 'auto' }}>
                <ImageGallery subject={IMAGE_SUBJECT.CLAN_CREST} subjectId={board.selectedClan?.id ?? null} title="Wappen" single
                    emptyText="Kein Wappen." />
            </GridItem>

            <GridItem x="2" y="2" w="10" h="10" contentClassName="mitglieder-container">
                <ClanMembersTable clan={board.selectedClan} />
            </GridItem>
        </div>
        </>
    );
}
