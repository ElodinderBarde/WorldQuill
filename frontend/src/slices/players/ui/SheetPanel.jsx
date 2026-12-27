import { sheetSections } from '../usecase/sheetFormula.js';

/** Free fields of the character with the results of their formulas, grouped by section. */
export default function SheetPanel({ character, onEdit }) {
    const sections = sheetSections(character.sheetFields ?? []);
    return (
        <div className="players-panel">
            <div className="players-panel__title-row">
                <h3>Charakterbogen{character.ruleSystem ? ` · ${character.ruleSystem}` : ''}</h3>
                <button type="button" onClick={onEdit}>Bogen bearbeiten</button>
            </div>
            {sections.length === 0 && <p className="players-panel__hint">Keine freien Felder. Unter „Bogen bearbeiten“ Felder oder eine Vorlage hinzufügen.</p>}
            {sections.map((section) => (
                <div key={section.section || '-'} className="sheet-panel__section">
                    {section.section && <h4>{section.section}</h4>}
                    <dl className="sheet-panel__fields">
                        {section.fields.map((field) => (
                            <div key={field.name}>
                                <dt>{field.name}</dt>
                                <dd title={field.value.startsWith('=') ? field.value : undefined}>
                                    {field.result?.error ? <span className="sheet-fields__error" title={field.result.error}>⚠</span> : String(field.result?.value ?? '')}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            ))}
        </div>
    );
}
