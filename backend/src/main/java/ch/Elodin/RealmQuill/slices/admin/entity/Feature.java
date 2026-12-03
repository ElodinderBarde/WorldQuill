package ch.Elodin.RealmQuill.slices.admin.entity;

/** Functions that an admin switches on per role. Each key has a row in feature_flag (migration). */
public enum Feature {
    ITEM_BOARD,
    MONSTER_BOARD,
    PAGE_LAYOUT_DRAFT,
}
