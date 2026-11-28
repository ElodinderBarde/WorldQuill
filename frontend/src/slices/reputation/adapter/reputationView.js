// Display texts of the reputation codes of the backend.

export const TIER_LABELS = {
    HATED: 'Verhasst',
    HOSTILE: 'Feindselig',
    NEUTRAL: 'Neutral',
    FRIENDLY: 'Freundlich',
    HONORED: 'Geachtet',
    REVERED: 'Verehrt',
};

export const RELATIONS = ['ALLY', 'FRIENDLY', 'NEUTRAL', 'RIVAL', 'ENEMY'];

export const RELATION_LABELS = {
    ALLY: 'Verbündet',
    FRIENDLY: 'Freundlich',
    NEUTRAL: 'Neutral',
    RIVAL: 'Rivalisierend',
    ENEMY: 'Verfeindet',
};

export const toTierLabel = (tier) => TIER_LABELS[tier] ?? tier ?? '—';

export const toRelationLabel = (relation) => RELATION_LABELS[relation] ?? relation;

export const formatChange = (change) => (change > 0 ? `+${change}` : String(change));

/** CSS modifier of a tier, for the colour of matrix cells. */
export const tierClass = (tier) => `reputation-tier--${String(tier ?? 'NEUTRAL').toLowerCase()}`;
