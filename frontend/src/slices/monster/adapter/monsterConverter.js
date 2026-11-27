// Maps between monster API data and form/view data.

const SHIFTABLE_YES = 1;

export const EMPTY_MONSTER_FORM = {
    name: '',
    challengeLvl: '',
    schlagwort: '',
    book: '',
    page1: '',
    page2: '',
    page3: '',
    shiftable: 0,
    favorit: 0,
    description: '',
};

const toNumberOrNull = (value, parse) => (value ? parse(value) : null);

export function toCreateMonsterRequest(form) {
    return {
        ...form,
        challengeLvl: toNumberOrNull(form.challengeLvl, parseFloat),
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
