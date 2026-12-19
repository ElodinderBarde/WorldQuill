import { useMemo } from 'react';
import { Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom';
import Navbar from '@/core/ui/navigation/Navbar.jsx';
import InteriorRenderHost from '@/slices/maps/ui/render/InteriorRenderHost.jsx';
import JobsNavIndicator from '@/slices/jobs/ui/JobsNavIndicator.jsx';
import AuthProvider from '@/slices/auth/ui/AuthProvider.jsx';
import ProtectedRoute from '@/slices/auth/ui/ProtectedRoute.jsx';
import LogoutButton from '@/slices/auth/ui/LogoutButton.jsx';
import ThemeProvider from '@/core/ui/theme/ThemeProvider.jsx';
import SettingsMenu from '@/core/ui/settings/SettingsMenu.jsx';
import HomeModeSwitch from '@/slices/home/ui/HomeModeSwitch.jsx';
import WorldsProvider from '@/slices/world/ui/WorldsProvider.jsx';
import NewWorldNavButton from '@/slices/world/ui/NewWorldNavButton.jsx';
import SupportNavButton from '@/slices/support/ui/SupportNavButton.jsx';
import TimeOfDaySwitch from '@/slices/world/ui/TimeOfDaySwitch.jsx';
import DiceNavButton from '@/slices/dice/ui/DiceNavButton.jsx';
import PanelTabsMenu from '@/core/ui/layout/PanelTabsMenu.jsx';
import TourDialog from '@/core/ui/tutorial/TourDialog.jsx';
import UnsavedChangesGuard from '@/core/ui/unsaved/UnsavedChangesGuard.jsx';
import { authRoutes } from '@/slices/auth/comproot/routes.jsx';
import { chatPublicRoutes } from '@/slices/chat/comproot/routes.jsx';
import ChatImageShareMenu from '@/slices/chat/ui/ChatImageShareMenu.jsx';
import ChatUnreadBadge from '@/slices/chat/ui/ChatUnreadBadge.jsx';
import { useArrangeHomeEntry } from '@/slices/layout/usecase/useArrangeHomeEntry.js';
import { useArrangePageDraftEntry } from '@/slices/layout/usecase/usePageDraft.js';
import PageDraftBar from '@/slices/layout/ui/PageDraftBar.jsx';
import AccessProvider from '@/slices/admin/ui/AccessProvider.jsx';
import AccessGate from '@/slices/admin/ui/AccessGate.jsx';
import { FEATURE, hasFeature, isAllowed, useAccess } from '@/slices/admin/usecase/access.js';
import { legalRoutes } from '@/slices/legal/comproot/routes.jsx';
import BackupPanel from '@/slices/backup/ui/BackupPanel.jsx';
import OwnSourceBooksPanel from '@/slices/monster/ui/OwnSourceBooksPanel.jsx';
import OwnShopPositionsPanel from '@/slices/shop/ui/OwnShopPositionsPanel.jsx';
import AppDownloadsPanel from '@/slices/apps/ui/AppDownloadsPanel.jsx';
import FoundryProvider from '@/slices/foundry/ui/FoundryProvider.jsx';
import FoundryHost from '@/slices/foundry/ui/FoundryHost.jsx';
import FoundryNavButton from '@/slices/foundry/ui/FoundryNavButton.jsx';
import FoundrySettingsPanel from '@/slices/foundry/ui/FoundrySettingsPanel.jsx';
import { NAVIGATION_GROUPS, NAVIGATION_LINKS } from './navigationLinks.js';
import { APP_ROUTES } from './appRoutes.js';
import ReadOnlyBanner from '@/slices/landing/ui/ReadOnlyBanner.jsx';
import UpdateNotice from '@/core/ui/update/UpdateNotice.jsx';
import { TOUR_STOPS } from './tourStops.js';
import { ROUTE_ACCESS } from './routeAccess.js';

/** Stops of the pages that the user may open. */
function useTourStops() {
    const access = useAccess();
    return useMemo(() => TOUR_STOPS.filter((stop) => isAllowed(access, stop)), [access]);
}

function TourPanel({ onClose }) {
    return <TourDialog stops={useTourStops()} onClose={onClose} />;
}

const SETTINGS_PANELS = [
    { id: 'backup', label: 'Sicherung', Panel: BackupPanel, tab: true },
    { id: 'sourceBooks', label: 'Quellbücher', Panel: OwnSourceBooksPanel, tab: true },
    { id: 'shopPositions', label: 'Positionen', Panel: OwnShopPositionsPanel, tab: true },
    { id: 'apps', label: 'Android-Apps (BETA)', Panel: AppDownloadsPanel, tab: true },
    { id: 'foundry', label: 'Foundry VTT', Panel: FoundrySettingsPanel, tab: true },
    { id: 'tour', label: 'Tutorial wiederholen', Panel: TourPanel },
];

// Element after the label of a navigation link, by its path.
const NAVIGATION_BADGES = { '/chat-manager': <ChatUnreadBadge /> };

// WorldsProvider inside ProtectedRoute: the worlds are loaded only after the login.
// ChatImageShareMenu only here: the public chat page (/chat) has no login and no DM rights.
function AppShell() {
    const access = useAccess();
    const arrangeHomeEntry = useArrangeHomeEntry();
    // TEMPORARY: layout draft on every page, until the new default layouts are in the code. Feature flag of the admin.
    const pageDraftEntry = useArrangePageDraftEntry();
    const pageDraftAllowed = hasFeature(access, FEATURE.PAGE_LAYOUT_DRAFT);
    const settingsEntries = useMemo(
        () => [arrangeHomeEntry, ...(pageDraftAllowed ? [pageDraftEntry] : []), ...SETTINGS_PANELS],
        [arrangeHomeEntry, pageDraftEntry, pageDraftAllowed]);
    const links = useMemo(() => NAVIGATION_LINKS.filter((link) => isAllowed(access, link)), [access]);
    const tourStops = useTourStops();
    return (
        <WorldsProvider tourStops={tourStops}>
            <FoundryProvider>
                <Navbar
                    groups={NAVIGATION_GROUPS}
                    links={links}
                    badges={NAVIGATION_BADGES}
                    afterLinks={<FoundryNavButton />}
                    actions={(
                        <>
                            <JobsNavIndicator />
                            <PanelTabsMenu />
                            <SupportNavButton />
                            <NewWorldNavButton />
                            <span className="navbar-action-group" role="group" aria-label="Spielwerkzeuge">
                                <HomeModeSwitch /><TimeOfDaySwitch /><DiceNavButton />
                            </span>
                            <SettingsMenu extraPanels={settingsEntries} />
                            <LogoutButton />
                        </>
                    )}
                />
                {access.readOnly && <ReadOnlyBanner />}
                {pageDraftAllowed && <PageDraftBar />}
                <div className="app-page">
                    <Outlet />
                </div>
                <ChatImageShareMenu />
                <UnsavedChangesGuard />
                {/* Layer pictures of published interiors, in the background on every page. */}
                <InteriorRenderHost />
                {/* Foundry stays in the page while connected; the navbar button only switches what shows. */}
                <FoundryHost />
            </FoundryProvider>
        </WorldsProvider>
    );
}

function AppLayout() {
    return (
        <ProtectedRoute>
            <AccessProvider>
                <AppShell />
            </AccessProvider>
        </ProtectedRoute>
    );
}

/** A page with a right (routeAccess.js) shows only when the user has it. */
function guarded({ path, element }) {
    const rule = ROUTE_ACCESS[path.toLowerCase()];
    return { path, element: rule ? <AccessGate rule={rule}>{element}</AccessGate> : element };
}

// Data router (not BrowserRouter): only it supports useBlocker for the question about unsaved changes.
const router = createBrowserRouter([
    ...[...authRoutes, ...chatPublicRoutes, ...legalRoutes].map(({ path, element }) => ({ path, element })),
    { element: <AppLayout />, children: APP_ROUTES.map(guarded) },
]);

// ThemeProvider outside: the theme also applies to the login page.
export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <RouterProvider router={router} />
                {/* Outside the router: also on the login page and the public chat of the players. */}
                <UpdateNotice />
            </AuthProvider>
        </ThemeProvider>
    );
}
