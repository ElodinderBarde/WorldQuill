// Entries of the top navigation. activeFor: further pages that mark the link as current page
// (sub pages such as /shops/5 are marked anyway, because NavLink also matches the start of the path).
export const NAVIGATION_LINKS = [
    { to: '/', label: 'Home' },
    { to: '/generator', label: 'Generator' },
    { to: '/clan', label: 'Clan' },
    { to: '/monster', label: 'Monster' },
    { to: '/shops', label: 'Shops' },
    { to: '/players', label: 'Players' },
    { to: '/reputation', label: 'Ruf' },
    { to: '/quests', label: 'Questboard' },
    { to: '/NpcBoard', label: "NPC's", activeFor: ['/npc'] },
    { to: '/Itemboard', label: 'Itemboard' },
    { to: '/World', label: 'Welt' },
    { to: '/chat-manager', label: 'Chat' },
    { to: '/info', label: 'Info' },
];
