// Rules for giving inventory entries to another holder. Pure functions.

/** A stack of more than one piece asks how many pieces go; a single piece goes at once. */
export const needsAmount = (entry) => entry.quantity > 1;

/** Amount between 1 and the stack size; an invalid input gives the whole stack. */
export function amountToGive(input, stackSize) {
    const amount = Number.parseInt(input, 10);
    if (!Number.isFinite(amount) || amount >= stackSize) return stackSize;
    return Math.max(1, amount);
}

/** null tells the backend "the whole stack"; it then also keeps the entry id. */
export const quantityForRequest = (amount, stackSize) => (amount >= stackSize ? null : amount);
