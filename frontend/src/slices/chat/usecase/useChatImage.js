import { useEffect, useState } from 'react';
import { getChatImage } from '../framework/api/chatGateway.js';

/** Object URL of a chat image (loaded with the token; an <img> cannot send the header). */
export function useChatImage(token, imageKey) {
    const [url, setUrl] = useState(null);

    useEffect(() => {
        if (!imageKey) return undefined;
        let active = true;
        let objectUrl = null;
        getChatImage(token, imageKey)
            .then((blob) => {
                if (!active) return;
                objectUrl = URL.createObjectURL(blob);
                setUrl(objectUrl);
            })
            .catch(() => setUrl(null));
        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [token, imageKey]);

    return url;
}
