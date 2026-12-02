// Maps ClanDTO values to display text.

const FAMILY_CLAN_LABELS = { Y: 'Ja', N: 'Nein' };
const UNKNOWN = 'Unbekannt';

export function toFamilyClanLabel(clan) {
    return FAMILY_CLAN_LABELS[clan?.isFamilyClan] ?? UNKNOWN;
}

export function toClanSeatLabel(clan) {
    return clan.cityName || clan.villageName || UNKNOWN;
}

/** Form values of the edit dialog; the seat is kept as text, because a select field returns text. */
export function toClanForm(clan) {
    return {
        name: clan?.clan ?? '',
        isFamilyClan: clan?.isFamilyClan === 'Y',
        locationId: clan?.locationId == null ? '' : String(clan.locationId),
    };
}

export function toClanUpdateRequest(form) {
    return {
        name: form.name.trim(),
        isFamilyClan: form.isFamilyClan,
        locationId: form.locationId === '' ? null : Number(form.locationId),
    };
}
