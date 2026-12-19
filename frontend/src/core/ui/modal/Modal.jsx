import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { confirmDiscard } from '@/core/usecase/unsaved/unsavedChanges.js';
import { CLOSE_ON } from './closeOn.js';
import './Modal.css';

/**
 * Generic modal. The caller renders it only while it is open.
 * The CSS classes are parameters, because the existing styles differ per feature.
 * Closing by overlay or close button asks first when a form inside has unsaved changes.
 */
export default function Modal({
    onClose,
    closeOn = CLOSE_ON.NONE,
    overlayClassName = 'modal-overlay',
    contentClassName = 'modal-content',
    overlayStyle,
    contentStyle,
    showCloseButton = false,
    closeButtonClassName = 'modal-close',
    closeButtonStyle,
    lockBodyScroll = false,
    children,
}) {
    const contentRef = useRef(null);
    const closeAfterConfirm = () => { if (confirmDiscard(contentRef.current)) onClose(); };

    useEffect(() => {
        if (!lockBodyScroll) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previousOverflow; };
    }, [lockBodyScroll]);

    // A text selection that starts in a field and ends beside the dialog fires a click on the overlay; that click must not
    // close. The overlay closes only when the press started on it too.
    const pressedOnOverlay = useRef(false);
    const rememberPress = (event) => { pressedOnOverlay.current = event.target === event.currentTarget; };
    const overlayClick = (event) => {
        const fromOverlay = pressedOnOverlay.current && event.target === event.currentTarget;
        pressedOnOverlay.current = false;
        if (closeOn === CLOSE_ON.OVERLAY && !fromOverlay) return;
        if (closeOn === CLOSE_ON.ANY_CLICK && !fromOverlay && window.getSelection()?.toString()) return;
        closeAfterConfirm();
    };
    const handleOverlayClick = closeOn === CLOSE_ON.NONE ? undefined : overlayClick;
    const handleContentClick = closeOn === CLOSE_ON.OVERLAY ? (event) => event.stopPropagation() : undefined;

    return createPortal(
        <div className={overlayClassName} style={overlayStyle} onPointerDown={rememberPress} onClick={handleOverlayClick}>
            <div ref={contentRef} className={contentClassName} style={contentStyle} onClick={handleContentClick}>
                {showCloseButton && (
                    <button type="button" className={closeButtonClassName} style={closeButtonStyle} onClick={closeAfterConfirm}>
                        ✖
                    </button>
                )}
                {children}
            </div>
        </div>,
        document.body
    );
}
