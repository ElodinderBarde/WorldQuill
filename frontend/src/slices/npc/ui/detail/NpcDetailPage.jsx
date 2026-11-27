import { useRef } from 'react';
import { useParams } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useNpcDetail } from '../../usecase/useNpcDetail.js';
import NpcNotes from '../NpcNotes.jsx';
import NpcPicture from './NpcPicture.jsx';
import NpcStatsGrid from './NpcStatsGrid.jsx';
import NpcOptics from './NpcOptics.jsx';
import NpcPersonality from './NpcPersonality.jsx';
import './NpcDetailPage.css';

const CENTERED = { display: 'flex', alignItems: 'center', justifyContent: 'center' };

export default function NpcDetailPage() {
    const { npcId } = useParams();
    const { npc } = useNpcDetail(npcId);
    const gridRef = useRef(null);
    useGridStack(gridRef);

    return (
        <div ref={gridRef} className="grid-stack" style={{ minHeight: '800px' }}>
            <GridItem x="0" y="0" w="2" h="2" contentStyle={{ ...CENTERED, color: 'white' }}>
                <div>
                    {npc ? <h3>{npc.firstname} {npc.lastname}</h3> : <p>npc nicht gefunden</p>}
                    {npc && <p>{npc.gender}</p>}
                    {npc && <p>{npc.race}</p>}
                    {npc && <p>{npc.age} Jahre alt</p>}
                </div>
            </GridItem>

            <GridItem x="6" y="6" w="6" h="6" contentStyle={CENTERED}>
                {npc ? <NpcNotes npc={npc} className="notes-detail" /> : <p>Lade Notizen...</p>}
            </GridItem>

            <GridItem x="2" y="0" w="8" h="3" contentStyle={CENTERED}>
                <NpcPersonality npc={npc} />
            </GridItem>

            <GridItem x="10" y="0" w="2" h="3" contentStyle={CENTERED}>
                <NpcPicture npc={npc} />
            </GridItem>

            <GridItem x="2" y="3" w="4" h="6" contentStyle={CENTERED}>
                <NpcStatsGrid npc={npc} />
            </GridItem>

            <GridItem x="0" y="2" w="2" h="7" contentStyle={CENTERED}>
                <NpcOptics npc={npc} className="opticsContainer" />
            </GridItem>
        </div>
    );
}
