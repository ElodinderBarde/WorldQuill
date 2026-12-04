package ch.Elodin.RealmQuill.core.usecase.official;

import java.util.List;

/**
 * Adapter between one official rules file and the table that holds its entries. {@link OfficialCatalogSync} uses it.
 *
 * @param <T> type of an entry of the file
 * @param <E> entity of the table
 */
public interface OfficialCatalog<T, E> {

    /** The rows that came from the file before (rows with a key). */
    List<E> stored();

    String keyOf(E entity);

    String hashOf(E entity);

    E create();

    /**
     * Copies the content, the key and the hash into the entity and saves it. One step, because some catalogs write
     * dependent rows that need the id of the saved entity.
     */
    void write(OfficialEntry<T> entry, E entity);

    /**
     * A row whose entry is no longer in the file. Tables that other rows refer to (catalog of monsters and items)
     * keep the row; tables without such references delete it.
     */
    void retire(E entity);
}
