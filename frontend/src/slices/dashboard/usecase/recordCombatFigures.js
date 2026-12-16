import { adjustDashboardFigure } from '../framework/api/dashboardGateway.js';
import { DASHBOARD_FIGURE } from './dashboardFigures.js';

/**
 * The combat runs only in the browser: its end counts the monsters and the defeated enemies of the dashboard.
 * Without world or without monsters nothing is counted. A failure must not stop the combat.
 */
export function recordCombatFigures({ monsters, defeated }, campaignId) {
    if (campaignId == null) return Promise.resolve();
    const counts = [[DASHBOARD_FIGURE.MONSTERS_FOUGHT, monsters], [DASHBOARD_FIGURE.ENEMIES_DEFEATED, defeated]]
        .filter(([, count]) => count > 0);
    return Promise.all(counts.map(([figure, count]) => adjustDashboardFigure(figure, campaignId, count)))
        .catch((err) => console.error('Kampf nicht im Dashboard gezählt:', err));
}
