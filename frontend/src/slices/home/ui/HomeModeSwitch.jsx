import { useLocation } from 'react-router-dom';
import { HOME_MODE, useHomeMode } from '../usecase/useHomeMode.js';
import './Home.css';

const HOME_PATH = '/';
const MODES = [
    { mode: HOME_MODE.ROLEPLAY, label: 'Rollenspiel' },
    { mode: HOME_MODE.COMBAT, label: 'Kampf' },
];

/** Switch between role play and combat mode in the navigation bar. Only the home page shows it. */
export default function HomeModeSwitch() {
    const [mode, setMode] = useHomeMode();
    const { pathname } = useLocation();
    if (pathname !== HOME_PATH) return null;

    return (
        <div className="home-mode-switch" role="group" aria-label="Modus der Startseite">
            {MODES.map((entry) => (
                <button key={entry.mode} type="button" aria-pressed={mode === entry.mode} onClick={() => setMode(entry.mode)}>
                    {entry.label}
                </button>
            ))}
        </div>
    );
}
