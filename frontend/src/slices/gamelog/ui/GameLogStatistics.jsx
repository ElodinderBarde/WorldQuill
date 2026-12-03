import { STATISTIC_SPANS, kindLabel } from '../usecase/gameLogKinds.js';

const DAY_FORMAT = new Intl.DateTimeFormat('de-CH', { day: '2-digit', month: '2-digit' });
const dayText = (day) => DAY_FORMAT.format(new Date(`${day}T00:00:00`));

/** Entries per day as columns of one series; the title names it, so no legend. Each column has a tooltip. */
function EntriesPerDay({ byDay }) {
    const max = Math.max(1, ...byDay.map((day) => day.count));
    const daysWithEntries = byDay.filter((day) => day.count > 0);
    return (
        <figure className="game-log-chart">
            <figcaption>Einträge pro Tag</figcaption>
            <div className="game-log-chart__plot" role="img" aria-label="Einträge pro Tag, Werte in der Tabelle darunter">
                {byDay.map((day) => (
                    <div key={day.day} className="game-log-chart__slot" title={`${dayText(day.day)}: ${day.count}`}>
                        <div className="game-log-chart__bar" style={{ height: `${(day.count / max) * 100}%` }} />
                    </div>
                ))}
            </div>
            <div className="game-log-chart__axis">
                <span>{dayText(byDay[0].day)}</span>
                <span>max. {max}</span>
                <span>{dayText(byDay[byDay.length - 1].day)}</span>
            </div>
            <details>
                <summary>Als Tabelle</summary>
                {daysWithEntries.length === 0 ? <p>Keine Einträge im Zeitraum.</p> : (
                    <table className="game-log-chart__table">
                        <thead><tr><th>Tag</th><th>Einträge</th></tr></thead>
                        <tbody>
                            {daysWithEntries.map((day) => <tr key={day.day}><td>{dayText(day.day)}</td><td>{day.count}</td></tr>)}
                        </tbody>
                    </table>
                )}
            </details>
        </figure>
    );
}

/** Counts of the chosen span: total, per kind, per day. */
export default function GameLogStatistics({ statistics, days, onDaysChange }) {
    return (
        <section className="game-log__statistics">
            <h2>Statistik</h2>
            <label className="game-log__filter">
                Zeitraum
                <select value={days} onChange={(event) => onDaysChange(Number(event.target.value))}>
                    {STATISTIC_SPANS.map((span) => <option key={span} value={span}>letzte {span} Tage</option>)}
                </select>
            </label>
            {statistics && (
                <>
                    <dl className="game-log__counts">
                        <div className="game-log__count game-log__count--total"><dt>Total</dt><dd>{statistics.total}</dd></div>
                        {statistics.byKind.map((entry) => (
                            <div key={entry.kind} className="game-log__count"><dt>{kindLabel(entry.kind)}</dt><dd>{entry.count}</dd></div>
                        ))}
                    </dl>
                    <EntriesPerDay byDay={statistics.byDay} />
                </>
            )}
        </section>
    );
}
