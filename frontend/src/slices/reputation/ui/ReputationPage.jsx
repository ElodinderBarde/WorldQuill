import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useReputation } from '../usecase/useReputation.js';
import { useGraphLayout } from '../usecase/useGraphLayout.js';
import ReputationMatrix from './ReputationMatrix.jsx';
import ReputationChangePanel from './ReputationChangePanel.jsx';
import ReputationHistory from './ReputationHistory.jsx';
import ClanRelationEditor from './ClanRelationEditor.jsx';
import RelationGraph from './RelationGraph.jsx';
import ClanFactionPanel from './ClanFactionPanel.jsx';
import './Reputation.css';

function Panel({ title, children }) {
    return (
        <div className="reputation-panel">
            <h2>{title}</h2>
            {children}
        </div>
    );
}

/** Reputation of the party and of the player characters with the clans, and the relations between the clans. */
export default function ReputationPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const reputation = useReputation();
    const graphLayout = useGraphLayout();

    return (
        <div ref={gridRef} className="grid-stack">
            <GridItem id="reputationMatrix" x="2" y="0" w="5" h="6">
                <Panel title="Ruf"><ReputationMatrix reputation={reputation} /></Panel>
            </GridItem>
            <GridItem id="reputationChange" x="7" y="0" w="5" h="4">
                <Panel title="Ruf ändern"><ReputationChangePanel reputation={reputation} /></Panel>
            </GridItem>
            <GridItem id="clanRelations" x="0" y="6" w="3" h="7">
                <Panel title="Beziehungen zwischen Clans"><ClanRelationEditor reputation={reputation} /></Panel>
            </GridItem>
            <GridItem id="reputationHistory" x="7" y="4" w="5" h="9">
                <Panel title="Verlauf"><ReputationHistory reputation={reputation} /></Panel>
            </GridItem>
            <GridItem id="relationGraph" x="3" y="6" w="4" h="7">
                <Panel title="Beziehungen als Grafik">
                    <RelationGraph clans={reputation.clans} factions={reputation.factions} relations={reputation.relations}
                                   layout={graphLayout}
                                   onSelect={reputation.selectGraphNode} />
                </Panel>
            </GridItem>
            <GridItem id="clanFactions" x="0" y="0" w="2" h="6">
                <Panel title="Clans und Fraktionen"><ClanFactionPanel reputation={reputation} /></Panel>
            </GridItem>
        </div>
    );
}
