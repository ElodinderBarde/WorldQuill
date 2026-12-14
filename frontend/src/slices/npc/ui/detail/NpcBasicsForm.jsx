import { useId, useState } from 'react';
import Flag from '../flag/Flag.jsx';
import { basicsDraftOf } from '../../adapter/npcEditFields.js';
import { sortedByLabel } from '@/core/usecase/sorting.js';
import { symbolLabel, symbolOptions } from '../../usecase/npcSymbols.js';

const toId = (value) => (value === '' ? null : Number(value));
// Same size as on the home page; the default size of Flag covers the fields of the detail page.
const FLAG_SIZE = 80;

/** Free values: age, symbol, clan and role in the clan. Shown as text; "Ändern" opens the form. */
export default function NpcBasicsForm({ editor, lists }) {
    const { npc, status } = editor;
    const [draft, setDraft] = useState(null);
    const positionsId = useId();

    if (!npc) return null;

    if (!draft) {
        return (
            <div className="npc-basics">
                <div className="npc-field"><span className="npc-field__label">Alter</span><span>{npc.age != null ? `${npc.age} Jahre` : '—'}</span></div>
                <div className="npc-field"><span className="npc-field__label">Symbol</span>
                    <span>{npc.symbol ? <><Flag symbol={npc.symbol} size={FLAG_SIZE} /> {symbolLabel(npc.symbol) ?? npc.symbol}</> : '—'}</span></div>
                <div className="npc-field"><span className="npc-field__label">Clan</span><span>{npc.clan ?? '—'}</span></div>
                <div className="npc-field"><span className="npc-field__label">Position</span><span>{npc.clanPosition ?? '—'}</span></div>
                <button type="button" onClick={() => setDraft(basicsDraftOf(npc))}>Alter, Symbol, Clan ändern</button>
            </div>
        );
    }

    const change = (fields) => setDraft((current) => ({ ...current, ...fields }));
    const save = async (event) => {
        event.preventDefault();
        if (await editor.saveBasics(draft)) setDraft(null);
    };

    return (
        <form className="npc-basics npc-basics--editing" onSubmit={save}>
            <label>Alter
                <input type="number" min="0" value={draft.age} onChange={(event) => change({ age: event.target.value })} />
            </label>
            <label>Symbol
                <select value={draft.symbol} onChange={(event) => change({ symbol: event.target.value })}>
                    <option value="">— ohne —</option>
                    {symbolOptions(lists.symbols).map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
            </label>
            <label>Clan
                <select value={draft.clanId ?? ''} onChange={(event) => change({ clanId: toId(event.target.value) })}>
                    <option value="">— ohne Clan —</option>
                    {sortedByLabel(lists.clans, (clan) => clan.clan).map((clan) => <option key={clan.id} value={clan.id}>{clan.clan}</option>)}
                </select>
            </label>
            <label>Position im Clan
                <input value={draft.clanPosition} list={positionsId} onChange={(event) => change({ clanPosition: event.target.value })} />
                <datalist id={positionsId}>
                    {sortedByLabel(lists.clanPositions).map((position) => <option key={position} value={position} />)}
                </datalist>
            </label>
            <div className="npc-field__actions">
                <button type="submit" disabled={status.busy}>Speichern</button>
                <button type="button" onClick={() => setDraft(null)}>Abbrechen</button>
            </div>
        </form>
    );
}
