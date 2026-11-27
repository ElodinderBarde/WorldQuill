import AuthHomePage from '../ui/AuthHomePage.jsx';
import { LOGIN_PATH } from './authPaths.js';

// Outside the app layout and outside ProtectedRoute (see comproot/App.jsx).
export const authRoutes = [
    { path: LOGIN_PATH, element: <AuthHomePage /> },
];
