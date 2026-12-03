import { useState } from 'react';
import { needsAmount, quantityForRequest } from '../usecase/inventoryTransfer.js';
import GiveQuantityDialog from './GiveQuantityDialog.jsx';

/**
 * Gives an inventory entry to a target. A stack asks for the amount first.
 * give(holder, quantity) comes from the inventory that holds the entry, so that this inventory loads again.
 * Render the returned dialog element.
 */
export function useGiveRequest() {
    const [pending, setPending] = useState(null);

    const request = (entry, give, target) => {
        if (needsAmount(entry)) setPending({ entry, give, target });
        else give(target.holder, null);
    };

    const dialog = pending && (
        <GiveQuantityDialog
            entry={pending.entry}
            targetLabel={pending.target.label}
            onCancel={() => setPending(null)}
            onConfirm={(amount) => {
                pending.give(pending.target.holder, quantityForRequest(amount, pending.entry.quantity));
                setPending(null);
            }}
        />
    );

    return { request, dialog };
}
