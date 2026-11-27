import { useMemo, useState } from 'react';
import { AuthContext } from '../usecase/authContext.js';
import { isAuthenticated, loginUser, logoutUser } from '../usecase/authService.js';
import { getAuthToken } from '../framework/authTokenStore.js';

function initialUser() {
    return isAuthenticated() ? { token: getAuthToken() } : null;
}

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(initialUser);

    const value = useMemo(() => ({
        user,
        login: async (usernameOrEmail, password) => {
            const data = await loginUser(usernameOrEmail, password);
            setUser({ username: data.username, token: data.token });
        },
        logout: () => {
            logoutUser();
            setUser(null);
        },
    }), [user]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
