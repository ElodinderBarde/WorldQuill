// Maps clan response values to display text.

const FAMILY_CLAN_LABELS = { Y: 'Ja', N: 'Nein' };
const UNKNOWN = 'Unbekannt';

export function toFamilyClanLabel(clan) {
    return FAMILY_CLAN_LABELS[clan?.familienclan] ?? UNKNOWN;
}

export function toClanSeatLabel(clan) {
    return clan.cityName || clan.villageName || UNKNOWN;
}
