import { useRef } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { PANEL_MARGIN, singleColumnOnNarrowScreens, useGridStack } from '@/core/ui/layout/useGridStack.js';
import { LAYOUT_PAGE } from '@/slices/layout/framework/api/layoutGateway.js';
import GridLayoutToolbar from '@/slices/layout/ui/GridLayoutToolbar.jsx';
import { useGridLayout } from '@/slices/layout/usecase/useGridLayout.js';
import { DASHBOARD_COLUMNS, DASHBOARD_LAYOUT, DASHBOARD_SCOPE, FIGURES } from '../usecase/dashboardFigures.js';
import { useDashboard } from '../usecase/useDashboard.js';
import './Dashboard.css';

// Not static: the user arranges the tiles ("Anordnen"); the layout is stored per user (slice layout).
const DASHBOARD_GRID_OPTIONS = {
    column: DASHBOARD_COLUMNS, cellHeight: 100, margin: PANEL_MARGIN, disableResize: true, disableDrag: true,
    columnOpts: singleColumnOnNarrowScreens(DASHBOARD_COLUMNS),
};
const NUMBER_FORMAT = new Intl.NumberFormat('de-CH');
const SCOPES = [[DASHBOARD_SCOPE.WORLD, 'Diese Welt'], [DASHBOARD_SCOPE.ALL, 'Alle Welten']];

/** Figures of the game: one tile per figure, arranged and hidden per user. */
export default function DashboardPage() {
    const gridRef = useRef(null);
    const layout = useGridLayout(LAYOUT_PAGE.DASHBOARD, DASHBOARD_LAYOUT, DASHBOARD_COLUMNS, gridRef);
    const dashboard = useDashboard();

    return (
        <main className="dashboard">
            <div className="dashboard__bar">
                <div className="dashboard__scope" role="radiogroup" aria-label="Kennzahlen für">
                    {SCOPES.map(([scope, label]) => (
                        <button key={scope} type="button" role="radio" aria-checked={dashboard.scope === scope}
                                className={dashboard.scope === scope ? 'is-selected' : ''} onClick={() => dashboard.setScope(scope)}>
                            {label}
                        </button>
                    ))}
                </div>
                {!dashboard.hasWorld && <span className="dashboard__hint">Keine aktive Welt: Zähler mit Welt lassen sich nicht ändern.</span>}
                {dashboard.message && <span className="dashboard__error" role="alert">{dashboard.message}</span>}
                {!layout.arranging && <button type="button" onClick={layout.startArranging}>Anordnen</button>}
            </div>
            {(layout.arranging || layout.status.error) && <GridLayoutToolbar layout={layout} />}
            {layout.ready && <DashboardGrid key={layout.gridKey} gridRef={gridRef} at={layout.positionOf} dashboard={dashboard} />}
        </main>
    );
}

function DashboardGrid({ gridRef, at, dashboard }) {
    useGridStack(gridRef, DASHBOARD_GRID_OPTIONS);
    const valueOf = (figure) => dashboard.values.find((value) => value.figure === figure);

    return (
        <div className="grid-stack" ref={gridRef}>
            {FIGURES.map((entry) => (
                <GridItem key={entry.figure} {...at(entry.figure)} title={entry.label}>
                    <FigureTile entry={entry} value={valueOf(entry.figure)} dashboard={dashboard} />
                </GridItem>
            ))}
        </div>
    );
}

function FigureTile({ entry, value, dashboard }) {
    // A figure with world changes only in the active world; notes have no world.
    const changeable = !dashboard.busy && (value ? !value.perWorld || dashboard.hasWorld : false);
    return (
        <section className="dashboard-tile">
            <h3>{entry.label}</h3>
            <p className="dashboard-tile__total">{value ? NUMBER_FORMAT.format(value.total) : '–'}</p>
            {value?.counted && value.storedValue !== 0 && (
                <p className="dashboard-tile__parts">
                    gezählt {NUMBER_FORMAT.format(value.countedValue)}, korrigiert {value.storedValue > 0 ? '+' : ''}{NUMBER_FORMAT.format(value.storedValue)}
                </p>
            )}
            <p className="dashboard-tile__source">{entry.source}</p>
            <div className="dashboard-tile__buttons">
                <button type="button" disabled={!changeable} onClick={() => dashboard.adjust(entry.figure, -1)} aria-label={`${entry.label} −1`}>−1</button>
                <button type="button" disabled={!changeable} onClick={() => dashboard.adjust(entry.figure, 1)} aria-label={`${entry.label} +1`}>+1</button>
            </div>
        </section>
    );
}
