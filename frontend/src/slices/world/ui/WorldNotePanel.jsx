import { useState } from 'react';
import MarkdownEditor from '@/core/ui/markdown/MarkdownEditor.jsx';
import ParchmentSettings from '@/core/ui/markdown/ParchmentSettings.jsx';
import { useParchmentSetting } from '@/core/ui/markdown/useParchmentSetting.js';
import { searchNoteTitles } from '../usecase/useNoteSearch.js';
import { useEntitySummary } from '../usecase/useEntitySummary.js';
import InventoryPanel from '@/slices/players/ui/InventoryPanel.jsx';
import { NODE_TYPE, SETTLEMENT_TYPES, typeLabel } from '../adapter/worldTreeConverter.js';
import EntitySummary from './EntitySummary.jsx';
import FactionMembersPanel from './FactionMembersPanel.jsx';
import SettlementMapSection from './SettlementMapSection.jsx';
import NoteKindSelect from './NoteKindSelect.jsx';

/** The page renders the panel with a new key per note: a new note can start in edit mode. */
export default function WorldNotePanel({ note, onWikiLink, campaignId, onEntryChanged }) {
    const { selection } = note;
    const [isEditMode, setIsEditMode] = useState(Boolean(selection?.editRequested));
    const summary = useEntitySummary(campaignId, selection?.entity, onEntryChanged);
    const parchment = useParchmentSetting();

    if (!selection) {
        return <p>Wähle links einen Eintrag oder rechts eine Notiz. Links im Text: [[Titel]].</p>;
    }

    const kind = selection.entity ? typeLabel(selection.entity.type) : 'Notiz';

    // Inventories have no note: the panel shows the inventory of the character or of the party.
    const inventoryHolder = selection.entity?.type === NODE_TYPE.PLAYER_INVENTORY ? { playerCharacterId: selection.entity.id }
        : selection.entity?.type === NODE_TYPE.PARTY_INVENTORY ? { partyId: selection.entity.id } : null;
    if (inventoryHolder) {
        return (
            <div className="world-note">
                <h2>{selection.title} <small>({kind})</small></h2>
                <InventoryPanel holder={inventoryHolder} title="Gegenstände" />
            </div>
        );
    }

    return (
        <div className="world-note">
            <h2>{selection.title} <small>({kind})</small></h2>
            <div className="toolbar">
                <button type="button" onClick={() => setIsEditMode((current) => !current)}>
                    {isEditMode ? 'Lesen' : 'Bearbeiten'}
                </button>
                <button type="button" onClick={note.save} disabled={!note.isDirty}>Speichern</button>
                {!isEditMode && <ParchmentSettings setting={parchment} />}
                {note.message && <span className="world-message">{note.message}</span>}
            </div>
            <EntitySummary summary={summary} />
            {SETTLEMENT_TYPES.includes(selection.entity?.type) && <SettlementMapSection entity={selection.entity} />}
            {selection.entity?.type === NODE_TYPE.FACTION && (
                <FactionMembersPanel key={selection.entity.id} factionId={selection.entity.id} campaignId={campaignId}
                                     onChanged={onEntryChanged} />
            )}
            {!selection.noteId && !isEditMode && <p className="world-empty">Noch keine Notiz. Mit "Bearbeiten" anlegen.</p>}
            {(selection.noteId || isEditMode) && <MarkdownEditor
                value={note.content}
                onChange={note.setContent}
                readOnly={!isEditMode}
                onWikiLink={onWikiLink}
                onSave={note.save}
                searchWikiTitles={searchNoteTitles}
                appearance={parchment.appearance}
                parchmentGrain={parchment.grain}
                rollKey={`${selection.entity?.type ?? 'note'}-${selection.entity?.id ?? selection.noteId}`}
            />}
            {!selection.entity && selection.noteId && <NoteKindSelect noteId={selection.noteId} />}
        </div>
    );
}
