import { useMemo, useRef, useState } from 'react';
import { EDGE_KIND, GRAPH_SIZE, NODE_KIND, buildGraph, neighbourhood } from '../usecase/relationGraph.js';
import { nudged, withPositions } from '../usecase/graphLayout.js';
import { useNodeDrag } from './useNodeDrag.js';

const NODE_RADIUS = { [NODE_KIND.CLAN]: 14, [NODE_KIND.FACTION]: 22, [NODE_KIND.RELIGION]: 22 };
const RELATION_LABELS = { ALLY: 'Verbündet', FRIENDLY: 'Freundlich', NEUTRAL: 'Neutral', RIVAL: 'Rivalen', ENEMY: 'Verfeindet' };

const edgeClass = (edge) => {
    if (edge.kind === EDGE_KIND.MEMBER) return 'relation-graph__edge relation-graph__edge--member';
    if (edge.share > 0) return 'relation-graph__edge relation-graph__edge--positive';
    if (edge.share < 0) return 'relation-graph__edge relation-graph__edge--negative';
    return 'relation-graph__edge relation-graph__edge--neutral';
};

function NodeShape({ node }) {
    const radius = NODE_RADIUS[node.kind];
    if (node.kind === NODE_KIND.RELIGION) {
        const points = [[0, -radius], [radius, 0], [0, radius], [-radius, 0]].map(([x, y]) => `${node.x + x},${node.y + y}`).join(' ');
        return <polygon points={points} />;
    }
    return <circle cx={node.x} cy={node.y} r={radius} />;
}

/**
 * Picture of the relations: clans on the outer circle, factions (circle) and religions (diamond) inside.
 * Green lines: positive relation, red: negative, dashed: the clan belongs to the faction. The width shows the share.
 * Hovering a node highlights its relations; a click selects its row in the matrix.
 * Dragging a node (or arrow keys on a focused node) moves it; layout stores the position per user.
 */
export default function RelationGraph({ clans, factions, relations, layout, onSelect }) {
    const svgRef = useRef(null);
    const automatic = useMemo(() => buildGraph(clans, factions, relations), [clans, factions, relations]);
    const placed = useMemo(() => withPositions(automatic, layout.positions), [automatic, layout.positions]);
    const { dragged, nodeHandlers } = useNodeDrag(svgRef, layout.place, onSelect);
    const graph = dragged ? withPositions(placed, new Map([[dragged.id, dragged]])) : placed;
    const [hovered, setHovered] = useState(null);
    const nodesById = new Map(graph.nodes.map((node) => [node.id, node]));
    const highlight = hovered ? neighbourhood(graph, hovered) : null;
    const nodeDimmed = (node) => Boolean(highlight) && !highlight.has(node.id);
    const edgeDimmed = (edge) => Boolean(hovered) && edge.from !== hovered && edge.to !== hovered;

    const onNodeKey = (event, node) => {
        if (event.key === 'Enter') {
            onSelect?.(node);
            return;
        }
        const point = nudged(node, event.key);
        if (!point) return;
        event.preventDefault();
        layout.place(node, point);
    };

    if (graph.nodes.length === 0) return <p className="reputation-panel__hint">Noch keine Clans oder Fraktionen.</p>;

    return (
        <div className="relation-graph">
            <svg ref={svgRef} viewBox={`0 0 ${GRAPH_SIZE.width} ${GRAPH_SIZE.height}`} role="img" aria-label="Beziehungen der Clans und Fraktionen">
                {graph.edges.map((edge) => {
                    const from = nodesById.get(edge.from);
                    const to = nodesById.get(edge.to);
                    return (
                        <line key={edge.id} x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeWidth={edge.width}
                              className={`${edgeClass(edge)}${edgeDimmed(edge) ? ' is-dimmed' : ''}`}>
                            <title>{edge.kind === EDGE_KIND.MEMBER
                                ? `${from.name} gehört zu ${to.name}`
                                : `${from.name} – ${to.name}: ${RELATION_LABELS[edge.relation] ?? edge.relation} (${edge.share} %)`}</title>
                        </line>
                    );
                })}
                {graph.nodes.map((node) => (
                    <g key={node.id}
                       className={`relation-graph__node relation-graph__node--${node.kind}${nodeDimmed(node) ? ' is-dimmed' : ''}`}
                       onMouseEnter={() => setHovered(node.id)} onMouseLeave={() => setHovered(null)}
                       {...nodeHandlers(node)} role="button" tabIndex={0} onKeyDown={(event) => onNodeKey(event, node)}
                       aria-label={`${node.name}: Enter wählt, Pfeiltasten verschieben`}>
                        <title>{node.coreClanName ? `${node.name} (gleich wie Clan ${node.coreClanName})` : node.name}</title>
                        <NodeShape node={node} />
                        <text x={node.x} y={node.y + NODE_RADIUS[node.kind] + 16} textAnchor="middle">{node.name}</text>
                    </g>
                ))}
            </svg>
            <div className="relation-graph__layout">
                <span>Knoten ziehen, um sie anzuordnen.</span>
                {layout.hasOwnLayout && (
                    <button type="button" onClick={() => { if (window.confirm('Eigene Anordnung verwerfen?')) layout.reset(); }}>
                        Anordnung zurücksetzen
                    </button>
                )}
                {layout.message && <span className="relation-graph__error" role="alert">{layout.message}</span>}
            </div>
            <ul className="relation-graph__legend">
                <li><span className="relation-graph__swatch relation-graph__swatch--positive" /> verbündet / freundlich</li>
                <li><span className="relation-graph__swatch relation-graph__swatch--negative" /> Rivalen / verfeindet</li>
                <li><span className="relation-graph__swatch relation-graph__swatch--member" /> gehört zur Fraktion</li>
                <li>● Clan · ⬤ Fraktion · ◆ Religion</li>
            </ul>
        </div>
    );
}
