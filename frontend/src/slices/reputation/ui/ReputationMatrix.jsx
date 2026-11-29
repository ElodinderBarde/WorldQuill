import { tierClass, toTierLabel } from '../adapter/reputationView.js';

/** Reputation of the party and of each player character with every clan; a click selects a cell. */
export default function ReputationMatrix({ reputation }) {
    const { rows, columns, selected, select } = reputation;

    if (rows.length === 0) {
        return <p className="reputation-panel__hint">Keine Clans vorhanden. Clans auf der Clan-Seite anlegen.</p>;
    }

    return (
        <table className="rq-table reputation-matrix">
            <thead>
            <tr>
                <th>Partei</th>
                {columns.map((column) => <th key={column.key}>{column.label}</th>)}
            </tr>
            </thead>
            <tbody>
            {rows.map((row) => (
                <tr key={row.key}>
                    <th scope="row" className={row.legacy ? 'reputation-matrix__legacy' : undefined}
                        title={row.legacy ? 'Alter Eintrag (Partei als Text oder an einen Ort gebunden)' : undefined}>
                        {row.label}
                    </th>
                    {columns.map((column) => {
                        const standing = row.cells[column.key];
                        const isSelected = selected?.rowKey === row.key && selected?.columnKey === column.key;
                        return (
                            <td key={column.key}>
                                <button
                                    type="button"
                                    className={`reputation-cell ${standing ? tierClass(standing.tier) : 'reputation-cell--empty'}${isSelected ? ' reputation-cell--selected' : ''}`}
                                    onClick={() => select(row, column)}
                                    title={standing ? toTierLabel(standing.tier) : 'Noch kein Ruf'}
                                >
                                    {standing ? standing.amount : '·'}
                                </button>
                            </td>
                        );
                    })}
                </tr>
            ))}
            </tbody>
        </table>
    );
}
