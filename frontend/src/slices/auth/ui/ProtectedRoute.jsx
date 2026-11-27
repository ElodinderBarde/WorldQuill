import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../usecase/authContext.js';
import { LOGIN_PATH } from '../comproot/authPaths.js';

/** Renders the children when the backend switched the login off or the user is logged in. */
export default function ProtectedRoute({ children }) {
    const { user, loginRequired } = useAuth();
    const location = useLocation();

    if (loginRequired === undefined) return <p>Lade...</p>;
    if (loginRequired && !user) return <Navigate to={LOGIN_PATH} replace state={{ from: location }} />;
    return children;
}
