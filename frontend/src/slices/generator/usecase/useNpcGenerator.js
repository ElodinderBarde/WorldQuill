import { useCallback, useState } from 'react';
import { previewGeneratedNpc } from '../framework/api/generatorGateway.js';
import { toGeneratorRequest } from '../adapter/generatorConverter.js';

// Placeholder until the backend generates families.
export const FAMILY_PLACEHOLDER = {
    Kinder: [
        { name: 'Fabian Riverstone', alter: 152 },
        { name: 'Laura Riverstone', alter: 220 },
    ],
    Eltern: [
        { name: 'Elharo Riverstone', alter: 852 },
        { name: 'Loralei Riverstone', alter: 920 },
    ],
    Geschwister: [
        { name: 'Karmalia Riverstone', alter: 515 },
        { name: 'Filan Riverstone', alter: 390 },
    ],
    Partner: [
        { name: 'Samaria Riverstone', alter: 480 },
    ],
};

/**
 * State of the NPC generator. generate() is prepared but not connected to the UI yet
 * (the page had a TODO there before the refactoring).
 */
export function useNpcGenerator() {
    const [generatedNpc, setGeneratedNpc] = useState(null);

    const generate = useCallback(async (options) => {
        try {
            setGeneratedNpc(await previewGeneratedNpc(toGeneratorRequest(options)));
        } catch (err) {
            console.error('Fehler beim Generieren:', err);
        }
    }, []);

    return { generatedNpc, imageUrl: null, generate };
}
