import EntityList from '@/core/ui/list/EntityList.jsx';
import { toShiftableLabel } from '../adapter/monsterConverter.js';

const MONSTER_COLUMNS = [
    {
        key: 'name',
        label: 'Name',
        render: (monster) => <><strong>{monster.name ?? '-'}</strong>{monster.hidden && <span className="rq-hint"> (ausgeblendet)</span>}</>,
    },
    { key: 'challengeRating', label: 'Herausforderungsgrad' },
    { key: 'keyword', label: 'Schlagworte' },
    { key: 'isShiftable', label: 'Shiftable', render: toShiftableLabel },
];

export default function MonsterList({ monsters, onSelect, onDoubleClick }) {
    return (
        <EntityList
            rows={monsters}
            columns={MONSTER_COLUMNS}
            onSelect={onSelect}
            onDoubleClick={onDoubleClick}
            emptyText="Keine Monster vorhanden"
        />
    );
}
