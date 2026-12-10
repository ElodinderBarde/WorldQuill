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
