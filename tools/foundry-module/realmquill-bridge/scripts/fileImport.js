// Import of a RealmQuill export without connection: button in the scene directory, the GM chooses the files
// "<name>.foundry.json" and "<name>.webp" from the ZIP. Uses the same import as the connection.
/* global game, ui, Dialog */
import { importScene, PICTURE_FOLDER } from './commands.js';

const SCENE_SUFFIX = '.foundry.json';
const PICTURE_TYPES = /\.(webp|png|jpe?g)$/i;

async function importFiles(files) {
    const sceneFile = files.find((file) => file.name.endsWith(SCENE_SUFFIX));
    const pictureFile = files.find((file) => PICTURE_TYPES.test(file.name));
    if (!sceneFile || !pictureFile) throw new Error(game.i18n.localize('REALMQUILL.Import.FilesMissing'));
    const scene = JSON.parse(await sceneFile.text());
    const result = await importScene({ scene, picture: { blob: pictureFile, fileName: pictureFile.name, folder: PICTURE_FOLDER } });
    const key = result.created ? 'REALMQUILL.Import.Created' : 'REALMQUILL.Import.Updated';
    ui.notifications.info(game.i18n.format(key, { name: scene.name }));
}

function openImportDialog() {
    new Dialog({
        title: game.i18n.localize('REALMQUILL.Import.Title'),
        content: `<p>${game.i18n.localize('REALMQUILL.Import.Hint')}</p>
                  <input type="file" name="files" multiple accept=".json,.webp,.png,.jpg,.jpeg">`,
        buttons: {
            import: {
                icon: '<i class="fas fa-file-import"></i>',
                label: game.i18n.localize('REALMQUILL.Import.Button'),
                callback: async (html) => {
                    const input = html[0].querySelector('input[name="files"]');
                    try {
                        await importFiles([...(input?.files ?? [])]);
                    } catch (error) {
                        ui.notifications.error(error.message);
                    }
                },
            },
            cancel: { label: game.i18n.localize('Cancel') },
        },
        default: 'import',
    }).render(true);
}

/** Adds the button "RealmQuill-Karte importieren" to the header of the scene directory (only for the GM). */
export function addImportButton(app, html) {
    if (!game.user.isGM) return;
    const root = html instanceof HTMLElement ? html : html[0];
    const actions = root?.querySelector('.directory-header .header-actions');
    if (!actions || actions.querySelector('.realmquill-import')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'realmquill-import';
    button.innerHTML = `<i class="fas fa-feather-pointed"></i> ${game.i18n.localize('REALMQUILL.Import.Open')}`;
    button.addEventListener('click', openImportDialog);
    actions.append(button);
}
