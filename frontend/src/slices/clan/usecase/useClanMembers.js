import { useCallback, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getNpcsByClan, updateNpcNotes } from '@/slices/npc/framework/api/npcGateway.js';

const EMPTY_LIST = [];

/** Members of a clan and the member whose notes are edited. */
export function useClanMembers(clan) {
    const clanId = clan?.id;
    const load = useCallback(() => (clanId ? getNpcsByClan(clanId) : EMPTY_LIST), [clanId]);
    const { data: members, setData: setMembers } = useResource(load, EMPTY_LIST);

    const [editedMember, setEditedMember] = useState(null);
    const [notesText, setNotesText] = useState('');

    const startEditing = (member) => {
        setEditedMember(member);
        setNotesText(member.notes ?? '');
    };

    const stopEditing = () => setEditedMember(null);

    const saveNotes = async () => {
        try {
            await updateNpcNotes(editedMember.npcId, notesText);
            setMembers((current) => current.map((member) =>
                member.npcId === editedMember.npcId ? { ...member, notes: notesText } : member
            ));
            setEditedMember(null);
        } catch (err) {
            console.error(err);
            alert('Fehler beim Speichern!');
        }
    };

    return {
        members: members ?? EMPTY_LIST,
        editedMember,
        notesText,
        setNotesText,
        isDirty: notesText !== (editedMember?.notes ?? ''),
        startEditing,
        stopEditing,
        saveNotes,
    };
}
