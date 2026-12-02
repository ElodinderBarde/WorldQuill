import { useState } from 'react';
import NotesModal from '@/core/ui/notes/NotesModal.jsx';
import { toClanSeatLabel, toFamilyClanLabel } from '../adapter/clanConverter.js';
import { useClanNotes } from '../usecase/useClanNotes.js';
import ClanEditModal from './ClanEditModal.jsx';
import './ClanDetails.css';
import './ClanNotesModal.css';

function ClanNotesModal({ clan, onSaved, onClose }) {
    const notes = useClanNotes(clan, async (clanId) => {
        await onSaved(clanId);
        onClose();
    });

    return (
        <NotesModal
            value={notes.text}
            onChange={notes.setText}
            isDirty={notes.isDirty}
            onSave={notes.save}
            onClose={onClose}
            confirmChanges
        />
    );
}

export default function ClanDetails({ clan, refreshClan, onClanChanged }) {
    const [showNotes, setShowNotes] = useState(false);
    const [showEdit, setShowEdit] = useState(false);

    if (!clan) return <div className="clan-details-empty">Wähle einen Clan aus der Liste.</div>;

    return (
        <>
            {showNotes && <ClanNotesModal clan={clan} onSaved={refreshClan} onClose={() => setShowNotes(false)} />}
            {showEdit && (
                <ClanEditModal
                    clan={clan}
                    onChanged={(changedClan) => { setShowEdit(false); onClanChanged(changedClan); }}
                    onClose={() => setShowEdit(false)}
                />
            )}

            <div className="details-grid">
                <div className="details-left">
                    <div className="row">
                        <p><strong>Name:</strong> {clan.clan}</p>
                        <p><strong>Familienclan:</strong> {toFamilyClanLabel(clan)}</p>
                    </div>
                    <div className="row">
                        <p><strong>Mitglieder:</strong> {clan.memberCount}</p>
                        <p><strong>Hauptsitz:</strong> {toClanSeatLabel(clan)}</p>
                    </div>
                    <div className="button-row">
                        <button type="button" className="details-btn">Mitglieder verwalten</button>
                        <button type="button" className="details-btn" onClick={() => setShowNotes(true)}>Notizen vergrößern</button>
                        <button type="button" className="details-btn" onClick={() => setShowEdit(true)}>Bearbeiten</button>
                    </div>
                </div>

                <div className="details-right">
                    <div className="details-notes-box">{clan.clanNotes || 'Hier könnten Ihre Clannotes stehen!'}</div>
                </div>
            </div>
        </>
    );
}
