package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/** Kinds of nodes in the World tree. The lower-case name is the path segment of the note endpoint. */
public enum WorldNodeType {
    GROUP,
    CAMPAIGN,
    FACTION,
    CITY,
    VILLAGE,
    SITE,
    /** Battlemap: a place like a site, mostly part of another place (its parent). */
    BATTLEMAP,
    SHOP,
    CLAN,
    QUEST,
    NPC,
    /** Party of player characters; its note is the info of the party. */
    PARTY,
    /** Inventory of a party (no note: the World view shows the inventory). */
    PARTY_INVENTORY,
    /** Player character; its note holds the notes of the DM. */
    PLAYER,
    /** Backstory of a player character (second note, id = id of the character). */
    PLAYER_BACKSTORY,
    /** Inventory of a player character (no note: the World view shows the inventory). */
    PLAYER_INVENTORY
}
