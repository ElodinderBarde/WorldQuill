import { lazy, Suspense } from 'react';

import MapsPage from '../ui/list/MapsPage.jsx';
import MapWizardPage from '../ui/wizard/MapWizardPage.jsx';
import Skeleton from '@/core/ui/skeleton/Skeleton.jsx';

// The editor brings Konva (some hundred KB); it loads only when a map is opened.
const MapEditorPage = lazy(() => import('../ui/editor/MapEditorPage.jsx'));

const editor = (
    <Suspense fallback={<div className="mm-page"><Skeleton block label="Editor wird geladen …" /></div>}>
        <MapEditorPage />
    </Suspense>
);

export const mapRoutes = [
    { path: '/maps', element: <MapsPage /> },
    { path: '/maps/new', element: <MapWizardPage /> },
    { path: '/maps/:mapId', element: editor },
];
