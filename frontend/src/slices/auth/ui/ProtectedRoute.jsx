import { Navigate } from 'react-router-dom';
import { useAuth } from '../usecase/authContext.js';
import { isAuthenticated } from '../usecase/authService.js';

const LOGIN_PATH = '/login';

/** Renders the children only for a logged-in user. Not used by any route yet. */
export default function ProtectedRoute({ children }) {
    const { user } = useAuth();
    if (!user && !isAuthenticated()) return <Navigate to={LOGIN_PATH} replace />;
    return children;
}
