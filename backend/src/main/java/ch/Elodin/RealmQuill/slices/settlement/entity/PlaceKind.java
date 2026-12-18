package ch.Elodin.RealmQuill.slices.settlement.entity;

/**
 * Kind of a place (Ortschaft), as the location table of RealmQuill knows it: city, village, hamlet (a site of type
 * HAMLET), other place (site) or battlemap.
 */
public enum PlaceKind {
    CITY,
    VILLAGE,
    HAMLET,
    SITE,
    BATTLEMAP
}
