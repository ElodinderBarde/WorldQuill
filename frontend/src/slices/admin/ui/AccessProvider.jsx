import { useMemo } from 'react';
import { useResource } from '@/core/adapter/hooks/useResource.js';
import { getAccess } from '../framework/api/adminGateway.js';
import { AccessContext, NO_ACCESS } from '../usecase/access.js';

/** Loads the rights of the current user once after the login. */
export default function AccessProvider({ children }) {
    const { data, reload } = useResource(getAccess, null);
    const value = useMemo(() => (data ? { ...data, loaded: true, reload } : { ...NO_ACCESS, reload }), [data, reload]);
    return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}
