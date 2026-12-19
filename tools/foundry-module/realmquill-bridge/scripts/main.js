// RealmQuill Bridge: coupling with RealmQuill, commands over the RealmQuill server, import of RealmQuill exports.
/* global Hooks, game */
import { addImportButton } from './fileImport.js';
import { PairMenu } from './pairDialog.js';
import { DEFAULT_REALMQUILL_URL, MODULE_ID } from './protocol.js';
import { startRelay } from './relay.js';

Hooks.once('init', () => {
    game.settings.registerMenu(MODULE_ID, 'pair', {
        name: 'REALMQUILL.Pair.Title',
        label: 'REALMQUILL.Pair.Button',
        hint: 'REALMQUILL.Pair.MenuHint',
        icon: 'fas fa-link',
        type: PairMenu,
        restricted: true,
    });
    // Scope client: the token stays in the browser of the GM. World settings go to every player.
    game.settings.register(MODULE_ID, 'url', { scope: 'client', config: false, type: String, default: DEFAULT_REALMQUILL_URL });
    game.settings.register(MODULE_ID, 'token', { scope: 'client', config: false, type: String, default: '' });
});

Hooks.on('renderSceneDirectory', addImportButton);

// Only the GM executes commands of RealmQuill: players must not change scenes.
Hooks.once('ready', startRelay);
