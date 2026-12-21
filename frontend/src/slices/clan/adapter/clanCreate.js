// Form of the dialog "Neuer Clan". Pure functions: the hook creates the clan.

/** Empty form; the world is the active world of the user (null without world). */
export const emptyClanCreateForm = (activeWorldId) => ({ name: '', worldId: activeWorldId ?? null, isFamilyClan: false });

/** A clan needs a name and a world (npc_clan.campaign_id). */
export const canCreateClan = (form) => form.name.trim() !== '' && form.worldId != null;

/** Body of POST /api/world/campaigns/{worldId}/entries: a clan without place (seat later in "Bearbeiten"). */
export const toClanEntryRequest = (form) => ({
    type: 'CLAN', name: form.name.trim(), parentType: null, parentId: null, kind: null, siteType: null,
});
