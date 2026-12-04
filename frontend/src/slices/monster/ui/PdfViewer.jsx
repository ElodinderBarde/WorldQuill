import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { toSourcePages } from '../adapter/monsterConverter.js';
import { useSourceBookPdf } from '../usecase/useSourceBookPdf.js';
import './PdfViewer.css';

/**
 * Source pages of a monster (PDF viewer of the browser, "#page="). First only the pages of the monster, cut out by
 * the server (small download); "Ganzes Buch öffnen" loads the whole book on the page of the monster.
 * The PDF: the own copy of the user (settings, "Quellbücher"), else the shared copy in the folder of the backend
 * (app.source-books.directory).
 */
export default function PdfViewer({ monster, onClose }) {
    const pages = toSourcePages(monster);
    const [wholeBook, setWholeBook] = useState(pages.length === 0);
    const [pageIndex, setPageIndex] = useState(0);
    const pdf = useSourceBookPdf(monster, wholeBook);
    // The cut PDF holds the pages of the monster in order: page n of the book is page (index + 1) there.
    const framePage = wholeBook ? pages[pageIndex] ?? 1 : pageIndex + 1;

    return (
        <Modal
            onClose={onClose}
            overlayClassName="pdf-modal-overlay"
            contentClassName="pdf-modal-content"
            showCloseButton
            closeButtonClassName="pdf-close-btn"
        >
            <div className="pdf-viewer">
                <header className="pdf-viewer__header">
                    <h2>{monster.name} <small>({monster.sourceBook || 'ohne Quelle'})</small></h2>
                    <span className="pdf-viewer__pages">
                        Seite:
                        {pages.map((number, index) => (
                            <button key={number} type="button" className={index === pageIndex ? 'is-active' : ''} onClick={() => setPageIndex(index)}>
                                {number}
                            </button>
                        ))}
                        {pages.length > 0 && (
                            <button type="button" onClick={() => setWholeBook((current) => !current)}>
                                {wholeBook ? 'Nur Monsterseiten' : 'Ganzes Buch öffnen'}
                            </button>
                        )}
                    </span>
                </header>
                {pdf.loading && <p>PDF wird geladen ...</p>}
                {pdf.error && <p className="pdf-viewer__error">{pdf.error}</p>}
                {pdf.missingIn && (
                    <p className="pdf-viewer__error">
                        Für die Quelle „{monster.sourceBook}“ liegt kein PDF vor. Eigenes PDF hochladen: Zahnrad → „Quellbücher“,
                        Name „{monster.sourceBook}“. Für alle Benutzer (Admin): Datei „{monster.sourceBook}.pdf“ in den
                        Ordner <code>{pdf.missingIn}</code> des Backends legen.
                    </p>
                )}
                {pdf.url && (
                    // The key loads the frame again: some PDF viewers ignore a changed "#page" on the same document.
                    <iframe key={`${wholeBook}-${pageIndex}`} className="pdf-viewer__frame"
                            title={`${monster.sourceBook}, Seite ${pages[pageIndex] ?? framePage}`} src={`${pdf.url}#page=${framePage}`} />
                )}
            </div>
        </Modal>
    );
}
