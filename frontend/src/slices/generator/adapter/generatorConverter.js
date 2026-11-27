/**
 * Request body of POST /api/npc-generator/previews from the generator options.
 * Open point (as before): first and last name are text in the form, the backend expects ids.
 */
export function toGeneratorRequest(options) {
    return {
        firstnameId: null,
        lastnameId: null,
        raceId: options.volkWahl || null,
        classId: options.klasseWahl || null,
        subclassId: options.subklasseWahl || null,
        levelId: options.lvlEnabled ? options.lvl : null,
        clanId: options.clanZuweisen || null,
        clanPosition: options.clanRolle || null,
        hatFamilie: options.hatFamilie,
        familyMemberCount: options.anzahlEnabled ? options.anzahl : null,
    };
}
