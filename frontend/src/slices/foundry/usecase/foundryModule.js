// Facts about the Foundry module "RealmQuill Bridge" (tools/foundry-module/realmquill-bridge) that the guide needs.

/** Foundry installs and updates the module from this address (tools/foundry-module/build.mjs). */
export const MODULE_MANIFEST_URL = 'https://realmquill.com/downloads/foundry/module.json';

/** Default of the module setting "Erlaubte RealmQuill-Adressen" (DEFAULT_ORIGINS in scripts/main.js). */
export const MODULE_DEFAULT_ORIGINS = Object.freeze(['https://realmquill.com', 'http://localhost:5173']);
