// Profile of a player on this device: one name, several rooms. Each room has its own token
// (the backend knows no player account). Stored only in this browser.

export const PROFILE_NAME_KEY = 'chat.name';
export const ROOMS_KEY = 'chat.rooms';
// Before the profile: one room only. Read once and moved into the list.
export const LEGACY_TOKEN_KEY = 'chat.token';
export const LEGACY_ROOM_NAME = 'Bisheriger Raum';

/** Entry of the room list from the answer of the join: { token, sessionId, sessionName, joinCode }. */
export const roomOf = (joined) => ({
    token: joined.token,
    sessionId: joined.sessionId,
    sessionName: joined.sessionName,
    joinCode: joined.joinCode,
});

/** Adds the room; a new access to the same room replaces the old one. The newest room comes first. */
export const withRoom = (rooms, room) => [room, ...rooms.filter((entry) => entry.sessionId !== room.sessionId)];

export const withoutRoom = (rooms, token) => rooms.filter((entry) => entry.token !== token);

/** The list from the storage, with the room of the old version (only a token) added once. */
export function migratedRooms(storedRooms, legacyToken) {
    const rooms = Array.isArray(storedRooms) ? storedRooms : [];
    if (!legacyToken || rooms.some((room) => room.token === legacyToken)) return rooms;
    return [...rooms, { token: legacyToken, sessionId: null, sessionName: LEGACY_ROOM_NAME, joinCode: '' }];
}
