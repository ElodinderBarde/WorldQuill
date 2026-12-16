import { FEATURE } from '@/slices/admin/usecase/access.js';

// Groups of the top navigation, in this order. compact: smaller links (pages around the game, not for the game).
export const NAVIGATION_GROUPS = [
    { id: 'play', label: 'Spiel' },
    { id: 'planning', label: 'Planung' },
    { id: 'system', label: 'System', compact: true },
];

// Entries of the top navigation. group: id in NAVIGATION_GROUPS ("Spiel" = used at the table during the session,
// "Planung" = preparation between the sessions). The order here is also the order of the tour.
// feature / adminOnly: the link appears only with this right (see routeAccess.js).
// activeFor: further pages that mark the link as current page
// (sub pages such as /shops/5 are marked anyway, because NavLink also matches the start of the path).
export const NAVIGATION_LINKS = [
    { to: '/', label: 'Home', group: 'play' },
    { to: '/players', label: 'Players', group: 'play' },
    { to: '/monster', label: 'Monster', group: 'play', feature: FEATURE.MONSTER_BOARD },
    { to: '/reputation', label: 'Ruf', group: 'play' },
    { to: '/quests', label: 'Questboard', group: 'play' },
    { to: '/log', label: 'Log', group: 'play' },
    { to: '/dashboard', label: 'Dashboard', group: 'play' },
    { to: '/chat-manager', label: 'Chat', group: 'play' },
    { to: '/World', label: 'Welt', group: 'planning' },
    { to: '/maps', label: 'Karten', group: 'planning' },
    { to: '/NpcBoard', label: "NPC's", group: 'planning', activeFor: ['/npc'] },
    { to: '/generator', label: 'Generator', group: 'planning' },
    { to: '/clan', label: 'Clan', group: 'planning' },
    { to: '/shops', label: 'Shops', group: 'planning' },
    { to: '/Itemboard', label: 'Itemboard', group: 'planning', feature: FEATURE.ITEM_BOARD },
    { to: '/info', label: 'Info', group: 'system' },
    { to: '/admin', label: 'Admin', group: 'system', adminOnly: true },
];
