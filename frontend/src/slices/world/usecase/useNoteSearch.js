import { useCallback, useState } from 'react';
import { useDebouncedValue } from '@/core/adapter/hooks/useDebouncedValue.js';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { searchNotes } from '../framework/api/worldGateway.js';

// Same limit as the backend (NoteSearchInteractor.MIN_SEARCH_LENGTH).
const MIN_SEARCH_LENGTH = 2;
const NO_HITS = [];

/** Full text search over all notes of the user; starts after a short typing pause. */
export function useNoteSearch() {
    const [text, setText] = useState('');
    const query = useDebouncedValue(text.trim());

    const load = useCallback(
        () => (query.length >= MIN_SEARCH_LENGTH ? searchNotes(query) : Promise.resolve(NO_HITS)),
        [query],
    );
    const { data: hits, loading } = useResource(load, NO_HITS);

    return { text, setText, hits, loading, isActive: query.length >= MIN_SEARCH_LENGTH };
}
