import './Landing.css';

/** Note in the app for the demo account: the server refuses every change (HTTP 403). */
export default function ReadOnlyBanner() {
    return (
        <p className="read-only-banner" role="note">
            Demo-Konto: Du kannst alles ansehen, aber nichts ändern. Für eigene Welten fordere auf der Startseite einen
            Registrierungscode an.
        </p>
    );
}
