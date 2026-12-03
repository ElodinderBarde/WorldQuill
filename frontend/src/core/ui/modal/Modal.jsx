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

    const handleOverlayClick = closeOn === CLOSE_ON.NONE ? undefined : closeAfterConfirm;
    const handleContentClick = closeOn === CLOSE_ON.OVERLAY ? (event) => event.stopPropagation() : undefined;

    return createPortal(
        <div className={overlayClassName} style={overlayStyle} onClick={handleOverlayClick}>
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
