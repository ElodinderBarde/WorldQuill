import { createSignal } from './signal.js';

// The settings menu (navigation bar) asks the home page to start arranging. Without a request the grid stays locked.
const arrangeRequest = createSignal(false);

export const requestArranging = () => arrangeRequest.set(true);

export const clearArrangeRequest = () => arrangeRequest.set(false);

export const useArrangeRequest = () => arrangeRequest.use();
