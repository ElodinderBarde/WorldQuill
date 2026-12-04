import { useEffect, useRef, useState } from 'react';
import DicePanel from './DicePanel.jsx';
import './Dice.css';

/**
 * Navbar: die button with the dice dropdown. The panel mounts on the first opening and then only hides, so that
 * the 3D surface (WebGL) and the last rolls stay. A click outside or Escape closes it.
 */
export default function DiceNavButton() {
    const [open, setOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const rootRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const closeOutside = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
        const closeOnEscape = (event) => { if (event.key === 'Escape') setOpen(false); };
        document.addEventListener('mousedown', closeOutside);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('mousedown', closeOutside);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [open]);

    const toggle = () => {
        setMounted(true);
        setOpen((current) => !current);
    };

    return (
        <div className="dice-menu" ref={rootRef}>
            <button type="button" className="dice-button" aria-haspopup="dialog" aria-expanded={open} title="Würfel" onClick={toggle}>
                🎲
            </button>
            {mounted && <DicePanel hidden={!open} />}
        </div>
    );
}
