import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NotesModal from '@/core/ui/notes/NotesModal.jsx';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import QuestCreateForm from './QuestCreateForm.jsx';
import { getQuestDisplayName, isQuestCompleted } from '../adapter/questConverter.js';
import { useQuestDetail } from '../usecase/useQuestDetail.js';
import { useQuestBoardNotes } from '../usecase/useQuestNotes.js';
import './QuestBoard.css';

const NOTE_STYLE = { whiteSpace: 'pre-wrap' };

function QuestNotesEditor({ quest, onSaved }) {
    const notes = useQuestBoardNotes(quest, onSaved);
    return (
        <NotesModal title="Notizen zur Quest" value={notes.text} onChange={notes.setText} onSave={notes.save}
                    onClose={onSaved} cancelLabel="Schliessen" lockBodyScroll />
    );
}

function QuestEditDialog({ quest, onDone }) {
    return (
        <Modal onClose={onDone} closeOn={CLOSE_ON.OVERLAY} showCloseButton lockBodyScroll contentClassName="modal-content quest-edit-dialog">
            <QuestCreateForm editedQuest={quest} onSaved={onDone} onCancel={onDone} />
        </Modal>
    );
}

const QuestLink = ({ quest }) => <Link to={`/quests/${quest.questID}`}>{getQuestDisplayName(quest)}</Link>;

/** All fields of one quest: reward, place, conditions, quest line, NPCs, note. */
export default function QuestDetailPage() {
    const questId = Number(useParams().questId);
    const detail = useQuestDetail(questId);
    const [editingNotes, setEditingNotes] = useState(false);
    const [editingQuest, setEditingQuest] = useState(false);
    const { quest, line } = detail;

    if (detail.loading) return <main className="quest-detail"><p>Lade Quest …</p></main>;
    if (!quest) {
        return (
            <main className="quest-detail">
                <p>{detail.message ?? 'Diese Quest gibt es nicht.'}</p>
                <Link to="/quests">Zum Questboard</Link>
            </main>
        );
    }

    const reward = [quest.priceGold > 0 ? `${quest.priceGold} Gold` : null, quest.priceItem || null].filter(Boolean).join(', ');
    const rows = [
        ['Status', isQuestCompleted(quest) ? 'Abgeschlossen' : 'Offen'],
        ['Aktiv (Startseite)', quest.active ? 'ja' : 'nein'],
        ['Hauptquest', quest.mainQuest ? 'ja' : 'nein'],
        ['Gruppe', quest.group || '–'],
        ['Ort', quest.locationName || '–'],
        ['Belohnung', reward || '–'],
        ['Startbedingung', quest.startCondition || '–'],
        ['Endbedingung', quest.endCondition || '–'],
    ];

    return (
        <main className="quest-detail">
            <header className="quest-detail__head">
                <Link to="/quests">← Questboard</Link>
                <h1>{getQuestDisplayName(quest)}</h1>
                <button type="button" onClick={() => setEditingQuest(true)}>Quest bearbeiten</button>
                {detail.message && <p className="quest-detail__error" role="alert">{detail.message}</p>}
            </header>
            <div className="quest-detail__columns">
                <section>
                    <table className="rq-table">
                        <tbody>
                            {rows.map(([label, value]) => <tr key={label}><th>{label}</th><td>{value}</td></tr>)}
                            <tr>
                                <th>Am Anschlagsbrett</th>
                                <td>
                                    <label>
                                        <input type="checkbox" checked={Boolean(quest.posted)} disabled={!quest.locationId}
                                               onChange={detail.togglePosted} />
                                        {quest.locationId ? ' ausgehängt' : ' (keine Ortschaft)'}
                                    </label>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <h2>Beschreibung</h2>
                    <p style={NOTE_STYLE}>{quest.description || <em>Keine Beschreibung.</em>}</p>
                </section>
                <section>
                    <h2>Questreihe</h2>
                    <p>Vorherige Quest: {line.previous ? <QuestLink quest={line.previous} /> : '–'}</p>
                    <p>Folgequests: {line.followUps.length === 0 ? '–' : line.followUps.map((next, index) => (
                        <span key={next.questID}>{index > 0 && ', '}<QuestLink quest={next} /></span>
                    ))}</p>
                    <h2>NPCs</h2>
                    {detail.npcs.length === 0 ? <p>–</p> : (
                        <ul>
                            {detail.npcs.map((entry) => (
                                <li key={entry.questNpcId}>
                                    <Link to={`/npc/${entry.npcId}`}>{entry.npcName}</Link>{entry.function ? ` (${entry.function})` : ''}
                                </li>
                            ))}
                        </ul>
                    )}
                    <h2>Notiz <button type="button" onClick={() => setEditingNotes(true)}>Bearbeiten</button></h2>
                    <p style={NOTE_STYLE}>{quest.notes || <em>Keine Notiz.</em>}</p>
                </section>
            </div>
            {editingQuest && (
                <QuestEditDialog quest={quest} onDone={() => { setEditingQuest(false); detail.reload(); }} />
            )}
            {editingNotes && (
                <QuestNotesEditor quest={quest} onSaved={() => { setEditingNotes(false); detail.reload(); }} />
            )}
        </main>
    );
}
