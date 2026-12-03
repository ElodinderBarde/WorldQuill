// Single HTTP access point of the frontend. No other module calls fetch.
// Slice gateways (slices/*/framework/api) call the functions of apiClient with the
// backend path (for example '/api/shops'). The paths are listed in docs/API.md.

const DEFAULT_BASE_URL = 'http://localhost:8081';
const HTTP_NO_CONTENT = 204;
const HTTP_UNAUTHORIZED = 401;

// '??' and not '||': an empty VITE_API_BASE_URL means "same origin", which sends
// all requests through the Vite proxy (see vite.config.js).
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_BASE_URL;

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

// The auth slice registers the token source at startup (comproot).
// The core does not know where the token is stored.
const authConfiguration = {
    getToken: () => null,
    onUnauthorized: () => {},
};

export function configureApiAuth({ getToken, onUnauthorized }) {
    authConfiguration.getToken = getToken;
    authConfiguration.onUnauthorized = onUnauthorized;
}

/** Absolute URL of a backend path, for places that do not use fetch (CSS url(...), <img src>). */
export const apiUrl = (path) => `${API_BASE_URL}${path}`;

function buildUrl(path, query) {
    const url = `${API_BASE_URL}${path}`;
    if (!query) return url;

    const definedEntries = Object.entries(query).filter(([, value]) => value !== undefined);
    const queryString = new URLSearchParams(definedEntries).toString();
    return queryString ? `${url}?${queryString}` : url;
}

function buildHeaders(hasBody, auth, extraHeaders = {}) {
    const headers = { ...extraHeaders };
    if (hasBody) headers['Content-Type'] = 'application/json';

    const token = auth ? authConfiguration.getToken() : null;
    if (token) headers.Authorization = `Bearer ${token}`;

    return headers;
}

async function readErrorMessage(response) {
    const fallback = `HTTP ${response.status}`;
    try {
        const errorBody = await response.json();
        return errorBody?.message || fallback;
    } catch {
        return fallback;
    }
}

async function readBody(response, responseType) {
    if (response.status === HTTP_NO_CONTENT) return null;
    // Files (PDF, images): the caller makes an object URL from the blob.
    if (responseType === 'blob') return response.blob();

    const text = await response.text();
    if (responseType === 'text') return text;
    return text ? JSON.parse(text) : null;
}

function createTimeoutSignal(timeoutMs) {
    if (!timeoutMs) return { signal: undefined, clear: () => {} };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

/**
 * @param {string} method HTTP method
 * @param {string} path backend path, starts with '/api'
 * @param {object} options
 *   body: request body, sent as JSON; a FormData body (file upload) is sent as multipart form
 *   query: object, sent as query string (undefined values are skipped)
 *   responseType: 'json' (default) or 'text'
 *   auth: sends the bearer token of the registered auth source (default true; the backend decides
 *         with its login switch whether the token is required)
 *   timeoutMs: aborts the request after this time
 *   headers: further request headers (e.g. the token of the chat)
 */
async function request(method, path, { body, query, responseType = 'json', auth = true, timeoutMs, headers } = {}) {
    const hasBody = body !== undefined;
    // The browser sets the multipart content type with its boundary itself.
    const isForm = body instanceof FormData;
    const timeout = createTimeoutSignal(timeoutMs);

    try {
        const response = await fetch(buildUrl(path, query), {
            method,
            headers: buildHeaders(hasBody && !isForm, auth, headers),
            body: isForm ? body : hasBody ? JSON.stringify(body) : undefined,
            signal: timeout.signal,
        });

        if (!response.ok) {
            if (auth && response.status === HTTP_UNAUTHORIZED) authConfiguration.onUnauthorized();
            throw new ApiError(await readErrorMessage(response), response.status);
        }

        return await readBody(response, responseType);
    } finally {
        timeout.clear();
    }
}

export const apiClient = {
    get: (path, options) => request('GET', path, options),
    post: (path, body, options) => request('POST', path, { ...options, body }),
    put: (path, body, options) => request('PUT', path, { ...options, body }),
    patch: (path, body, options) => request('PATCH', path, { ...options, body }),
    delete: (path, options) => request('DELETE', path, options),
};
