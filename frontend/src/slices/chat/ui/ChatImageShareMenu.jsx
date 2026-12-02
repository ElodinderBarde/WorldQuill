import { useCallback, useEffect, useState } from 'react';
import ContextMenu from '@/core/ui/menu/ContextMenu.jsx';
import { shareableImageOf } from '../usecase/imageShare.js';
import ChatImageShareDialog from './ChatImageShareDialog.jsx';
import './ChatImageShare.css';

/**
 * Right click on any picture of the DM pages: "Bild an Chat senden".
 * Listens on the document, so the pages need no change. A component with its own
 * context menu calls preventDefault, and then this menu stays closed.
 */
export default function ChatImageShareMenu() {
    const [menu, setMenu] = useState(null);
    const [imageSource, setImageSource] = useState(null);

    useEffect(() => {
        const openMenu = (event) => {
            const source = shareableImageOf(event);
            if (!source) return;
            event.preventDefault();
            setMenu({ position: { x: event.clientX, y: event.clientY }, source });
        };
        document.addEventListener('contextmenu', openMenu);
        return () => document.removeEventListener('contextmenu', openMenu);
    }, []);

    const closeMenu = useCallback(() => setMenu(null), []);
    const closeDialog = useCallback(() => setImageSource(null), []);

    return (
        <>
            {menu && (
                <ContextMenu
                    position={menu.position}
                    onClose={closeMenu}
                    items={[{ id: 'chat-image', label: 'Bild an Chat senden', onSelect: () => setImageSource(menu.source) }]}
                />
            )}
            {imageSource && <ChatImageShareDialog imageSource={imageSource} onClose={closeDialog} />}
        </>
    );
}
