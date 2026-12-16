package ch.Elodin.RealmQuill.slices.layout.entity;

import java.util.regex.Pattern;

/**
 * Position of one grid item in grid units. id = the id of the item on the page (GridItem id). hidden: the user has
 * hidden the item; it keeps its position for the moment he shows it again.
 */
public record GridPosition(String id, int x, int y, int w, int h, boolean hidden) {

    public GridPosition(String id, int x, int y, int w, int h) {
        this(id, x, y, w, h, false);
    }

    // Far more rows than any page uses; the limit stops absurd values only.
    public static final int MAX_ROW = 500;
    private static final Pattern ITEM_ID = Pattern.compile("[A-Za-z0-9_-]{1,40}");

    /** Throws IllegalArgumentException when the position does not fit into a grid with this number of columns. */
    public void requireValid(int columns) {
        if (id == null || !ITEM_ID.matcher(id).matches()) {
            throw new IllegalArgumentException("Ungültige Id eines Grid-Elements: " + id);
        }
        if (x < 0 || y < 0 || w < 1 || h < 1 || x + w > columns || y + h > MAX_ROW) {
            throw new IllegalArgumentException("Position ausserhalb des Rasters: " + id);
        }
    }
}
