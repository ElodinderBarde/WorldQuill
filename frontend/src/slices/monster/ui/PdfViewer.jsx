import Modal from '@/core/ui/modal/Modal.jsx';
import { toSourcePages } from '../adapter/monsterConverter.js';
import './PdfViewer.css';

/** Shows the source book and pages of a monster. A PDF renderer (for example PDF.js) is still open. */
export default function PdfViewer({ monster, onClose }) {
    return (
        <Modal
            onClose={onClose}
            overlayClassName="pdf-modal-overlay"
            contentClassName="pdf-modal-content"
            showCloseButton
            closeButtonClassName="pdf-close-btn"
        >
            <div style={{ color: 'var(--rq-surface-text-color)' }}>
                <h2>{monster.sourceBook}</h2>
                <p>Seiten: {toSourcePages(monster).filter(Boolean).join(', ')}</p>
            </div>
        </Modal>
    );
}
