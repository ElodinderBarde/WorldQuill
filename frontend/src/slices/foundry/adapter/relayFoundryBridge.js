// Adapter of the port "Foundry bridge" over the RealmQuill server: the module in Foundry holds a push connection to
// the server, RealmQuill sends commands with HTTP. Foundry may run anywhere and in its own window.
// Port (what the use cases see): { start(), stop(), refresh(), send(command, args), subscribe(listener), status, info }.

export const BRIDGE_STATUS = Object.freeze({
    OFF: 'off', // switch off in the settings
    UNLINKED: 'unlinked', // no coupling: install the module and couple with a code
    OFFLINE: 'offline', // coupled, but Foundry is not open (or no GM logged in)
    CONNECTED: 'connected', // the module is connected: commands work
});

/** Often enough to notice a Foundry that opens; the request is small. */
const STATUS_INTERVAL_MS = 5000;

/**
 * @param {{ gateway: { getFoundryStatus, sendFoundryCommand, stageFoundryFile }, windowRef?: Window }} options
 */
export function createRelayFoundryBridge({ gateway, windowRef = window }) {
    let status = BRIDGE_STATUS.OFF;
    let info = null;
    let timer = null;
    const listeners = new Set();

    const setState = (nextStatus, nextInfo) => {
        if (nextStatus === status && JSON.stringify(nextInfo) === JSON.stringify(info)) return;
        status = nextStatus;
        info = nextInfo;
        listeners.forEach((listener) => listener({ status, info }));
    };

    async function refresh() {
        try {
            const state = await gateway.getFoundryStatus();
            if (timer === null) return;
            const next = !state.linked ? BRIDGE_STATUS.UNLINKED : state.online ? BRIDGE_STATUS.CONNECTED : BRIDGE_STATUS.OFFLINE;
            setState(next, state);
        } catch {
            // Server not reachable: keep the last state, the next round tries again.
        }
    }

    function start() {
        if (timer !== null) return;
        timer = windowRef.setInterval(refresh, STATUS_INTERVAL_MS);
        refresh();
    }

    function stop() {
        if (timer !== null) windowRef.clearInterval(timer);
        timer = null;
        setState(BRIDGE_STATUS.OFF, null);
    }

    /** A picture (blob) goes as file to the server first; the command carries only its id. */
    async function withFiles(args) {
        const picture = args?.picture;
        if (!(picture?.blob instanceof Blob)) return args;
        const { fileId } = await gateway.stageFoundryFile(picture.blob, picture.fileName);
        return { ...args, picture: { fileId, fileName: picture.fileName } };
    }

    async function send(command, args = {}) {
        if (status !== BRIDGE_STATUS.CONNECTED) throw new Error('Foundry ist nicht verbunden. Foundry öffnen und als Spielleiter anmelden.');
        const answer = await gateway.sendFoundryCommand(command, await withFiles(args));
        return answer?.value;
    }

    function subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
    }

    return {
        start,
        stop,
        refresh,
        send,
        subscribe,
        get status() { return status; },
        get info() { return info; },
    };
}
