import { Navigate } from 'react-router-dom';

// The log is part of the dashboard page; old links and bookmarks on /log lead there.
export const gameLogRoutes = [
    { path: '/log', element: <Navigate to="/dashboard" replace /> },
];
