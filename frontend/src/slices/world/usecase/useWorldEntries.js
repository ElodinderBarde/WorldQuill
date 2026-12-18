import { useCallback, useState } from 'react';
import { previewGeneratedNpc, saveGeneratedNpc } from '@/slices/generator/framework/api/generatorGateway.js';
import {
    createWorldEntry, deleteWorldEntry, mergeClanIntoFaction, moveWorldEntry, releaseCoreClan, renameWorldEntry,
} from '../framework/api/worldGateway.js';
import { NODE_TYPE, entryMoveTarget } from '../adapter/worldTreeConverter.js';
import { NEW_SUB_PLACE } from '../adapter/worldTreeMenu.js';

/**
 * Entries of the campaign in the World tree: create with a name (dialog), random NPC for a shop or clan
 * (NPC generator), move by drag and drop.
 *
 * world: { campaignId, reload }; onCreated(node): the new entry is opened; onRenamed and onDeleted keep the open note right.
 */
export function useWorldEntries(world, onCreated, { onRenamed, onDeleted } = {}) {
    const [pendingEntry, setPendingEntry] = useState(null);
    const [editingKey, setEditingKey] = useState(null);
    const [mergeTarget, setMergeTarget] = useState(null);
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
    const createEntry = useCallback((type, parent, kind) => setPendingEntry({ type, parent, kind }), []);

    /** siteType: chosen in the name dialog of a new sub-place (the kind NEW_SUB_PLACE is no site type). */
    const confirmEntry = useCallback((name, siteType = null) => {
        const entry = pendingEntry;
        setPendingEntry(null);
        const entrySiteType = entry.kind === NEW_SUB_PLACE ? siteType : entry.kind ?? null;
        return run(async () => {
            const node = await createWorldEntry(world.campaignId, {
                type: entry.type, name, parentType: entry.parent?.type ?? null, parentId: entry.parent?.id ?? null,
                // kind: faction kind of a new faction, site type of a new site (HAMLET = Weiler).
                kind: entry.type === NODE_TYPE.FACTION ? entry.kind ?? null : null,
                siteType: entry.type === NODE_TYPE.SITE ? entrySiteType : null,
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

    /** New name of a faction or settlement (inline in the tree). */
    const rename = useCallback((node, newName) => {
        setEditingKey(null);
        const name = newName.trim();
        if (!name || name === node.name) return null;
        return run(async () => {
            await renameWorldEntry(world.campaignId, node.type, node.id, name);
            onRenamed?.(node, name);
        }, 'Umbenennen fehlgeschlagen.');
    }, [run, world, onRenamed]);

    /** Deletes a faction or settlement after a question that names the consequences. */
    const remove = useCallback((node) => {
        const question = node.type === NODE_TYPE.FACTION
            ? `"${node.name}" löschen? Ortschaften und Clans bleiben, nur ohne Fraktion; eigene Ordner erscheinen unter "Eigene Notizen".`
            : `"${node.name}" löschen? Shops, Clans und Quests bleiben ohne Ort; Notiz und Kartenmarkierungen werden gelöscht.`;
        if (!window.confirm(question)) return null;
        return run(async () => {
            await deleteWorldEntry(world.campaignId, node.type, node.id);
            onDeleted?.(node);
        }, 'Löschen fehlgeschlagen.');
    }, [run, world, onDeleted]);

    /** Merges the chosen clan into the faction (dialog: startMerge, then confirmMerge). */
    const confirmMerge = useCallback((clanId) => {
        const faction = mergeTarget;
        setMergeTarget(null);
        return run(async () => {
            await mergeClanIntoFaction(world.campaignId, faction.id, clanId);
            onRenamed?.(faction, faction.name);
        }, 'Zusammenführen fehlgeschlagen.');
    }, [mergeTarget, run, world, onRenamed]);

    const releaseCore = useCallback((faction) => {
        if (!window.confirm(`Kern-Clan von "${faction.name}" lösen? Der Clan bleibt ein Clan der Fraktion; die angehängte Notiz bleibt bei der Fraktion.`)) return null;
        return run(() => releaseCoreClan(world.campaignId, faction.id), 'Lösen fehlgeschlagen.');
    }, [run, world]);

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
        editingKey,
        startRename: (node) => setEditingKey(node.key),
        cancelRename: () => setEditingKey(null),
        rename,
        remove,
        mergeTarget,
        startMerge: setMergeTarget,
        cancelMerge: () => setMergeTarget(null),
        confirmMerge,
        releaseCore,
        cancelEntry: () => setPendingEntry(null),
        createRandomNpc,
        move,
        message,
    };
}
