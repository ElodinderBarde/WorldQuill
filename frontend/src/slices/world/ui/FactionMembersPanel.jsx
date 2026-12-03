import { useEffect, useState } from 'react';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';
import { getNpcPage } from '@/slices/npc/framework/api/npcGateway.js';
import { MEMBER_ROLE, useFactionMembers } from '../usecase/useFactionMembers.js';

const NPC_RESULTS = 8;
const MAX_TITLE_LENGTH = 60;
const ROLE_LABELS = { [MEMBER_ROLE.REPRESENTATIVE]: 'Repräsentant', [MEMBER_ROLE.MEMBER]: 'Mitglied' };
const npcName = (npc) => [npc.firstname, npc.lastname].filter(Boolean).join(' ') || `NPC ${npc.npcId}`;

function RoleSelect({ value, onChange, label }) {
    return (
        <select value={value} aria-label={label} onChange={(event) => onChange(event.target.value)}>
            {Object.values(MEMBER_ROLE).map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
        </select>
    );
}

/** Title saved when the field loses the focus or on Enter. */
function TitleInput({ member, onSave }) {
    const [draft, setDraft] = useState(member.title ?? '');
    const commit = () => { if (draft.trim() !== (member.title ?? '')) onSave(draft); };
    return (
        <input value={draft} maxLength={MAX_TITLE_LENGTH} placeholder="Titel, z. B. Botschafter" aria-label={`Titel von ${member.npcName}`}
               onChange={(event) => setDraft(event.target.value)} onBlur={commit}
               onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
    );
}

/** Search in the NPCs of the world; a click adds the NPC with the chosen role. */
function MemberSearch({ campaignId, memberNpcIds, onAdd }) {
    const [search, setSearch] = useState('');
    const [role, setRole] = useState(MEMBER_ROLE.MEMBER);
    const [npcs, setNpcs] = useState([]);
    const query = useDebouncedValue(search.trim());

    useEffect(() => {
        if (!query) {
            setNpcs([]);
            return undefined;
        }
        let active = true;
        getNpcPage({ search: query, campaignId }, 0, NPC_RESULTS)
            .then((page) => { if (active) setNpcs(page?.items ?? []); })
            .catch(() => { if (active) setNpcs([]); });
        return () => { active = false; };
    }, [query, campaignId]);

    const hits = npcs.filter((npc) => !memberNpcIds.includes(npc.npcId));
    return (
        <div className="faction-members__add">
            <div className="faction-members__row">
                <input type="search" value={search} placeholder="NPC suchen" aria-label="NPC für die Fraktion suchen"
                       onChange={(event) => setSearch(event.target.value)} />
                <RoleSelect value={role} onChange={setRole} label="Rolle des neuen Mitglieds" />
            </div>
            {hits.length > 0 && (
                <ul className="faction-members__hits">
                    {hits.map((npc) => (
                        <li key={npc.npcId}>
                            <button type="button" onClick={async () => { if (await onAdd(npc.npcId, role)) setSearch(''); }}>
                                + {npcName(npc)}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/**
 * Representatives and members of a faction or religion (NPCs, independent of the clans).
 * onChanged: the World tree reloads, because it shows the members too.
 */
export default function FactionMembersPanel({ factionId, campaignId, onChanged }) {
    const [open, setOpen] = useState(true);
    const factionMembers = useFactionMembers(factionId, onChanged);
    const { members } = factionMembers;

    return (
        <section className="world-summary faction-members">
            <button type="button" className="world-section-toggle" onClick={() => setOpen((current) => !current)}>
                {open ? '▾' : '▸'} Repräsentanten und Mitglieder ({members.length})
            </button>
            {factionMembers.message && <p className="world-message world-message--error">{factionMembers.message}</p>}
            {open && (
                <>
                    {members.length === 0 && <p className="world-empty">Noch niemand. NPCs unten suchen und hinzufügen.</p>}
                    <ul className="faction-members__list">
                        {members.map((member) => (
                            <li key={member.id} className="faction-members__row">
                                <strong>{member.npcName}</strong>
                                <RoleSelect value={member.role} label={`Rolle von ${member.npcName}`}
                                            onChange={(role) => factionMembers.update(member, { role })} />
                                <TitleInput key={`${member.id}:${member.title ?? ''}`} member={member}
                                            onSave={(title) => factionMembers.update(member, { title })} />
                                <button type="button" title="Aus der Fraktion entfernen" aria-label={`${member.npcName} entfernen`}
                                        onClick={() => factionMembers.remove(member)}>✕</button>
                            </li>
                        ))}
                    </ul>
                    <MemberSearch campaignId={campaignId} memberNpcIds={members.map((member) => member.npcId)}
                                  onAdd={factionMembers.add} />
                </>
            )}
        </section>
    );
}
