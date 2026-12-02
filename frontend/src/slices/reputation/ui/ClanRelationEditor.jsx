import { useState } from 'react';
import { RELATIONS, toRelationLabel } from '../adapter/reputationView.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';

const EMPTY_FORM = { sourceClanId: '', targetClanId: '', relation: 'ALLY', notes: '' };

function RelationSelect({ value, onChange }) {
    return (
        <select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Beziehung">
            {RELATIONS.map((relation) => <option key={relation} value={relation}>{toRelationLabel(relation)}</option>)}
        </select>
    );
}

/** Relations between clans. They decide how a reputation change spreads (share in percent). */
export default function ClanRelationEditor({ reputation }) {
    const { clans, relations, saveRelation, removeRelation, status } = reputation;
    const [form, setForm] = useState(EMPTY_FORM);
    const change = (name, value) => setForm((current) => ({ ...current, [name]: value }));
    const complete = form.sourceClanId && form.targetClanId && form.sourceClanId !== form.targetClanId;

    const add = async (event) => {
        event.preventDefault();
        await saveRelation({ ...form, sourceClanId: Number(form.sourceClanId), targetClanId: Number(form.targetClanId) });
        setForm(EMPTY_FORM);
    };

    const clanOptions = sortedByLabel(clans, (clan) => clan.clan).map((clan) => <option key={clan.id} value={clan.id}>{clan.clan}</option>);

    return (
        <div className="reputation-relations">
            <div className="rq-table-scroll">
            <table className="rq-table">
                <thead>
                    <tr>
                        <th>Clan</th>
                        <th>Beziehung</th>
                        <th>Clan</th>
                        <th>Wirkung</th>
                        <th aria-label="Aktion" />
                    </tr>
                </thead>
                <tbody>
                {relations.map((relation) => (
                    <tr key={`${relation.sourceClanId}-${relation.targetClanId}`}>
                        <td>{relation.sourceClanName}</td>
                        <td>
                            <RelationSelect value={relation.relation}
                                            onChange={(value) => saveRelation({ ...relation, relation: value })} />
                        </td>
                        <td>{relation.targetClanName}</td>
                        <td className="reputation-panel__hint">
                            {relation.sharePercent !== 0 ? `${relation.sharePercent > 0 ? '+' : ''}${relation.sharePercent} %` : ''}
                            {relation.oldText ? ` · alt: ${relation.oldText}` : ''}
                        </td>
                        <td><button type="button" disabled={status.busy} onClick={() => removeRelation(relation)}>Entfernen</button></td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>

            <form className="reputation-relations__add" onSubmit={add}>
                <select value={form.sourceClanId} onChange={(event) => change('sourceClanId', event.target.value)} aria-label="Clan">
                    <option value="">Clan wählen</option>
                    {clanOptions}
                </select>
                <RelationSelect value={form.relation} onChange={(value) => change('relation', value)} />
                <select value={form.targetClanId} onChange={(event) => change('targetClanId', event.target.value)} aria-label="Anderer Clan">
                    <option value="">anderer Clan</option>
                    {clanOptions}
                </select>
                <input type="text" value={form.notes} maxLength={255} placeholder="Notiz"
                       onChange={(event) => change('notes', event.target.value)} />
                <button type="submit" disabled={status.busy || !complete}>Hinzufügen</button>
            </form>
        </div>
    );
}
