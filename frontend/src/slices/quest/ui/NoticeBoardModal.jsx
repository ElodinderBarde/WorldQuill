import { useState } from 'react';
import { useCurrency } from '@/slices/world/usecase/useCurrency.js';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { questRewardParts, questRewardText } from '../adapter/questConverter.js';
import { PLACE_KIND_OPTIONS } from '../usecase/noticeBoard.js';
import { useNoticeBoard } from '../usecase/useNoticeBoard.js';
import './NoticeBoard.css';

const TAB = { BOARD: 'board', MANAGE: 'manage' };
const EMPTY_JOB = { placeKind: '', title: '', text: '' };
const kindLabel = (kind) => PLACE_KIND_OPTIONS.find((option) => option.value === (kind ?? ''))?.label ?? kind;

/**
 * Notice board of a place. "Brett": the parchments, as the players see them (for a second screen).
 * "Verwaltung": the game master posts quests of the place and edits the nonsense jobs.
 */
export default function NoticeBoardModal({ location, title, onClose }) {
    const board = useNoticeBoard(location);
    const [tab, setTab] = useState(TAB.BOARD);

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} showCloseButton lockBodyScroll contentClassName="modal-content notice-board">
            <h2>Anschlagsbrett {title}</h2>
            <div className="notice-board__tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === TAB.BOARD} className={tab === TAB.BOARD ? 'is-selected' : ''} onClick={() => setTab(TAB.BOARD)}>Brett</button>
                <button type="button" role="tab" aria-selected={tab === TAB.MANAGE} className={tab === TAB.MANAGE ? 'is-selected' : ''} onClick={() => setTab(TAB.MANAGE)}>Verwaltung</button>
            </div>
            {board.message && <p className="notice-board__error" role="alert">{board.message}</p>}
            {tab === TAB.BOARD ? <Parchments board={board} /> : <Management board={board} />}
        </Modal>
    );
}

function Parchments({ board }) {
    const currency = useCurrency();
    if (board.parchments.length === 0 && board.nonsense.length === 0) {
        return <p className="notice-board__hint">Das Brett ist leer. Unter «Verwaltung» hängst du Quests aus.</p>;
    }
    return (
        <div className="notice-board__wall">
            {board.parchments.map((quest) => (
                <article key={`quest-${quest.questID}`} className="notice-parchment notice-parchment--quest">
                    <h3>{quest.questName}</h3>
                    {quest.description && <p>{quest.description}</p>}
                    {questRewardParts(quest, currency.format).length > 0 && (
                        <p className="notice-parchment__reward">Belohnung: {questRewardText(quest, currency.format)}</p>
                    )}
                </article>
            ))}
            {board.nonsense.map((job) => (
                <article key={`job-${job.id ?? job.title}`} className="notice-parchment">
                    <h3>{job.title}</h3>
                    <p>{job.text}</p>
                </article>
            ))}
        </div>
    );
}

function Management({ board }) {
    return (
        <div className="notice-board__manage">
            <section>
                <h3>Quests dieser Ortschaft</h3>
                {board.placeQuests.length === 0 && <p className="notice-board__hint">Keine Quest hat diese Ortschaft als Ort.</p>}
                <ul className="notice-board__list">
                    {board.placeQuests.map((quest) => (
                        <li key={quest.questID}>
                            <label>
                                <input type="checkbox" checked={Boolean(quest.posted)} onChange={() => board.togglePosted(quest)} />
                                {quest.questName} {quest.status === 'abgeschlossen' && <em>(abgeschlossen, nicht am Brett)</em>}
                            </label>
                        </li>
                    ))}
                </ul>
            </section>
            <JobTemplates board={board} />
        </div>
    );
}

function JobTemplates({ board }) {
    const [draft, setDraft] = useState(EMPTY_JOB);
    const set = (fields) => setDraft((current) => ({ ...current, ...fields }));
    const submit = async (event) => {
        event.preventDefault();
        if (await board.saveJob(draft)) setDraft(EMPTY_JOB);
    };

    return (
        <section>
            <h3>Nonsense-Aufträge</h3>
            <p className="notice-board__hint">
                Das Brett zeigt bei jedem Öffnen zufällig einige Aufträge für die Art der Ortschaft. Es sind keine echten Quests.
            </p>
            {board.usesDefaultJobs && (
                <p className="notice-board__hint">
                    Du nutzt die Vorlagen der Anwendung. <button type="button" onClick={board.adoptJobs}>Vorlagen übernehmen</button> macht sie
                    zu deiner eigenen Liste; ein neuer Auftrag übernimmt sie auch.
                </p>
            )}
            <ul className="notice-board__list">
                {board.jobs.map((job) => (
                    <li key={job.id ?? job.title}>
                        <strong>{job.title}</strong> <span className="notice-board__kind">{kindLabel(job.placeKind)}</span>
                        <div>{job.text}</div>
                        {!job.builtIn && (
                            <span className="notice-board__actions">
                                <button type="button" onClick={() => setDraft({ ...job, placeKind: job.placeKind ?? '' })}>Ändern</button>
                                <button type="button" onClick={() => { if (window.confirm(`«${job.title}» löschen?`)) board.removeJob(job); }}>Löschen</button>
                            </span>
                        )}
                    </li>
                ))}
            </ul>
            <form className="notice-board__form" onSubmit={submit}>
                <select value={draft.placeKind} onChange={(event) => set({ placeKind: event.target.value })} aria-label="Ortschaft">
                    {PLACE_KIND_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <input value={draft.title} maxLength={120} placeholder="Titel" aria-label="Titel" onChange={(event) => set({ title: event.target.value })} />
                <textarea value={draft.text} maxLength={1000} rows={2} placeholder="Text" aria-label="Text" onChange={(event) => set({ text: event.target.value })} />
                <button type="submit" disabled={!draft.title.trim() || !draft.text.trim()}>{draft.id ? 'Speichern' : 'Hinzufügen'}</button>
                {draft.id && <button type="button" onClick={() => setDraft(EMPTY_JOB)}>Abbrechen</button>}
            </form>
        </section>
    );
}
