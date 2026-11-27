import ShopsPage from '../ui/board/ShopsPage.jsx';
import ShopDetailPage from '../ui/detail/ShopDetailPage.jsx';

export const shopRoutes = [
    { path: '/shops', element: <ShopsPage /> },
    { path: '/shops/:shopId', element: <ShopDetailPage /> },
];
