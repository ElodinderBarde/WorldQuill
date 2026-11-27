// Maps NPC response values to display text.

const GENDER_LABELS = { Male: 'Männlich', Female: 'Weiblich', Other: 'Unspezifisch' };
const MALE = 'Male';
const NPC_IMAGE_FOLDER = '/npc-images';

export function toGenderLabel(gender) {
    return GENDER_LABELS[gender] ?? 'Unbekannt';
}

/** Beard style is shown for male NPCs only. */
export function hasBeardstyle(npc) {
    return npc?.gender === MALE;
}

export function toNpcImagePath(npc) {
    return npc?.pictureUrl ? `${NPC_IMAGE_FOLDER}/${npc.pictureUrl}` : `${NPC_IMAGE_FOLDER}/placeholder.png`;
}

export const NPC_PLACEHOLDER_IMAGE = `${NPC_IMAGE_FOLDER}/placeholder.png`;
