import { homeRoutes } from '@/slices/home/comproot/routes.jsx';
import { shopRoutes } from '@/slices/shop/comproot/routes.jsx';
import { itemRoutes } from '@/slices/item/comproot/routes.jsx';
import { npcRoutes } from '@/slices/npc/comproot/routes.jsx';
import { generatorRoutes } from '@/slices/generator/comproot/routes.jsx';
import { clanRoutes } from '@/slices/clan/comproot/routes.jsx';
import { monsterRoutes } from '@/slices/monster/comproot/routes.jsx';
import { questRoutes } from '@/slices/quest/comproot/routes.jsx';
import { notesRoutes } from '@/slices/notes/comproot/routes.jsx';
import { worldRoutes } from '@/slices/world/comproot/routes.jsx';
import { playersRoutes } from '@/slices/players/comproot/routes.jsx';
import { reputationRoutes } from '@/slices/reputation/comproot/routes.jsx';
import { chatRoutes } from '@/slices/chat/comproot/routes.jsx';
import { infoRoutes } from '@/slices/info/comproot/routes.jsx';
import { adminRoutes } from '@/slices/admin/comproot/routes.jsx';
import { gameLogRoutes } from '@/slices/gamelog/comproot/routes.jsx';
import { dashboardRoutes } from '@/slices/dashboard/comproot/routes.jsx';
import { errorRoutes } from '@/slices/error/comproot/routes.jsx';
import { mapRoutes } from '@/slices/maps/comproot/routes.jsx';
import { settlementRoutes } from '@/slices/settlement/comproot/routes.jsx';

// All routes inside the app layout. The login route of the auth slice is outside (see App.jsx).
export const APP_ROUTES = [
    ...homeRoutes,
    ...shopRoutes,
    ...itemRoutes,
    ...npcRoutes,
    ...generatorRoutes,
    ...clanRoutes,
    ...monsterRoutes,
    ...questRoutes,
    ...notesRoutes,
    ...worldRoutes,
    ...settlementRoutes,
    ...mapRoutes,
    ...playersRoutes,
    ...reputationRoutes,
    ...chatRoutes,
    ...infoRoutes,
    ...gameLogRoutes,
    ...dashboardRoutes,
    ...adminRoutes,
    ...errorRoutes,
];
