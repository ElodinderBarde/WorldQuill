import { useContext } from 'react';
import { InventoryDragContext } from './inventoryDragContext.js';

/** Props for a draggable entry; empty without provider. give(holder, quantity) of the source inventory. */
export function useDraggableEntry(entry, give) {
    const drag = useContext(InventoryDragContext);
    if (!drag) return {};
    return {
        draggable: true,
        title: 'Auf einen Charakter ziehen',
        onDragStart: (event) => {
            // Firefox starts a drag only with data.
            event.dataTransfer.setData('text/plain', entry.name);
            event.dataTransfer.effectAllowed = 'move';
            drag.start(entry, give);
        },
        onDragEnd: drag.end,
    };
}

/** Props and CSS class for a drop target; target = { label, holder }. Inactive while nothing is dragged. */
export function useInventoryDropTarget(target) {
    const drag = useContext(InventoryDragContext);
    if (!drag?.dragged) return { dropProps: {}, dropClassName: '' };
    return {
        dropProps: {
            onDragOver: (event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; },
            onDrop: (event) => { event.preventDefault(); drag.dropOn(target); },
        },
        dropClassName: 'is-inventory-drop-target',
    };
}
