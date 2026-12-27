import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';

const STORAGE_KEY = 'hint.rightClick.dismissed';

/** One-time hint that a right click (or the ⋯ button) opens more actions; "Verstanden" hides it for good. */
export default function RightClickHint({ text = 'Rechtsklick auf einen Eintrag öffnet weitere Aktionen. Ohne Maus: der Knopf ⋯ am Eintrag.' }) {
    const [dismissed, setDismissed] = usePersistedState(STORAGE_KEY);
    if (dismissed) return null;
    return (
        <p className="rq-right-click-hint" role="note">
            <span>Tipp: {text}</span>
            <button type="button" onClick={() => setDismissed(true)}>Verstanden</button>
        </p>
    );
}
