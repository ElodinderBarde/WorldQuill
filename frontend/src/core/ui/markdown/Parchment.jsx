/**
 * Parchment scroll for the read view. It unrolls when it appears; a new rollKey (other note) unrolls it again.
 * Users with "reduce motion" in the system settings see it without animation (Markdown.css).
 * grain: key of PARCHMENT_GRAINS (markdownAppearance.js).
 */
export default function Parchment({ rollKey, grain = 'none', children }) {
    return (
        <div key={rollKey} className={`md-parchment md-parchment--grain-${grain}`}>
            <div className="md-parchment__roller md-parchment__roller--top" aria-hidden="true" />
            <div className="md-parchment__sheet">{children}</div>
            <div className="md-parchment__roller md-parchment__roller--bottom" aria-hidden="true" />
        </div>
    );
}
