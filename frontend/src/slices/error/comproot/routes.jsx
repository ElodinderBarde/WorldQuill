import ErrorPage from '../ui/ErrorPage.jsx';

// Catch-all route: React Router ranks it after all specific paths.
export const errorRoutes = [
    { path: '/*', element: <ErrorPage /> },
];
