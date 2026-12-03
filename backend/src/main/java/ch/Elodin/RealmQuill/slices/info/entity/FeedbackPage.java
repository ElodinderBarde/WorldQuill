package ch.Elodin.RealmQuill.slices.info.entity;

/**
 * Page that a feedback entry is about (optional tag). Stable keys, independent of the route paths of the frontend.
 * A new page needs a new value here and a label in feedbackRules.js.
 */
public enum FeedbackPage {
    HOME,
    GENERATOR,
    CLAN,
    MONSTER,
    SHOPS,
    PLAYERS,
    REPUTATION,
    QUESTS,
    NPC,
    ITEMS,
    WORLD,
    MAP,
    LOG,
    CHAT,
    INFO,
    ADMIN,
    SETTINGS,
    LOGIN,
    OTHER
}
