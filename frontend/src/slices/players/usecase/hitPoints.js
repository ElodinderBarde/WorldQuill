// Hit point rules of the DM view. Pure functions, no React.

/**
 * Damage (negative change) uses up the temporary hit points first; healing (positive change) restores only
 * the current hit points, up to the maximum. Hit points never fall below 0.
 * @returns {{ current: number, temporary: number }}
 */
export function applyHitPointChange({ currentHitPoints, maxHitPoints, temporaryHitPoints }, change) {
    const current = currentHitPoints ?? maxHitPoints ?? 0;
    const temporary = temporaryHitPoints ?? 0;
    if (change >= 0) {
        const healed = current + change;
        return { current: maxHitPoints != null ? Math.min(healed, maxHitPoints) : healed, temporary };
    }
    const damage = -change;
    const absorbed = Math.min(temporary, damage);
    return { current: Math.max(0, current - (damage - absorbed)), temporary: temporary - absorbed };
}

const PERCENT = 100;
const WOUNDED_PERCENT = 50;
const CRITICAL_PERCENT = 25;

export const HEALTH_STATE = { HEALTHY: 'healthy', WOUNDED: 'wounded', CRITICAL: 'critical', DOWN: 'down' };

/** Share of the maximum hit points in percent (0 to 100), or null without maximum. */
export function hitPointPercent({ currentHitPoints, maxHitPoints }) {
    if (!maxHitPoints) return null;
    return Math.max(0, Math.min(PERCENT, Math.round(((currentHitPoints ?? maxHitPoints) / maxHitPoints) * PERCENT)));
}

export function healthState(character) {
    const percent = hitPointPercent(character);
    if (percent === null) return HEALTH_STATE.HEALTHY;
    if (percent === 0) return HEALTH_STATE.DOWN;
    if (percent <= CRITICAL_PERCENT) return HEALTH_STATE.CRITICAL;
    if (percent <= WOUNDED_PERCENT) return HEALTH_STATE.WOUNDED;
    return HEALTH_STATE.HEALTHY;
}
