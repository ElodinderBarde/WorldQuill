import { useEffect, useRef } from 'react';

// Starts loading shortly before the end of the list becomes visible.
const PRELOAD_MARGIN = '200px';

/** Invisible element at the end of a list. It calls onVisible when the user scrolls to it. */
export default function LoadMoreTrigger({ onVisible, loading, as: Element = 'div', colSpan }) {
    const ref = useRef(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) onVisible(); },
            { rootMargin: PRELOAD_MARGIN },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [onVisible]);

    const text = loading ? 'Lade...' : '';
    if (Element === 'tr') {
        return <tr ref={ref}><td colSpan={colSpan}>{text}</td></tr>;
    }
    return <Element ref={ref}>{text}</Element>;
}
