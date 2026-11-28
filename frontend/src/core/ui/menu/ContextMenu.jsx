import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './ContextMenu.css';

const VIEWPORT_MARGIN_PX = 4;

/** Moves the menu back into the window when it would stand over the right or lower edge. */
function fitIntoViewport(position, element) {
    const { width, height } = element.getBoundingClientRect();
    return {
        x: Math.max(VIEWPORT_MARGIN_PX, Math.min(position.x, window.innerWidth - width - VIEWPORT_MARGIN_PX)),
        y: Math.max(VIEWPORT_MARGIN_PX, Math.min(position.y, window.innerHeight - height - VIEWPORT_MARGIN_PX)),
    };
}

function focusNeighbour(menu, step) {
    const buttons = [...menu.querySelectorAll('button:not(:disabled)')];
    if (buttons.length === 0) return;
    const index = buttons.indexOf(document.activeElement);
    buttons[(index + step + buttons.length) % buttons.length].focus();
}

/**
 * Context menu at a screen position (from the contextmenu event: clientX, clientY).
 * items: { id, label, shortcut?, disabled?, danger?, onSelect } or { separator: true }.
 * Closes on a click outside, Escape, scrolling and after a selection.
 */
export default function ContextMenu({ position, items, onClose, title }) {
    const menuRef = useRef(null);
    const [placed, setPlaced] = useState(position);

    useLayoutEffect(() => {
        if (menuRef.current) setPlaced(fitIntoViewport(position, menuRef.current));
    }, [position]);

    useEffect(() => {
        const closeOutside = (event) => { if (!menuRef.current?.contains(event.target)) onClose(); };
        const closeOnKey = (event) => { if (event.key === 'Escape') onClose(); };
        document.addEventListener('mousedown', closeOutside);
        document.addEventListener('keydown', closeOnKey);
        window.addEventListener('blur', onClose);
        window.addEventListener('resize', onClose);
        document.addEventListener('scroll', onClose, true);
        menuRef.current?.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
        return () => {
            document.removeEventListener('mousedown', closeOutside);
            document.removeEventListener('keydown', closeOnKey);
            window.removeEventListener('blur', onClose);
            window.removeEventListener('resize', onClose);
            document.removeEventListener('scroll', onClose, true);
        };
    }, [onClose]);

    const handleKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            focusNeighbour(menuRef.current, event.key === 'ArrowDown' ? 1 : -1);
        }
    };

    return createPortal(
        <div
            ref={menuRef}
            className="rq-context-menu"
            role="menu"
            style={{ left: placed.x, top: placed.y }}
            onKeyDown={handleKeyDown}
            onContextMenu={(event) => event.preventDefault()}
        >
            {title && <div className="rq-context-menu__title">{title}</div>}
            {items.map((item, index) => (item.separator
                ? <div key={`separator-${index}`} className="rq-context-menu__separator" role="separator" />
                : (
                    <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        className={`rq-context-menu__item${item.danger ? ' rq-context-menu__item--danger' : ''}`}
                        disabled={item.disabled}
                        onClick={() => { onClose(); item.onSelect(); }}
                    >
                        <span>{item.label}</span>
                        {item.shortcut && <kbd>{item.shortcut}</kbd>}
                    </button>
                )))}
        </div>,
        document.body,
    );
}
