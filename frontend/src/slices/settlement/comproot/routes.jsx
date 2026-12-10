import RulesPage from '../ui/RulesPage.jsx';

// Below /maps: the rules belong to the map generator. A static segment wins over /maps/:mapId in React Router.
export const settlementRoutes = [
    { path: '/maps/regeln', element: <RulesPage /> },
];
