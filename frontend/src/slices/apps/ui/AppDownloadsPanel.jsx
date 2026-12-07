import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import { ANDROID_APPS } from '../usecase/androidApps.js';
import { AVAILABILITY, useAppAvailability } from '../usecase/useAppAvailability.js';
import './AppDownloadsPanel.css';

const STATUS_TEXT = {
    [AVAILABILITY.CHECKING]: 'Prüfe …',
    [AVAILABILITY.MISSING]: 'Noch nicht verfügbar',
};

function AppEntry({ app, availability }) {
    return (
        <section className="app-downloads__entry">
            <h3>
                {app.name} {app.beta && <span className="app-downloads__beta" title="Testversion: Fehler sind möglich">Beta</span>}
                {' '}<span className="app-downloads__audience">für {app.audience}</span>
            </h3>
            <p>{app.purpose}</p>
            {availability === AVAILABILITY.AVAILABLE
                ? <a className="app-downloads__link" href={app.path} download={app.fileName}>APK herunterladen</a>
                : <span className="app-downloads__status">{STATUS_TEXT[availability]}</span>}
        </section>
    );
}

/** Settings entry "Android-Apps": download links of the Android apps (APK). */
export default function AppDownloadsPanel({ onClose }) {
    const availability = useAppAvailability(ANDROID_APPS);

    return (
        <Modal onClose={onClose} closeOn={CLOSE_ON.OVERLAY} contentClassName="app-downloads" showCloseButton>
            <h2>Android-Apps</h2>
            {ANDROID_APPS.map((app) => <AppEntry key={app.id} app={app} availability={availability[app.id]} />)}
            <p className="app-downloads__hint">
                Die Apps sind nicht im Play Store. Android fragt beim ersten Mal nach der Erlaubnis, Apps aus dem Browser zu
                installieren. Beta: Testversion, Fehler sind möglich. Meldungen bitte über die Seite Info.
            </p>
        </Modal>
    );
}
