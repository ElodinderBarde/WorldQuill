package ch.Elodin.RealmQuill.slices.world.usecase.summary;

/**
 * Choice of a SELECT field; the empty value means "none". group: heading of the choice in the list (for example
 * "Konföderation · Städte" for a place), null = without heading.
 */
public record SummaryOption(String value, String label, String group) {

    public SummaryOption(String value, String label) {
        this(value, label, null);
    }
}
