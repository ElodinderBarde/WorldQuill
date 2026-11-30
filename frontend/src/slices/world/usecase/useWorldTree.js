import { useCallback, useEffect, useMemo, useState } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { keysUpToDepth } from '@/core/ui/tree/treeKeys.js';
import { getFolderTree } from '@/slices/notes/framework/api/notesGateway.js';
import { getCampaigns, getWorldTree } from '../framework/api/worldGateway.js';
import {
    indexByKey, splitFolderRoots, toFolderViewModel, toTreeViewModel, withFactionFolders,
} from '../adapter/worldTreeConverter.js';

const CAMPAIGN_STORAGE_KEY = 'world.campaignId';
const NO_TREE = null;
const NO_FOLDERS = [];
// Campaign and own notes plus their first level are open at the start.
const INITIALLY_EXPANDED_DEPTH = 2;

/**
 * Campaign selection (remembered in the browser), the World tree of the selected campaign and the own
 * notes below it. The open rows are kept here, so that a new note can open its folder.
 */
export function useWorldTree() {
    const { data: campaigns } = useResource(getCampaigns, []);
    const [campaignId, setCampaignId] = usePersistedState(CAMPAIGN_STORAGE_KEY);
    const [expanded, setExpanded] = useState(null);
    const [revealTarget, setRevealTarget] = useState(null);

    // Without a valid selection, the first campaign is shown.
    useEffect(() => {
        if (!campaigns?.length) return;
        if (!campaigns.some((campaign) => campaign.id === campaignId)) setCampaignId(campaigns[0].id);
    }, [campaigns, campaignId, setCampaignId]);

    const loadTree = useCallback(
        () => (campaignId ? getWorldTree(campaignId) : Promise.resolve(NO_TREE)),
        [campaignId],
    );
    const { data: tree, loading, reload: reloadWorld } = useResource(loadTree, NO_TREE);
    const { data: folders, reload: reloadFolders } = useResource(getFolderTree, NO_FOLDERS);

    const nodes = useMemo(() => {
        const { own, byFaction } = splitFolderRoots(folders ?? NO_FOLDERS);
        const campaignNode = withFactionFolders(toTreeViewModel(tree), byFaction);
        const folderNodes = own.map((root) => toFolderViewModel(root));
        return campaignNode ? [campaignNode, ...folderNodes] : folderNodes;
    }, [tree, folders]);
    const nodesByKey = useMemo(() => indexByKey(nodes), [nodes]);

    const defaultExpanded = useMemo(() => new Set(keysUpToDepth(nodes, INITIALLY_EXPANDED_DEPTH)), [nodes]);
    const effectiveExpanded = expanded ?? defaultExpanded;

    const selectCampaign = useCallback((id) => {
        setCampaignId(id);
        setExpanded(null);
    }, [setCampaignId]);

    const expand = useCallback((key) => {
        setExpanded((current) => new Set(current ?? defaultExpanded).add(key));
    }, [defaultExpanded]);

    const expandAll = useCallback((node) => {
        setExpanded((current) => new Set([...(current ?? defaultExpanded), ...keysUpToDepth([node], Infinity)]));
    }, [defaultExpanded]);

    // The node and every row below it close, so that a later expand shows only the first level again.
    const collapseAll = useCallback((node) => {
        const closed = new Set(keysUpToDepth([node], Infinity));
        setExpanded((current) => new Set([...(current ?? defaultExpanded)].filter((key) => !closed.has(key))));
    }, [defaultExpanded]);

    // A new or moved entry: after the next load, every row above it opens.
    useEffect(() => {
        if (!revealTarget) return;
        const found = [...nodesByKey.values()]
            .find((node) => node.type === revealTarget.type && node.id === revealTarget.id);
        if (!found) return;
        const parts = found.key.split('/');
        const ancestors = parts.slice(0, -1).map((_, index) => parts.slice(0, index + 1).join('/'));
        setExpanded((current) => new Set([...(current ?? defaultExpanded), ...ancestors]));
        setRevealTarget(null);
    }, [revealTarget, nodesByKey, defaultExpanded]);

    const reveal = useCallback((type, id) => setRevealTarget({ type, id }), []);

    const reload = useCallback(() => {
        reloadWorld();
        reloadFolders();
    }, [reloadWorld, reloadFolders]);

    return {
        campaigns,
        campaignId,
        selectCampaign,
        nodes,
        nodesByKey,
        loading: loading && !tree,
        expanded: effectiveExpanded,
        setExpanded,
        expand,
        expandAll,
        collapseAll,
        reveal,
        reload,
        reloadFolders,
    };
}
