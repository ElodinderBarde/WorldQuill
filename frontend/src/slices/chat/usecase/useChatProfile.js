import { useCallback, useEffect, useState } from 'react';
import { loadJson, loadText, removeKey, saveJson, saveText } from '@/core/framework/storage/localStore.js';
import { joinChat, leaveChat } from '../framework/api/chatGateway.js';
import {
    LEGACY_TOKEN_KEY, PROFILE_NAME_KEY, ROOMS_KEY, migratedRooms, roomOf, withRoom, withoutRoom,
} from './chatProfile.js';

const MAX_NAME_LENGTH = 40;

const loadRooms = () => migratedRooms(loadJson(ROOMS_KEY), loadText(LEGACY_TOKEN_KEY));

/**
 * Profile of the player on this device: name and the list of rooms. join adds a room with the name of the
 * profile. leaveRoom tells the server (the name becomes free; a later join with it takes the participant back)
 * and removes the room; leave only removes it from the device (token no longer valid).
 */
export function useChatProfile() {
    const [name, setName] = useState(() => loadText(PROFILE_NAME_KEY) ?? '');
    const [rooms, setRooms] = useState(loadRooms);

    useEffect(() => {
        saveJson(ROOMS_KEY, rooms);
        removeKey(LEGACY_TOKEN_KEY);
    }, [rooms]);

    const saveName = useCallback((value) => {
        const trimmed = value.trim().slice(0, MAX_NAME_LENGTH);
        if (!trimmed) return;
        saveText(PROFILE_NAME_KEY, trimmed);
        setName(trimmed);
    }, []);

    /** @returns {Promise<object>} the new room entry */
    const join = useCallback(async (code) => {
        const room = roomOf(await joinChat(code.trim().toUpperCase(), name));
        setRooms((current) => withRoom(current, room));
        return room;
    }, [name]);

    const leave = useCallback((token) => setRooms((current) => withoutRoom(current, token)), []);

    // An expired token cannot leave on the server any more; the room goes from the device anyway.
    const leaveRoom = useCallback((token) => leaveChat(token).catch(() => {}).finally(() => leave(token)), [leave]);

    return { name, rooms, saveName, join, leave, leaveRoom, maxNameLength: MAX_NAME_LENGTH };
}
