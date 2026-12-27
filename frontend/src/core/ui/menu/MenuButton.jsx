import { menuEventFrom } from './menuButtonEvent.js';

/**
 * "⋯" button of a row: opens the context menu with a left click (alternative to the right click, also for
 * touch screens). onOpen(event) gets an event like the contextmenu event.
 */
export default function MenuButton({ onOpen, label = 'Aktionen' }) {
    return (
        <button type="button" className="rq-menu-button" title={`${label} (wie Rechtsklick)`} aria-label={label}
            onClick={(event) => onOpen(menuEventFrom(event))}>
            ⋯
        </button>
    );
}
