import { useCallback, useEffect, useRef, useState } from 'react';

const FIRST_PAGE = 0;

const hasNextPage = (page) => (page.page + 1) * page.size < page.totalItems;

/**
 * Loads a list page by page (backend PageResult: items, page, size, totalItems).
 * A new loadPage reference (for example after a filter change) starts again at the first page.
 *
 * @param {(pageNumber: number) => Promise<{items: any[], page: number, size: number, totalItems: number}>} loadPage
 */
export function usePagedResource(loadPage) {
    const [items, setItems] = useState([]);
    const [nextPage, setNextPage] = useState(FIRST_PAGE);
    const [hasNext, setHasNext] = useState(false);
    const [totalItems, setTotalItems] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // Answers of an old filter must not mix into the list of the new filter.
    const generation = useRef(0);

    const fetchPage = useCallback((pageNumber, currentGeneration) => {
        setLoading(true);
        setError(null);
        loadPage(pageNumber)
            .then((page) => {
                if (currentGeneration !== generation.current) return;
                setItems((current) => (pageNumber === FIRST_PAGE ? page.items : [...current, ...page.items]));
                setNextPage(pageNumber + 1);
                setHasNext(hasNextPage(page));
                setTotalItems(page.totalItems);
            })
            .catch((err) => {
                console.error(err);
                if (currentGeneration === generation.current) setError(err);
            })
            .finally(() => {
                if (currentGeneration === generation.current) setLoading(false);
            });
    }, [loadPage]);

    const reload = useCallback(() => {
        generation.current += 1;
        fetchPage(FIRST_PAGE, generation.current);
    }, [fetchPage]);

    useEffect(() => {
        reload();
    }, [reload]);

    const loadMore = useCallback(() => {
        if (loading || !hasNext) return;
        fetchPage(nextPage, generation.current);
    }, [fetchPage, hasNext, loading, nextPage]);

    return { items, totalItems, hasNext, loading, error, loadMore, reload };
}
