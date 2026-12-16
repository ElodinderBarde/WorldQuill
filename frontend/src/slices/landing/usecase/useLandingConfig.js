import { useEffect, useState } from 'react';
import { getLandingConfig } from '../framework/api/landingGateway.js';

const NOTHING_OFFERED = { demoAvailable: false, contactAvailable: false };

/** Which functions of the landing page the server offers; nothing while loading or after an error. */
export function useLandingConfig() {
    const [config, setConfig] = useState(NOTHING_OFFERED);

    useEffect(() => {
        let active = true;
        getLandingConfig()
            .then((loaded) => { if (active) setConfig({ ...NOTHING_OFFERED, ...loaded }); })
            .catch(() => { if (active) setConfig(NOTHING_OFFERED); });
        return () => { active = false; };
    }, []);

    return config;
}
