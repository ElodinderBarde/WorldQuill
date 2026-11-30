import { useWorlds } from '../usecase/worldsContext.js';

/** Navbar button while the user has no world: opens the intro. With a world, the World page chooses it. */
export default function NewWorldNavButton() {
    const { needsWorld, startIntro } = useWorlds();
    if (!needsWorld) return null;
    return <button type="button" onClick={startIntro}>Welt anlegen</button>;
}
