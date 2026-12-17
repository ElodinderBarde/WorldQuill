import OperatorTextEntries from '@/slices/notes/ui/sidebar/OperatorTextEntries.jsx';
import GuideTreeEntries from '@/slices/guide/ui/GuideTreeEntries.jsx';
import '@/slices/guide/ui/Guide.css';

/**
 * Fixed entries above the World tree: TODO and patch notes (only ADMIN), then the guide of the application.
 * fixed: open entry ({ operatorKey, version } or { guidePage }) or null; version: index of a patch notes version or null.
 */
export default function WorldFixedEntries({ isOperator, guide, fixed, onSelectOperatorText, onSelectGuidePage }) {
    if (!isOperator && guide.pageCount === 0) return null;
    return (
        <div className="world-fixed-entries">
            {isOperator && <OperatorTextEntries selectedKey={fixed?.operatorKey ?? null} selectedVersion={fixed?.version ?? null}
                                                     onSelect={onSelectOperatorText} />}
            {guide.hidden ? (
                <button type="button" className="guide-tree__show" onClick={() => guide.setHidden(false)}>Guide einblenden</button>
            ) : (
                <GuideTreeEntries guide={guide} selectedPage={fixed?.guidePage ?? null} onSelectPage={onSelectGuidePage} />
            )}
        </div>
    );
}
