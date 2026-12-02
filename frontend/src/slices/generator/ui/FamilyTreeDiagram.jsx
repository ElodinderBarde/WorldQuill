import { useMemo, useRef } from 'react';
import { EDGE_KIND, RELATION, layoutFamilyTree } from '../usecase/familyTreeLayout.js';
import { toRelationLabel } from '../adapter/relationLabels.js';
import './FamilyTree.css';

const MAX_NAME_LENGTH = 20;
const NAME_LINE_Y = 19;
const DETAIL_LINE_Y = 36;
const SVG_FILE_NAME = 'stammbaum.svg';
const HALF = 2;

const NODE_CLASS = {
    [RELATION.SOURCE]: 'family-tree__node--source',
    [RELATION.PARTNER]: 'family-tree__node--partner',
    [RELATION.PARENT_IN_LAW]: 'family-tree__node--in-law',
    [RELATION.SIBLING_IN_LAW]: 'family-tree__node--in-law',
    [RELATION.CHILD_IN_LAW]: 'family-tree__node--in-law',
};

const shorten = (text) => (text.length > MAX_NAME_LENGTH ? `${text.slice(0, MAX_NAME_LENGTH - 1)}…` : text);
const toPolyline = (points) => points.map(({ x, y }) => `${x},${y}`).join(' ');

function detailText(node) {
    const role = node.role === RELATION.SOURCE ? 'NPC' : toRelationLabel(node.role);
    return node.age != null ? `${role}, ${node.age} J.` : role;
}

// The page CSS (classes, theme variables) does not travel with the file: these values are copied into each element.
const EXPORTED_STYLES = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font-family', 'font-size',
    'font-weight', 'text-anchor'];

function withInlineStyles(svgElement) {
    const copy = svgElement.cloneNode(true);
    const originals = svgElement.querySelectorAll('rect, text, polyline');
    copy.querySelectorAll('rect, text, polyline').forEach((element, index) => {
        const computed = getComputedStyle(originals[index]);
        element.setAttribute('style', EXPORTED_STYLES.map((name) => `${name}:${computed.getPropertyValue(name)}`).join(';'));
    });
    return copy;
}

/** Saves the drawn tree as SVG file with the colours of the current theme. */
function downloadSvg(svgElement) {
    const markup = new XMLSerializer().serializeToString(withInlineStyles(svgElement));
    const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = SVG_FILE_NAME;
    link.click();
    URL.revokeObjectURL(url);
}

/**
 * Draws the family tree of one NPC.
 * @param source { name, age }
 * @param relatives [{ key, relationType, name, age }]
 * @param onSelectNode optional: receives the key of a clicked node (SOURCE_NODE_KEY = the NPC itself)
 */
export default function FamilyTreeDiagram({ source, relatives, onSelectNode }) {
    const svgRef = useRef(null);
    const tree = useMemo(() => layoutFamilyTree(source, relatives), [source, relatives]);

    return (
        <figure className="family-tree">
            <div className="family-tree__canvas">
                <svg
                    ref={svgRef}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox={`0 0 ${tree.width} ${tree.height}`}
                    width={tree.width}
                    height={tree.height}
                    role="img"
                    aria-label={`Stammbaum von ${source.name}`}
                >
                    {tree.edges.map((edge) => (
                        <polyline
                            key={edge.key}
                            points={toPolyline(edge.points)}
                            className={`family-tree__edge family-tree__edge--${edge.kind}`}
                            strokeDasharray={edge.kind === EDGE_KIND.INDIRECT ? '5 4' : undefined}
                        />
                    ))}
                    {tree.nodes.map((node) => (
                        <g key={node.key} transform={`translate(${node.x} ${node.y})`}
                           className={`family-tree__node ${NODE_CLASS[node.role] ?? ''}`.trim()}
                           onClick={onSelectNode ? () => onSelectNode(node.key) : undefined}>
                            <title>{`${node.name} (${detailText(node)})`}</title>
                            <rect width={node.width} height={node.height} rx="6" />
                            <text x={node.width / HALF} y={NAME_LINE_Y} className="family-tree__name">
                                {shorten(node.name)}
                            </text>
                            <text x={node.width / HALF} y={DETAIL_LINE_Y} className="family-tree__detail">
                                {detailText(node)}
                            </text>
                        </g>
                    ))}
                </svg>
            </div>
            <figcaption className="family-tree__legend">
                <span><i className="family-tree__swatch family-tree__swatch--descent" /> Abstammung</span>
                <span><i className="family-tree__swatch family-tree__swatch--indirect" /> angeheiratet / Generation fehlt</span>
                <button type="button" onClick={() => downloadSvg(svgRef.current)}>Als SVG speichern</button>
            </figcaption>
        </figure>
    );
}
