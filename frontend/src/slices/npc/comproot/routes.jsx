import NpcBoardPage from '../ui/board/NpcBoardPage.jsx';
import NpcDetailPage from '../ui/detail/NpcDetailPage.jsx';
import NpcCreatePage from '../ui/create/NpcCreatePage.jsx';

export const npcRoutes = [
    { path: '/NpcBoard', element: <NpcBoardPage /> },
    { path: '/npc/:npcId', element: <NpcDetailPage /> },
    { path: '/npc/create', element: <NpcCreatePage /> },
];
