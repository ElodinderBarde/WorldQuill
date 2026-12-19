// Adapter of the port "Foundry bridge" over window.postMessage to the frame with Foundry.
// Port (what the use cases see): { connect(), disconnect(), send(command, args), subscribe(listener), status }.
// A later adapter (e.g. WebSocket over the backend for a Foundry in its own window) offers the same port.
import { MESSAGE, isProtocolMessage, message } from '../usecase/foundryProtocol.js';

export const BRIDGE_STATUS = Object.freeze({
    OFF: 'off',
    LOADING: 'loading', // Foundry loads; the user logs in (the module runs only inside the world)
    MODULE_MISSING: 'moduleMissing', // no answer of the module: no view, the install guide shows
    CONNECTED: 'connected', // handshake done: view and control
});

// The module answers only after the login into the world: wait long enough for a login by hand.
const HELLO_INTERVAL_MS = 2000;
const HELLO_ATTEMPTS = 45;
const REQUEST_TIMEOUT_MS = 10000;

/**
 * @param {{ getFrameWindow: () => Window | null, origin: string, windowRef?: Window }} options
 *   origin: only messages from this origin count, and messages go only to it.
 */
export function createPostMessageFoundryBridge({ getFrameWindow, origin, windowRef = window }) {
    let status = BRIDGE_STATUS.OFF;
    let info = null;
    let helloTimer = null;
    let nextRequestId = 1;
    const pending = new Map();
    const listeners = new Set();

    const notify = (event) => listeners.forEach((listener) => listener(event));
    const setStatus = (next) => {
        status = next;
        notify({ kind: 'status', status, info });
    };
    const post = (data) => getFrameWindow()?.postMessage(data, origin);

    const stopHello = () => {
        if (helloTimer !== null) windowRef.clearInterval(helloTimer);
        helloTimer = null;
    };

    function onMessage(event) {
        if (event.origin !== origin || event.source !== getFrameWindow() || !isProtocolMessage(event.data)) return;
        const { type, requestId, payload } = event.data;
        // READY counts also without an own hello: the hello of an earlier page (login) may get the answer.
        if (type === MESSAGE.READY) {
            stopHello();
            info = payload;
            setStatus(BRIDGE_STATUS.CONNECTED);
        } else if (type === MESSAGE.RESULT && pending.has(requestId)) {
            const { resolve, reject, timer } = pending.get(requestId);
            windowRef.clearTimeout(timer);
            pending.delete(requestId);
            if (payload.ok) resolve(payload.value); else reject(new Error(payload.error ?? 'Foundry meldet einen Fehler.'));
        } else if (type === MESSAGE.EVENT) {
            notify({ kind: 'event', event: payload.event, data: payload.data });
        }
    }

    /** Call when the frame has loaded Foundry: sends hello until the module answers or the attempts end. */
    function connect() {
        stopHello();
        setStatus(BRIDGE_STATUS.LOADING);
        let attempts = 0;
        helloTimer = windowRef.setInterval(() => {
            attempts += 1;
            if (attempts > HELLO_ATTEMPTS) {
                stopHello();
                setStatus(BRIDGE_STATUS.MODULE_MISSING);
                return;
            }
            post(message(MESSAGE.HELLO));
        }, HELLO_INTERVAL_MS);
    }

    function disconnect() {
        stopHello();
        pending.forEach(({ reject, timer }) => { windowRef.clearTimeout(timer); reject(new Error('Verbindung zu Foundry getrennt.')); });
        pending.clear();
        info = null;
        setStatus(BRIDGE_STATUS.OFF);
    }

    /** Sends a command to the module; the promise has the value of the answer. */
    function send(command, args = {}) {
        if (status !== BRIDGE_STATUS.CONNECTED) return Promise.reject(new Error('Keine Verbindung zum RealmQuill-Modul in Foundry.'));
        const requestId = nextRequestId++;
        return new Promise((resolve, reject) => {
            const timer = windowRef.setTimeout(() => {
                pending.delete(requestId);
                reject(new Error('Foundry antwortet nicht.'));
            }, REQUEST_TIMEOUT_MS);
            pending.set(requestId, { resolve, reject, timer });
            post(message(MESSAGE.COMMAND, { command, args }, requestId));
        });
    }

    function subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
    }

    windowRef.addEventListener('message', onMessage);

    return {
        connect,
        disconnect,
        send,
        subscribe,
        get status() { return status; },
        get info() { return info; },
        dispose() { disconnect(); windowRef.removeEventListener('message', onMessage); },
    };
}
