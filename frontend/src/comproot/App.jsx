import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from '@/core/ui/navigation/Navbar.jsx';
import AuthProvider from '@/slices/auth/ui/AuthProvider.jsx';
import { NAVIGATION_LINKS } from './navigationLinks.js';
import { APP_ROUTES } from './appRoutes.js';

function AppLayout() {
    return (
        <>
            <Navbar links={NAVIGATION_LINKS} />
            <Outlet />
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<AppLayout />}>
                        {APP_ROUTES.map((route) => <Route key={route.path} path={route.path} element={route.element} />)}
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
