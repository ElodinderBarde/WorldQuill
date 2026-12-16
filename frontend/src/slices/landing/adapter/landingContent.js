// Content and checks of the landing page (route /login). Pure, without React: node --test checks it.

const ICON_FOLDER = '/Maps/ShopIcons/';
// Screenshots of the operator: public/landing/<key>.webp. A missing file hides its frame (LandingSections).
const SCREENSHOT_FOLDER = '/landing/';

/** Functions that the landing page shows; icon: a token of the shop images. */
export const LANDING_FEATURES = [
    {
        key: 'welten',
        title: 'Welten und Karten',
        text: 'Lade Karten hoch oder zeichne sie im Map Maker. Setze Marker für Städte, Läden und Orte und zoome von der Welt bis ins Gebäude.',
        icon: 'rathaus',
    },
    {
        key: 'siedlungen',
        title: 'Siedlungen mit Leben',
        text: 'Der Generator erstellt Städte und Dörfer mit Läden, Bewohnern, Haushalten und Gerüchten – passend zur Grösse des Ortes.',
        icon: 'taverne',
    },
    {
        key: 'laeden',
        title: 'Läden und Waren',
        text: 'Jeder Laden hat sein Sortiment, seine Preise und seinen Besitzer. Presets füllen ein neues Sortiment mit einem Klick.',
        icon: 'schmiede',
    },
    {
        key: 'notizen',
        title: 'Weltnotizen',
        text: 'Ein Wiki für deine Kampagne: Markdown, Wiki-Links, Bilder und alte Schriften. Alles bleibt mit Orten, NPCs und Quests verknüpft.',
        icon: 'b_cherei',
    },
    {
        key: 'quests',
        title: 'Quests und Anschlagsbrett',
        text: 'Plane Haupt- und Nebenquests, hänge Aufträge ans Anschlagsbrett eines Ortes und zeige sie den Spielern auf einem zweiten Bildschirm.',
        icon: 'kaserne',
    },
    {
        key: 'spieltisch',
        title: 'Am Spieltisch',
        text: 'Kampftracker, Würfel, Spiel-Log und ein Chat für die Spieler ohne eigenes Konto – alles im selben Fenster.',
        icon: 'spielhaus',
    },
];

export const iconOf = (feature) => `${ICON_FOLDER}${feature.icon}.Token.webp`;

export const screenshotOf = (feature) => `${SCREENSHOT_FOLDER}${feature.key}.webp`;

// Same limits as the backend (ContactInteractor); the backend checks again.
export const CONTACT_LIMITS = { name: 80, email: 101, message: 2000 };
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const EMPTY_CONTACT = { name: '', email: '', message: '', website: '' };

/** @returns {string|null} the first problem of the form, or null when the form can go out */
export function contactProblemOf(form) {
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name) return 'Bitte gib deinen Namen an.';
    if (name.length > CONTACT_LIMITS.name) return 'Der Name ist zu lang.';
    if (!EMAIL.test(email) || email.length > CONTACT_LIMITS.email) return 'Bitte gib eine gültige E-Mail-Adresse an.';
    if (form.message.trim().length > CONTACT_LIMITS.message) {
        return `Die Nachricht ist zu lang (höchstens ${CONTACT_LIMITS.message} Zeichen).`;
    }
    return null;
}
