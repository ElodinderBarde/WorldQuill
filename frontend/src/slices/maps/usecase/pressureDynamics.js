// Pen pressure of brush strokes. A stroke keeps one pressure (0 ... 1) per point; the brush says how much the pressure
// changes size and opacity of each dab (pressureSize, pressureOpacity: factor without pressure, 1 at full pressure).
// Pure functions.

/** Pressure of a pointer event; null for mouse and touch (no real pressure: the stroke draws with full values). */
export function penPressure(event) {
    if (event?.pointerType !== 'pen' || !Number.isFinite(event.pressure)) return null;
    return Math.min(1, Math.max(0, event.pressure));
}

/** True when the brush reacts to the pressure. */
export const usesPressure = (brush) => brush?.pressureSize != null || brush?.pressureOpacity != null;

const lerp = (from, to, share) => from + (to - from) * share;

/** Factors of one dab: { size, opacity }; pressure null: full values. */
export function dabFactors(brush, pressure) {
    if (pressure == null) return { size: 1, opacity: 1 };
    return { size: lerp(brush.pressureSize ?? 1, 1, pressure), opacity: lerp(brush.pressureOpacity ?? 1, 1, pressure) };
}

/** Profile of the pressure along the points: [{ t, pressure }], t = share of the path length (0 ... 1). Null without pressures. */
export function pressureProfile(flat, pressures) {
    const count = Math.floor(flat.length / 2);
    if (!pressures || pressures.length !== count || count === 0) return null;
    const lengths = [0];
    for (let i = 1; i < count; ++i) {
        lengths.push(lengths[i - 1] + Math.hypot(flat[2 * i] - flat[2 * i - 2], flat[2 * i + 1] - flat[2 * i - 1]));
    }
    const total = lengths[count - 1];
    return pressures.map((pressure, i) => ({ t: total > 0 ? lengths[i] / total : 0, pressure }));
}

/** Pressure at share t of the path (linear between the points); null without profile. */
export function pressureAt(profile, t) {
    if (!profile) return null;
    if (t <= profile[0].t) return profile[0].pressure;
    for (let i = 1; i < profile.length; ++i) {
        const { t: t1, pressure: p1 } = profile[i];
        const { t: t0, pressure: p0 } = profile[i - 1];
        if (t <= t1) return t1 === t0 ? p1 : lerp(p0, p1, (t - t0) / (t1 - t0));
    }
    return profile[profile.length - 1].pressure;
}
