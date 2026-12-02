import './GridLayout.css';

/**
 * Shown only while arranging (started in the settings menu, "Startseite anordnen"); otherwise the grid is locked.
 * "Speichern" stores the layout in the database.
 */
export default function GridLayoutToolbar({ layout }) {
    const { status } = layout;

    return (
        <div className="grid-layout-toolbar">
            {layout.arranging && (
                <>
                    <span className="grid-layout-toolbar__hint">Panels ziehen und an der Ecke in der Grösse ändern.</span>
                    <button type="button" onClick={layout.reset} disabled={status.busy}>Standard</button>
                    <button type="button" onClick={layout.cancel} disabled={status.busy}>Abbrechen</button>
                    <button type="button" onClick={layout.save} disabled={status.busy}>Speichern</button>
                </>
            )}
            {status.error && <span className="grid-layout-toolbar__error">{status.error}</span>}
        </div>
    );
}
