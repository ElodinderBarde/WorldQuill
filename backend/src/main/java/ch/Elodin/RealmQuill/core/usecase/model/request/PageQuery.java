package ch.Elodin.RealmQuill.core.usecase.model.request;

/**
 * Requested page of a list. Page numbers start at 0.
 * Missing or invalid values fall back to the first page with the default size; the size is capped,
 * so a client cannot load a whole table with one request.
 */
public record PageQuery(int page, int size) {

    public static final int DEFAULT_SIZE = 50;
    public static final int MAX_SIZE = 200;

    public PageQuery {
        page = Math.max(page, 0);
        size = size <= 0 ? DEFAULT_SIZE : Math.min(size, MAX_SIZE);
    }

    public static PageQuery of(Integer page, Integer size) {
        return new PageQuery(page == null ? 0 : page, size == null ? DEFAULT_SIZE : size);
    }
}
