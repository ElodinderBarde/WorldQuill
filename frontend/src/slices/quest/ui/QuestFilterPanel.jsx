import FilterPanel from '@/core/ui/filter/FilterPanel.jsx';
import { FILTER_FIELD_TYPE } from '@/core/ui/filter/filterFieldType.js';
import { toOptions } from '@/core/usecase/text.js';
import { QUEST_STATUS } from '../adapter/questConverter.js';

const STATUS_OPTIONS = [
    { value: QUEST_STATUS.OPEN, label: 'Offen' },
    { value: QUEST_STATUS.COMPLETED, label: 'Abgeschlossen' },
];

export default function QuestFilterPanel({ options, values, onChange }) {
    const fields = [
        { name: 'name', label: 'Name:', options: toOptions(options.names) },
        { name: 'questreihe', label: 'Questreihe:', options: options.lines },
        { name: 'gruppe', label: 'Gruppe:', type: FILTER_FIELD_TYPE.TEXT },
        { name: 'ort', label: 'Ort:', emptyLabel: 'Alle Ortschaften', options: options.locations, keepOrder: true },
        { name: 'status', label: 'Status:', options: STATUS_OPTIONS, keepOrder: true },
    ];

    return (
        <FilterPanel
            title=" Questfilter"
            fields={fields}
            values={values}
            onChange={onChange}
            className="quest-filter-container"
            fieldClassName="form-group-inline"
        />
    );
}
