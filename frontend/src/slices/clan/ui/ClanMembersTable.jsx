import { useNavigate } from 'react-router-dom';
import EntityList from '@/core/ui/list/EntityList.jsx';
import NotesModal from '@/core/ui/notes/NotesModal.jsx';
import { truncate } from '@/core/usecase/text.js';
import { useClanMembers } from '../usecase/useClanMembers.js';
import './ClanMembersTable.css';

const NOTES_PREVIEW_LENGTH = 40;

export default function ClanMembersTable({ clan }) {
    const members = useClanMembers(clan);
    const navigate = useNavigate();

    const columns = [
        {
            key: 'open',
            label: '',
            render: (npc) => (
                <button type="button" className="btn-small" title="NPC-Sheet öffnen" onClick={() => navigate(`/npc/${npc.npcId}`)}>✏</button>
            ),
        },
        {
            key: 'name',
            label: 'Name',
            render: (npc) => (
                <span className="clan-member-name" title="Doppelklick: NPC-Sheet öffnen">{`${npc.firstname} ${npc.lastname}`}</span>
            ),
        },
        { key: 'level', label: 'Level', render: (npc) => npc.level ?? '?' },
        { key: 'clanPosition', label: 'Position', render: (npc) => npc.clanPosition ?? 'Mitglied' },
        { key: 'race', label: 'Volk', render: (npc) => npc.race ?? 'Unbekannt' },
        { key: 'shopRelation', label: 'Arbeit / Aufenthaltsort', render: (npc) => npc.shopRelation ?? 'Unbekannt' },
        { key: 'notes', label: 'Notizen', render: (npc) => truncate(npc.notes, NOTES_PREVIEW_LENGTH, 'Keine Notizen') },
        {
            key: 'notesButton',
            label: '',
            render: (npc) => (
                <button type="button" className="btn-small" onClick={() => members.startEditing(npc)}>✏ Notizen</button>
            ),
        },
    ];

    return (
        <>
            <h3>Clanmitglieder</h3>

            {members.members.length === 0 ? (
                <p style={{ opacity: 0.6 }}>Keine Mitglieder gefunden.</p>
            ) : (
                <EntityList
                    rows={members.members}
                    columns={columns}
                    getRowKey={(npc) => npc.npcId}
                    className="clan-members"
                    tableClassName="npc-table"
                    rowClassName=""
                    onDoubleClick={(npc) => navigate(`/npc/${npc.npcId}`)}
                />
            )}

            {members.editedMember && (
                <NotesModal
                    title="Notizen bearbeiten"
                    subtitle={`${members.editedMember.firstname} ${members.editedMember.lastname}`}
                    value={members.notesText}
                    onChange={members.setNotesText}
                    isDirty={members.isDirty}
                    onSave={members.saveNotes}
                    onClose={members.stopEditing}
                    confirmChanges
                    overlayClassName="npc-modal-backdrop"
                    contentClassName="npc-modal"
                    textareaClassName="npc-modal-textarea"
                    saveButtonClassName="btn-save"
                    cancelButtonClassName="btn-cancel"
                />
            )}
        </>
    );
}
