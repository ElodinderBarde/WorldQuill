// Short German summary of a generation for the message bar.

import { buildingFlagLabel } from '../buildingFlags.js';
import { SETTLEMENT_SHAPES, SETTLEMENT_TYPES } from './settlementOptions.js';

export function settlementReportText(report) {
    const type = SETTLEMENT_TYPES.find((entry) => entry.id === report.mapType)?.label ?? report.mapType;
    const parts = [`${type} mit ${report.population} Einwohnern generiert (Startwert ${report.seed}).`];
    const shape = SETTLEMENT_SHAPES.find((entry) => entry.id === report.shape)?.label;
    if (shape) parts.push(`Form: ${shape}${report.ringRoad ? ' mit Ringstrasse' : ''}${report.gates > 0 ? `, ${report.gates} Tore` : ''}.`);
    parts.push(`Wohnhäuser: ${report.houses.placed} von ${report.houses.wanted}.`);
    if (report.purposes.wanted > 0) {
        const placed = [...new Set(report.purposes.placed)].map(buildingFlagLabel).join(', ');
        parts.push(`Zweckgebäude: ${report.purposes.placed.length} von ${report.purposes.wanted}${placed ? ` (${placed})` : ''}.`);
    }
    if (report.purposes.missing.length > 0) {
        parts.push(`Keine Stempel für: ${report.purposes.missing.map(buildingFlagLabel).join(', ')}.`);
    }
    if (report.houses.placed < report.houses.wanted) parts.push('Für den Rest war auf der Karte kein Platz.');
    parts.push(...rulesText(report.rules));
    return parts.join(' ');
}

/** Sentences about the settlement rules of the place; empty without fitting rules. */
function rulesText(rules) {
    if (!rules || rules.applied.length === 0) return [];
    const parts = [`Siedlungsregeln: ${rules.applied.join(', ')}.`];
    if (rules.namedShops.length > 0) parts.push(`Feste Namen: ${rules.namedShops.join(', ')}.`);
    if (rules.unplacedNames.length > 0) parts.push(`Ohne Platz oder Stempel: ${rules.unplacedNames.join(', ')}.`);
    if (rules.forbidden.length > 0) parts.push(`Ausgeschlossen: ${rules.forbidden.map(buildingFlagLabel).join(', ')}.`);
    parts.push(...rules.notes);
    return parts;
}
