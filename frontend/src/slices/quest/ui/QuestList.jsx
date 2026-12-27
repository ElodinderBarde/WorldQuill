import { useNavigate } from 'react-router-dom';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import EntityList from '@/core/ui/list/EntityList.jsx';
import { getQuestDisplayName, getQuestLocation, isQuestCompleted, questRewardText } from '../adapter/questConverter.js';
import { canActivateQuest, isInSeries } from '../usecase/questFilter.js';

// The board table has a fixed layout (equal columns): the button columns get the width of their button.
const STATUS_COLUMN_WIDTH = '8.5rem';
const ACTIVE_COLUMN_WIDTH = '4.5rem';
const NOTES_COLUMN_WIDTH = '7rem';
const REMOVE_COLUMN_WIDTH = '3rem';
const EDIT_COLUMN_WIDTH = '3rem';

/** Start and end condition below the description, when set. */
function QuestDescription({ quest }) {
    return (
        <>
            {quest.description}
            {quest.startCondition && <div className="quest-condition"><strong>Start:</strong> {quest.startCondition}</div>}
            {quest.endCondition && <div className="quest-condition"><strong>Ende:</strong> {quest.endCondition}</div>}
        </>
    );
}

// Controls in a row keep their own double click (for example "Abgeschlossen" reopens the quest).
const ROW_CONTROLS = 'button, input, select, textarea, a, [data-row-action]';

/** Board of the quests. As in the NPC list, a double click on a row opens the detail page. */
export default function QuestList({ quests, onToggleActive, onComplete, onReopen, onOpenNotes, onEdit, onRemove }) {
    const currency = useCurrency();
    const navigate = useNavigate();
    const openDetail = (quest, event) => {
        if (event?.target instanceof Element && event.target.closest(ROW_CONTROLS)) return;
        navigate(`/quests/${quest.questID}`);
    };
    const columns = [
        {
            key: 'status',
            label: 'Status',
            width: STATUS_COLUMN_WIDTH,
            className: 'text-center',
            render: (quest) => (isQuestCompleted(quest) ? (
                <p data-row-action onDoubleClick={() => onReopen(quest)} className="text-muted-foreground cursor-pointer" title="Doppelklick zum Reaktivieren">
                    Abgeschlossen
                </p>
            ) : (
                <button type="button" onClick={() => onComplete(quest)}
                    className="bg-primary text-primary-foreground px-2 py-1 rounded hover:opacity-90 whitespace-nowrap">
                    Abschliessen
                </button>
            )),
        },
        {
            key: 'active',
            label: 'Aktiv',
            width: ACTIVE_COLUMN_WIDTH,
            className: 'text-center',
            render: (quest) => (isQuestCompleted(quest) ? (
                <span className="text-muted-foreground">–</span>
            ) : (
                <input type="checkbox" checked={quest.active} onChange={() => onToggleActive(quest)}
                    disabled={!canActivateQuest(quest, quests)} />
            )),
        },
        { key: 'name', label: 'Questname', render: getQuestDisplayName },
        { key: 'series', label: 'Reihe', render: (quest) => (isInSeries(quest) ? `#${quest.previousQuestId}` : '-') },
        { key: 'group', label: 'Gruppe', render: (quest) => quest.group || '-' },
        { key: 'reward', label: 'Belohnung', render: (quest) => questRewardText(quest, currency.format, '-') },
        { key: 'description', label: 'Beschreibung', render: (quest) => <QuestDescription quest={quest} /> },
        {
            key: 'notes',
            label: 'Notizen',
            width: NOTES_COLUMN_WIDTH,
            className: 'text-center',
            render: (quest) => (
                <button type="button" className="text-primary underline" onClick={() => onOpenNotes(quest)}>Notizen</button>
            ),
        },
        { key: 'location', label: 'Ort', render: (quest) => getQuestLocation(quest) || '-' },
        {
            key: 'edit',
            label: '',
            width: EDIT_COLUMN_WIDTH,
            className: 'text-center',
            render: (quest) => (
                <button type="button" className="quest-edit" title="Quest bearbeiten" aria-label="Quest bearbeiten"
                    onClick={() => onEdit(quest)}>✎</button>
            ),
        },
        {
            key: 'remove',
            label: '',
            width: REMOVE_COLUMN_WIDTH,
            className: 'text-center',
            render: (quest) => (
                <button type="button" className="quest-remove" title="Quest entfernen" aria-label="Quest entfernen"
                    onClick={() => onRemove(quest)}>✕</button>
            ),
        },
    ];

    return (
        <EntityList
            rows={quests}
            columns={columns}
            getRowKey={(quest) => quest.questID}
            onDoubleClick={openDetail}
            emptyText={null}
            className="p-4"
            tableClassName="board-table"
            rowClassName="quest-row"
        />
    );
}
