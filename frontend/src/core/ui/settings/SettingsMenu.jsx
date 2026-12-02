import { useEffect, useMemo, useRef, useState } from 'react';
import ThemeSettingsPanel from '@/core/ui/theme/ThemeSettingsPanel.jsx';
import './SettingsMenu.css';

// Entries of the settings menu. Further settings get an entry and a panel here.
const PANELS = [
    { id: 'theme', label: 'Themes', Panel: ThemeSettingsPanel },
];

const NO_EXTRA_PANELS = [];

/**
 * Gear button with a dropdown; an entry opens its settings panel.
 *
 * @param {{ extraPanels?: Array<{ id: string, label: string, Panel?: import('react').ComponentType<{ onClose: () => void }>, onSelect?: () => void }> }} props
 *   extraPanels: entries from the comproot (e.g. the tour), after the core entries.
 *   An entry with onSelect runs this action instead of opening a panel.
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
    const ActivePanel = panels.find((panel) => panel.id === panelId)?.Panel;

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
                    {panels.map((panel) => (
                        <li key={panel.id}>
                            <button type="button" role="menuitem" onClick={() => { setOpen(false); if (panel.onSelect) panel.onSelect(); else setPanelId(panel.id); }}>
                                {panel.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {ActivePanel && <ActivePanel onClose={() => setPanelId(null)} />}
        </div>
    );
}
