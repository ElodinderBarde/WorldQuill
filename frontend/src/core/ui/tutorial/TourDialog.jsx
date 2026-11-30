import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import TourList from './TourList.jsx';

/**
 * Tour again, for users who clicked through the intro. Settings panel: opened from the gear menu.
 *
 * @param {{ stops: Array<{ to: string, label: string, text: string }>, onClose: () => void }} props
 */
export default function TourDialog({ stops, onClose }) {
    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName="tour-dialog">
            <div onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}>
                <h3>Kurze Tour</h3>
                <p>Das macht jede Seite. Ein Klick auf den Namen öffnet sie.</p>
                <TourList stops={stops} onNavigate={onClose} />
                <div className="tour-dialog__buttons">
                    <button type="button" onClick={onClose} autoFocus>Schliessen</button>
                </div>
            </div>
        </Modal>
    );
}
