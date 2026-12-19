import { useState } from 'react';
import { ALL_KINDS, KIND_OPTIONS, filterByKind, kindLabel } from '../usecase/gameLogKinds.js';
import GameLogStatistics from './GameLogStatistics.jsx';
import './GameLog.css';

const TIME_FORMAT = new Intl.DateTimeFormat('de-CH', { dateStyle: 'medium', timeStyle: 'short' });

/** Panel "Spiel-Log": automatic entries of the actions and own notes. */
export function GameLogEntriesPanel({ board }) {
    const { gameLog } = board;
    const [kind, setKind] = useState(ALL_KINDS);
    const [text, setText] = useState('');
    const shown = filterByKind(gameLog.entries, kind);

    const submit = async (event) => {
        event.preventDefault();
        if (text.trim() && await gameLog.addNote(text)) setText('');
    };

    return (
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
    );
}

/** Panel "Statistik" of the game log. */
export function GameLogStatisticsPanel({ board }) {
    return <GameLogStatistics statistics={board.gameLog.statistics} days={board.days} onDaysChange={board.setDays} />;
}
