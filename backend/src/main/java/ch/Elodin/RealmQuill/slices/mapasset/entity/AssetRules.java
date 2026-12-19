package ch.Elodin.RealmQuill.slices.mapasset.entity;

import java.util.regex.Pattern;

/** Rules for the data of an asset. Messages are German, the user sees them. */
public final class AssetRules {

    /** Same rule as the flag column of the map markers in RealmQuill (VARCHAR(40)). */
    private static final Pattern BUILDING_FLAG = Pattern.compile("[a-z0-9_]{1,40}");
    /** Key of a subcategory of the catalog in the frontend (maps/usecase/assetCategories.js). */
    private static final Pattern SUBCATEGORY = Pattern.compile("[a-z0-9_]{1,40}");

    public static final double MAX_SIZE_METERS = 10_000;
    public static final int MAX_FOOTPRINT_CELLS = 400;
    public static final double MIN_BRUSH_SPACING = 0.02;
    public static final double MAX_BRUSH_SPACING = 5.0;
    public static final double DEFAULT_BRUSH_SPACING = 0.25;
    public static final String DEFAULT_STYLE = "Standard";

    private AssetRules() {
    }

    public static String validName(String name) {
        final String trimmed = name == null ? "" : name.strip();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Das Asset braucht einen Namen.");
        }
        if (trimmed.length() > MapAsset.MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("Der Name ist länger als " + MapAsset.MAX_NAME_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    public static String validStyle(String style) {
        final String trimmed = style == null ? "" : style.strip();
        if (trimmed.isEmpty()) {
            return DEFAULT_STYLE;
        }
        if (trimmed.length() > MapAsset.MAX_STYLE_LENGTH) {
            throw new IllegalArgumentException("Der Stil ist länger als " + MapAsset.MAX_STYLE_LENGTH + " Zeichen.");
        }
        return trimmed;
    }

    public static void requireValidSizes(double minMeters, double maxMeters) {
        if (!(minMeters > 0) || !(maxMeters >= minMeters) || maxMeters > MAX_SIZE_METERS) {
            throw new IllegalArgumentException("Die Grösse braucht 0 < Minimum <= Maximum <= " + (int) MAX_SIZE_METERS + " m.");
        }
    }

    public static void requireValidFootprint(int cellsWide, int cellsHigh) {
        if (cellsWide < 1 || cellsHigh < 1 || cellsWide > MAX_FOOTPRINT_CELLS || cellsHigh > MAX_FOOTPRINT_CELLS) {
            throw new IllegalArgumentException("Die Grundfläche braucht 1 bis " + MAX_FOOTPRINT_CELLS + " Rasterfelder je Seite.");
        }
    }

    /** Key of a building flag of RealmQuill (lower case letters, digits, underscores), or null. */
    public static String validBuildingFlag(String flag) {
        if (flag == null || flag.isBlank()) {
            return null;
        }
        final String trimmed = flag.trim();
        if (!BUILDING_FLAG.matcher(trimmed).matches()) {
            throw new IllegalArgumentException("Der Gebäudetyp ist ungültig: " + trimmed);
        }
        return trimmed;
    }

    /** Key of a subcategory (lower case letters, digits, underscores), or null. */
    public static String validSubcategory(String subcategory) {
        if (subcategory == null || subcategory.isBlank()) {
            return null;
        }
        final String trimmed = subcategory.trim();
        if (!SUBCATEGORY.matcher(trimmed).matches()) {
            throw new IllegalArgumentException("Die Unterkategorie ist ungültig: " + trimmed);
        }
        return trimmed;
    }

    /** Pressure factor of a brush (0 ... 1); null outside the section BRUSH or without dynamics. */
    public static Double brushPressureFactor(AssetSection section, Double factor) {
        if (section != AssetSection.BRUSH || factor == null) {
            return null;
        }
        if (factor.isNaN() || factor < 0 || factor > 1) {
            throw new IllegalArgumentException("Der Druckfaktor des Pinsels liegt zwischen 0 und 1.");
        }
        return factor;
    }

    /** Spacing of a brush; null outside the section BRUSH. */
    public static Double brushSpacing(AssetSection section, Double spacing) {
        if (section != AssetSection.BRUSH) {
            return null;
        }
        final double value = spacing == null ? DEFAULT_BRUSH_SPACING : spacing;
        if (value < MIN_BRUSH_SPACING || value > MAX_BRUSH_SPACING) {
            throw new IllegalArgumentException("Der Abstand der Pinselspitze liegt zwischen " + MIN_BRUSH_SPACING
                    + " und " + MAX_BRUSH_SPACING + ".");
        }
        return value;
    }
}
