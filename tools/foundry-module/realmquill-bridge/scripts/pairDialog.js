// Dialog "Mit RealmQuill koppeln" (menu in the module settings and button in the scene directory).
/* global game, ui, Dialog, FormApplication */
import { DEFAULT_REALMQUILL_URL, MODULE_ID, normalizeRealmQuillUrl } from './protocol.js';
import { pair } from './relay.js';

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));

export function openPairDialog() {
    const url = game.settings.get(MODULE_ID, 'url') || DEFAULT_REALMQUILL_URL;
    new Dialog({
        title: game.i18n.localize('REALMQUILL.Pair.Title'),
        content: `<p>${game.i18n.localize('REALMQUILL.Pair.Hint')}</p>
            <div class="form-group"><label>${game.i18n.localize('REALMQUILL.Pair.Url')}</label>
                <input type="text" name="url" value="${escapeHtml(url)}"></div>
            <div class="form-group"><label>${game.i18n.localize('REALMQUILL.Pair.Code')}</label>
                <input type="text" name="code" autocomplete="off" placeholder="ABCD2345"></div>`,
        buttons: {
            pair: {
                icon: '<i class="fas fa-link"></i>',
                label: game.i18n.localize('REALMQUILL.Pair.Button'),
                callback: async (html) => {
                    const root = html[0];
                    const target = normalizeRealmQuillUrl(root.querySelector('input[name="url"]').value);
                    const code = root.querySelector('input[name="code"]').value;
                    if (!target) {
                        ui.notifications.error(game.i18n.localize('REALMQUILL.Pair.UrlInvalid'));
                        return;
                    }
                    try {
                        await pair(target, code);
                        ui.notifications.info(game.i18n.localize('REALMQUILL.Pair.Done'));
                    } catch (error) {
                        ui.notifications.error(error.message);
                    }
                },
            },
            cancel: { label: game.i18n.localize('Cancel') },
        },
        default: 'pair',
    }).render(true);
}

/** Settings menu entry: Foundry opens a FormApplication; this one only opens the dialog. */
export class PairMenu extends FormApplication {
    render() {
        openPairDialog();
        return this;
    }

    async _updateObject() {
        // No own form.
    }
}

/** Button "Mit RealmQuill koppeln" in the header of the scene directory (only for the GM). */
export function addPairButton(app, html) {
    if (!game.user.isGM) return;
    const root = html instanceof HTMLElement ? html : html[0];
    const actions = root?.querySelector('.directory-header .header-actions');
    if (!actions || actions.querySelector('.realmquill-pair')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'realmquill-pair';
    button.innerHTML = `<i class="fas fa-link"></i> ${game.i18n.localize('REALMQUILL.Pair.Title')}`;
    button.addEventListener('click', openPairDialog);
    actions.append(button);
}
