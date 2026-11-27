import { useEffect, useRef, useState } from 'react';
import ThemeSettingsPanel from '@/core/ui/theme/ThemeSettingsPanel.jsx';
import './SettingsMenu.css';

// Entries of the settings menu. Further settings get an entry and a panel here.
const PANELS = [
    { id: 'theme', label: 'Themes', Panel: ThemeSettingsPanel },
];

/** Gear button with a dropdown; an entry opens its settings panel. */
export default function SettingsMenu() {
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

    const ActivePanel = PANELS.find((panel) => panel.id === panelId)?.Panel;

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
                    {PANELS.map((panel) => (
                        <li key={panel.id}>
                            <button type="button" role="menuitem" onClick={() => { setPanelId(panel.id); setOpen(false); }}>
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
