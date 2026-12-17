import { useEffect, useState } from 'react';

import { getMaps } from '../framework/api/mapGateway.js';
import { generatedDrafts } from './interiorPublishing.js';

const NONE = [];

/**
 * Drafts generated from the town map (interiors), for "Generierte Interieurs mitveröffentlichen" in the publish
 * dialog. sourceMapId: the live town map, or the town draft itself before its first publication.
 */
export function useGeneratedDrafts(sourceMapId) {
    const [drafts, setDrafts] = useState(NONE);
    useEffect(() => {
        let active = true;
        setDrafts(NONE);
        if (sourceMapId == null) return undefined;
        getMaps()
            .then((summaries) => { if (active) setDrafts(generatedDrafts(Array.isArray(summaries) ? summaries : NONE, sourceMapId)); })
            .catch(() => {
                // Without the list the dialog offers no interiors; publishing the town map still works.
            });
        return () => { active = false; };
    }, [sourceMapId]);
    return drafts;
}
