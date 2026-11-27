// Maps between MonsterDTO and form/view data. The form uses the MonsterDTO property names.

const SHIFTABLE_YES = 1;

export const EMPTY_MONSTER_FORM = {
    name: '',
    challengeRating: '',
    keyword: '',
    sourceBook: '',
    page1: '',
    page2: '',
    page3: '',
    isShiftable: 0,
    isFavorite: 0,
    description: '',
};

const toNumberOrNull = (value, parse) => (value ? parse(value) : null);

/** Request body of POST /api/monsters (MonsterDTO). */
export function toCreateMonsterRequest(form) {
    return {
        ...form,
        challengeRating: toNumberOrNull(form.challengeRating, parseFloat),
        page1: toNumberOrNull(form.page1, (value) => parseInt(value, 10)),
        page2: toNumberOrNull(form.page2, (value) => parseInt(value, 10)),
        page3: toNumberOrNull(form.page3, (value) => parseInt(value, 10)),
    };
}

export function toSourcePages(monster) {
    return [monster?.page1, monster?.page2, monster?.page3].filter((page) => page != null);
}

export function toSourcePagesText(monster) {
    return [monster.page1, monster.page2, monster.page3].filter(Boolean).join(', ');
}

export function toShiftableLabel(monster) {
    return monster.isShiftable === SHIFTABLE_YES ? 'Ja' : 'Nein';
}
