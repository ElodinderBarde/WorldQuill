import { useRef, useState } from 'react';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack } from '@/core/ui/layout/useGridStack.js';
import { useWorlds } from '@/slices/world/usecase/worldsContext.js';
import { useGameLog } from '../usecase/useGameLog.js';
import { ALL_KINDS, KIND_OPTIONS, STATISTIC_SPANS, filterByKind, kindLabel } from '../usecase/gameLogKinds.js';
import GameLogStatistics from './GameLogStatistics.jsx';
import './GameLog.css';

const DEFAULT_SPAN = STATISTIC_SPANS[1];
const TIME_FORMAT = new Intl.DateTimeFormat('de-CH', { dateStyle: 'medium', timeStyle: 'short' });
const SCROLLING = { overflowY: 'auto' };

/**
 * Game log of the active world: automatic entries of the actions, own notes, statistics.
 * Two panels of the static grid, like the other pages (one below the other on a narrow screen).
 */
export default function GameLogPage() {
    const gridRef = useRef(null);
    useGridStack(gridRef);
    const { activeWorldId } = useWorlds();
    const [days, setDays] = useState(DEFAULT_SPAN);
    const [kind, setKind] = useState(ALL_KINDS);
    const [text, setText] = useState('');
    const gameLog = useGameLog(activeWorldId, days);
    const shown = filterByKind(gameLog.entries, kind);

    const submit = async (event) => {
        event.preventDefault();
        if (text.trim() && await gameLog.addNote(text)) setText('');
    };

    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem id="gameLogEntries" title="Spiel-Log" x="0" y="0" w="8" h="9" contentStyle={SCROLLING}>
                <section className="game-log__entries">
                    <h2>Spiel-Log</h2>
                    <form className="game-log__add" onSubmit={submit}>
                        <input value={text} maxLength={500} placeholder="Was ist passiert?" aria-label="Neuer Eintrag"
                               onChange={(event) => setText(event.target.value)} />
                        <button type="submit" disabled={!text.trim()}>Eintragen</button>
                    </form>
                    {gameLog.message && <p className="game-log__error" role="alert">{gameLog.message}</p>}
                    <label className="game-log__filter">
                        Art
                        <select value={kind} onChange={(event) => setKind(event.target.value)}>
                            <option value={ALL_KINDS}>Alle</option>
                            {KIND_OPTIONS.map((option) => <option key={option.kind} value={option.kind}>{option.label}</option>)}
                        </select>
                    </label>
                    {shown.length === 0 && <p className="game-log__hint">Noch keine Einträge.</p>}
                    <ol className="game-log__list">
                        {shown.map((entry) => (
                            <li key={entry.id}>
                                <time dateTime={entry.createdAt}>{TIME_FORMAT.format(new Date(entry.createdAt))}</time>
                                <span className="game-log__kind">{kindLabel(entry.kind)}</span>
                                <span className="game-log__text">{entry.text}</span>
                                <button type="button" aria-label="Eintrag löschen" title="Eintrag löschen"
                                        onClick={() => { if (window.confirm('Eintrag löschen?')) gameLog.remove(entry); }}>✕</button>
                            </li>
                        ))}
                    </ol>
                </section>
            </GridItem>
            <GridItem id="gameLogStatistics" title="Statistik" x="8" y="0" w="4" h="9" contentStyle={SCROLLING}>
                <GameLogStatistics statistics={gameLog.statistics} days={days} onDaysChange={setDays} />
            </GridItem>
        </div>
    );
}
