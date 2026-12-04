import { useId, useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import UploadProgress from '@/slices/gallery/ui/UploadProgress.jsx';
import { getMonsterBooks } from '../framework/api/monsterGateway.js';
import { useOwnSourceBooks } from '../usecase/useOwnSourceBooks.js';
import { MAX_NAME_LENGTH, formatMegabytes, nameFromFileName, replacesBook, uploadProblem } from '../usecase/ownSourceBookRules.js';
import './OwnSourceBooksPanel.css';

const NO_BOOKS = [];

/** Upload form: PDF, then the name of the book (proposal: file name; list: the sources of the monsters). */
function UploadForm({ overview, busy, onUpload }) {
    const sourcesId = useId();
    const { data: sources } = useResource(getMonsterBooks, NO_BOOKS);
    const [file, setFile] = useState(null);
    const [name, setName] = useState('');
    const problem = file ? uploadProblem(file, name, overview) : null;

    const choose = (event) => {
        const chosen = event.target.files?.[0] ?? null;
        setFile(chosen);
        if (chosen) setName(nameFromFileName(chosen.name));
    };

    const submit = async (event) => {
        event.preventDefault();
        if (problem || !file) return;
        if (replacesBook(overview.books, name) && !window.confirm(`„${name.trim()}“ gibt es schon. Das PDF ersetzen?`)) return;
        if (await onUpload(name, file)) {
            setFile(null);
            setName('');
            event.target.reset();
        }
    };

    return (
        <form className="own-source-books__form" onSubmit={submit}>
            <label>
                PDF
                <input type="file" accept="application/pdf,.pdf" onChange={choose} disabled={busy} />
            </label>
            <label>
                Name des Buchs
                <input value={name} maxLength={MAX_NAME_LENGTH} list={sourcesId} disabled={busy}
                       onChange={(event) => setName(event.target.value)} />
                <datalist id={sourcesId}>
                    {(Array.isArray(sources) ? sources : NO_BOOKS).map((source) => <option key={source} value={source} />)}
                </datalist>
            </label>
            <p className="rq-hint">Der Name muss der Quelle der Monster entsprechen (Liste beim Tippen), damit „Seiten anzeigen“ das PDF findet.</p>
            {problem && <p className="own-source-books__error">{problem}</p>}
            <button type="submit" disabled={busy || !file || problem != null}>Hochladen</button>
        </form>
    );
}

/** Settings entry "Quellbücher": own PDF copies of the source books, visible only to their owner. */
export default function OwnSourceBooksPanel({ onClose }) {
    const { overview, loaded, status, progress, upload, remove } = useOwnSourceBooks();

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName="own-source-books" showCloseButton>
            <h2>Quellbücher</h2>
            <p>Eigene PDF-Kopien der Quellbücher. Nur du siehst sie. „Seiten anzeigen“ im Monsterboard öffnet zuerst das eigene PDF.</p>
            {loaded && (
                <p className="own-source-books__usage">
                    Belegt {formatMegabytes(overview.usedBytes)} von {formatMegabytes(overview.quotaBytes)},
                    höchstens {formatMegabytes(overview.maxFileBytes)} pro Buch.
                </p>
            )}
            {overview.books.length === 0
                ? loaded && <p className="rq-hint">Noch keine eigenen Quellbücher.</p>
                : (
                    <ul className="own-source-books__list">
                        {overview.books.map((book) => (
                            <li key={book.id}>
                                <span className="own-source-books__name">{book.name}</span>
                                <span>{book.available ? formatMegabytes(book.sizeBytes) : 'Datei fehlt, neu hochladen'}</span>
                                <button type="button" disabled={status.busy} onClick={() => remove(book)}
                                        aria-label={`${book.name} löschen`} title="Löschen">✕</button>
                            </li>
                        ))}
                    </ul>
                )}
            <h3>PDF hochladen</h3>
            <UploadForm overview={overview} busy={status.busy || !loaded} onUpload={upload} />
            <UploadProgress progress={progress} />
            {status.error && <p className="own-source-books__error" role="alert">{status.error}</p>}
        </Modal>
    );
}
