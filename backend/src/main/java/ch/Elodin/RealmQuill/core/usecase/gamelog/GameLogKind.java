package ch.Elodin.RealmQuill.core.usecase.gamelog;

/** Kind of a game log entry; MANUAL is free text of the game master, the others come from the actions. */
public enum GameLogKind {
    MANUAL,
    COMBAT_END,
    REPUTATION,
    ITEM_TRANSFER,
    QUEST_STATUS
}
