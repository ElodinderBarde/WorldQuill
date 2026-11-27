import { PRESET_RESOURCE } from '../framework/api/npcLookupGateway.js';

/**
 * Preset fields of the NPC create form, in the order in which their ids are resolved.
 *
 * resource: backend lookup table; columns/filterKeys: preset modal configuration;
 * entryValueKey: text of a selected entry; idKey: id property of an entry;
 * matchField: property for name match and for new entries; payloadIdKey: property in the create payload.
 */
export const PRESET_FIELDS = {
    vorname: {
        resource: PRESET_RESOURCE.FIRSTNAME, columns: ['firstname', 'race', 'gender'], filterKeys: ['firstname', 'race', 'gender'],
        entryValueKey: 'firstname', idKey: 'firstname_ID', matchField: 'firstname', payloadIdKey: 'firstnameId',
    },
    nachname: {
        resource: PRESET_RESOURCE.LASTNAME, columns: ['lastname', 'race'], filterKeys: ['lastname', 'race'],
        entryValueKey: 'lastname', idKey: 'lastname_ID', matchField: 'lastname', payloadIdKey: 'lastnameId',
    },
    background: {
        resource: PRESET_RESOURCE.BACKGROUND, columns: ['background'], filterKeys: ['Name'],
        entryValueKey: 'name', idKey: 'background_ID', matchField: 'name', payloadIdKey: 'backgroundId',
    },
    personality: {
        resource: PRESET_RESOURCE.PERSONALITY, columns: ['personality'], filterKeys: ['personality'],
        entryValueKey: 'description', idKey: 'personality_ID', matchField: 'description', payloadIdKey: 'personalityId',
    },
    otherDescription: {
        resource: PRESET_RESOURCE.OTHER_DESCRIPTION, columns: ['otherDescription'], filterKeys: ['otherDescription'],
        entryValueKey: 'description', idKey: 'otherDescription_ID', matchField: 'description', payloadIdKey: 'otherDescriptionId',
    },
    likes: {
        resource: PRESET_RESOURCE.LIKES, columns: ['likes'], filterKeys: ['likes'],
        entryValueKey: 'description', idKey: 'likes_ID', matchField: 'description', payloadIdKey: 'likesId',
    },
    flaw: {
        resource: PRESET_RESOURCE.FLAW, columns: ['flaw'], filterKeys: ['flaw'],
        entryValueKey: 'flaw', idKey: 'flaw_ID', matchField: 'name', payloadIdKey: 'flawId',
    },
    dislikes: {
        resource: PRESET_RESOURCE.DISLIKES, columns: ['dislikes'], filterKeys: ['dislikes'],
        entryValueKey: 'description', idKey: 'dislikes_ID', matchField: 'description', payloadIdKey: 'dislikesId',
    },
    ideals: {
        resource: PRESET_RESOURCE.IDEALS, columns: ['ideals'], filterKeys: ['ideals'],
        entryValueKey: 'description', idKey: 'ideals', matchField: 'description', payloadIdKey: 'idealsId',
    },
    kleidungsQuali: {
        resource: PRESET_RESOURCE.KLEIDUNG_QUALI, columns: ['kleidungsQuali'], filterKeys: ['kleidungsQuali'],
        entryValueKey: 'description', idKey: 'kleidungsQuali', matchField: 'description', payloadIdKey: 'kleidungQualiId',
    },
    jackets: {
        resource: PRESET_RESOURCE.JACKETS, columns: ['jackets', 'gender'], filterKeys: ['jackets', 'gender'],
        entryValueKey: 'name', idKey: 'jackets_ID', matchField: 'name', payloadIdKey: 'jacketsId',
    },
    trousers: {
        resource: PRESET_RESOURCE.TROUSERS, columns: ['trousers', 'gender'], filterKeys: ['trousers', 'gender'],
        entryValueKey: 'name', idKey: 'trousers_ID', matchField: 'name', payloadIdKey: 'trousersId',
    },
    jewellery: {
        resource: PRESET_RESOURCE.JEWELLERY, columns: ['jewellery'], filterKeys: ['jewellery'],
        entryValueKey: 'name', idKey: 'jewellery_ID', matchField: 'name', payloadIdKey: 'jewelleryId',
    },
    hairstyle: {
        resource: PRESET_RESOURCE.HAIRSTYLE, columns: ['hairstyle', 'gender'], filterKeys: ['hairstyle', 'gender'],
        entryValueKey: 'name', idKey: 'hairstyle_ID', matchField: 'name', payloadIdKey: 'hairstyleId',
    },
    hairColor: {
        resource: PRESET_RESOURCE.HAIRCOLOR, columns: ['hairColor'], filterKeys: ['hairColor'],
        entryValueKey: 'name', idKey: 'haircolor_ID', matchField: 'name', payloadIdKey: 'haircolorId',
    },
    beardstyle: {
        resource: PRESET_RESOURCE.BEARDSTYLE, columns: ['beardstyle', 'race', 'gender'], filterKeys: ['beardstyle', 'race', 'gender'],
        entryValueKey: 'name', idKey: 'beardstyle_ID', matchField: 'name', payloadIdKey: 'beardstyleId',
    },
    betonung: {
        resource: PRESET_RESOURCE.BETONUNG, columns: ['betonung'], filterKeys: ['betonung'],
        entryValueKey: 'betonung', idKey: 'betonung_ID', matchField: 'betonung', payloadIdKey: 'betonungId',
    },
    talkingstyle: {
        resource: PRESET_RESOURCE.TALKING_STYLE, columns: ['talkingstyle'], filterKeys: ['talkingstyle'],
        entryValueKey: 'description', idKey: 'talkingstyle_ID', matchField: 'description', payloadIdKey: 'talkingstyleId',
    },
};

export const toColumnKey = (column) => column.charAt(0).toLowerCase() + column.slice(1);

// The lookup tables store their text in different properties.
const CELL_VALUE_KEY = {
    background: 'name',
    personality: 'description',
    otherDescription: 'description',
    likes: 'description',
    dislikes: 'description',
    ideals: 'description',
    talkingstyle: 'description',
    flaw: 'name',
    kleidungsQuali: 'description',
    jackets: 'name',
    trousers: 'name',
    jewellery: 'name',
    hairstyle: 'name',
    hairColor: 'name',
    beardstyle: 'name',
};

/** Text of one preset table cell. */
export function presetCellValue(row, columnKey) {
    if (columnKey === 'race' && row.race?.racename) return row.race.racename;
    if (columnKey === 'gender' && row.gender?.gendername) return row.gender.gendername;
    const valueKey = CELL_VALUE_KEY[columnKey] ?? columnKey;
    return row[valueKey];
}

/** Text and id of a selected preset entry. */
export function toPresetSelection(field, entry) {
    const { entryValueKey, idKey } = PRESET_FIELDS[field];
    if (typeof entry === 'string') return { value: entry, id: null };

    const value = entryValueKey && entry[entryValueKey] !== undefined ? entry[entryValueKey] : entry.name || '';
    return { value, id: entry?.[idKey] ?? null };
}
