import { DEFAULT_STAT_VALUE } from '../usecase/npcCreateForm.js';

const DEFAULT_LEVEL = 1;

const statOrDefault = (stats, key) => Number(stats[key] ?? DEFAULT_STAT_VALUE);
const nameById = (entries, id, nameKey) => entries.find((entry) => String(entry.id) === String(id))?.[nameKey] ?? '';

/** View model of the preview on the create page. Lookups resolve ids to names. */
export function toNpcDraftViewModel(form, stats, { races = [], genders = [], classes = [] } = {}) {
    return {
        firstname: form.vorname || '',
        lastname: form.nachname || '',
        race: nameById(races, form.race, 'racename'),
        gender: nameById(genders, form.genderId, 'gendername'),
        age: form.npc_age || null,
        background: form.background || '',
        betonung: form.betonung || '',
        talkingStyle: form.talkingstyle || '',

        personality: form.personality || '',
        otherDescription: form.otherDescription || '',
        likes: form.likes || '',
        dislikes: form.dislikes || '',
        flaw: form.flaw || '',
        ideals: form.ideals || '',

        kleidungsQuali: form.kleidungsQuali || '',
        jackets: form.jackets || '',
        trousers: form.trousers || '',
        hairstyle: form.hairstyle || '',
        haircolor: form.hairColor || '',
        beardstyle: form.beardstyle || '',

        symbol: form.symbol || '',

        armor: statOrDefault(stats, 'AC'),
        level: Number(form.npc_lvl ?? DEFAULT_LEVEL),
        npcClass: nameById(classes, form.classId, 'classname'),
        subclass: form.subclass,

        stats: {
            strength: statOrDefault(stats, 'ATK'),
            constitution: statOrDefault(stats, 'CON'),
            wisdom: statOrDefault(stats, 'WIS'),
            charisma: statOrDefault(stats, 'CHA'),
            intelligence: statOrDefault(stats, 'INT'),
            dexterity: statOrDefault(stats, 'DEX'),
        },
    };
}

const intOrNull = (value) => (value == null || value === '' ? null : parseInt(value, 10));

/**
 * Request body of POST /api/npcs.
 * @param presetIds ids of the preset fields, keyed by payload property (see PRESET_FIELDS.payloadIdKey)
 */
export function toCreateNpcPayload(form, stats, presetIds) {
    return {
        ...presetIds,
        genderId: form.genderId === '' ? null : parseInt(form.genderId, 10),
        npc_age: form.npc_age === '' ? null : parseInt(form.npc_age, 10),
        raceId: parseInt(form.race, 10) || null,
        levelId: parseInt(form.npc_lvl, 10) || DEFAULT_LEVEL,
        classId: form.classId ? parseInt(form.classId, 10) : null,
        subclassId: form.subclassId,
        armorId: stats.AC ?? DEFAULT_STAT_VALUE,
        notes: form.notes || null,
        strength: stats.ATK ?? DEFAULT_STAT_VALUE,
        constitution: stats.CON ?? DEFAULT_STAT_VALUE,
        wisdom: stats.WIS ?? DEFAULT_STAT_VALUE,
        charisma: stats.CHA ?? DEFAULT_STAT_VALUE,
        intelligence: stats.INT ?? DEFAULT_STAT_VALUE,
        dexterity: stats.DEX ?? DEFAULT_STAT_VALUE,
        shopId: form.shop ? parseInt(form.shop, 10) : null,
        shopCustomerRole: intOrNull(form.customerRoleId),
        shopEmployeeRole: intOrNull(form.employeePosition),
        symbol: form.symbol || null,
    };
}
