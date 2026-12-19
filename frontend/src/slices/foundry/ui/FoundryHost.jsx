import { useEffect, useState } from 'react';
import { FOUNDRY_VIEW, useFoundry } from '../usecase/foundryContext.js';
import './Foundry.css';

/** Bottom edge of the navbar: its height changes with the window width (links wrap). */
function useNavbarBottom() {
    const [bottom, setBottom] = useState(0);
    useEffect(() => {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return undefined;
        const measure = () => setBottom(navbar.getBoundingClientRect().bottom);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(navbar);
        return () => observer.disconnect();
    }, []);
    return bottom;
}

/**
 * Frame with Foundry below the navbar. Hidden with visibility (not display: none, not removed): Foundry keeps its
 * size, its canvas and its socket connection while RealmQuill shows.
 */
export default function FoundryHost() {
    const foundry = useFoundry();
    const navbarBottom = useNavbarBottom();
    if (!foundry?.frameUrl) return null;
    const shown = foundry.view === FOUNDRY_VIEW.FOUNDRY;
    return (
        <iframe
            ref={foundry.frameRef}
            src={foundry.frameUrl}
            title="Foundry VTT"
            className={shown ? 'foundry-host is-shown' : 'foundry-host'}
            style={{ '--rq-foundry-top': `${navbarBottom}px` }}
            aria-hidden={!shown}
            tabIndex={shown ? 0 : -1}
            onLoad={foundry.onFrameLoad}
            allow="fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera"
        />
    );
}
