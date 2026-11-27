import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// The world view does not exist yet; the route forwards to the notes.
const WORLD_TARGET_PATH = '/notes';

export default function WorldPage() {
    const navigate = useNavigate();

    useEffect(() => {
        navigate(WORLD_TARGET_PATH);
    }, [navigate]);

    return null;
}
