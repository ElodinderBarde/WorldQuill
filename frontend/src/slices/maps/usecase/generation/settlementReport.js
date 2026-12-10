// Short German summary of a generation for the message bar.

import { buildingFlagLabel } from '../buildingFlags.js';
import { SETTLEMENT_TYPES } from './settlementOptions.js';

export function settlementReportText(report) {
    const type = SETTLEMENT_TYPES.find((entry) => entry.id === report.mapType)?.label ?? report.mapType;
    const parts = [`${type} mit ${report.population} Einwohnern generiert (Startwert ${report.seed}).`];
    parts.push(`Wohnhäuser: ${report.houses.placed} von ${report.houses.wanted}.`);
    if (report.purposes.wanted > 0) {
        const placed = [...new Set(report.purposes.placed)].map(buildingFlagLabel).join(', ');
        parts.push(`Zweckgebäude: ${report.purposes.placed.length} von ${report.purposes.wanted}${placed ? ` (${placed})` : ''}.`);
    }
    if (report.purposes.missing.length > 0) {
        parts.push(`Keine Stempel für: ${report.purposes.missing.map(buildingFlagLabel).join(', ')}.`);
    }
    if (report.houses.placed < report.houses.wanted) parts.push('Für den Rest war auf der Karte kein Platz.');
    return parts.join(' ');
}
