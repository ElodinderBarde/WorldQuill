// Pure helpers of the connection to RealmQuill, without Foundry API (tests: test/protocol.test.mjs).

export const MODULE_ID = 'realmquill-bridge';
export const FLAG_SCOPE = 'realmquill';
export const DEFAULT_REALMQUILL_URL = 'https://realmquill.com';
export const TOKEN_HEADER = 'X-Foundry-Token';

/** "realmquill.com/" -> "https://realmquill.com"; null when it is no http(s) address. */
export function normalizeRealmQuillUrl(text) {
    const trimmed = String(text ?? '').trim();
    if (trimmed === '') return null;
    // Another scheme (ftp://, file://) is no RealmQuill address.
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return null;
    try {
        const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.origin : null;
    } catch {
        return null;
    }
}

/**
 * Parser for Server-Sent Events read with fetch (EventSource cannot send the token header).
 * push(text) takes the next piece of the stream; onEvent({ event, data }) runs for each complete event.
 * Comment lines (heartbeat ": ping") are skipped.
 */
export function createSseParser(onEvent) {
    let buffer = '';
    let event = 'message';
    let data = [];
    const dispatch = () => {
        if (data.length > 0) onEvent({ event, data: data.join('\n') });
        event = 'message';
        data = [];
    };
    return {
        push(text) {
            buffer += text;
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop();
            for (const line of lines) {
                if (line === '') dispatch();
                else if (line.startsWith(':')) continue;
                else if (line.startsWith('event:')) event = line.slice('event:'.length).trim();
                else if (line.startsWith('data:')) data.push(line.slice('data:'.length).replace(/^ /, ''));
            }
        },
    };
}

/** Wait before the next attempt: 2 s, 4 s, 8 s ... at most 30 s. */
export function reconnectDelayMs(attempt) {
    const BASE_MS = 2000;
    const MAX_MS = 30000;
    return Math.min(MAX_MS, BASE_MS * 2 ** Math.max(0, attempt));
}
