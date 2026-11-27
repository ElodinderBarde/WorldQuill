import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

/** Current user and login/logout. Requires AuthProvider (mounted in comproot). */
export function useAuth() {
    return useContext(AuthContext);
}
