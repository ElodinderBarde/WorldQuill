// Single HTTP access point of the frontend. No other module calls fetch or XMLHttpRequest.
// Slice gateways (slices/*/framework/api) call the functions of apiClient with the
// backend path (for example '/api/shops'). The paths are listed in docs/API.md.

const DEFAULT_BASE_URL = 'http://localhost:8081';
const HTTP_NO_CONTENT = 204;
const HTTP_UNAUTHORIZED = 401;
const HTTP_PAYLOAD_TOO_LARGE = 413;
// nginx answers 413 with an HTML page before the backend sees the request.
const TOO_LARGE_MESSAGE = 'Die Datei ist zu gross für den Server.';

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

const fallbackMessage = (status) => (status === HTTP_PAYLOAD_TOO_LARGE ? TOO_LARGE_MESSAGE : `HTTP ${status}`);

/** Message of an error body ({ message }); a fallback for other bodies (HTML of a proxy, empty). */
function errorMessageOf(text, status) {
    try {
        return JSON.parse(text)?.message || fallbackMessage(status);
    } catch {
        return fallbackMessage(status);
    }
}

async function readErrorMessage(response) {
    const fallback = fallbackMessage(response.status);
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

/** Phases of an upload: the bytes go out, then the server stores the file. */
export const UPLOAD_PHASE = { SENDING: 'sending', PROCESSING: 'processing' };

/**
 * POST of a FormData with progress. fetch reports no upload progress, so this uses XMLHttpRequest.
 * onProgress({ phase, fraction }): SENDING with fraction 0..1 while the bytes go out (null if the size is unknown),
 * then PROCESSING (fraction null) until the server answers. The answer is read as JSON.
 */
function upload(path, form, { onProgress = () => {}, auth = true } = {}) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', buildUrl(path));
        Object.entries(buildHeaders(false, auth)).forEach(([name, value]) => xhr.setRequestHeader(name, value));
        xhr.upload.onprogress = (event) => onProgress({
            phase: UPLOAD_PHASE.SENDING,
            fraction: event.lengthComputable ? event.loaded / event.total : null,
        });
        xhr.upload.onload = () => onProgress({ phase: UPLOAD_PHASE.PROCESSING, fraction: null });
        xhr.onerror = () => reject(new ApiError('Keine Verbindung zum Server.', 0));
        xhr.onload = () => {
            if (xhr.status < 200 || xhr.status >= 300) {
                if (auth && xhr.status === HTTP_UNAUTHORIZED) authConfiguration.onUnauthorized();
                reject(new ApiError(errorMessageOf(xhr.responseText, xhr.status), xhr.status));
                return;
            }
            try {
                resolve(xhr.responseText ? JSON.parse(xhr.responseText) : null);
            } catch (err) {
                reject(err);
            }
        };
        onProgress({ phase: UPLOAD_PHASE.SENDING, fraction: 0 });
        xhr.send(form);
    });
}

export const apiClient = {
    get: (path, options) => request('GET', path, options),
    post: (path, body, options) => request('POST', path, { ...options, body }),
    put: (path, body, options) => request('PUT', path, { ...options, body }),
    patch: (path, body, options) => request('PATCH', path, { ...options, body }),
    delete: (path, options) => request('DELETE', path, options),
    upload,
};
