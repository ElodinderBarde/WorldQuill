package ch.Elodin.RealmQuill.slices.map.entity;

/** A map starts as a draft. Publishing makes it live; only then other parts of RealmQuill use it. */
public enum MapStatus {
    DRAFT,
    LIVE
}
