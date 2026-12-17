// API answers -> view models of the map list. Pure functions.

import { formatDateTime, STATUS_LABEL } from '../usecase/mapLabels.js';
import { mapTypeInfo } from '../usecase/mapWizard.js';

/** DrawnMapSummaryDTO -> line of the list. */
export function toMapCard(summary) {
    return {
        id: summary.id,
        name: summary.name,
        type: summary.type,
        typeLabel: mapTypeInfo(summary.type).label,
        isDraft: summary.status === 'DRAFT',
        statusLabel: STATUS_LABEL[summary.status] ?? summary.status,
        // A draft of a live map is "Änderung" of that map, not a new map.
        isChangeOfLive: summary.draftOfId != null,
        draftOfId: summary.draftOfId,
        openDraftId: summary.openDraftId,
        placeLabel: [summary.placeName, summary.worldName].filter(Boolean).join(' · '),
        hasPreview: summary.hasPreview,
        updatedAt: summary.updatedAt,
        updatedLabel: formatDateTime(summary.updatedAt),
        publishedLabel: formatDateTime(summary.publishedAt),
        // Generated from a town map (interior of a building): live id of that map, else null.
        sourceMapId: summary.sourceMapId ?? null,
    };
}

const UNKNOWN_SOURCE = 'Unbekannte Karte';

/**
 * Own maps and generated maps of one view: { own, generated: [{ sourceMapId, sourceName, cards }] }, the groups sorted
 * by the name of the town map. allCards: every card of the list (the town map may be in the other view).
 */
export function splitGenerated(cards, allCards) {
    const nameById = new Map(allCards.filter((card) => !card.isChangeOfLive).map((card) => [card.id, card.name]));
    const groups = new Map();
    cards.filter((card) => card.sourceMapId != null).forEach((card) => {
        if (!groups.has(card.sourceMapId)) {
            groups.set(card.sourceMapId, { sourceMapId: card.sourceMapId, sourceName: nameById.get(card.sourceMapId) ?? UNKNOWN_SOURCE, cards: [] });
        }
        groups.get(card.sourceMapId).cards.push(card);
    });
    return {
        own: cards.filter((card) => card.sourceMapId == null),
        generated: [...groups.values()].sort((a, b) => a.sourceName.localeCompare(b.sourceName, 'de', { sensitivity: 'base' })),
    };
}

/** Splits the list: live maps ("Vorhandene Karten") and drafts ("Entwürfe"), each newest first. */
export function splitMaps(summaries) {
    const cards = summaries.map(toMapCard);
    return { live: cards.filter((card) => !card.isDraft), drafts: cards.filter((card) => card.isDraft) };
}

/** Text search over name, type and place. */
export function matchesSearch(card, search) {
    const needle = search.trim().toLowerCase();
    if (!needle) return true;
    return [card.name, card.typeLabel, card.placeLabel].some((text) => text.toLowerCase().includes(needle));
}
