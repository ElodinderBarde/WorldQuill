import { useState } from 'react';
import Modal from '@/core/ui/modal/Modal.jsx';
import { CLOSE_ON } from '@/core/ui/modal/closeOn.js';
import './ImageWithZoom.css';

/**
 * Image that opens in full size on double click. Any click closes the large view.
 */
export default function ImageWithZoom({ src, alt, imageStyle, className }) {
    const [zoomed, setZoomed] = useState(false);

    return (
        <>
            <img
                src={src}
                alt={alt}
                className={className}
                onDoubleClick={() => setZoomed(true)}
                style={{ cursor: 'zoom-in', borderRadius: '8px', ...imageStyle }}
            />

            {zoomed && (
                <Modal onClose={() => setZoomed(false)} closeOn={CLOSE_ON.ANY_CLICK} contentClassName="">
                    <img className="modal-image" src={src} alt={alt} />
                </Modal>
            )}
        </>
    );
}
