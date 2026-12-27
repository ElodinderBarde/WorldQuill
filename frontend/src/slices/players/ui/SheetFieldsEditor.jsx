import { SHEET_TEMPLATES, withTemplate } from '../usecase/characterSheetForm.js';
import { evaluateSheet, isFormula } from '../usecase/sheetFormula.js';

const EMPTY_FIELD = { section: '', name: '', value: '' };

/** Result of a formula next to its input: "= 16" or the error. */
function FormulaResult({ field, results }) {
    if (!isFormula(field.value) || !field.name.trim()) return null;
    const result = results.get(field.name.trim().toLowerCase());
    if (!result) return null;
    return result.error
        ? <span className="sheet-fields__error" title={result.error}>⚠ {result.error}</span>
        : <span className="sheet-fields__result">= {result.value}</span>;
}

/**
 * Free fields of a sheet (any rule system): section, name and value or formula ("= abrunden((Mut - 10) / 2)").
 * fields: [{ section, name, value }]; onChange(fields).
 */
export default function SheetFieldsEditor({ fields, onChange }) {
    const results = evaluateSheet(fields.filter((field) => field.name.trim()));
    const change = (index, key, value) => onChange(fields.map((field, at) => (at === index ? { ...field, [key]: value } : field)));

    return (
        <section className="sheet-fields">
            <h4>Freie Felder</h4>
            <p className="players-panel__hint">
                Für jedes Regelwerk: Name und Wert, oder eine Formel mit „=“. Formeln rechnen mit anderen Feldern,
                + − * / ( ) und abrunden, aufrunden, runden, min, max. Namen mit Leerzeichen in eckigen Klammern: [Max LeP].
            </p>
            {fields.length > 0 && (
                <table className="rq-table sheet-fields__table">
                    <thead><tr><th>Abschnitt</th><th>Name</th><th>Wert oder Formel</th><th aria-label="Entfernen" /></tr></thead>
                    <tbody>
                        {fields.map((field, index) => (
                            // Rows have no id while they are edited; the order changes only by removing a row.
                            <tr key={index}>
                                <td><input value={field.section} maxLength={60} aria-label="Abschnitt" onChange={(event) => change(index, 'section', event.target.value)} /></td>
                                <td><input value={field.name} maxLength={60} aria-label="Name" onChange={(event) => change(index, 'name', event.target.value)} /></td>
                                <td>
                                    <input value={field.value} maxLength={500} aria-label="Wert oder Formel" onChange={(event) => change(index, 'value', event.target.value)} />
                                    <FormulaResult field={field} results={results} />
                                </td>
                                <td><button type="button" title="Feld entfernen" onClick={() => onChange(fields.filter((_, at) => at !== index))}>✕</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            <div className="sheet-fields__actions">
                <button type="button" onClick={() => onChange([...fields, { ...EMPTY_FIELD, section: fields.at(-1)?.section ?? '' }])}>Feld hinzufügen</button>
                <select value="" aria-label="Vorlage einfügen" onChange={(event) => onChange(withTemplate(fields, event.target.value))}>
                    <option value="">Vorlage einfügen …</option>
                    {SHEET_TEMPLATES.map((template) => <option key={template.key} value={template.key}>{template.label}</option>)}
                </select>
            </div>
        </section>
    );
}
