// MyPaint brushes (.myb). MyPaint draws round dabs that it computes from settings; there is no picture in the file.
// Read: the shape (round, hardness), the spacing of the dabs and the pen pressure on size and opacity. Not read:
// jitter, smudge, colour and the other inputs (speed, tilt, random). Version 3 is JSON; version 2 is text with one
// setting per line ("radius_logarithmic 2.0 | pressure (0.0 0.0), (1.0 0.5)"). Unsure in details of old files.

import { BrushFormatError } from './byteReader.js';
import { generatedTip } from './brushTip.js';

const TIP_DIAMETER = 64;
// MyPaint defaults when the file does not set a value.
const DEFAULT_HARDNESS = 0.8;
const DEFAULT_DABS_PER_ACTUAL_RADIUS = 2;
const MIN_SPACING = 0.02;
const MAX_SPACING = 5;
const NO_PRESSURE = 0;
const FULL_PRESSURE = 1;

/** Value of a MyPaint input curve [[x, y], ...] at x (linear between the points, flat outside). */
export function curveAt(points, x) {
    if (!points || points.length === 0) return 0;
    const sorted = [...points].sort((a, b) => a[0] - b[0]);
    if (x <= sorted[0][0]) return sorted[0][1];
    for (let i = 1; i < sorted.length; ++i) {
        const [x1, y1] = sorted[i];
        const [x0, y0] = sorted[i - 1];
        if (x <= x1) return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return sorted[sorted.length - 1][1];
}

/** Settings of a version 2 file: { name: { base_value, inputs: { input: [[x, y], ...] } } }. */
function parseTextSettings(text) {
    const settings = {};
    text.split(/\r?\n/).forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return;
        const [head, ...inputParts] = trimmed.split('|');
        const [name, base] = head.trim().split(/\s+/);
        const baseValue = Number(base);
        if (!name || !Number.isFinite(baseValue)) return;
        const inputs = {};
        inputParts.forEach((part) => {
            const match = part.trim().match(/^(\w+)\s+(.*)$/);
            if (!match) return;
            inputs[match[1]] = [...match[2].matchAll(/\(\s*(-?[\d.eE+-]+)\s+(-?[\d.eE+-]+)\s*\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
        });
        settings[name] = { base_value: baseValue, inputs };
    });
    return settings;
}

function settingsOf(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes).replace(/^\uFEFF/, '');
    if (text.trimStart().startsWith('{')) {
        try {
            const json = JSON.parse(text);
            if (json && typeof json.settings === 'object') return json.settings;
        } catch {
            throw new BrushFormatError('Die MyPaint-Datei ist kein gültiges JSON.');
        }
        throw new BrushFormatError('Die MyPaint-Datei hat keine Einstellungen.');
    }
    const settings = parseTextSettings(text);
    if (Object.keys(settings).length === 0) throw new BrushFormatError('Die Datei ist kein MyPaint-Pinsel.');
    return settings;
}

const base = (settings, name, fallback) => (Number.isFinite(settings[name]?.base_value) ? settings[name].base_value : fallback);
const pressureCurve = (settings, name) => settings[name]?.inputs?.pressure ?? null;
const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** Size factor without pressure (1 at full pressure); radius_logarithmic adds the curve in log space. Null: no dynamics. */
function pressureSize(settings) {
    const curve = pressureCurve(settings, 'radius_logarithmic');
    if (!curve) return null;
    const difference = curveAt(curve, NO_PRESSURE) - curveAt(curve, FULL_PRESSURE);
    return difference === 0 ? null : clamp01(Math.exp(difference));
}

/** Opacity factor without pressure (1 at full pressure), from opaque_multiply or opaque. Null: no dynamics. */
function pressureOpacity(settings) {
    const name = pressureCurve(settings, 'opaque_multiply') ? 'opaque_multiply' : 'opaque';
    const curve = pressureCurve(settings, name);
    if (!curve) return null;
    const fallback = name === 'opaque' ? 1 : 0;
    const atNone = base(settings, name, fallback) + curveAt(curve, NO_PRESSURE);
    const atFull = base(settings, name, fallback) + curveAt(curve, FULL_PRESSURE);
    if (atFull <= 0 || atNone === atFull) return null;
    return clamp01(atNone / atFull);
}

/**
 * Reads a .myb file. Result: one generated round tip with spacing (share of the tip size) and
 * dynamics { pressureSize, pressureOpacity } (factor without pen pressure, null: none).
 */
export function parseMyb(bytes, name) {
    const settings = settingsOf(bytes);
    const hardness = clamp01(base(settings, 'hardness', DEFAULT_HARDNESS));
    const dabs = base(settings, 'dabs_per_actual_radius', DEFAULT_DABS_PER_ACTUAL_RADIUS) + base(settings, 'dabs_per_basic_radius', 0);
    // A dab every radius / dabs; the spacing counts in tip diameters.
    const spacing = dabs > 0 ? Math.min(MAX_SPACING, Math.max(MIN_SPACING, 1 / (2 * dabs))) : null;
    const tip = generatedTip(name, { diameter: TIP_DIAMETER, fade: 1 - hardness });
    return { ...tip, spacing, dynamics: { pressureSize: pressureSize(settings), pressureOpacity: pressureOpacity(settings) } };
}
