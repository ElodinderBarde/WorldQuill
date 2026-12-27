// Fields of the quest form (QuestCreateDTO), for a new quest and for editing one.

export const EMPTY_QUEST_FORM = Object.freeze({
    questname: '',
    description: '',
    group: '',
    // Money reward as text in the currency of the world ("2 GM 5 SM"); toQuestRequest reads it.
    rewardMoney: '',
    // Item of the catalog by its name (input with suggestions); toQuestRequest finds its id.
    rewardItemName: '',
    rewardText: '',
    // QuestCreateDTO.isActive: Lombok creates isActive()/setActive(), so the JSON property is "active".
    active: false,
    status: 'offen',
    questlocationId: '',
    previousQuestId: null,
    startCondition: '',
    endCondition: '',
    notes: '',
});

/**
 * Form fields of a stored quest (QuestDto). Ids 0 mean "none" in QuestDto.
 * formatPrice(copper) gives the reward in the currency of the world.
 */
export function toQuestForm(quest, formatPrice = String) {
    return {
        ...EMPTY_QUEST_FORM,
        questname: quest.questName ?? '',
        description: quest.description ?? '',
        group: quest.group ?? '',
        rewardMoney: quest.rewardCopper ? formatPrice(quest.rewardCopper) : '',
        rewardItemName: quest.rewardItemName ?? '',
        rewardText: quest.rewardText ?? '',
        active: Boolean(quest.active),
        status: quest.status ?? EMPTY_QUEST_FORM.status,
        questlocationId: quest.locationId ? String(quest.locationId) : '',
        previousQuestId: quest.previousQuestId ? String(quest.previousQuestId) : null,
        startCondition: quest.startCondition ?? '',
        endCondition: quest.endCondition ?? '',
        notes: quest.notes ?? '',
    };
}

/** Quests that can come before the given quest: never the quest itself. */
export const previousQuestChoices = (quests, editedQuestId) => quests.filter((quest) => quest.questID !== editedQuestId);

/**
 * Request body (QuestCreateDTO) of the form: the money reward read with parsePrice(text) ({ copper } or { error }),
 * the item found by its exact name (case ignored) in items [{ id, name }].
 * Returns { request } or { error } with a text for the user.
 */
export function toQuestRequest(form, parsePrice, items) {
    const { rewardMoney, rewardItemName, ...fields } = form;
    const money = rewardMoney.trim() ? parsePrice(rewardMoney) : { copper: null };
    if (money.error) return { error: `Belohnung: ${money.error}` };
    const itemName = rewardItemName.trim().toLowerCase();
    const item = itemName ? items.find((entry) => entry.name?.toLowerCase() === itemName) : null;
    if (itemName && !item) {
        return { error: `Das Item „${rewardItemName.trim()}“ steht nicht im Katalog. Wähle einen Vorschlag oder schreibe es unter „Weitere Belohnung“.` };
    }
    return { request: { ...fields, rewardCopper: money.copper, rewardItemId: item?.id ?? null } };
}
