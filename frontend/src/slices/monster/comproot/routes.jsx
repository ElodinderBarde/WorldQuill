import MonsterBoardPage from '../ui/MonsterBoardPage.jsx';
import TestBoardPage from '../ui/TestBoardPage.jsx';

export const monsterRoutes = [
    { path: '/monster', element: <MonsterBoardPage /> },
    { path: '/monster/testsetup', element: <TestBoardPage /> },
];
