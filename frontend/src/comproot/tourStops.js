import { NAVIGATION_LINKS } from './navigationLinks.js';

// One short explanation per page of the navigation (source: the README of each slice).
const EXPLANATION_BY_PATH = {
    '/': 'Arbeitsfläche während der Spielsitzung: Ortschaft wählen, Shops, NPCs, Karte, aktive Quests, Party und Ruf sehen. Im Modus Kampf: Initiative und Züge.',
    '/generator': 'Erzeugt einen zufälligen NPC, auf Wunsch mit Familie. Erst "Speichern" schreibt ihn in die Datenbank.',
    '/clan': 'Eckdaten, Notiz und Mitglieder eines Clans. Doppelklick auf ein Mitglied öffnet den NPC.',
    '/monster': 'Monster-Katalog: nach Buch, Herausforderungsgrad und Schlagwort filtern, Quellenseiten als PDF öffnen.',
    '/shops': 'Alle Shops der Welt. Nach Stadt und Typ filtern, Doppelklick öffnet den Shop mit Warenbestand.',
    '/players': 'Charaktere der Spieler: aus D&D Beyond importieren, Trefferpunkte führen, Partys verwalten.',
    '/reputation': 'Ruf der Gruppe bei Clans, Fraktionen und Religionen. Eine Änderung zeigt vorher alle Wirkungen.',
    '/quests': 'Alle Quests der aktiven Welt. Bis zu zwei aktive Quests erscheinen auf der Startseite.',
    '/dashboard': 'Kennzahlen der Welt oder aller Welten: Sessions, Quests, Kämpfe, getroffene NPCs, Notizen. Kacheln anordnen und ausblenden.',
    '/NpcBoard': 'Alle NPCs als Liste mit Filter, Steckbrief und Notiz.',
    '/Itemboard': 'Item-Katalog: filtern, sortieren, neue Items anlegen. Quelle für den Warenbestand der Shops.',
    '/maps': 'Eigene Karten zeichnen: Ortschaften, Battlemaps, Höhlen. Mit Stempeln, Pinseln und Ebenen; der Zauberstab generiert eine Ortschaft.',
    '/World': 'Die ganze Welt als Baum mit Notizen. Hier wählst du die aktive Welt und legst eine neue Welt an.',
    '/chat-manager': 'Chaträume für die Spieler. Die Spieler treten mit Code und Namen bei, ohne Konto.',
    '/info': 'Was zurzeit in Arbeit ist. Hier meldest du Vorschläge und Fehler; alle Benutzer sehen die Einträge.',
};

/** Stops of the tour: the pages of the navigation in their order, each with its explanation. */
export const TOUR_STOPS = NAVIGATION_LINKS
    .filter((link) => EXPLANATION_BY_PATH[link.to])
    .map((link) => ({ ...link, text: EXPLANATION_BY_PATH[link.to] }));
