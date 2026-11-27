import { useMemo, useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import EntityList from '@/core/ui/list/EntityList.jsx';
import { PRESET_FIELDS, presetCellValue, toColumnKey } from '../../adapter/presetFieldConfig.js';
import { filterPresetRows } from '../../usecase/presetRowFilter.js';

/** Table of preset entries for one form field, filtered by race, gender and search text. */
export default function PresetModal({ field, entries, selectedRaceId, selectedGenderId, onSelect, onClose }) {
    const [search, setSearch] = useState('');
    const { columns, filterKeys } = PRESET_FIELDS[field];
    const title = `${field} auswählen`;

    const rows = useMemo(
        () => filterPresetRows({ rows: entries, filterKeys, columns, title, selectedGenderId, selectedRaceId, search }),
        [entries, filterKeys, columns, title, selectedGenderId, selectedRaceId, search]
    );

    const tableColumns = columns.map((column) => ({
        key: column,
        label: column,
        render: (row) => presetCellValue(row, toColumnKey(column)),
    }));

    return (
        <Modal
            onClose={onClose}
            contentClassName="modal-box"
            contentStyle={{ maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
        >
            <h2>{title}</h2>
            <input
                type="text"
                placeholder="Suche..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                style={{ width: '100%', marginBottom: '1rem' }}
            />
            <div style={{ overflowY: 'auto', border: '1px solid var(--rq-border-color)' }}>
                <EntityList
                    rows={rows}
                    columns={tableColumns}
                    getRowKey={(row, index) => index}
                    onSelect={onSelect}
                    emptyText={null}
                    className="preset-table"
                    tableClassName=""
                    rowClassName=""
                />
            </div>
            <button type="button" onClick={onClose}>Abbrechen</button>
        </Modal>
    );
}
