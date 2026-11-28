import PlayersPage from '../ui/PlayersPage.jsx';
import PlayerCharacterDetailPage from '../ui/PlayerCharacterDetailPage.jsx';

export const playersRoutes = [
    { path: '/players', element: <PlayersPage /> },
    { path: '/players/:characterId', element: <PlayerCharacterDetailPage /> },
];
