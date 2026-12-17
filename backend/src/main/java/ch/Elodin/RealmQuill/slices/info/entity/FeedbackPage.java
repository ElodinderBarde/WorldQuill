package ch.Elodin.RealmQuill.slices.info.entity;

/**
 * Page that a feedback entry is about (optional tag). Stable keys, independent of the route paths of the frontend.
 * A new page needs a new value here and a label in feedbackRules.js.
 */
public enum FeedbackPage {
    HOME,
    /** The big map of a place on the home page (layers, markers). */
    MAP,
    PLAYERS,
    MONSTER,
    REPUTATION,
    QUESTS,
    LOG,
    DASHBOARD,
    CHAT,
    WORLD,
    GUIDE,
    /** List of the drawn maps (/maps). */
    MAPS,
    MAP_MAKER,
    NPC,
    GENERATOR,
    CLAN,
    SHOPS,
    ITEMS,
    INFO,
    ADMIN,
    /** Operation: updates, backup, server. */
    SERVER,
    SETTINGS,
    LOGIN,
    OTHER
}
