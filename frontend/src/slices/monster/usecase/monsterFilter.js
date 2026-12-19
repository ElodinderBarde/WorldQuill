import { applyNamedSort, compareText } from '@/core/usecase/sorting.js';
import { withoutHidden } from '@/core/usecase/hiddenEntries.js';
import { matchesMonsterSearch } from './monsterSearch.js';

// Filter names are the backend column names, as before.
export const EMPTY_MONSTER_FILTERS = { search: '', source_book: '', challenge_rating: '', keyword: '', sort: '', showHidden: false };

const MONSTER_SORTS = {
    'alpha-asc': (left, right) => compareText(left.name, right.name),
    'alpha-desc': (left, right) => compareText(right.name, left.name),
    'hg-asc': (left, right) => left.challengeRating - right.challengeRating,
    'hg-desc': (left, right) => right.challengeRating - left.challengeRating,
    favoriten: (left, right) => (right.isFavorite ?? 0) - (left.isFavorite ?? 0),
    shiftable: (left, right) => (right.isShiftable ?? 0) - (left.isShiftable ?? 0),
};

export function filterMonsters(monsters, { search, source_book, challenge_rating, keyword, sort, showHidden }) {
    let result = withoutHidden(monsters, showHidden);

    if (search?.trim()) result = result.filter((monster) => matchesMonsterSearch(monster, search));
    if (source_book) result = result.filter((monster) => monster.sourceBook === source_book);
    if (challenge_rating) {
        result = result.filter((monster) => String(monster.challengeRating) === String(challenge_rating));
    }
    if (keyword) result = result.filter((monster) => monster.keyword?.includes(keyword));

    return applyNamedSort(result, sort, MONSTER_SORTS);
}
