import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../usecase/authContext.js';
import { LOGIN_PATH } from '../comproot/authPaths.js';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

/** Renders the children when the backend switched the login off or the user is logged in. */
export default function ProtectedRoute({ children }) {
    const { user, loginRequired } = useAuth();
    const location = useLocation();

    if (loginRequired === undefined) return <Skeleton lines={4} />;
    if (loginRequired && !user) return <Navigate to={LOGIN_PATH} replace state={{ from: location }} />;
    return children;
}
