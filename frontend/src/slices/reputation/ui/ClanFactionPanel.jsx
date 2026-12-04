import { sortedByLabel } from '@/core/usecase/sorting.js';
const KIND_SUFFIX = { RELIGIOUS: ' (Religion)' };

const sameQuestion = (clan, faction) => `${clan.clan} und ${faction.name} sind dieselbe Gruppe?\n\n`
    + 'Die Grafik zeigt danach einen Knoten mit den Beziehungen des Clans. Im Welt-Baum wird der Clan zum Kern-Clan, '
    + 'und seine Notiz wird an die Notiz der Fraktion angehängt. Lösen stellt die Notiz nicht wieder her.';

/** Checkbox "same group": the clan is the core clan of its faction or religion (one node in the graph). */
function SameAsFaction({ clan, faction, busy, onChange }) {
    const same = faction?.coreClanId === clan.id;
    const otherCore = faction?.coreClanId != null && !same;
    const title = !faction ? 'Zuerst eine Fraktion wählen'
        : otherCore ? `${faction.name} ist schon mit einem anderen Clan gleichgesetzt`
            : `${clan.clan} und ${faction.name} als dieselbe Gruppe zeigen`;
    const change = (checked) => {
        if (checked && !window.confirm(sameQuestion(clan, faction))) return;
        onChange(clan, faction, checked);
    };
    return (
        <input type="checkbox" checked={same} disabled={busy || !faction || otherCore} title={title}
               aria-label={`${clan.clan} gleich wie Fraktion`} onChange={(event) => change(event.target.checked)} />
    );
}

/** Each clan with the faction above it; a change places the clan under another faction at once. */
export default function ClanFactionPanel({ reputation }) {
    const { clans, factions, setClanFaction, setSameAsFaction, status } = reputation;
    if (clans.length === 0) return <p className="reputation-panel__hint">Keine Clans vorhanden.</p>;
    const factionById = new Map(factions.map((faction) => [faction.id, faction]));

    return (
        <table className="rq-table reputation-clan-factions">
            <thead>
                <tr>
                    <th scope="col">Clan</th>
                    <th scope="col">Fraktion</th>
                    <th scope="col" title="Clan und Fraktion sind dieselbe Gruppe (ein Knoten in der Grafik)">Gleich</th>
                </tr>
            </thead>
            <tbody>
                {[...clans].sort((left, right) => (left.clan ?? '').localeCompare(right.clan ?? '')).map((clan) => (
                    <tr key={clan.id}>
                        <th scope="row">{clan.clan}</th>
                        <td>
                            <select value={clan.factionId ?? ''} disabled={status.busy} aria-label={`Fraktion von ${clan.clan}`}
                                    onChange={(event) => setClanFaction(clan, event.target.value ? Number(event.target.value) : null)}>
                                <option value="">Keine Fraktion</option>
                                {sortedByLabel(factions, (faction) => faction.name).map((faction) => (
                                    <option key={faction.id} value={faction.id}>{faction.name}{KIND_SUFFIX[faction.kind] ?? ''}</option>
                                ))}
                            </select>
                        </td>
                        <td className="reputation-clan-factions__same">
                            <SameAsFaction clan={clan} faction={factionById.get(clan.factionId) ?? null} busy={status.busy}
                                           onChange={setSameAsFaction} />
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
