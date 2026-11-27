import EntityList from '@/core/ui/list/EntityList.jsx';
import { getQuestDisplayName, getQuestLocation, isQuestCompleted, questGold, questItem } from '../adapter/questConverter.js';
import { canActivateQuest, isInSeries } from '../usecase/questFilter.js';

export default function QuestList({ quests, onToggleActive, onComplete, onReopen, onOpenNotes }) {
    const columns = [
        {
            key: 'status',
            label: 'Status',
            className: 'text-center',
            render: (quest) => (isQuestCompleted(quest) ? (
                <p onDoubleClick={() => onReopen(quest)} className="text-gray-500 cursor-pointer" title="Doppelklick zum Reaktivieren">
                    Abgeschlossen
                </p>
            ) : (
                <button type="button" onClick={() => onComplete(quest)}
                    className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600">
                    Abschließen
                </button>
            )),
        },
        {
            key: 'active',
            label: 'Aktiv',
            className: 'text-center',
            render: (quest) => (isQuestCompleted(quest) ? (
                <span className="text-gray-400">–</span>
            ) : (
                <input type="checkbox" checked={quest.active} onChange={() => onToggleActive(quest)}
                    disabled={!canActivateQuest(quest, quests)} />
            )),
        },
        { key: 'name', label: 'Questname', render: getQuestDisplayName },
        { key: 'series', label: 'Reihe', render: (quest) => (isInSeries(quest) ? `#${quest.previousQuestId}` : '-') },
        { key: 'group', label: 'Gruppe', render: (quest) => quest.group || '-' },
        { key: 'gold', label: 'Gold', render: (quest) => `${questGold(quest)}g` },
        { key: 'item', label: 'Item', render: questItem },
        { key: 'description', label: 'Beschreibung', render: (quest) => quest.description },
        {
            key: 'notes',
            label: 'Notizen',
            className: 'text-center',
            render: (quest) => (
                <button type="button" className="text-blue-600 underline" onClick={() => onOpenNotes(quest)}>Notizen</button>
            ),
        },
        { key: 'location', label: 'Ort', render: (quest) => getQuestLocation(quest) || '-' },
    ];

    return (
        <EntityList
            rows={quests}
            columns={columns}
            getRowKey={(quest) => quest.questID}
            emptyText={null}
            className="p-4"
            tableClassName="w-full border-collapse border border-gray-300"
            rowClassName=""
        />
    );
}
