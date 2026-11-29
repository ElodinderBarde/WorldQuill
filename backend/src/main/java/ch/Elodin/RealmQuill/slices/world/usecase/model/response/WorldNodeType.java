package ch.Elodin.RealmQuill.slices.world.usecase.model.response;

/** Kinds of nodes in the World tree. The lower-case name is the path segment of the note endpoint. */
public enum WorldNodeType {
    GROUP,
    CAMPAIGN,
    FACTION,
    CITY,
    VILLAGE,
    SITE,
    SHOP,
    CLAN,
    QUEST,
    NPC
}
