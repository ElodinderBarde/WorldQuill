const ERROR_STYLE = { color: 'var(--rq-danger-color)' };

/**
 * Button "Ausblenden" / "Wieder einblenden" in the detail of a catalog entry (monster, item).
 * hiding: { toggle, busy, error } of useHiddenToggle.
 */
export default function HiddenToggle({ entry, hiding }) {
    return (
        <>
            <p>
                <button type="button" disabled={hiding.busy} onClick={() => hiding.toggle(entry)}>
                    {entry.hidden ? 'Wieder einblenden' : 'Ausblenden'}
                </button>{' '}
                <span className="rq-hint">
                    Nur für dich. Ausgeblendete Einträge fehlen in Listen und Auswahlen; „Ausgeblendete zeigen“ im Filter zeigt sie wieder.
                </span>
            </p>
            {hiding.error && <p style={ERROR_STYLE} role="alert">{hiding.error}</p>}
        </>
    );
}
