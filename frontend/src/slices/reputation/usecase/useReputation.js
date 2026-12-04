import { useCallback, useEffect, useMemo, useState } from 'react';
import { getClans } from '@/slices/clan/framework/api/clanGateway.js';
import { getPlayerCharacters } from '@/slices/players/framework/api/playerCharacterGateway.js';
import { mergeClanIntoFaction, releaseCoreClan } from '@/slices/world/framework/api/worldGateway.js';
import {
    applyReputationChange,
    deleteClanRelation,
    deleteReputation,
    deleteReputationEvent,
    getFactions,
    setClanFaction as saveClanFaction,
    getClanRelations,
    getReputationEvents,
    getReputations,
    previewReputationChange,
    setClanRelation,
} from '../framework/api/reputationGateway.js';
import { PARTY_COLUMN, buildColumns, buildRows, toChangeRequest, toSelection } from './reputationMatrix.js';
import { EMPTY_ROW_FILTER, filterRows } from './reputationFilter.js';
import { formatChange } from '../adapter/reputationView.js';

const IDLE = { busy: false, message: '', error: false };
const NONE = [];
const asList = (value) => (Array.isArray(value) ? value : NONE);

/**
 * State of the reputation page: matrix, selected cell, change with preview, history and clan relations.
 * The preview comes from the backend, so the spread rule exists only once.
 */
export function useReputation() {
    const [standings, setStandings] = useState(NONE);
    const [clans, setClans] = useState(NONE);
    const [factions, setFactions] = useState(NONE);
    const [rowFilter, setRowFilter] = useState(EMPTY_ROW_FILTER);
    const [characters, setCharacters] = useState(NONE);
    const [relations, setRelations] = useState(NONE);
    const [selection, setSelection] = useState(null);
    const [draft, setDraft] = useState({ change: 5, reason: '', spread: true });
    const [preview, setPreview] = useState(NONE);
    const [history, setHistory] = useState(NONE);
    const [status, setStatus] = useState(IDLE);

    const run = useCallback(async (action, successMessage) => {
        setStatus({ busy: true, message: '', error: false });
        try {
            await action();
            setStatus({ busy: false, message: successMessage ?? '', error: false });
        } catch (err) {
            console.error(err);
            setStatus({ busy: false, message: err?.message || 'Unbekannter Fehler', error: true });
        }
    }, []);

    const reload = useCallback(async () => {
        const [loadedStandings, loadedClans, loadedCharacters, loadedRelations, loadedFactions] = await Promise.all([
            getReputations(), getClans(), getPlayerCharacters(), getClanRelations(), getFactions(),
        ]);
        setStandings(asList(loadedStandings));
        setClans(asList(loadedClans));
        setFactions(asList(loadedFactions));
        setCharacters(asList(loadedCharacters));
        setRelations(asList(loadedRelations));
    }, []);

    useEffect(() => { run(reload); }, [reload, run]);

    const columns = useMemo(() => buildColumns(characters), [characters]);
    const allRows = useMemo(() => buildRows(clans, standings, factions), [clans, standings, factions]);
    const rows = useMemo(() => filterRows(allRows, rowFilter, clans), [allRows, rowFilter, clans]);

    // The selection keeps its cell when the standings are reloaded.
    const selected = useMemo(() => {
        if (!selection) return null;
        const row = allRows.find((candidate) => candidate.key === selection.rowKey);
        const column = columns.find((candidate) => candidate.key === selection.columnKey);
        return row && column ? toSelection(row, column) : null;
    }, [columns, allRows, selection]);

    const standingId = selected?.standing?.id ?? null;
    useEffect(() => {
        if (standingId == null) {
            setHistory(NONE);
            return undefined;
        }
        let active = true;
        getReputationEvents(standingId).then((events) => { if (active) setHistory(asList(events)); })
            .catch((err) => console.error('Fehler beim Laden des Verlaufs:', err));
        return () => { active = false; };
    }, [standingId, standings]);

    const changeAmount = Number.parseInt(draft.change, 10) || 0;
    useEffect(() => {
        if (!selected?.changeable || changeAmount === 0) {
            setPreview(NONE);
            return undefined;
        }
        let active = true;
        previewReputationChange(toChangeRequest(selected, changeAmount, draft.reason, draft.spread))
            .then((effects) => { if (active) setPreview(asList(effects)); })
            .catch((err) => { if (active) setPreview(NONE); console.error(err); });
        return () => { active = false; };
    }, [selected, changeAmount, draft.reason, draft.spread]);

    const apply = useCallback(() => {
        if (!selected?.changeable || changeAmount === 0) return undefined;
        return run(async () => {
            await applyReputationChange(toChangeRequest(selected, changeAmount, draft.reason, draft.spread));
            setDraft((current) => ({ ...current, reason: '' }));
            await reload();
        }, `Ruf geändert: ${selected.rowLabel} / ${selected.columnLabel}.`);
    }, [changeAmount, draft.reason, draft.spread, reload, run, selected]);

    /** Deletes the standing of the selected cell with its value points and its history. */
    const removeStanding = useCallback(() => {
        const standing = selected?.standing;
        if (!standing) return undefined;
        const label = `${selected.rowLabel} / ${selected.columnLabel}`;
        if (!window.confirm(`Ruf-Eintrag "${label}" (${standing.amount} Punkte) mit seinem Verlauf löschen?`)) return undefined;
        return run(async () => {
            await deleteReputation(standing.id);
            await reload();
        }, `Ruf-Eintrag entfernt: ${label}.`);
    }, [reload, run, selected]);

    /** Deletes one booking of the history (a wrong entry); its spread to related clans goes with it. */
    const removeBooking = useCallback((event) => {
        const question = event.spread
            ? `Buchung ${formatChange(event.change)} löschen?`
            : `Buchung ${formatChange(event.change)} löschen? Ihre Folgebuchungen bei verbundenen Clans werden auch gelöscht.`;
        if (!window.confirm(`${question} Die Ruf-Werte werden danach neu berechnet.`)) return undefined;
        return run(async () => {
            await deleteReputationEvent(event.id);
            await reload();
        }, 'Buchung entfernt.');
    }, [reload, run]);

    const saveRelation = useCallback((relation) => run(async () => {
        await setClanRelation(relation);
        setRelations(asList(await getClanRelations()));
    }, 'Beziehung gespeichert.'), [run]);

    /**
     * The clan goes under another faction (or none); the graph and the faction filter follow. The factions load
     * again, because the backend releases the clan as core clan of its old faction.
     */
    const setClanFaction = useCallback((clan, factionId) => run(async () => {
        await saveClanFaction(clan.id, factionId);
        const [loadedClans, loadedFactions] = await Promise.all([getClans(), getFactions()]);
        setClans(asList(loadedClans));
        setFactions(asList(loadedFactions));
    }, `${clan.clan} zugeordnet.`), [run]);

    /**
     * Same group under two names: the clan becomes the core clan of its faction ("Kern-Clan" of the World view), and
     * the graph shows both as one node. same false releases it; the clan stays in the faction.
     */
    const setSameAsFaction = useCallback((clan, faction, same) => run(async () => {
        if (same) await mergeClanIntoFaction(faction.campaignId, faction.id, clan.id);
        else await releaseCoreClan(faction.campaignId, faction.id);
        const [loadedClans, loadedFactions] = await Promise.all([getClans(), getFactions()]);
        setClans(asList(loadedClans));
        setFactions(asList(loadedFactions));
    }, same ? `${clan.clan} ist jetzt gleich wie ${faction.name}.` : `${clan.clan} ist wieder ein eigener Knoten.`), [run]);

    /** Node of the graph: selects the cell of the whole party in its row (the filter is lifted when it hides the row). */
    const selectGraphNode = useCallback((node) => {
        const rowKey = `${node.kind === 'clan' ? 'clan' : 'faction'}-${node.refId}`;
        if (!rows.some((row) => row.key === rowKey)) setRowFilter(EMPTY_ROW_FILTER);
        setSelection({ rowKey, columnKey: PARTY_COLUMN.key });
    }, [rows]);

    const removeRelation = useCallback((relation) => run(async () => {
        await deleteClanRelation(relation.sourceClanId, relation.targetClanId);
        setRelations(asList(await getClanRelations()));
    }, 'Beziehung entfernt.'), [run]);

    return {
        columns,
        rows,
        clans,
        factions,
        relations,
        allRows,
        rowFilter,
        setRowFilter,
        setClanFaction,
        setSameAsFaction,
        selectGraphNode,
        selected,
        select: (row, column) => setSelection({ rowKey: row.key, columnKey: column.key }),
        draft,
        changeDraft: (name, value) => setDraft((current) => ({ ...current, [name]: value })),
        preview,
        history,
        status,
        apply,
        removeStanding,
        removeBooking,
        saveRelation,
        removeRelation,
    };
}
