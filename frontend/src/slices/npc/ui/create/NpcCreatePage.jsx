import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useNpcCreate } from '../../usecase/useNpcCreate.js';
import { NPC_PLACEHOLDER_IMAGE } from '../../adapter/npcViewConverter.js';
import NpcSummaryCard from '../summary/NpcSummaryCard.jsx';
import CreateOptions from './CreateOptions.jsx';
import '../board/NpcBoard.css';

function PlaceholderImage() {
    return (
        <>
            <img src={NPC_PLACEHOLDER_IMAGE} alt="NPC Platzhalter" className="npc-placeholder-img" />
            <div className="npc-image-actions">
                <button type="button" disabled>Upload</button>
                <button type="button" disabled>Remove</button>
            </div>
        </>
    );
}

export default function NpcCreatePage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const npcCreate = useNpcCreate();

    return (
        <div ref={gridRef} className="grid-stack">
            <main style={{ padding: '2rem' }}>
                <h2>NPC Create</h2>
            </main>

            <GridItem id="createOption" x="0" y="0" w="9" h="8">
                <CreateOptions npcCreate={npcCreate} />
            </GridItem>

            <GridItem id="npcNotes" x="9" y="0" w="3" h="8">
                <NpcSummaryCard npc={npcCreate.npcDraft} media={<PlaceholderImage />} />
            </GridItem>
        </div>
    );
}
