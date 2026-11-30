import PrivacyPage from '../ui/PrivacyPage.jsx';
import { PRIVACY_PATH } from './legalPaths.js';

// Outside the app layout and outside ProtectedRoute (see comproot/App.jsx): readable without login.
export const legalRoutes = [
    { path: PRIVACY_PATH, element: <PrivacyPage /> },
];
