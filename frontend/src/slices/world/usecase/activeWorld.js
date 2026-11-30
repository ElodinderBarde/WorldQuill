/**
 * Active world: the stored choice when the user still has this world, otherwise the first world, or null
 * without any world. The stored value is not corrected here: after a new world is created, the list is
 * reloaded later than the choice is stored.
 *
 * @param {Array<{ id: number }>} worlds worlds of the user
 * @param {number|null} storedId choice from the World page
 * @returns {number|null}
 */
export function activeWorldIdOf(worlds, storedId) {
    if (!worlds.length) return null;
    return worlds.some((world) => world.id === storedId) ? storedId : worlds[0].id;
}
