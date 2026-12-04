// Lists all backend endpoints and checks that every frontend apiClient call has a matching endpoint.
// Usage from the project root: node tools/endpoints.mjs . [list]
import fs from 'fs';
import path from 'path';

const root = process.argv[2];
const walk = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p, ext);
    return p.endsWith(ext) ? [p] : [];
});

// Backend
const backend = [];
for (const file of walk(path.join(root, 'backend/src/main/java'), '.java')) {
    const src = fs.readFileSync(file, 'utf8');
    if (!/@RestController/.test(src)) continue;
    const base = (src.match(/@RequestMapping\("([^"]*)"\)/) || [])[1] ?? '';
    const name = path.basename(file, '.java');
    const re = /@(Get|Post|Put|Delete|Patch)Mapping(?:\("([^"]*)"\))?/g;
    let m;
    while ((m = re.exec(src))) backend.push({ method: m[1].toUpperCase(), path: base + (m[2] ?? ''), ctrl: name });
    if (/extends LookupController/.test(src)) {
        for (const [method, sub] of [['GET', ''], ['GET', '/{id}'], ['GET', '/random'], ['POST', '']]) {
            backend.push({ method, path: base + sub, ctrl: name + ' (Lookup)' });
        }
    }
}

// Ambiguity check
const norm = (p) => p.replace(/\{[^}]+\}/g, '{}');
const seen = new Map();
for (const e of backend) {
    const key = `${e.method} ${norm(e.path)}`;
    if (seen.has(key)) console.log('AMBIGUOUS:', key, seen.get(key), e.ctrl);
    seen.set(key, e.ctrl);
}

// Frontend
const frontend = [];
const presetBlock = fs.readFileSync(path.join(root, 'frontend/src/slices/npc/framework/api/npcLookupGateway.js'), 'utf8');
const presetResources = [...presetBlock.matchAll(/^\s+[A-Z_]+: '([^']+)',/gm)].map((x) => x[1]);
for (const file of walk(path.join(root, 'frontend/src/slices'), '.js').filter((f) => f.includes(`framework${path.sep}api`))) {
    const src = fs.readFileSync(file, 'utf8');
    const consts = Object.fromEntries([...src.matchAll(/const (\w+) = '([^']+)';/g)].map((x) => [x[1], x[2]]));
    const re = /apiClient\.(get|post|put|patch|delete)\(\s*(`[^`]*`|'[^']*'|\w+)/g;
    let m;
    while ((m = re.exec(src))) {
        let raw = m[2];
        if (/^\w+$/.test(raw)) raw = consts[raw];
        else raw = raw.slice(1, -1);
        // A path built at run time (function, template constant) cannot be read here; it is skipped.
        if (raw === undefined) continue;
        raw = raw.replace(/\$\{(\w+)\}/g, (all, v) => (consts[v] ?? `{${v}}`));
        const paths = raw.includes('{resource}') ? presetResources.map((r) => raw.replace('{resource}', r)) : [raw];
        for (const p of paths) frontend.push({ method: m[1].toUpperCase(), path: p, file: path.basename(file) });
    }
}

const toRegex = (p) => new RegExp('^' + p.replace(/\{[^}]+\}/g, '[^/]+') + '$');
let problems = 0;
for (const call of frontend) {
    const literal = call.path.replace(/\{[^}]+\}/g, 'X1');
    const match = backend.filter((e) => e.method === call.method && toRegex(e.path).test(literal));
    // Prefer a literal match over a variable match (Spring does the same).
    if (match.length === 0) { console.log('NO BACKEND:', call.method, call.path, call.file); ++problems; }
}
console.log(`backend endpoints: ${backend.length}, frontend calls: ${frontend.length}, unmatched: ${problems}`);
if (process.argv[3] === 'list') {
    for (const e of backend.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method))) {
        const used = frontend.some((c) => c.method === e.method && toRegex(e.path).test(c.path.replace(/\{[^}]+\}/g, 'X1')));
        console.log(`${e.method.padEnd(6)} ${e.path.padEnd(48)} ${used ? 'FE' : '--'} ${e.ctrl}`);
    }
}
