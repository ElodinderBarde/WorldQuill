import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from '@/core/ui/navigation/Navbar.jsx';
import AuthProvider from '@/slices/auth/ui/AuthProvider.jsx';
import ProtectedRoute from '@/slices/auth/ui/ProtectedRoute.jsx';
import LogoutButton from '@/slices/auth/ui/LogoutButton.jsx';
import { authRoutes } from '@/slices/auth/comproot/routes.jsx';
import { NAVIGATION_LINKS } from './navigationLinks.js';
import { APP_ROUTES } from './appRoutes.js';

function AppLayout() {
    return (
        <ProtectedRoute>
            <Navbar links={NAVIGATION_LINKS} />
            <LogoutButton />
            <Outlet />
        </ProtectedRoute>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {authRoutes.map((route) => <Route key={route.path} path={route.path} element={route.element} />)}
                    <Route element={<AppLayout />}>
                        {APP_ROUTES.map((route) => <Route key={route.path} path={route.path} element={route.element} />)}
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
