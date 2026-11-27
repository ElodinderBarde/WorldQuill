package ch.Elodin.RealmQuill.core.usecase.model.response;

import java.util.List;
import java.util.function.Function;

/** One page of a list plus the information the client needs to load the next page. */
public record PageResult<T>(List<T> items, int page, int size, long totalItems) {

    public boolean hasNext() {
        return (long) (page + 1) * size < totalItems;
    }

    public <R> PageResult<R> map(Function<? super T, ? extends R> mapper) {
        return new PageResult<>(items.stream().<R>map(mapper).toList(), page, size, totalItems);
    }
}
