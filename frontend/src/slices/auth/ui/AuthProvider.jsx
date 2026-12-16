import { useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../usecase/authContext.js';
import { isAuthenticated, loginDemoUser, loginUser, logoutUser } from '../usecase/authService.js';
import { useAuthConfig } from '../usecase/useAuthConfig.js';
import { getAuthToken } from '../framework/authTokenStore.js';
import { onUnauthorized } from '../framework/authEvents.js';

function initialUser() {
    return isAuthenticated() ? { token: getAuthToken() } : null;
}

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(initialUser);
    const { loginRequired, registrationOpen, passwordResetAvailable } = useAuthConfig();

    useEffect(() => onUnauthorized(() => setUser(null)), []);

    const value = useMemo(() => ({
        user,
        loginRequired,
        registrationOpen,
        passwordResetAvailable,
        login: async (usernameOrEmail, password) => {
            const data = await loginUser(usernameOrEmail, password);
            setUser({ username: data.username, token: data.token });
        },
        loginDemo: async () => {
            const data = await loginDemoUser();
            setUser({ username: data.username, token: data.token });
        },
        logout: () => {
            logoutUser();
            setUser(null);
        },
    }), [user, loginRequired, registrationOpen, passwordResetAvailable]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
