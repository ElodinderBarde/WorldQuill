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
import { errorRoutes } from '@/slices/error/comproot/routes.jsx';

// All routes of all slices. The auth slice has no routes yet (login UI is not reachable, as before).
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
    ...playersRoutes,
    ...errorRoutes,
];
