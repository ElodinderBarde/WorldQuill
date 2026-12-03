import { createContext } from 'react';

/** Drag state of inventory entries; null outside of InventoryDragProvider. */
export const InventoryDragContext = createContext(null);
