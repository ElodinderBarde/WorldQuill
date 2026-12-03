// Kinds of game log entries and their texts. Pure.

export const GAME_LOG_KIND = {
    MANUAL: 'MANUAL',
    COMBAT_END: 'COMBAT_END',
    REPUTATION: 'REPUTATION',
    ITEM_TRANSFER: 'ITEM_TRANSFER',
    QUEST_STATUS: 'QUEST_STATUS',
};

export const ALL_KINDS = 'all';

const KIND_LABELS = {
    [GAME_LOG_KIND.MANUAL]: 'Notiz',
    [GAME_LOG_KIND.COMBAT_END]: 'Kampf',
    [GAME_LOG_KIND.REPUTATION]: 'Ruf',
    [GAME_LOG_KIND.ITEM_TRANSFER]: 'Item',
    [GAME_LOG_KIND.QUEST_STATUS]: 'Quest',
};

export const kindLabel = (kind) => KIND_LABELS[kind] ?? kind;

export const KIND_OPTIONS = Object.values(GAME_LOG_KIND).map((kind) => ({ kind, label: kindLabel(kind) }));

export const filterByKind = (entries, kind) => (kind === ALL_KINDS ? entries : entries.filter((entry) => entry.kind === kind));

export const STATISTIC_SPANS = [7, 30, 90];
