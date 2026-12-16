import { useEffect, useMemo, useRef, useState } from 'react';
import ThemeSettingsPanel from '@/core/ui/theme/ThemeSettingsPanel.jsx';
import MarkdownSettingsPanel from '@/core/ui/markdown/MarkdownSettingsPanel.jsx';
import SettingsDialog from './SettingsDialog.jsx';
import './SettingsMenu.css';

// Entries of the settings menu. tab: the panel is a tab of the settings dialog (it uses SettingsFrame).
// Themes stay a side bar: the page behind it shows every change at once.
const PANELS = [
    { id: 'theme', label: 'Themes', Panel: ThemeSettingsPanel },
    { id: 'texts', label: 'Texte', Panel: MarkdownSettingsPanel, tab: true },
];

const DIALOG_ID = 'all-settings';

const NO_EXTRA_PANELS = [];

/**
 * Gear button with a dropdown; an entry opens its settings panel.
 *
 * @param {{ extraPanels?: Array<{ id: string, label: string, Panel?: import('react').ComponentType<{ onClose: () => void }>, onSelect?: () => void }> }} props
 *   extraPanels: entries from the comproot (e.g. the tour), after the core entries.
 *   An entry with onSelect runs this action instead of opening a panel. An entry with tab: true is a tab of the
 *   dialog "Alle Einstellungen" and has no own line in the dropdown.
 */
export default function SettingsMenu({ extraPanels = NO_EXTRA_PANELS }) {
    const [open, setOpen] = useState(false);
    const [panelId, setPanelId] = useState(null);
    const menuRef = useRef(null);

    // A click outside closes the dropdown.
    useEffect(() => {
        if (!open) return undefined;
        const closeOutside = (event) => { if (!menuRef.current?.contains(event.target)) setOpen(false); };
        document.addEventListener('mousedown', closeOutside);
        return () => document.removeEventListener('mousedown', closeOutside);
    }, [open]);

    const panels = useMemo(() => [...PANELS, ...extraPanels], [extraPanels]);
    const tabs = useMemo(() => panels.filter((panel) => panel.tab), [panels]);
    const entries = useMemo(() => [{ id: DIALOG_ID, label: 'Alle Einstellungen …' }, ...panels.filter((panel) => !panel.tab)],
        [panels]);
    const ActivePanel = panels.find((panel) => panel.id === panelId && !panel.tab)?.Panel;

    return (
        <div className="settings-menu" ref={menuRef}>
            <button
                type="button"
                className="settings-button"
                aria-haspopup="menu"
                aria-expanded={open}
                title="Einstellungen"
                onClick={() => setOpen((current) => !current)}
            >
                ⚙
            </button>
            {open && (
                <ul className="settings-dropdown" role="menu">
                    {entries.map((panel) => (
                        <li key={panel.id}>
                            <button type="button" role="menuitem" onClick={() => { setOpen(false); if (panel.onSelect) panel.onSelect(); else setPanelId(panel.id); }}>
                                {panel.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {ActivePanel && <ActivePanel onClose={() => setPanelId(null)} />}
            {panelId === DIALOG_ID && <SettingsDialog tabs={tabs} onClose={() => setPanelId(null)} />}
        </div>
    );
}
