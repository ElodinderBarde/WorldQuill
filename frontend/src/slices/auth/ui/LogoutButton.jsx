import { useAuth } from '../usecase/authContext.js';

/** Only visible while the login is on and a user is logged in. Styling follows with the UI redesign. */
export default function LogoutButton() {
    const { user, loginRequired, logout } = useAuth();
    if (!loginRequired || !user) return null;
    return <button type="button" className="logout-button" onClick={logout}>Abmelden</button>;
}
