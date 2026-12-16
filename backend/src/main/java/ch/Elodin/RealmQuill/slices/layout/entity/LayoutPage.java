package ch.Elodin.RealmQuill.slices.layout.entity;

/** Pages whose grid the user arranges. Each page has its own grid width in columns. */
public enum LayoutPage {
    HOME(100),
    DASHBOARD(12);

    private final int columns;

    LayoutPage(int columns) {
        this.columns = columns;
    }

    public int columns() {
        return columns;
    }
}
