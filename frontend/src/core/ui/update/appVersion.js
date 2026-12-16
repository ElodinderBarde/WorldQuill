// Detects a new build on the server: Vite puts a content hash into the file name of the main script of index.html.
// Pure functions; node --test checks them.

const MODULE_SCRIPT = /<script[^>]*type="module"[^>]*src="([^"]+)"/;

/** @returns {string|null} the src of the main script in the HTML text of index.html */
export function moduleScriptOf(html) {
    const match = MODULE_SCRIPT.exec(html ?? '');
    return match ? match[1] : null;
}

/** Path of a script URL without host, so "https://x/assets/a.js" and "/assets/a.js" compare equal. */
export function pathOf(src) {
    if (!src) return null;
    try {
        return new URL(src, 'http://local').pathname;
    } catch {
        return null;
    }
}

/** True when the server names another main script than the running page. Unknown on either side: false. */
export function isNewVersion(runningSrc, serverHtml) {
    const running = pathOf(runningSrc);
    const server = pathOf(moduleScriptOf(serverHtml));
    return Boolean(running && server && running !== server);
}
