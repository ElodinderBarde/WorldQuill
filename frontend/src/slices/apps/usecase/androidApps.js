import { CHAT_APP_DOWNLOAD_PATH, CHAT_APP_FILE_NAME } from '@/slices/chat/usecase/chatApp.js';

// Android apps outside this repository. Nginx serves the files from /srv/worldquill/assets/downloads
// (not in Git, see deploy/README.md). A missing file shows as "noch nicht verfügbar": publishing an app
// needs only the file on the server, no change here.
export const ANDROID_APPS = [
    {
        id: 'world',
        name: 'RealmQuill World',
        audience: 'Spielleiter',
        purpose: 'Welt unterwegs bearbeiten: Notizen, NPCs, Karten mit Markierungen und Ruf. Funktioniert auch offline und gleicht beim nächsten Login ab.',
        path: '/downloads/realmquill-world.apk',
        fileName: 'realmquill-world.apk',
    },
    {
        id: 'chat',
        name: 'RealmQuill Spiel-Chat',
        audience: 'Spieler',
        purpose: 'Chat der Spielrunde mit Push-Benachrichtigung und Bildern vom Spielleiter. Beitritt mit dem Raumcode, ohne Konto.',
        path: CHAT_APP_DOWNLOAD_PATH,
        fileName: CHAT_APP_FILE_NAME,
    },
];
