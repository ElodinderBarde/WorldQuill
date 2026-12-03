// Node positions the user chose in the relation graph. Pure functions, no React, no DOM.
// A stored position overrides the automatic layout of buildGraph; nodes without one keep it.
import { GRAPH_SIZE, NODE_KIND } from './relationGraph.js';

// Keeps a node and its name inside the picture.
const EDGE_MARGIN = 30;
// Distance in graph units below which a press counts as a click, not as a drag.
const DRAG_THRESHOLD = 4;
const KEY_STEP = 10;
const ARROW_STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const round = (value) => Math.round(value * 10) / 10;

/** Node id of buildGraph for a stored position { clanId | factionId }. */
export const positionKey = (position) => (position.clanId != null ? `clan-${position.clanId}` : `faction-${position.factionId}`);

/** @returns Map nodeId -> { x, y } */
export const positionsByNode = (positions) =>
    new Map(positions.map((position) => [positionKey(position), { x: position.x, y: position.y }]));

/** The graph with the stored positions in place of the automatic ones. */
export const withPositions = (graph, positions) => ({
    ...graph,
    nodes: graph.nodes.map((node) => (positions.has(node.id) ? { ...node, ...positions.get(node.id) } : node)),
});

export const clampToGraph = (point) => ({
    x: round(clamp(point.x, EDGE_MARGIN, GRAPH_SIZE.width - EDGE_MARGIN)),
    y: round(clamp(point.y, EDGE_MARGIN, GRAPH_SIZE.height - EDGE_MARGIN)),
});

/** Request body of the backend: clans by clanId, factions and religions by factionId. */
export const positionRequest = (node, point) => ({
    ...(node.kind === NODE_KIND.CLAN ? { clanId: node.refId } : { factionId: node.refId }),
    x: point.x,
    y: point.y,
});

export const movedFar = (from, to) => Math.hypot(to.x - from.x, to.y - from.y) >= DRAG_THRESHOLD;

/** New position after an arrow key, or null for any other key. */
export function nudged(node, key) {
    const step = ARROW_STEPS[key];
    return step ? clampToGraph({ x: node.x + step[0] * KEY_STEP, y: node.y + step[1] * KEY_STEP }) : null;
}
