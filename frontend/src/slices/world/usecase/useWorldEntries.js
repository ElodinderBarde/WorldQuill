import { useCallback, useState } from 'react';
import { previewGeneratedNpc, saveGeneratedNpc } from '@/slices/generator/framework/api/generatorGateway.js';
import { createWorldEntry, moveWorldEntry } from '../framework/api/worldGateway.js';
import { NODE_TYPE, entryMoveTarget } from '../adapter/worldTreeConverter.js';

/**
 * Entries of the campaign in the World tree: create with a name (dialog), random NPC for a shop or clan
 * (NPC generator), move by drag and drop.
 *
 * world: { campaignId, reload }; onCreated(node): the new entry is opened.
 */
export function useWorldEntries(world, onCreated) {
    const [pendingEntry, setPendingEntry] = useState(null);
    const [message, setMessage] = useState('');

    const run = useCallback(async (action, failure) => {
        setMessage('');
        try {
            return await action();
        } catch (err) {
            console.error(err);
            setMessage(err?.message ? `${failure} ${err.message}` : failure);
            return null;
        } finally {
            world.reload();
        }
    }, [world]);

    /** Opens the name dialog; confirm() creates the entry. */
    const createEntry = useCallback((type, parent) => setPendingEntry({ type, parent }), []);

    const confirmEntry = useCallback((name) => {
        const entry = pendingEntry;
        setPendingEntry(null);
        return run(async () => {
            const node = await createWorldEntry(world.campaignId, {
                type: entry.type, name, parentType: entry.parent?.type ?? null, parentId: entry.parent?.id ?? null,
            });
            world.reveal(node.type, node.id);
            onCreated?.(node);
            return node;
        }, 'Anlegen fehlgeschlagen.');
    }, [pendingEntry, run, world, onCreated]);

    /** Random NPC from the generator, saved at once as member of the clan or as staff of the shop. */
    const createRandomNpc = useCallback((place) => run(async () => {
        const fixed = place.type === NODE_TYPE.CLAN ? { clanId: place.id } : {};
        const { draft } = await previewGeneratedNpc(fixed);
        const placed = { ...draft, campaignId: world.campaignId, ...(place.type === NODE_TYPE.SHOP ? { shopId: place.id } : {}) };
        const saved = await saveGeneratedNpc(placed, []);
        const name = [saved.firstname, saved.lastname].filter(Boolean).join(' ') || 'Neuer NPC';
        world.reveal(NODE_TYPE.NPC, saved.npcId);
        onCreated?.({ type: NODE_TYPE.NPC, id: saved.npcId, name, noteId: null });
        return saved;
    }, 'NPC konnte nicht erzeugt werden.'), [run, world, onCreated]);

    /** Moves the entries one after the other; false when they cannot go there. */
    const move = useCallback((entries, target) => {
        const place = entryMoveTarget(entries, target);
        if (!place) return false;
        run(async () => {
            for (const entry of entries) {
                await moveWorldEntry(world.campaignId, entry.type, entry.id, place.parentType, place.parentId);
            }
            world.reveal(entries[0].type, entries[0].id);
        }, 'Verschieben fehlgeschlagen.');
        return true;
    }, [run, world]);

    return {
        pendingEntry,
        createEntry,
        confirmEntry,
        cancelEntry: () => setPendingEntry(null),
        createRandomNpc,
        move,
        message,
    };
}
