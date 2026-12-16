import QuestBoardPage from '../ui/QuestBoardPage.jsx';
import QuestDetailPage from '../ui/QuestDetailPage.jsx';

export const questRoutes = [
    { path: '/quests', element: <QuestBoardPage /> },
    { path: '/quests/:questId', element: <QuestDetailPage /> },
];
