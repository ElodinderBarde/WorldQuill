package ch.Elodin.RealmQuill.slices.chat.usecase;

/** Push event to one participant whose access changed. The event name is the one of the SSE event. */
public enum ChatAccessChange {
    /** Removed by the DM: the token is invalid, the connection ends. */
    REMOVED("removed"),
    /** The DM revealed the older messages: the client loads all messages again (after = 0). */
    HISTORY_REVEALED("history");

    private final String eventName;

    ChatAccessChange(String eventName) {
        this.eventName = eventName;
    }

    public String eventName() {
        return eventName;
    }
}
