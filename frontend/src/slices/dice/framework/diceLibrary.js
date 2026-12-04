// Adapter for the 3D dice library in public/vendor/dice (see the README.md there). The library works with global
// scripts (THREE, CANNON, $t, DICE), so it is loaded as scripts, in this order, on the first use only.
const LIBRARY_FOLDER = `${import.meta.env.BASE_URL}vendor/dice/`;
const LIBRARY_FILES = ['three.min.js', 'cannon.min.js', 'teal.js', 'dice.js'];
// The library stops a throw after 10 seconds of simulated time; a little more covers a slow device.
const THROW_TIMEOUT_MS = 12000;

let loading = null;

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Würfel-Bibliothek nicht geladen: ${src}`));
        document.head.appendChild(script);
    });
}

/** Promise of the library object DICE. A failed load may be tried again. */
export function loadDiceLibrary() {
    if (!loading) {
        loading = LIBRARY_FILES.reduce((chain, file) => chain.then(() => loadScript(LIBRARY_FOLDER + file)), Promise.resolve())
            .then(() => window.DICE);
        loading.catch(() => { loading = null; });
    }
    return loading;
}

/**
 * A dice box on a container (the canvas fills it). The container must be visible and have its final size:
 * the library measures it once.
 */
export class DiceBox3d {
    constructor(library, container) {
        this.box = new library.dice_box(container);
    }

    /**
     * Throws the dice and lets them land on the given values. Resolves when the dice lie still. A box that is
     * still throwing ignores the call; the promise then resolves at once.
     *
     * @param {{ notation: string, values: number[] }} dice result of toAnimation
     */
    show(dice) {
        if (this.box.rolling || dice.values.length === 0) return Promise.resolve();
        const landed = new Promise((resolve, reject) => {
            this.box.setDice(dice.notation);
            try {
                this.box.start_throw(() => dice.values, () => resolve());
            } catch (err) {
                // The library marks the box as rolling before it simulates; without reset every later throw is ignored.
                this.box.rolling = false;
                reject(err);
            }
        });
        const timeout = new Promise((resolve) => { setTimeout(resolve, THROW_TIMEOUT_MS); });
        return Promise.race([landed, timeout]);
    }
}
