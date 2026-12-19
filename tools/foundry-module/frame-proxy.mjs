// Local proxy in front of Foundry VTT, so that RealmQuill may show Foundry in its window.
// Foundry 12 sends "X-Frame-Options: DENY" on every page; the browser then refuses every frame. The proxy removes the
// header and allows framing only for the RealmQuill addresses (Content-Security-Policy frame-ancestors).
// HTTP and WebSocket (socket.io of Foundry) pass through unchanged. No packages needed.
//
// Run:  node tools/foundry-module/frame-proxy.mjs [--target http://localhost:30000] [--port 30001]
//                                                 [--allow "http://localhost:5173 https://realmquill.com"]
// Then in RealmQuill: Einstellungen > Foundry VTT > Adresse http://localhost:30001
import http from 'node:http';
import net from 'node:net';

function option(name, fallback) {
    const index = process.argv.indexOf(`--${name}`);
    return index > 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const target = new URL(option('target', 'http://localhost:30000'));
const port = Number(option('port', '30001'));
const allowed = option('allow', 'http://localhost:5173 https://realmquill.com').split(/[\s,]+/).filter(Boolean);
const FRAME_POLICY = `frame-ancestors 'self' ${allowed.join(' ')}`;

/** Response headers of Foundry without the frame ban, with the frame policy for RealmQuill. */
export function frameHeaders(headers) {
    const result = { ...headers };
    delete result['x-frame-options'];
    const policy = result['content-security-policy'];
    result['content-security-policy'] = policy
        ? `${policy.replace(/frame-ancestors[^;]*;?/i, '').trim().replace(/;?$/, ';')} ${FRAME_POLICY}`
        : FRAME_POLICY;
    return result;
}

const targetPort = Number(target.port || 80);

const server = http.createServer((request, response) => {
    const upstream = http.request({
        host: target.hostname,
        port: targetPort,
        method: request.method,
        path: request.url,
        headers: { ...request.headers, host: target.host },
    }, (answer) => {
        response.writeHead(answer.statusCode ?? 502, frameHeaders(answer.headers));
        answer.pipe(response);
    });
    upstream.on('error', (error) => {
        response.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
        response.end(`Foundry nicht erreichbar (${target.href}): ${error.message}`);
    });
    request.pipe(upstream);
});

// WebSocket: pass the upgrade request and then the raw bytes in both directions.
server.on('upgrade', (request, socket, head) => {
    const upstream = net.connect(targetPort, target.hostname, () => {
        const lines = [`${request.method} ${request.url} HTTP/${request.httpVersion}`];
        for (let index = 0; index < request.rawHeaders.length; index += 2) {
            const name = request.rawHeaders[index];
            lines.push(`${name}: ${name.toLowerCase() === 'host' ? target.host : request.rawHeaders[index + 1]}`);
        }
        upstream.write(`${lines.join('\r\n')}\r\n\r\n`);
        if (head?.length) upstream.write(head);
        upstream.pipe(socket);
        socket.pipe(upstream);
    });
    const close = () => { socket.destroy(); upstream.destroy(); };
    upstream.on('error', close);
    socket.on('error', close);
});

server.listen(port, () => {
    console.log(`Foundry-Proxy: http://localhost:${port} -> ${target.href}`);
    console.log(`Einbetten erlaubt für: ${allowed.join(', ')}`);
});
