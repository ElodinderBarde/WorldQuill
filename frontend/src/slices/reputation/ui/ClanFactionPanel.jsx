import { sortedByLabel } from '@/core/usecase/sorting.js';
const KIND_SUFFIX = { RELIGIOUS: ' (Religion)' };

/** Each clan with the faction above it; a change places the clan under another faction at once. */
export default function ClanFactionPanel({ reputation }) {
    const { clans, factions, setClanFaction, status } = reputation;
    if (clans.length === 0) return <p className="reputation-panel__hint">Keine Clans vorhanden.</p>;

    return (
        <table className="rq-table reputation-clan-factions">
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
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
