import AuthHomePage from '../ui/AuthHomePage.jsx';
import ConfirmEmailPage from '../ui/ConfirmEmailPage.jsx';
import ResetPasswordPage from '../ui/ResetPasswordPage.jsx';
import { CONFIRM_EMAIL_PATH, LOGIN_PATH, RESET_PASSWORD_PATH } from './authPaths.js';

// Outside the app layout and outside ProtectedRoute (see comproot/App.jsx).
export const authRoutes = [
    { path: LOGIN_PATH, element: <AuthHomePage /> },
    { path: CONFIRM_EMAIL_PATH, element: <ConfirmEmailPage /> },
    { path: RESET_PASSWORD_PATH, element: <ResetPasswordPage /> },
];
