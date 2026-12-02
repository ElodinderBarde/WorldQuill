import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestArranging } from './arrangeRequest.js';

const HOME_PATH = '/';

/** Entry of the settings menu: opens the home page and unlocks its grid for arranging. */
export function useArrangeHomeEntry() {
    const navigate = useNavigate();
    return useMemo(() => ({
        id: 'arrange-home',
        label: 'Startseite anordnen',
        onSelect: () => {
            requestArranging();
            navigate(HOME_PATH);
        },
    }), [navigate]);
}
