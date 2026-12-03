import { isAllowed, useAccess } from '../usecase/access.js';

/**
 * Shows the page only with the right (feature flag or admin). A direct link to a hidden page shows a hint.
 * @param {{ rule: { feature?: string, adminOnly?: boolean }, children: import('react').ReactNode }} props
 */
export default function AccessGate({ rule, children }) {
    const access = useAccess();
    if (!access.loaded) return null;
    if (isAllowed(access, rule)) return children;
    return <p className="access-gate">Diese Seite ist für dein Konto nicht freigeschaltet.</p>;
}
