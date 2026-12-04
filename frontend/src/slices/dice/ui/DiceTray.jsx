import { useEffect, useRef, useState } from 'react';
import { DiceBox3d, loadDiceLibrary } from '../framework/diceLibrary.js';

/**
 * Surface of the 3D dice. Loads the library on the first mount and puts the dice box into viewRef. Stays mounted
 * while the panel is closed: every new box would need a new WebGL context, and browsers allow only a few.
 * The box is created only while the surface is visible, because the library measures the container once.
 * Without WebGL or library the roller works without animation.
 */
export default function DiceTray({ viewRef, visible }) {
    const containerRef = useRef(null);
    const [library, setLibrary] = useState(null);
    const [unavailable, setUnavailable] = useState(false);

    useEffect(() => {
        let active = true;
        loadDiceLibrary()
            .then((loaded) => { if (active) setLibrary(loaded); })
            .catch((err) => {
                console.error('3D-Würfel nicht geladen:', err);
                if (active) setUnavailable(true);
            });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        if (!library || !visible || viewRef.current || unavailable) return;
        try {
            viewRef.current = new DiceBox3d(library, containerRef.current);
        } catch (err) {
            // No WebGL: the library has no fallback in this build.
            console.error('3D-Würfel nicht verfügbar:', err);
            setUnavailable(true);
        }
    }, [library, visible, viewRef, unavailable]);

    return (
        <div className="dice-tray" ref={containerRef}>
            {!library && !unavailable && <span className="dice-tray-note">Würfel werden geladen …</span>}
            {unavailable && <span className="dice-tray-note">3D-Ansicht nicht verfügbar. Das Würfeln geht trotzdem.</span>}
        </div>
    );
}
