import { useRef, useState } from 'react';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import { Link, useParams } from 'react-router-dom';
import GridItem from '@/core/ui/layout/GridItem.jsx';
import { useGridStack, STATIC_GRID_OPTIONS } from '@/core/ui/layout/useGridStack.js';
import NotesModal from '@/core/ui/notes/NotesModal.jsx';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import QuestCreateForm from './QuestCreateForm.jsx';
import { getQuestDisplayName, isQuestCompleted, questRewardText } from '../adapter/questConverter.js';
import { useQuestDetail } from '../usecase/useQuestDetail.js';
import { useQuestBoardNotes } from '../usecase/useQuestNotes.js';
import './QuestBoard.css';

const NOTE_STYLE = { whiteSpace: 'pre-wrap' };
const PANEL_STYLE = { padding: '0.75rem 1rem', overflowY: 'auto' };
// Panels can be moved and resized, like on the shop detail page.
const DETAIL_GRID_OPTIONS = { ...STATIC_GRID_OPTIONS, staticGrid: false };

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

/** Panels of the detail page. Mounted only with a loaded quest, because GridStack reads the panels once on mount. */
function QuestDetailGrid({ quest, line, detail, rows, onEditQuest, onEditNotes }) {
    const gridRef = useRef(null);
    useGridStack(gridRef, DETAIL_GRID_OPTIONS);
    return (
        <div className="grid-stack" ref={gridRef}>
            <GridItem id="questHead" title="Kopf" x="0" y="0" w="12" h="2" contentStyle={PANEL_STYLE}>
                <header className="quest-detail__head">
                    <Link to="/quests">← Questboard</Link>
                    <h1>{getQuestDisplayName(quest)}</h1>
                    <button type="button" onClick={onEditQuest}>Quest bearbeiten</button>
                    {detail.message && <p className="quest-detail__error" role="alert">{detail.message}</p>}
                </header>
            </GridItem>
            <GridItem id="questData" title="Questdaten" x="0" y="2" w="4" h="5" contentStyle={PANEL_STYLE}>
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
            </GridItem>
            <GridItem id="questDescription" title="Beschreibung" x="4" y="2" w="5" h="5" contentStyle={PANEL_STYLE}>
                <h2>Beschreibung</h2>
                <p style={NOTE_STYLE}>{quest.description || <em>Keine Beschreibung.</em>}</p>
            </GridItem>
            <GridItem id="questLine" title="Questreihe" x="9" y="2" w="3" h="2" contentStyle={PANEL_STYLE}>
                <h2>Questreihe</h2>
                <p>Vorherige Quest: {line.previous ? <QuestLink quest={line.previous} /> : '–'}</p>
                <p>Folgequests: {line.followUps.length === 0 ? '–' : line.followUps.map((next, index) => (
                    <span key={next.questID}>{index > 0 && ', '}<QuestLink quest={next} /></span>
                ))}</p>
            </GridItem>
            <GridItem id="questNpcs" title="NPCs" x="9" y="4" w="3" h="3" contentStyle={PANEL_STYLE}>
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
            </GridItem>
            <GridItem id="questNotes" title="Notiz" x="0" y="7" w="12" h="4" contentStyle={PANEL_STYLE}>
                <h2>Notiz <button type="button" onClick={onEditNotes}>Bearbeiten</button></h2>
                <p style={NOTE_STYLE}>{quest.notes || <em>Keine Notiz.</em>}</p>
            </GridItem>
        </div>
    );
}

/** All fields of one quest: reward, place, conditions, quest line, NPCs, note. */
export default function QuestDetailPage() {
    const questId = Number(useParams().questId);
    const detail = useQuestDetail(questId);
    const currency = useCurrency();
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

    const reward = questRewardText(quest, currency.format, '');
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
        <main className="quest-detail quest-detail--grid">
            <QuestDetailGrid quest={quest} line={line} detail={detail} rows={rows} onEditQuest={() => setEditingQuest(true)}
                             onEditNotes={() => setEditingNotes(true)} />
            {editingQuest && (
                <QuestEditDialog quest={quest} onDone={() => { setEditingQuest(false); detail.reload(); }} />
            )}
            {editingNotes && (
                <QuestNotesEditor quest={quest} onSaved={() => { setEditingNotes(false); detail.reload(); }} />
            )}
        </main>
    );
}
