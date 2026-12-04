import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { toSourcePages } from '../adapter/monsterConverter.js';
import { useSourceBookPdf } from '../usecase/useSourceBookPdf.js';
import './PdfViewer.css';

/**
 * Source book of a monster on its page (PDF viewer of the browser, "#page=").
 * The PDF: the own copy of the user (settings, "Quellbücher"), else the shared copy in the folder of the backend
 * (app.source-books.directory).
 */
export default function PdfViewer({ monster, onClose }) {
    const pages = toSourcePages(monster).filter(Boolean);
    const [page, setPage] = useState(pages[0] ?? 1);
    const pdf = useSourceBookPdf(monster.sourceBook);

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
                        {pages.map((number) => (
                            <button key={number} type="button" className={number === page ? 'is-active' : ''} onClick={() => setPage(number)}>
                                {number}
                            </button>
                        ))}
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
                    <iframe key={page} className="pdf-viewer__frame" title={`${monster.sourceBook}, Seite ${page}`} src={`${pdf.url}#page=${page}`} />
                )}
            </div>
        </Modal>
    );
}
