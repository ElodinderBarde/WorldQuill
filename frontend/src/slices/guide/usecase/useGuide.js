import { useCallback, useEffect, useMemo, useState } from 'react';
import { getGuide, setGuideHidden } from '../framework/api/guideGateway.js';
import { guideTreeOf } from './guideTree.js';

const EMPTY_GUIDE = { pages: [], hidden: false, editable: false };

/** Pages of the guide as a tree, the switch "hidden" of the user and whether he may edit the guide. */
export function useGuide() {
    const [guide, setGuide] = useState(EMPTY_GUIDE);

    const reload = useCallback(async () => {
        try {
            setGuide(await getGuide());
        } catch (err) {
            console.error('Guide nicht geladen:', err);
        }
    }, []);

    useEffect(() => { reload(); }, [reload]);

    const tree = useMemo(() => guideTreeOf(guide.pages ?? []), [guide.pages]);

    const setHidden = async (hidden) => {
        await setGuideHidden(hidden);
        setGuide((current) => ({ ...current, hidden }));
    };

    return { tree, pageCount: guide.pages?.length ?? 0, hidden: guide.hidden, editable: guide.editable, setHidden, reload };
}
