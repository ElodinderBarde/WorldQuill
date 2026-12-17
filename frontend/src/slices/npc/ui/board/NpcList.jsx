import EntityList from '@/core/ui/list/EntityList.jsx';
import { symbolLabel } from '../../usecase/npcSymbols.js';

const NPC_COLUMNS = [
    { key: 'name', label: 'Name', render: (npc) => [npc.firstname, npc.lastname].filter(Boolean).join(' ') || '-', phoneOnly: true },
    { key: 'firstname', label: 'Vorname', phoneHidden: true },
    { key: 'lastname', label: 'Nachname', phoneHidden: true },
    { key: 'race', label: 'Volk' },
    { key: 'age', label: 'Alter', phoneHidden: true },
    { key: 'class', label: 'Klasse / Subklasse', render: (npc) => `${npc.npcClass ?? '-'} / ${npc.subclass ?? '-'}` },
    { key: 'level', label: 'Level', phoneHidden: true },
    { key: 'clan', label: 'Clan' },
    { key: 'clanPosition', label: 'Clan-Position', phoneHidden: true },
    { key: 'shopRelation', label: 'Standort' },
    { key: 'pictureUrl', label: 'Bild', render: (npc) => (npc.pictureUrl ? '✅' : '❌'), phoneHidden: true },
    { key: 'symbol', label: 'Symbol', render: (npc) => (npc.symbol ? symbolLabel(npc.symbol) ?? npc.symbol : '🧍‍♂️'), phoneHidden: true },
];

const CHECK_COLUMN_WIDTH = '2.5rem';

/** Bulk actions above the list: checked NPCs, all filtered NPCs, NPCs without place. */
function NpcBulkBar({ bulk, totalItems }) {
    return (
        <div className="npc-bulk-bar">
            <span>{bulk.checked.size} ausgewählt</span>
            <button type="button" onClick={bulk.deleteChecked} disabled={bulk.busy || bulk.checked.size === 0}>Ausgewählte löschen</button>
            <button type="button" onClick={bulk.deleteFiltered} disabled={bulk.busy || totalItems === 0}>Alle gefilterten löschen</button>
            <button type="button" onClick={bulk.placeUnplaced} disabled={bulk.busy || totalItems === 0}
                title="NPCs ohne Aufenthaltsort bekommen einen zufälligen Ort ihrer Welt">Ohne Ort zuordnen</button>
        </div>
    );
}

export default function NpcList({ npcs, totalItems, hasMore, loadingMore, onLoadMore, selectedNpc, onSelect, onDoubleClick, bulk }) {
    if (!Array.isArray(npcs)) return <div>Fehler: Keine gültigen Daten</div>;

    const checkColumn = {
        key: 'check',
        label: <input type="checkbox" aria-label="Alle geladenen auswählen" onChange={bulk.toggleAll}
            checked={npcs.length > 0 && npcs.every((npc) => bulk.checked.has(npc.npcId))} />,
        width: CHECK_COLUMN_WIDTH,
        render: (npc) => (
            <input type="checkbox" aria-label="NPC auswählen" checked={bulk.checked.has(npc.npcId)}
                onClick={(event) => event.stopPropagation()} onChange={() => bulk.toggle(npc.npcId)} />
        ),
    };

    return (
        <div className="npc-list">
            <h3>NPC-Liste ({npcs.length} von {totalItems})</h3>
            <NpcBulkBar bulk={bulk} totalItems={totalItems} />
            <EntityList
                rows={npcs}
                columns={[checkColumn, ...NPC_COLUMNS]}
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
