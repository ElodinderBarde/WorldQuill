import EntityList from '@/core/ui/list/EntityList.jsx';
import { symbolLabel } from '../../usecase/npcSymbols.js';

const NPC_COLUMNS = [
    { key: 'firstname', label: 'Vorname' },
    { key: 'lastname', label: 'Nachname' },
    { key: 'race', label: 'Volk' },
    { key: 'age', label: 'Alter' },
    { key: 'class', label: 'Klasse / Subklasse', render: (npc) => `${npc.npcClass ?? '-'} / ${npc.subclass ?? '-'}` },
    { key: 'level', label: 'Level' },
    { key: 'clan', label: 'Clan' },
    { key: 'clanPosition', label: 'Clan-Position' },
    { key: 'shopRelation', label: 'Standort' },
    { key: 'pictureUrl', label: 'Bild', render: (npc) => (npc.pictureUrl ? '✅' : '❌') },
    { key: 'symbol', label: 'Symbol', render: (npc) => (npc.symbol ? symbolLabel(npc.symbol) ?? npc.symbol : '🧍‍♂️') },
];

export default function NpcList({ npcs, totalItems, hasMore, loadingMore, onLoadMore, selectedNpc, onSelect, onDoubleClick }) {
    if (!Array.isArray(npcs)) return <div>Fehler: Keine gültigen Daten</div>;

    return (
        <div className="npc-list">
            <h3>NPC-Liste ({npcs.length} von {totalItems})</h3>
            <EntityList
                rows={npcs}
                columns={NPC_COLUMNS}
                getRowKey={(npc) => npc.npcId}
                onSelect={onSelect}
                onDoubleClick={onDoubleClick}
                isSelected={(npc) => selectedNpc?.npcId === npc.npcId}
                emptyText={null}
                className="npc-list__table"
                tableClassName="npc-table"
                rowClassName="npc-row"
                onLoadMore={onLoadMore}
                hasMore={hasMore}
                loadingMore={loadingMore}
            />
        </div>
    );
}
