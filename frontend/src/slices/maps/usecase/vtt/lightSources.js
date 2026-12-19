// Stamps that give light in a virtual tabletop. Light belongs to the kind of object, so it follows from the stamp key;
// the generated maps get their light without extra work. Radius in meters (dim: weak light, bright: full light).
// A new light source = a new line. Order: the first match wins, so put longer keys before shorter ones.

const LIGHTS = [
    { match: /^in-chandelier-/, light: { brightM: 6, dimM: 12, color: '#ffd28a', animation: null } },
    { match: /^in-(fireplace|hearth)-|^hearth$/, light: { brightM: 3, dimM: 9, color: '#ff9a3c', animation: 'torch' } },
    { match: /^campfire$|^in-brazier-/, light: { brightM: 4.5, dimM: 9, color: '#ff8a2a', animation: 'torch' } },
    { match: /^in-torch-/, light: { brightM: 6, dimM: 12, color: '#ffa94d', animation: 'torch' } },
    { match: /^in-lantern-/, light: { brightM: 3, dimM: 9, color: '#ffd28a', animation: null } },
    { match: /^in-forge-/, light: { brightM: 3, dimM: 6, color: '#ff6a1a', animation: 'torch' } },
    { match: /^in-(oven|stove)-/, light: { brightM: 1.5, dimM: 3, color: '#ff7b2a', animation: null } },
    { match: /^in-candle-/, light: { brightM: 1.5, dimM: 3, color: '#ffe0a0', animation: 'candle' } },
    { match: /^in-altar-/, light: { brightM: 1.5, dimM: 4.5, color: '#fff1c4', animation: 'candle' } },
];

/** Light of a stamp key, or null. */
export function lightOfStamp(assetKey) {
    if (!assetKey) return null;
    return LIGHTS.find(({ match }) => match.test(assetKey))?.light ?? null;
}
