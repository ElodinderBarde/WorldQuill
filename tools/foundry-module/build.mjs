// Builds the installable package of the Foundry module: dist/module.json and dist/realmquill-bridge.zip.
// Run from anywhere: node tools/foundry-module/build.mjs   (needs "npm install" in frontend/ once, for JSZip)
// Publish: copy both files to /srv/worldquill/assets/downloads/foundry/ on the server. Foundry installs the module
// with the manifest URL https://realmquill.com/downloads/foundry/module.json and finds updates there.
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const MODULE_DIR = join(HERE, 'realmquill-bridge');
const DIST = join(HERE, 'dist');
// Only these parts belong into the package (no tests).
const PACKAGE_PARTS = ['module.json', 'scripts', 'lang', 'styles', 'README.md'];

const require = createRequire(join(HERE, '..', '..', 'frontend', 'package.json'));
const JSZip = require('jszip');

function filesOf(path) {
    return statSync(path).isDirectory() ? readdirSync(path).flatMap((name) => filesOf(join(path, name))) : [path];
}

const zip = new JSZip();
PACKAGE_PARTS.map((part) => join(MODULE_DIR, part))
    .flatMap(filesOf)
    .forEach((file) => zip.file(relative(MODULE_DIR, file).replaceAll('\\', '/'), readFileSync(file)));

mkdirSync(DIST, { recursive: true });
const manifest = JSON.parse(readFileSync(join(MODULE_DIR, 'module.json'), 'utf8'));
writeFileSync(join(DIST, 'module.json'), `${JSON.stringify(manifest, null, 2)}\n`);
writeFileSync(join(DIST, 'realmquill-bridge.zip'), await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
console.log(`realmquill-bridge ${manifest.version}: ${DIST}`);
