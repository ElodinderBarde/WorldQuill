// Fields of the quest form (QuestCreateDTO), for a new quest and for editing one.

export const EMPTY_QUEST_FORM = Object.freeze({
    questname: '',
    description: '',
    group: '',
    priceItem: '',
    priceGold: 0,
    // QuestCreateDTO.isActive: Lombok creates isActive()/setActive(), so the JSON property is "active".
    active: false,
    status: 'offen',
    questlocationId: '',
    previousQuestId: null,
    startCondition: '',
    endCondition: '',
    notes: '',
});

/** Form fields of a stored quest (QuestDto). Ids 0 mean "none" in QuestDto. */
export function toQuestForm(quest) {
    return {
        ...EMPTY_QUEST_FORM,
        questname: quest.questName ?? '',
        description: quest.description ?? '',
        group: quest.group ?? '',
        priceItem: quest.priceItem ?? '',
        priceGold: quest.priceGold ?? 0,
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
