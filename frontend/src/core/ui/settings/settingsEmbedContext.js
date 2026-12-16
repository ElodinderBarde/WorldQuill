import { createContext } from 'react';

/** true inside a tab of the settings dialog: a settings panel shows without its own modal. */
export const SettingsEmbedContext = createContext(false);
