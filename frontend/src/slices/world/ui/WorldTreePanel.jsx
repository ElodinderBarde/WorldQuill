import TreeView from '@/core/ui/tree/TreeView.jsx';
import { NODE_TYPE, countEntities, hasNoteSlot, typeLabel } from '../adapter/worldTreeConverter.js';

// Campaign and the first level of groups are open at the start.
const INITIALLY_EXPANDED_DEPTH = 2;

function NodeLabel({ node }) {
    if (node.type === NODE_TYPE.GROUP) return <span>{node.name} ({countEntities(node)})</span>;
    return (
        <span title={typeLabel(node.type)}>
            {node.name ?? '-'}
            {hasNoteSlot(node) && node.noteId && <span className="world-has-note" title="Hat eine Notiz"> ✎</span>}
        </span>
    );
}

export default function WorldTreePanel({ campaigns, campaignId, onSelectCampaign, tree, loading, selectedEntity, onSelectEntity }) {
    const selectedKeyMatches = (node) =>
        selectedEntity && node.type === selectedEntity.type && node.id === selectedEntity.id;

    return (
        <>
            <label>
                Welt{' '}
                <select value={campaignId ?? ''} onChange={(event) => onSelectCampaign(Number(event.target.value))}>
                    {(campaigns ?? []).map((campaign) => (
                        <option key={campaign.id} value={campaign.id}>{campaign.campaignName}</option>
                    ))}
                </select>
            </label>

            {loading && !tree && <p>Lade...</p>}
            {tree && (
                <TreeView
                    // A new campaign starts with the initial open levels again.
                    key={campaignId}
                    nodes={[tree]}
                    initiallyExpandedDepth={INITIALLY_EXPANDED_DEPTH}
                    selectedKey={findSelectedKey(tree, selectedKeyMatches)}
                    onSelect={(node) => { if (hasNoteSlot(node)) onSelectEntity(node); }}
                    renderLabel={(node) => <NodeLabel node={node} />}
                />
            )}
        </>
    );
}

/** Key of the first node of the selected entity (an NPC appears more than once). */
function findSelectedKey(node, matches) {
    if (matches(node)) return node.key;
    for (const child of node.children ?? []) {
        const key = findSelectedKey(child, matches);
        if (key) return key;
    }
    return null;
}
