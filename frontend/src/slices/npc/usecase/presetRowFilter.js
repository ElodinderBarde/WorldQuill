// Filter rules of the preset modal (race, gender, search text). Pure functions.

const GENDER_BY_ID = { 1: 'Male', 2: 'Female', 3: 'Other' };
const FEMALE_GENDER_ID = 2;
const DWARF_RACE_ID = 2;
const OTHER_GENDER = 'Other';

function normalizeGender(gender) {
    if (typeof gender !== 'string') return gender;
    const lower = gender.toLowerCase();
    if (lower === 'other' || lower === 'unisex') return OTHER_GENDER;
    if (lower === 'male') return 'Male';
    if (lower === 'female') return 'Female';
    return gender;
}

const toNumberOrNull = (value) => (value == null ? null : Number(value));

function rowRaceId(row) {
    return row.race?.id ?? row.race?.race_ID ?? row.race?.raceId ?? row.raceId ?? row.race_id;
}

function rowGenderName(row) {
    return normalizeGender(row.gender?.gendername ?? row.gender ?? row.gender?.gender_ID ?? row.genderId ?? row.gender_id);
}

function isBeardstylePreset({ filterKeys, columns, title }) {
    return filterKeys.includes('beardstyle')
        || columns.some((column) => column === 'beardstyle')
        || String(title || '').toLowerCase().includes('bart');
}

// Male and female entries also allow "Other" (database enum). Female dwarves may have beards.
function allowedGendersFor(selectedGender, beardstyle, isFemaleDwarf) {
    if (selectedGender === undefined) return undefined;
    if (beardstyle && isFemaleDwarf) return ['Female', 'Male', OTHER_GENDER];
    if (selectedGender === OTHER_GENDER) return [OTHER_GENDER];
    return [selectedGender, OTHER_GENDER];
}

function searchableValue(row, key) {
    if (key === 'race' && typeof row.race === 'object') return row.race.racename;
    if (key === 'gender' && typeof row.gender === 'object') return row.gender.gendername;
    if (key === 'name' && row.lastname) return row.lastname;
    if (key === 'name' && row.firstname) return row.firstname;
    return row[key];
}

export function filterPresetRows({ rows, filterKeys, columns, title, selectedGenderId, selectedRaceId, search }) {
    const selectedGender = toNumberOrNull(selectedGenderId);
    const selectedRace = toNumberOrNull(selectedRaceId);
    const beardstyle = isBeardstylePreset({ filterKeys, columns, title });

    if (beardstyle && selectedGender === FEMALE_GENDER_ID && selectedRace !== DWARF_RACE_ID) return [];

    const requiresRaceFilter = filterKeys.includes('race') || beardstyle;
    const requiresGenderFilter = filterKeys.includes('gender') || beardstyle;
    const isFemaleDwarf = Number(selectedGenderId) === FEMALE_GENDER_ID && Number(selectedRaceId) === DWARF_RACE_ID;
    const selectedGenderName = requiresGenderFilter && selectedGenderId !== undefined ? GENDER_BY_ID[selectedGenderId] : undefined;
    const allowedGenders = allowedGendersFor(selectedGenderName, beardstyle, isFemaleDwarf);
    const searchText = search.toLowerCase();

    return rows.filter((row) => {
        const rowRace = toNumberOrNull(rowRaceId(row));
        const genderName = rowGenderName(row);

        // For beard styles the race acts only through the female dwarf rule above.
        const matchesRace = beardstyle
            || !requiresRaceFilter || selectedRace == null || rowRace == null || rowRace === selectedRace;

        const matchesGender = beardstyle
            ? selectedGenderName === undefined || genderName == null || allowedGenders.includes(genderName)
            : !requiresGenderFilter || allowedGenders === undefined || genderName == null || allowedGenders.includes(genderName);

        const matchesSearch = filterKeys.some((key) =>
            String(searchableValue(row, key)).toLowerCase().includes(searchText)
        );

        return matchesRace && matchesGender && matchesSearch;
    });
}
