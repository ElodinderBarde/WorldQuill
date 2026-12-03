import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getActiveGrid } from './gridRegistry.js';
import { panelsOf, showPanel } from './panelTabs.js';
import { SINGLE_COLUMN_WIDTH } from './useGridStack.js';
import './PanelTabs.css';

const NARROW_QUERY = `(max-width: ${SINGLE_COLUMN_WIDTH - 1}px)`;

function useNarrowScreen() {
    const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches);
    useEffect(() => {
        const query = window.matchMedia(NARROW_QUERY);
        const update = () => setNarrow(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return narrow;
}

const gridElement = () => getActiveGrid()?.grid?.el ?? null;

/**
 * Navbar on narrow screens: lists the panels of the open board. A choice shows only this panel (like a tab);
 * "Alle Panels" shows them one below the other again. A new page starts with all panels.
 */
export default function PanelTabsMenu() {
    const narrow = useNarrowScreen();
    const { pathname } = useLocation();
    const [open, setOpen] = useState(false);
    const [panels, setPanels] = useState([]);
    const [active, setActive] = useState({ pathname, key: null });
    const activeKey = active.pathname === pathname && narrow ? active.key : null;

    useEffect(() => {
        showPanel(gridElement(), activeKey);
    }, [activeKey, pathname]);

    if (!narrow) return null;

    const toggle = () => {
        if (!open) setPanels(panelsOf(gridElement()));
        setOpen(!open);
    };
    const choose = (key) => {
        setActive({ pathname, key });
        setOpen(false);
        window.scrollTo(0, 0);
    };

    return (
        <div className="panel-tabs-menu">
            <button type="button" aria-expanded={open} aria-haspopup="menu" onClick={toggle}>Panels ▾</button>
            {open && (
                <ul className="panel-tabs-menu__list" role="menu">
                    {panels.length === 0 && <li className="panel-tabs-menu__empty">Diese Seite hat keine Panels.</li>}
                    {panels.length > 0 && (
                        <li><button type="button" role="menuitemradio" aria-checked={activeKey == null} onClick={() => choose(null)}>Alle Panels</button></li>
                    )}
                    {panels.map((panel) => (
                        <li key={panel.key}>
                            <button type="button" role="menuitemradio" aria-checked={activeKey === panel.key} onClick={() => choose(panel.key)}>
                                {panel.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
