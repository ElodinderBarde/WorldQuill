// Message protocol between RealmQuill and this module (window.postMessage). Pure functions, no Foundry API.
// Same names as frontend/src/slices/foundry/usecase/foundryProtocol.js; a change needs both sides and a new version.

export const MODULE_ID = 'realmquill-bridge';
export const PROTOCOL = 'realmquill-foundry';
export const PROTOCOL_VERSION = 1;
export const MESSAGE = Object.freeze({ HELLO: 'hello', READY: 'ready', COMMAND: 'command', RESULT: 'result', EVENT: 'event' });
export const FLAG_SCOPE = 'realmquill';

export const envelope = (type, payload = {}, requestId = null) => ({ protocol: PROTOCOL, version: PROTOCOL_VERSION, type, requestId, payload });

/** True for a message of this protocol and version with a known type. */
export function isProtocolMessage(data) {
    return data !== null && typeof data === 'object' && data.protocol === PROTOCOL && data.version === PROTOCOL_VERSION
        && Object.values(MESSAGE).includes(data.type);
}

/** "https://a.com, http://localhost:5173/" -> ["https://a.com", "http://localhost:5173"]; invalid entries drop out. */
export function parseAllowedOrigins(text) {
    return String(text ?? '').split(',').map((entry) => entry.trim()).filter((entry) => entry !== '')
        .map((entry) => {
            try {
                const url = new URL(entry);
                return url.protocol === 'http:' || url.protocol === 'https:' ? url.origin : null;
            } catch {
                return null;
            }
        })
        .filter((origin) => origin !== null);
}

export const resultOk = (value) => ({ ok: true, value });
export const resultError = (error) => ({ ok: false, error });
