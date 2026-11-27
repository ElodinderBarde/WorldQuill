import { useCallback, useEffect, useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { usePersistedState } from '@/core/adapter/hooks/usePersistedState.js';
import { getCampaigns, getWorldTree } from '../framework/api/worldGateway.js';
import { toTreeViewModel } from '../adapter/worldTreeConverter.js';

const CAMPAIGN_STORAGE_KEY = 'world.campaignId';
const NO_TREE = null;

/** Campaign selection (remembered in the browser) and the World tree of the selected campaign. */
export function useWorldTree() {
    const { data: campaigns } = useResource(getCampaigns, []);
    const [campaignId, setCampaignId] = usePersistedState(CAMPAIGN_STORAGE_KEY);

    // Without a valid selection, the first campaign is shown.
    useEffect(() => {
        if (!campaigns?.length) return;
        if (!campaigns.some((campaign) => campaign.id === campaignId)) setCampaignId(campaigns[0].id);
    }, [campaigns, campaignId, setCampaignId]);

    const loadTree = useCallback(
        () => (campaignId ? getWorldTree(campaignId) : Promise.resolve(NO_TREE)),
        [campaignId],
    );
    const { data: tree, loading, reload } = useResource(loadTree, NO_TREE);
    const treeViewModel = useMemo(() => toTreeViewModel(tree), [tree]);

    return { campaigns, campaignId, selectCampaign: setCampaignId, tree: treeViewModel, loading, reload };
}
