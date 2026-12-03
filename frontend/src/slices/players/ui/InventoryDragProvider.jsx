import { useState } from 'react';
import { InventoryDragContext } from './inventoryDragContext.js';
import { useGiveRequest } from './useGiveRequest.jsx';

/**
 * Drag and drop of inventory entries onto other holders (e.g. loot of the group onto a character card).
 * Without this provider, entries are not draggable.
 */
export function InventoryDragProvider({ children }) {
    const [dragged, setDragged] = useState(null);
    const giveRequest = useGiveRequest();

    const value = {
        dragged,
        start: (entry, give) => setDragged({ entry, give }),
        end: () => setDragged(null),
        dropOn: (target) => {
            if (dragged) giveRequest.request(dragged.entry, dragged.give, target);
            setDragged(null);
        },
    };

    return (
        <InventoryDragContext.Provider value={value}>
            {children}
            {giveRequest.dialog}
        </InventoryDragContext.Provider>
    );
}
