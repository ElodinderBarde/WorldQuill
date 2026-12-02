import { useMemo } from 'react';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from '@/core/ui/navigation/Navbar.jsx';
import AuthProvider from '@/slices/auth/ui/AuthProvider.jsx';
import ProtectedRoute from '@/slices/auth/ui/ProtectedRoute.jsx';
import LogoutButton from '@/slices/auth/ui/LogoutButton.jsx';
import ThemeProvider from '@/core/ui/theme/ThemeProvider.jsx';
import SettingsMenu from '@/core/ui/settings/SettingsMenu.jsx';
import HomeModeSwitch from '@/slices/home/ui/HomeModeSwitch.jsx';
import WorldsProvider from '@/slices/world/ui/WorldsProvider.jsx';
import NewWorldNavButton from '@/slices/world/ui/NewWorldNavButton.jsx';
import TourDialog from '@/core/ui/tutorial/TourDialog.jsx';
import { authRoutes } from '@/slices/auth/comproot/routes.jsx';
import { chatPublicRoutes } from '@/slices/chat/comproot/routes.jsx';
import ChatImageShareMenu from '@/slices/chat/ui/ChatImageShareMenu.jsx';
import { useArrangeHomeEntry } from '@/slices/layout/usecase/useArrangeHomeEntry.js';
import { useArrangePageDraftEntry } from '@/slices/layout/usecase/usePageDraft.js';
import PageDraftBar from '@/slices/layout/ui/PageDraftBar.jsx';
import { legalRoutes } from '@/slices/legal/comproot/routes.jsx';
import { NAVIGATION_LINKS } from './navigationLinks.js';
import { APP_ROUTES } from './appRoutes.js';
import { TOUR_STOPS } from './tourStops.js';

function TourPanel({ onClose }) {
    return <TourDialog stops={TOUR_STOPS} onClose={onClose} />;
}

const SETTINGS_PANELS = [{ id: 'tour', label: 'Tutorial wiederholen', Panel: TourPanel }];

// WorldsProvider inside ProtectedRoute: the worlds are loaded only after the login.
// ChatImageShareMenu only here: the public chat page (/chat) has no login and no DM rights.
function AppLayout() {
    const arrangeHomeEntry = useArrangeHomeEntry();
    // TEMPORARY: layout draft on every page, until the new default layouts are in the code.
    const pageDraftEntry = useArrangePageDraftEntry();
    const settingsEntries = useMemo(() => [arrangeHomeEntry, pageDraftEntry, ...SETTINGS_PANELS], [arrangeHomeEntry, pageDraftEntry]);
    return (
        <ProtectedRoute>
            <WorldsProvider tourStops={TOUR_STOPS}>
                <Navbar
                    links={NAVIGATION_LINKS}
                    actions={<><NewWorldNavButton /><HomeModeSwitch /><SettingsMenu extraPanels={settingsEntries} /><LogoutButton /></>}
                />
                <PageDraftBar />
                <div className="app-page">
                    <Outlet />
                </div>
                <ChatImageShareMenu />
            </WorldsProvider>
        </ProtectedRoute>
    );
}

// ThemeProvider outside: the theme also applies to the login page.
export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        {[...authRoutes, ...chatPublicRoutes, ...legalRoutes].map((route) => <Route key={route.path} path={route.path} element={route.element} />)}
                        <Route element={<AppLayout />}>
                            {APP_ROUTES.map((route) => <Route key={route.path} path={route.path} element={route.element} />)}
                        </Route>
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}
