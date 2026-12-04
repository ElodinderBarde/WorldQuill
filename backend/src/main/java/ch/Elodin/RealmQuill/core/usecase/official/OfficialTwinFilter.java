package ch.Elodin.RealmQuill.core.usecase.official;

import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * A book row may point to its official twin (official_ref_id). A user who sees the book row sees only that row; the
 * twin would be a duplicate. A user without access to the book sees only the official row.
 */
public class OfficialTwinFilter {

    /**
     * @param rows          rows that the user may see, for example the result of a search
     * @param idOf          id of a row
     * @param visibleLinked all book rows with a twin that the user may see; not only those in {@code rows}, so that
     *                      a search for the official name also hides the twin
     * @param officialRefOf id of the official twin of a book row
     */
    public <E> List<E> withoutTwins(List<E> rows, Function<E, Integer> idOf, List<E> visibleLinked,
                                    Function<E, Integer> officialRefOf) {
        final Set<Integer> covered = visibleLinked.stream().map(officialRefOf).filter(Objects::nonNull)
                .collect(Collectors.toSet());
        if (covered.isEmpty()) {
            return rows;
        }
        return rows.stream().filter(row -> !covered.contains(idOf.apply(row))).toList();
    }
}
